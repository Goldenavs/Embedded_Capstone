#pragma once

#include <ArduinoJson.h>
#include <HTTPClient.h>
#include <WiFi.h>
#include <cstring>
#include "feature2_security.h"
#include "shared_state.h"

// Member 4: Cloud Telemetry & Audit Log Analytics
// Connectivity: Wi-Fi + AWS IoT Core TLS MQTT + Supabase door_commands polling

constexpr unsigned long MQTT_RETRY_INTERVAL_MS = 5000;
constexpr unsigned long CMD_POLL_INTERVAL_MS = 2500;

inline WiFiClientSecure supaClient;
inline unsigned long lastMqttAttempt = 0;
inline unsigned long lastCmdPoll = 0;

inline void applyCommandPayload(const char* cmd,
                                bool hasAutoLock,
                                int autoLockSec,
                                bool hasGuestMode,
                                bool guestMode,
                                bool hasAjarTimeout,
                                int ajarSec) {
  if (hasAutoLock) {
    if (autoLockSec == 0) {
      autoLockEnabled = false;
      Serial.println("[Lock] Auto-Lock DISABLED");
    } else if (autoLockSec >= 5 && autoLockSec <= 60) {
      autoLockEnabled = true;
      autoLockDurationSec = autoLockSec;
      Serial.printf("[Lock] Auto-Lock ENABLED (%ds)\n", autoLockDurationSec);
    }
  }
  if (hasGuestMode) {
    guestModeActive = guestMode;
  }
  if (hasAjarTimeout) {
    setAjarTimeoutSec(ajarSec);
  }
  if (cmd) {
    if (strcmp(cmd, "LOCK") == 0 || strcmp(cmd, "lock") == 0) {
      applyLockState(LOCKED, "APP_REMOTE");
    } else if (strcmp(cmd, "UNLOCK") == 0 || strcmp(cmd, "unlock") == 0) {
      applyLockState(UNLOCKED, "APP_REMOTE");
    } else if (strcmp(cmd, "SILENCE_ALARM") == 0) {
      silenceAlarm("APP_SILENCE");
    }
  }
}

inline void postDoorLogToSupabase(const char* triggerSource) {
  if (WiFi.status() != WL_CONNECTED) return;

  JsonDocument logDoc;
  logDoc["lock_state"] = (currentLockState == LOCKED) ? "LOCKED" : "UNLOCKED";
  logDoc["door_state"] = (currentDoorState == CLOSED) ? "CLOSED" : "OPEN";
  logDoc["alarm_active"] = alarmActive;
  logDoc["trigger_source"] = triggerSource;

  String body;
  serializeJson(logDoc, body);

  HTTPClient logHttp;
  logHttp.setReuse(false);
  logHttp.setConnectTimeout(2000);
  logHttp.setTimeout(2000);
  String url = String(SUPABASE_URL) + "/rest/v1/door_logs";
  if (logHttp.begin(supaClient, url)) {
    logHttp.addHeader("apikey", SUPABASE_ANON_KEY);
    logHttp.addHeader("Authorization", String("Bearer ") + SUPABASE_ANON_KEY);
    logHttp.addHeader("Content-Type", "application/json");
    int code = logHttp.POST(body);
    if (code != 201 && code != 200) {
      Serial.printf("[Supa] Log HTTP %d\n", code);
    }
    logHttp.end();
  }
  supaClient.stop();
}

inline void publishTelemetry(const char* triggerSource) {
  JsonDocument doc;
  doc["lockState"] = (currentLockState == LOCKED) ? "LOCKED" : "UNLOCKED";
  doc["doorState"] = (currentDoorState == CLOSED) ? "CLOSED" : "OPEN";
  doc["alarmActive"] = alarmActive;
  doc["triggerSource"] = triggerSource;
  doc["autoLockDurationSec"] = autoLockDurationSec;
  doc["guestModeActive"] = guestModeActive;

  char jsonBuffer[256];
  serializeJson(doc, jsonBuffer);

  if (client.connected()) {
    bool ok = client.publish(TOPIC_PUB, jsonBuffer);
    Serial.printf("[MQTT] Publish (%s): %s\n", triggerSource, ok ? "OK" : "FAILED");
  } else {
    Serial.printf("[MQTT] Offline — skipped publish (%s)\n", triggerSource);
  }

  postDoorLogToSupabase(triggerSource);
}

