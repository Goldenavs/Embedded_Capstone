#pragma once

#include <cstring>
#include "shared_state.h"

// Member 1: Smart Deadbolt & Auto-Lock Engine
// Hardware: SG90 Servo (GPIO 13), Manual Override Button (GPIO 16),
//           Red LED (GPIO 2), Green LED (GPIO 26)

inline volatile bool manualBtnFlag = false;
inline volatile unsigned long lastIsrManualMs = 0;

inline void onManualButtonISR() {
  unsigned long now = millis();
  if (now - lastIsrManualMs > 300) {
    lastIsrManualMs = now;
    manualBtnFlag = true;
  }
}

inline void initFeature1Lock() {
  pinMode(PIN_BTN_MANUAL, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_BTN_MANUAL), onManualButtonISR, FALLING);
  pinMode(PIN_LED_RED, OUTPUT);
  pinMode(PIN_LED_GREEN, OUTPUT);
  deadboltServo.attach(PIN_SERVO);
}

inline void applyLockState(LockState newState, const char* source) {
  if (newState == currentLockState && strcmp(source, "BOOT") != 0) {
    return;
  }

  currentLockState = newState;

  if (currentLockState == LOCKED) {
    deadboltServo.write(90);
    digitalWrite(PIN_LED_RED, HIGH);
    digitalWrite(PIN_LED_GREEN, LOW);
    updateDisplay("State: LOCKED", "System Guarded");
  } else {
    deadboltServo.write(0);
    digitalWrite(PIN_LED_RED, LOW);
    digitalWrite(PIN_LED_GREEN, HIGH);
    unlockedTimestamp = millis();
    updateDisplay("State: UNLOCKED", "Welcome Home");
  }

  Serial.printf("[Lock] State -> %s (source: %s)\n",
                currentLockState == LOCKED ? "LOCKED" : "UNLOCKED",
                source);
  publishTelemetry(source);
}

inline void handleFeature1Lock() {
  unsigned long now = millis();

  // 1. Manual Override Button (debounced in ISR)
  if (manualBtnFlag) {
    manualBtnFlag = false;
    lastDebounceManual = now;
    LockState nextState = (currentLockState == LOCKED) ? UNLOCKED : LOCKED;
    applyLockState(nextState, "MANUAL_OVERRIDE");
  }

  // 2. Non-blocking Auto-Lock Timer (only when UNLOCKED & door CLOSED)
  now = millis();
  if (autoLockEnabled &&
      currentLockState == UNLOCKED &&
      currentDoorState == CLOSED &&
      autoLockDurationSec > 0 &&
      now >= unlockedTimestamp) {
    if (now - unlockedTimestamp >= (unsigned long)autoLockDurationSec * 1000UL) {
      applyLockState(LOCKED, "AUTO_LOCK");
    }
  }
}
