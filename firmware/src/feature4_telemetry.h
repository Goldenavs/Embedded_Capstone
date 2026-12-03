#pragma once

#include <ArduinoJson.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <WiFi.h>
#include <cstring>
#include "feature2_security.h"
#include "shared_state.h"

// Member 4: Cloud Telemetry & Audit Log Analytics
// Runs Wi-Fi / AWS IoT TLS MQTT / Supabase HTTPS on Core 0 so Core 1 (loop)
// never blocks and local buttons/sensors respond instantaneously.

constexpr unsigned long MQTT_RETRY_INTERVAL_MS = 5000;
constexpr unsigned long CMD_POLL_INTERVAL_MS = 2500;
constexpr int TELEMETRY_QUEUE_SIZE = 8;

struct TelemetrySnapshot {
  LockState lockState;
  DoorState doorState;
  bool alarmActive;
  char triggerSource[32];
  int autoLockDurationSec;
  bool guestModeActive;
};

struct PendingCommand {
  bool pending;
  char cmd[24];
  bool hasAutoLock;
  int autoLockSec;
  bool hasGuestMode;
  bool guestMode;
  bool hasAjarTimeout;
  int ajarSec;
};

inline WiFiClientSecure supaClient;
inline Preferences lockPrefs;
inline unsigned long lastMqttAttempt = 0;
inline unsigned long lastCmdPoll = 0;

inline portMUX_TYPE telemetryMux = portMUX_INITIALIZER_UNLOCKED;
inline TelemetrySnapshot telemetryQueue[TELEMETRY_QUEUE_SIZE];
inline int queueHead = 0;
inline int queueTail = 0;

inline portMUX_TYPE cmdMux = portMUX_INITIALIZER_UNLOCKED;
inline PendingCommand pendingCmd = {false, "", false, 10, false, false, false, 30};

inline void enqueueCommand(const char* cmd,
                           bool hasAutoLock,
                           int autoLockSec,
                           bool hasGuestMode,
                           bool guestMode,
                           bool hasAjarTimeout,
                           int ajarSec) {
  portENTER_CRITICAL(&cmdMux);
  pendingCmd.pending = true;
  if (cmd) {
    strncpy(pendingCmd.cmd, cmd, sizeof(pendingCmd.cmd) - 1);
    pendingCmd.cmd[sizeof(pendingCmd.cmd) - 1] = '\0';
  } else {
    pendingCmd.cmd[0] = '\0';
  }
  pendingCmd.hasAutoLock = hasAutoLock;
  pendingCmd.autoLockSec = autoLockSec;
  pendingCmd.hasGuestMode = hasGuestMode;
  pendingCmd.guestMode = guestMode;
  pendingCmd.hasAjarTimeout = hasAjarTimeout;
  pendingCmd.ajarSec = ajarSec;
  portEXIT_CRITICAL(&cmdMux);
}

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
      lockPrefs.putBool("enabled", false);
      Serial.println("[Lock] Auto-Lock DISABLED");
    } else if (autoLockSec >= 5 && autoLockSec <= 60) {
      autoLockEnabled = true;
      autoLockDurationSec = autoLockSec;
      unlockedTimestamp = millis();  // Reset countdown from now when enabled/updated
      lockPrefs.putBool("enabled", true);
      lockPrefs.putInt("durSec", autoLockDurationSec);
      Serial.printf("[Lock] Auto-Lock ENABLED (%ds)\n", autoLockDurationSec);
    }
  }
  if (hasGuestMode) {
    guestModeActive = guestMode;
  }
  if (hasAjarTimeout) {
    setAjarTimeoutSec(ajarSec);
    lockPrefs.putBool("alarmEn", alarmSystemEnabled);
    lockPrefs.putInt("ajarSec", ajarTimeoutSec);
  }
  if (cmd && cmd[0] != '\0') {
    if (strcmp(cmd, "LOCK") == 0 || strcmp(cmd, "lock") == 0) {
      applyLockState(LOCKED, "APP_REMOTE");
    } else if (strcmp(cmd, "UNLOCK") == 0 || strcmp(cmd, "unlock") == 0) {
      applyLockState(UNLOCKED, "APP_REMOTE");
    } else if (strcmp(cmd, "SILENCE_ALARM") == 0) {
      silenceAlarm("APP_SILENCE");
    }
  }
}