inline void messageHandler(char* topic, byte* payload, unsigned int length) {
  (void)topic;
  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, payload, length);
  if (err) {
    Serial.printf("[MQTT] JSON parse error: %s\n", err.c_str());
    return;
  }

  const char* cmd = doc["command"] | nullptr;
  applyCommandPayload(
      cmd,
      doc["autoLockDurationSec"].is<int>(),
      doc["autoLockDurationSec"] | autoLockDurationSec,
      doc["guestModeActive"].is<bool>(),
      doc["guestModeActive"] | guestModeActive,
      doc["ajarTimeoutSec"].is<int>(),
      doc["ajarTimeoutSec"] | ajarTimeoutSec);
}

inline void pollSupabaseCommands() {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  http.setReuse(false);
  http.setConnectTimeout(2000);
  http.setTimeout(2000);
  String url = String(SUPABASE_URL) +
               "/rest/v1/door_commands?processed=eq.false&order=created_at.asc&limit=5";

  if (!http.begin(supaClient, url)) return;
  http.addHeader("apikey", SUPABASE_ANON_KEY);
  http.addHeader("Authorization", String("Bearer ") + SUPABASE_ANON_KEY);

  int httpCode = http.GET();
  String body;
  if (httpCode == 200) {
    body = http.getString();
  } else {
    Serial.printf("[Supa] Poll HTTP %d (%s)\n", httpCode, http.errorToString(httpCode).c_str());
  }
  http.end();
  supaClient.stop();

  if (httpCode != 200 || body.length() == 0) return;

  JsonDocument doc;
  if (!deserializeJson(doc, body) && doc.is<JsonArray>()) {
    JsonArray arr = doc.as<JsonArray>();
    if (arr.size() == 0) return;

    // Batch-mark all fetched rows processed in a single PATCH before executing
    String idList = "(";
    bool firstId = true;
    for (JsonObject row : arr) {
      const char* id = row["id"] | "";
      if (strlen(id) > 0) {
        if (!firstId) idList += ",";
        idList += id;
        firstId = false;
      }
    }
    idList += ")";

    if (!firstId) {
      HTTPClient patchHttp;
      patchHttp.setReuse(false);
      patchHttp.setConnectTimeout(2000);
      patchHttp.setTimeout(2000);
      String patchUrl = String(SUPABASE_URL) + "/rest/v1/door_commands?id=in." + idList;
      if (patchHttp.begin(supaClient, patchUrl)) {
        patchHttp.addHeader("apikey", SUPABASE_ANON_KEY);
        patchHttp.addHeader("Authorization", String("Bearer ") + SUPABASE_ANON_KEY);
        patchHttp.addHeader("Content-Type", "application/json");
        int patchCode = patchHttp.PATCH("{\"processed\":true}");
        if (patchCode != 200 && patchCode != 204) {
          Serial.printf("[Supa] Batch PATCH HTTP %d\n", patchCode);
        }
        patchHttp.end();
      }
      supaClient.stop();
    }

    for (JsonObject row : arr) {
      const char* id = row["id"] | "";
      const char* cmd =
          row["command"].is<const char*>() ? row["command"].as<const char*>() : nullptr;

      Serial.printf("[Supa] Received command id=%s cmd=%s\n", id, cmd ? cmd : "settings");
      applyCommandPayload(
          cmd,
          row["auto_lock_duration_sec"].is<int>(),
          row["auto_lock_duration_sec"] | autoLockDurationSec,
          row["guest_mode_active"].is<bool>(),
          row["guest_mode_active"] | guestModeActive,
          row["ajar_timeout_sec"].is<int>(),
          row["ajar_timeout_sec"] | ajarTimeoutSec);
    }
  }
}

inline void initFeature4Telemetry() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  supaClient.setInsecure();
  supaClient.setTimeout(2);
  net.setCACert(AWS_CERT_CA);
  net.setCertificate(AWS_CERT_CRT);
  net.setPrivateKey(AWS_CERT_PRIVATE);
  client.setServer(AWS_IOT_ENDPOINT, 8883);
  client.setKeepAlive(60);
  client.setBufferSize(512);
  client.setCallback(messageHandler);
}

inline void handleFeature4Telemetry() {
  unsigned long now = millis();

  if (WiFi.status() != WL_CONNECTED) {
    return;
  }

  if (!client.connected()) {
    if (now - lastMqttAttempt >= MQTT_RETRY_INTERVAL_MS) {
      lastMqttAttempt = now;
      if (client.connect(THING_NAME)) {
        client.subscribe(TOPIC_SUB);
        Serial.println("[MQTT] Connected to AWS IoT Core");
      } else {
        Serial.printf("[MQTT] Connect failed, rc=%d\n", client.state());
      }
    }
  } else {
    client.loop();
  }

  if (now - lastCmdPoll >= CMD_POLL_INTERVAL_MS) {
    lastCmdPoll = now;
    pollSupabaseCommands();
  }
}
