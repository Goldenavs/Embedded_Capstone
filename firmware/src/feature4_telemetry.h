#pragma once

#include <ArduinoJson.h>
#include <HTTPClient.h>
#include <WiFi.h>
#include <cstring>
#include "feature2_security.h"
#include "shared_state.h"

// Member 4: Cloud Telemetry & Audit Log Analytics
// Connectivity: Wi-Fi + AWS IoT Core TLS MQTT + Supabase door_commands polling

constexpr unsigned long MQTT_RETRY_INTERVAL_MS = 3000;
constexpr unsigned long CMD_POLL_INTERVAL_MS = 1500;

inline unsigned long lastMqttAttempt = 0;
inline unsigned long lastCmdPoll = 0;

inline void applyCommandPayload(const char* cmd,
                                bool hasAutoLock,
                                int autoLockSec,
                                bool hasGuestMode,
                                bool guestMode,
                                bool hasAjarTimeout,
                                int ajarSec) {
  if (hasAutoLock && autoLockSec >= 5 && autoLockSec <= 60) {
    autoLockDurationSec = autoLockSec;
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
    client.publish(TOPIC_PUB, jsonBuffer);
  } else {
    Serial.printf("[MQTT] Offline — skipped publish (%s)\n", triggerSource);
  }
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

  WiFiClientSecure supaClient;
  supaClient.setInsecure();

  HTTPClient http;
  String url = String(SUPABASE_URL) +
               "/rest/v1/door_commands?processed=eq.false&order=created_at.asc&limit=5";

  if (!http.begin(supaClient, url)) return;
  http.addHeader("apikey", SUPABASE_ANON_KEY);
  http.addHeader("Authorization", String("Bearer ") + SUPABASE_ANON_KEY);

  int httpCode = http.GET();
  if (httpCode == 200) {
    String body = http.getString();
    JsonDocument doc;
    if (!deserializeJson(doc, body) && doc.is<JsonArray>()) {
      for (JsonObject row : doc.as<JsonArray>()) {
        const char* id = row["id"] | "";
        const char* cmd = row["command"].is<const char*>() ? row["command"].as<const char*>() : nullptr;

        applyCommandPayload(
            cmd,
            row["auto_lock_duration_sec"].is<int>(),
            row["auto_lock_duration_sec"] | autoLockDurationSec,
            row["guest_mode_active"].is<bool>(),
            row["guest_mode_active"] | guestModeActive,
            row["ajar_timeout_sec"].is<int>(),
            row["ajar_timeout_sec"] | ajarTimeoutSec);

        // Mark command processed
        if (strlen(id) > 0) {
          HTTPClient patchHttp;
          String patchUrl = String(SUPABASE_URL) + "/rest/v1/door_commands?id=eq." + id;
          if (patchHttp.begin(supaClient, patchUrl)) {
            patchHttp.addHeader("apikey", SUPABASE_ANON_KEY);
            patchHttp.addHeader("Authorization", String("Bearer ") + SUPABASE_ANON_KEY);
            patchHttp.addHeader("Content-Type", "application/json");
            patchHttp.PATCH("{\"processed\":true}");
            patchHttp.end();
          }
        }
      }
    }
  }
  http.end();
}

inline void initFeature4Telemetry() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  net.setCACert(AWS_CERT_CA);
  net.setCertificate(AWS_CERT_CRT);
  net.setPrivateKey(AWS_CERT_PRIVATE);
  client.setServer(AWS_IOT_ENDPOINT, 8883);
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
