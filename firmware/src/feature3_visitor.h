#pragma once

#include <Wire.h>
#include "shared_state.h"

// Member 3: Visitor Doorbell & Smart Door Display
// Hardware: Outside Doorbell Button (GPIO 14), 0.96" I2C OLED SSD1306 (GPIO 21/22)

inline void updateDisplay(const char* line1, const char* line2) {
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 0);
  display.println("== SMART DEADBOLT ==");
  display.setCursor(0, 20);
  display.println(line1);
  display.setCursor(0, 40);
  display.println(line2);
  display.display();
}

inline volatile bool bellBtnFlag = false;
inline volatile unsigned long lastIsrBellMs = 0;

inline void onBellButtonISR() {
  unsigned long now = millis();
  if (now - lastIsrBellMs > 500) {
    lastIsrBellMs = now;
    bellBtnFlag = true;
  }
}

inline void initFeature3Visitor() {
  pinMode(PIN_BTN_BELL, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_BTN_BELL), onBellButtonISR, FALLING);
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println("[OLED] SSD1306 allocation failed");
    return;
  }
  updateDisplay("Booting...", "Initializing...");
}

inline void handleFeature3Visitor() {
  if (bellBtnFlag) {
    bellBtnFlag = false;
    lastDebounceBell = millis();

    if (currentDoorState == OPEN) {
      Serial.println("[Visitor] Doorbell ignored (door already OPEN)");
      return;
    }

    if (!guestModeActive && !alarmActive) {
      tone(PIN_BUZZER, 1000, 200);
    }

    updateDisplay("VISITOR AT DOOR",
                  guestModeActive ? "Guest Mode: Silent" : "Ringing App...");
    Serial.printf("[Visitor] Doorbell pressed (guestMode=%s)\n",
                  guestModeActive ? "ON" : "OFF");
    publishTelemetry("DOORBELL_PRESS");
  }
}
