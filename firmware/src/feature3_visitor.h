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
  display.println("=== SMART DEADBOLT ===");
  display.setCursor(0, 20);
  display.println(line1);
  display.setCursor(0, 40);
  display.println(line2);
  display.display();
}

inline void initFeature3Visitor() {
  pinMode(PIN_BTN_BELL, INPUT_PULLUP);
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  updateDisplay("Booting...", "Initializing...");
}

inline void handleFeature3Visitor() {
  // TODO (Member 3):
  // 1. Poll PIN_BTN_BELL with non-blocking debounce (500ms).
  // 2. If !guestModeActive, play chime on PIN_BUZZER, update OLED,
  //    and call publishTelemetry("DOORBELL_PRESS").
}
