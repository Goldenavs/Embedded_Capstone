#pragma once

#include "shared_state.h"

// Member 1: Smart Deadbolt & Auto-Lock Engine
// Hardware: SG90 Servo (GPIO 13), Manual Override Button (GPIO 16),
//           Red LED (GPIO 2), Green LED (GPIO 26)

inline void initFeature1Lock() {
  pinMode(PIN_BTN_MANUAL, INPUT_PULLUP);
  pinMode(PIN_LED_RED, OUTPUT);
  pinMode(PIN_LED_GREEN, OUTPUT);
  deadboltServo.attach(PIN_SERVO);
}

inline void applyLockState(LockState newState, const char* source) {
  // TODO (Member 1): Actuate SG90 servo (0 deg LOCKED / 90 deg UNLOCKED),
  // update Red/Green LEDs, update OLED, and call publishTelemetry(source).
  (void)newState;
  (void)source;
}

inline void handleFeature1Lock() {
  // TODO (Member 1):
  // 1. Poll PIN_BTN_MANUAL with non-blocking debounce (300ms).
  // 2. Check auto-lock timer when UNLOCKED & CLOSED.
}
