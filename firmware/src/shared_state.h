#pragma once

#include <Arduino.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <ESP32Servo.h>
#include <PubSubClient.h>
#include <WiFiClientSecure.h>

#if __has_include("secrets.h")
#include "secrets.h"
#else
#include "secrets.h.example"
#endif

// GPIO Pin Definitions
#define PIN_SERVO 13
#define PIN_BTN_MANUAL 16
#define PIN_BTN_BELL 14
#define PIN_REED 33
#define PIN_LED_RED 2
#define PIN_LED_GREEN 26
#define PIN_BUZZER 32
#define PIN_I2C_SDA 21
#define PIN_I2C_SCL 22

// Placeholder MQTT Topics (derived from THING_NAME in secrets.h)
inline const char* TOPIC_PUB = "devices/" THING_NAME "/data";
inline const char* TOPIC_SUB = "devices/" THING_NAME "/commands";

// System State Enums
enum LockState { LOCKED, UNLOCKED };
enum DoorState { CLOSED, OPEN };

// Shared Hardware Instances
inline Adafruit_SSD1306 display(128, 64, &Wire, -1);
inline Servo deadboltServo;
inline WiFiClientSecure net;
inline PubSubClient client(net);

// Shared State Variables
inline LockState currentLockState = LOCKED;
inline DoorState currentDoorState = CLOSED;
inline bool alarmActive = false;
inline bool alarmSystemEnabled = true;
inline bool guestModeActive = false;
inline bool autoLockEnabled = true;
inline int autoLockDurationSec = 10;
inline int ajarTimeoutSec = 30;  // Feature 2: seconds the door may stay open before the ajar alarm

// Non-Blocking Timers
inline unsigned long unlockedTimestamp = 0;
inline unsigned long doorOpenTimestamp = 0;
inline unsigned long lastDebounceManual = 0;
inline unsigned long lastDebounceBell = 0;

// Cross-Module Function Declarations
void updateDisplay(const char* line1, const char* line2);
void publishTelemetry(const char* triggerSource);
void applyLockState(LockState newState, const char* source);
