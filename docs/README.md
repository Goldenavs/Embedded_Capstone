# Execution Roadmap & Verification Checklist

---

## 4-Phase Execution & Testing Roadmap (Days 1–8)

1. **Phase 1 (Days 1–2): Hardware Wiring & Baseline Integration**
   - Wire ESP32 DevKitC V4 components; verify PWM servo actuation and basic MQTT connection to AWS IoT Core.
2. **Phase 2 (Days 3–4): Firmware Modularization & Sensors Integration**
   - Implement state machine, reed switch door sensing, active buzzer alarm routines, and OLED UI rendering.
3. **Phase 3 (Days 5–6): Cloud Integration & Web Dashboard**
   - Configure AWS IoT Rules to Supabase REST API, establish Cognito WebSocket MQTT connection, and build React frontend UI components.
4. **Phase 4 (Days 7–8): System End-to-End Testing & Verification**
   - Execute defense verification checklist, validate forced-entry alarms, audit log persistence, auto-lock timers, and guest mode doorbells.

---

## Live Defense Verification Checklist

| Demo & Owner | Test Procedure | Expected Result |
| :--- | :--- | :--- |
| **Demo 1: Deadbolt & Auto-Lock**<br>*Member 1* | 1. Trigger unlock from App or Manual Button.<br>2. Wait configured auto-lock duration (e.g., `10s`). | Servo rotates from `90°` to `0°`, Red LED lights up, and app updates to `LOCKED`. |
| **Demo 2: Forced Entry & Alarm**<br>*Member 2* | 1. Ensure system is in `LOCKED` state.<br>2. Separate magnetic reed switch contact physically. | Buzzer sounds pulsing alarm, app displays alert banner, click **Silence Alarm** to clear. |
| **Demo 3: Doorbell & Guest Mode**<br>*Member 3* | 1. Press physical outdoor doorbell button.<br>2. Observe app prompt; click **Approve** or **Deny**. | OLED updates message and chime sounds; toggling **Guest Mode** suppresses chime. |
| **Demo 4: Telemetry & Audit Log**<br>*Member 4* | 1. Perform state changes across hardware/app.<br>2. Refresh audit log tab and export CSV. | Supabase table stores new events with accurate timestamp and `triggerSource`. |
