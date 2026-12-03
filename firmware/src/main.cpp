#include "shared_state.h"
#include "feature1_lock.h"
#include "feature2_security.h"
#include "feature3_visitor.h"
#include "feature4_telemetry.h"

void setup() {
  Serial.begin(115200);

  initFeature3Visitor();
  initFeature1Lock();
  initFeature2Security();

  applyLockState(LOCKED, "BOOT");
  delay(400);  // Let servo settle before Wi-Fi radio startup spike

  initFeature4Telemetry();
}

void loop() {
  handleFeature4Telemetry();
  handleFeature1Lock();
  handleFeature2Security();
  handleFeature3Visitor();
  delay(5);
}
