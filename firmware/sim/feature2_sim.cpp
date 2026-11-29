// Feature 2 test harness for Wokwi (or a real board). NOT the production firmware.
//
// Uses the real feature2_security.h and the real OLED code from feature3_visitor.h.
// Member 1 (lock) and Member 4 (MQTT) code is not written yet, so this file
// provides tiny stand-ins and a Serial command line to play the "app" role:
//
//   l        lock          (like the app's LOCK command)
//   u        unlock        (like the app's UNLOCK command)
//   s        silence alarm (like the app's SILENCE_ALARM command)
//   a<sec>   set ajar timeout, e.g. a10
//   p        print current state
//
// Build: pio run -e feature2-sim

#include "shared_state.h"
#include "feature3_visitor.h"
#include "feature2_security.h"

// Stand-in for Member 4: print the telemetry JSON instead of publishing it.
void publishTelemetry(const char* triggerSource) {
  Serial.printf(
      "[telemetry] {\"lockState\":\"%s\",\"doorState\":\"%s\",\"alarmActive\":%s,"
      "\"triggerSource\":\"%s\",\"ajarTimeoutSec\":%d}\n",
      currentLockState == LOCKED ? "LOCKED" : "UNLOCKED",
      currentDoorState == CLOSED ? "CLOSED" : "OPEN",
      alarmActive ? "true" : "false", triggerSource, ajarTimeoutSec);
}

// Stand-in for Member 1: no servo, just state + LEDs.
void applyLockState(LockState newState, const char* source) {
  currentLockState = newState;
  digitalWrite(PIN_LED_RED, newState == LOCKED ? HIGH : LOW);
  digitalWrite(PIN_LED_GREEN, newState == UNLOCKED ? HIGH : LOW);
  if (!alarmActive) {
    updateDisplay(newState == LOCKED ? "State: LOCKED" : "State: UNLOCKED", source);
  }
  publishTelemetry(source);
}

static String serialLine;

static void handleSerialCommand(const String& cmd) {
  if (cmd == "l") {
    applyLockState(LOCKED, "APP_REMOTE");
  } else if (cmd == "u") {
    applyLockState(UNLOCKED, "APP_REMOTE");
  } else if (cmd == "s") {
    if (alarmActive) silenceAlarm("APP_SILENCE");
    else Serial.println("(no alarm active)");
  } else if (cmd.startsWith("a") && cmd.length() > 1) {
    setAjarTimeoutSec(cmd.substring(1).toInt());
    Serial.printf("ajarTimeoutSec = %d\n", ajarTimeoutSec);
  } else if (cmd == "p") {
    publishTelemetry("STATUS");
  } else if (cmd.length() > 0) {
    Serial.println("commands: l=lock  u=unlock  s=silence  a<sec>=ajar timeout  p=print");
  }
}

static void pollSerial() {
  while (Serial.available()) {
    const char c = (char)Serial.read();
    if (c == '\n' || c == '\r') {
      serialLine.trim();
      handleSerialCommand(serialLine);
      serialLine = "";
    } else {
      serialLine += c;
    }
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_LED_RED, OUTPUT);
  pinMode(PIN_LED_GREEN, OUTPUT);

  initFeature3Visitor();
  initFeature2Security();
  applyLockState(LOCKED, "BOOT");

  Serial.println("Feature 2 sim ready. Flip the reed switch to open/close the door.");
  Serial.println("commands: l=lock  u=unlock  s=silence  a<sec>=ajar timeout  p=print");
}

void loop() {
  handleFeature2Security();
  pollSerial();
}