// Non-blocking: called on Core 1 by Features 1-3
inline void publishTelemetry(const char* triggerSource) {
  portENTER_CRITICAL(&telemetryMux);
  int nextTail = (queueTail + 1) % TELEMETRY_QUEUE_SIZE;
  if (nextTail != queueHead) {
    TelemetrySnapshot& slot = telemetryQueue[queueTail];
    slot.lockState = currentLockState;
    slot.doorState = currentDoorState;
    slot.alarmActive = alarmActive;
    strncpy(slot.triggerSource, triggerSource, sizeof(slot.triggerSource) - 1);
    slot.triggerSource[sizeof(slot.triggerSource) - 1] = '\0';
    slot.autoLockDurationSec = autoLockDurationSec;
    slot.guestModeActive = guestModeActive;
    queueTail = nextTail;
  }
  portEXIT_CRITICAL(&telemetryMux);
}

inline void postDoorLogToSupabase(const TelemetrySnapshot& snap) {
  if (WiFi.status() != WL_CONNECTED) return;

  JsonDocument logDoc;
  logDoc["lock_state"] = (snap.lockState == LOCKED) ? "LOCKED" : "UNLOCKED";
  logDoc["door_state"] = (snap.doorState == CLOSED) ? "CLOSED" : "OPEN";
  logDoc["alarm_active"] = snap.alarmActive;
  logDoc["trigger_source"] = snap.triggerSource;

  String body;
  serializeJson(logDoc, body);

  HTTPClient logHttp;
  logHttp.setReuse(true);
  logHttp.setConnectTimeout(5000);
  logHttp.setTimeout(5000);
  String url = String(SUPABASE_URL) + "/rest/v1/door_logs";
  if (logHttp.begin(supaClient, url)) {
    logHttp.addHeader("apikey", SUPABASE_ANON_KEY);
    logHttp.addHeader("Authorization", String("Bearer ") + SUPABASE_ANON_KEY);
    logHttp.addHeader("Content-Type", "application/json");
    int code = logHttp.POST(body);
    if (code != 201 && code != 200) {
      Serial.printf("[Supa] Log HTTP %d\n", code);
      supaClient.stop();
    }
    logHttp.end();
  }
}

