#pragma once

#include "shared_state.h"

// Member 2: Door Ajar & Forced-Entry Security
// Hardware: MC-38 Magnetic Reed Switch (GPIO 33), Active Piezo Buzzer (GPIO 32)

inline void initFeature2Security() {
  pinMode(PIN_REED, INPUT_PULLUP);
  pinMode(PIN_BUZZER, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW);
}

inline void handleFeature2Security() {
  // TODO (Member 2):
  // 1. Read PIN_REED (HIGH = OPEN, LOW = CLOSED) and detect state transitions.
  // 2. Trigger alarmActive = true and publishTelemetry("FORCED_ENTRY") if opened while LOCKED.
  // 3. Generate non-blocking pulsing alarm pattern on PIN_BUZZER while alarmActive.
}
