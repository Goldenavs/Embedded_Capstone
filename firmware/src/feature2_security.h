#pragma once

#include "shared_state.h"

// Member 2: Door Ajar & Forced-Entry Security
// Hardware: MC-38 Magnetic Reed Switch (GPIO 33), Active Piezo Buzzer (GPIO 32)
//
// Behaviour:
//   - Door opens while LOCKED            -> FORCED_ENTRY alarm (stays on until silenced)
//   - Door stays open > ajarTimeoutSec   -> DOOR_AJAR alarm (clears itself when the door closes)
//   - At most one alarm per door opening, so silencing one does not re-trigger
//     the other while the door is still open.
//   - Everything is non-blocking (no delay()).
//
// Hooks for Member 4's messageHandler():
//   SILENCE_ALARM command  -> silenceAlarm("APP_SILENCE");
//   "ajarTimeoutSec" field -> setAjarTimeoutSec(doc["ajarTimeoutSec"]);
// (Setting alarmActive = false directly also works; the buzzer still shuts off.)

constexpr unsigned long REED_DEBOUNCE_MS = 250;  // filter mechanical button/door chatter
constexpr unsigned long ALARM_PULSE_MS = 250;    // buzzer on/off half-period
constexpr int AJAR_TIMEOUT_MIN_SEC = 5;
constexpr int AJAR_TIMEOUT_MAX_SEC = 300;

enum AlarmReason { ALARM_NONE, ALARM_FORCED_ENTRY, ALARM_DOOR_AJAR };

inline AlarmReason alarmReason = ALARM_NONE;
inline bool alarmFiredThisOpening = false;  // latch: one alarm per door opening
inline bool buzzerDriven = false;           // true while this module owns the buzzer
inline int lastReedReading = HIGH;
inline unsigned long reedChangedAt = 0;

inline DoorState readDoorSensor() {
  // INPUT_PULLUP: magnet present pulls the pin LOW (closed); no magnet floats HIGH (open).
  return (digitalRead(PIN_REED) == HIGH) ? OPEN : CLOSED;
}

inline void setAjarTimeoutSec(int seconds) {
  if (seconds == 0) {
    alarmSystemEnabled = false;
    alarmActive = false;
    digitalWrite(PIN_BUZZER, LOW);
    Serial.println("[Security] Alarm system DISABLED");
  } else {
    alarmSystemEnabled = true;
    ajarTimeoutSec = constrain(seconds, AJAR_TIMEOUT_MIN_SEC, AJAR_TIMEOUT_MAX_SEC);
    Serial.printf("[Security] Alarm system ENABLED (ajar=%ds)\n", ajarTimeoutSec);
  }
}

inline void triggerAlarm(AlarmReason reason, const char* triggerSource, const char* oledLine2) {
  noTone(PIN_BUZZER);
  pinMode(PIN_BUZZER, OUTPUT);  // Reclaim GPIO 32 from LEDC if tone() was used
  alarmActive = true;
  alarmReason = reason;
  alarmFiredThisOpening = true;
  updateDisplay("ALARM TRIGGERED!", oledLine2);  // once per trigger, not every loop
  publishTelemetry(triggerSource);
}

inline void silenceAlarm(const char* triggerSource) {
  if (!alarmActive) return;
  alarmActive = false;  // buzzer is switched off by handleFeature2Security()
  publishTelemetry(triggerSource);
}

inline void initFeature2Security() {
  pinMode(PIN_REED, INPUT_PULLUP);
  pinMode(PIN_BUZZER, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW);

  // Start from the real door position so an already-open door at boot
  // is not mistaken for a forced entry.
  lastReedReading = digitalRead(PIN_REED);
  reedChangedAt = millis();
  currentDoorState = readDoorSensor();
  doorOpenTimestamp = millis();
}

inline void handleFeature2Security() {
  const unsigned long now = millis();

  // 1. Debounced reed switch: accept a new state only after it is stable.
  const int reading = digitalRead(PIN_REED);
  if (reading != lastReedReading) {
    lastReedReading = reading;
    reedChangedAt = now;
  }

  const DoorState stableDoor = (reading == HIGH) ? OPEN : CLOSED;
  if (now - reedChangedAt >= REED_DEBOUNCE_MS && stableDoor != currentDoorState) {
    currentDoorState = stableDoor;

    if (currentDoorState == OPEN) {
      doorOpenTimestamp = now;
      alarmFiredThisOpening = false;
      if (alarmSystemEnabled && currentLockState == LOCKED) {
        triggerAlarm(ALARM_FORCED_ENTRY, "FORCED_ENTRY", "FORCED ENTRY");
      } else {
        publishTelemetry("DOOR_OPENED");
      }
    } else {
      // Closing the door resolves a door-ajar alarm; a forced-entry alarm
      // stays latched until someone silences it.
      if (alarmActive && alarmReason == ALARM_DOOR_AJAR) {
        alarmActive = false;
      }
      publishTelemetry("DOOR_CLOSED");
    }
  }

  // 2. Door-ajar timer.
  if (alarmSystemEnabled && currentDoorState == OPEN && !alarmActive && !alarmFiredThisOpening &&
      now - doorOpenTimestamp >= (unsigned long)ajarTimeoutSec * 1000UL) {
    triggerAlarm(ALARM_DOOR_AJAR, "DOOR_AJAR", "DOOR LEFT OPEN");
  }

  // 3. Non-blocking pulsing buzzer. Only touch the pin while an alarm is
  //    active, so Feature 3's doorbell chime can use it the rest of the time.
  if (alarmActive) {
    digitalWrite(PIN_BUZZER, ((now / ALARM_PULSE_MS) % 2 == 0) ? HIGH : LOW);
    buzzerDriven = true;
  } else if (buzzerDriven) {
    // Alarm just ended (silenced from the app, or door closed after ajar).
    digitalWrite(PIN_BUZZER, LOW);
    buzzerDriven = false;
    alarmReason = ALARM_NONE;
    updateDisplay(currentLockState == LOCKED ? "State: LOCKED" : "State: UNLOCKED",
                  "Alarm cleared");
  }
}
