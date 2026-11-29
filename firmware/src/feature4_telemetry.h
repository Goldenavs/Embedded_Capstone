#pragma once

#include <ArduinoJson.h>
#include <WiFi.h>
#include "shared_state.h"

// Member 4: Cloud Telemetry & Audit Log Analytics
// Connectivity: Wi-Fi + AWS IoT Core TLS MQTT (placeholders in secrets.h)

inline void publishTelemetry(const char* triggerSource) {
  // TODO (Member 4): Serialize shared state into ArduinoJson (v7) document
  // and publish to TOPIC_PUB.
  (void)triggerSource;
}

inline void messageHandler(char* topic, byte* payload, unsigned int length) {
  // TODO (Member 4): Deserialize incoming JSON command from TOPIC_SUB
  // and dispatch LOCK / UNLOCK / SILENCE_ALARM / autoLockDurationSec / guestModeActive.
  (void)topic;
  (void)payload;
  (void)length;
}

inline void initFeature4Telemetry() {
  // TODO (Member 4): Configure WiFi.mode(WIFI_STA), TLS certs on net,
  // client.setServer(AWS_IOT_ENDPOINT, 8883), and client.setCallback(messageHandler).
}

inline void handleFeature4Telemetry() {
  // TODO (Member 4): Non-blocking Wi-Fi / MQTT reconnect state machine
  // and client.loop().
}