inline void flushTelemetryQueue() {
  while (true) {
    TelemetrySnapshot snap;
    bool hasItem = false;

    portENTER_CRITICAL(&telemetryMux);
    if (queueHead != queueTail) {
      snap = telemetryQueue[queueHead];
      queueHead = (queueHead + 1) % TELEMETRY_QUEUE_SIZE;
      hasItem = true;
    }
    portEXIT_CRITICAL(&telemetryMux);

    if (!hasItem) break;

    JsonDocument doc;
    doc["lockState"] = (snap.lockState == LOCKED) ? "LOCKED" : "UNLOCKED";
    doc["doorState"] = (snap.doorState == CLOSED) ? "CLOSED" : "OPEN";
    doc["alarmActive"] = snap.alarmActive;
    doc["triggerSource"] = snap.triggerSource;
    doc["autoLockDurationSec"] = snap.autoLockDurationSec;
    doc["guestModeActive"] = snap.guestModeActive;

    char jsonBuffer[256];
    serializeJson(doc, jsonBuffer);

    if (client.connected()) {
      bool ok = client.publish(TOPIC_PUB, jsonBuffer);
      Serial.printf("[MQTT] Publish (%s): %s\n", snap.triggerSource, ok ? "OK" : "FAILED");
    } else {
      Serial.printf("[MQTT] Offline — skipped publish (%s)\n", snap.triggerSource);
    }

    postDoorLogToSupabase(snap);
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
  enqueueCommand(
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
  http.setReuse(true);
  http.setConnectTimeout(5000);
  http.setTimeout(5000);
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
    supaClient.stop();
  }
  http.end();

  if (httpCode != 200 || body.length() == 0) return;

  JsonDocument doc;
  if (!deserializeJson(doc, body) && doc.is<JsonArray>()) {
    JsonArray arr = doc.as<JsonArray>();
    if (arr.size() == 0) return;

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
      patchHttp.setReuse(true);
      patchHttp.setConnectTimeout(5000);
      patchHttp.setTimeout(5000);
      String patchUrl = String(SUPABASE_URL) + "/rest/v1/door_commands?id=in." + idList;
      if (patchHttp.begin(supaClient, patchUrl)) {
        patchHttp.addHeader("apikey", SUPABASE_ANON_KEY);
        patchHttp.addHeader("Authorization", String("Bearer ") + SUPABASE_ANON_KEY);
        patchHttp.addHeader("Content-Type", "application/json");
        int patchCode = patchHttp.PATCH("{\"processed\":true}");
        if (patchCode != 200 && patchCode != 204) {
          Serial.printf("[Supa] Batch PATCH HTTP %d\n", patchCode);
          supaClient.stop();
        }
        patchHttp.end();
      }
    }

    for (JsonObject row : arr) {
      const char* id = row["id"] | "";
      const char* cmd =
          row["command"].is<const char*>() ? row["command"].as<const char*>() : nullptr;

      Serial.printf("[Supa] Received command id=%s cmd=%s\n", id, cmd ? cmd : "settings");
      enqueueCommand(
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

inline void networkTask(void* param) {
  (void)param;
  bool wifiWasConnected = false;

  for (;;) {
    unsigned long now = millis();

    if (WiFi.status() == WL_CONNECTED) {
      if (!wifiWasConnected) {
        wifiWasConnected = true;
        Serial.printf("[WiFi] Connected! IP=%s\n", WiFi.localIP().toString().c_str());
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

      flushTelemetryQueue();

      if (now - lastCmdPoll >= CMD_POLL_INTERVAL_MS) {
        lastCmdPoll = now;
        pollSupabaseCommands();
      }
    } else if (wifiWasConnected) {
      wifiWasConnected = false;
      Serial.println("[WiFi] Disconnected — retrying...");
    }

    vTaskDelay(pdMS_TO_TICKS(20));
  }
}

inline void initFeature4Telemetry() {
  lockPrefs.begin("doorlock", false);
  autoLockEnabled = lockPrefs.getBool("enabled", true);
  autoLockDurationSec = lockPrefs.getInt("durSec", 10);
  alarmSystemEnabled = lockPrefs.getBool("alarmEn", true);
  ajarTimeoutSec = lockPrefs.getInt("ajarSec", 30);

  Serial.printf("[WiFi] Connecting to %s...\n", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  supaClient.setInsecure();
  supaClient.setTimeout(5);
  net.setCACert(AWS_CERT_CA);
  net.setCertificate(AWS_CERT_CRT);
  net.setPrivateKey(AWS_CERT_PRIVATE);
  client.setServer(AWS_IOT_ENDPOINT, 8883);
  client.setKeepAlive(60);
  client.setBufferSize(512);
  client.setCallback(messageHandler);

  xTaskCreatePinnedToCore(networkTask, "netTask", 12288, nullptr, 1, nullptr, 1);
}

// Non-blocking: called on Core 1 in loop()
inline void handleFeature4Telemetry() {
  PendingCommand localCmd;
  localCmd.pending = false;

  portENTER_CRITICAL(&cmdMux);
  if (pendingCmd.pending) {
    localCmd = pendingCmd;
    pendingCmd.pending = false;
  }
  portEXIT_CRITICAL(&cmdMux);

  if (localCmd.pending) {
    applyCommandPayload(
        localCmd.cmd,
        localCmd.hasAutoLock,
        localCmd.autoLockSec,
        localCmd.hasGuestMode,
        localCmd.guestMode,
        localCmd.hasAjarTimeout,
        localCmd.ajarSec);
  }
}
