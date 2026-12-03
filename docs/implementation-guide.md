# Implementation, Cloud Setup & Testing Guide

Living reference for hardware workarounds, AWS + Supabase cloud setup, testing workflow, and the 1-by-1 feature implementation plan on `feat/firmware-cloud-integration`.

---

## 1. Hardware Workarounds & Substitutions

### 1.1 Power Supply Alternative for SG90 Servo (No 5V 2A PSU / Battery Connector)
- **Recommended Alternative:** Use a **5V 2A phone charger brick** or **5V USB power bank** with a USB breakout or stripped USB cable (`Red = +5V`, `Black = GND`) to power the SG90 servo `VCC` and `GND`.
- **Common Ground Required:** Always connect the external 5V `GND` directly to an ESP32 `GND` pin so the PWM signal on `GPIO 13` has a shared reference.
- **Note on Power Banks:** Some power banks auto-sleep when idle current is low; a 5V wall charger brick is the most reliable for continuous demos.
- **Safety:** Never power the SG90 servo from the ESP32 `3.3V` pin.

### 1.2 Push-to-Make Button Replacing the MC-38 Magnetic Reed Switch
- **Yes, a push-to-make (Normally Open) button is a drop-in electrical replacement** for the MC-38 reed switch on `GPIO 33`.
- Wire one leg of the button to **`GPIO 33`** and the other leg to **`GND`** (using internal `INPUT_PULLUP`):
  - **Pressed (Door Closed):** `GPIO 33` reads `LOW` -> `CLOSED`
  - **Released (Door Open):** `GPIO 33` reads `HIGH` -> `OPEN`
- Mount the button on the door frame so the door leaf presses it when closed, and add ~`50ms` debounce in `feature2_security.h` to prevent mechanical bounce triggers.

---

## 2. Step-by-Step AWS & Supabase Setup (Group Account)

1. **AWS IoT Core — Create Thing & Certificates**
   - Navigate to **AWS IoT Core -> Manage -> All devices -> Things -> Create things -> Create single thing**.
   - Name the Thing (e.g., `CPE461-DoorLock-Thing`), select **Auto-generate a new certificate**, and download:
     - Device certificate (`*.pem.crt`)
     - Private key (`*.pem.key`)
     - Amazon Root CA 1 (`AmazonRootCA1.pem`)
2. **AWS IoT Core — Create & Attach Policy**
   - Go to **Security -> Policies -> Create policy** (e.g., `CPE461-DoorLock-Policy`).
   - Allow `iot:Connect`, `iot:Publish`, `iot:Subscribe`, and `iot:Receive` scoped to `devices/<YOUR_THING_NAME>/*` and `client/*`.
   - Attach the policy to the Thing's certificate (**Certificate -> Actions -> Attach policy**).
3. **AWS IoT Core — Copy Device Data Endpoint**
   - Go to **Settings** and copy the endpoint (`xxxxxx-ats.iot.<region>.amazonaws.com`).
4. **Supabase + AWS IoT Rule**
   - Run the `CREATE TABLE public.door_logs` SQL from [cloud/README.md](../cloud/README.md) in the **Supabase SQL Editor**.
   - In **AWS IoT Core -> Message routing -> Rules -> Create rule**:
     - SQL:
       ```sql
       SELECT lockState AS lock_state,
              doorState AS door_state,
              alarmActive AS alarm_active,
              triggerSource AS trigger_source
       FROM 'devices/<YOUR_THING_NAME>/data'
       ```
     - Action: **HTTPS** -> `https://<PROJECT_ID>.supabase.co/rest/v1/door_logs` with headers `apikey` and `Authorization: Bearer <ANON_KEY>`.
5. **AWS Cognito Identity Pool (WebSocket MQTT for React App)**
   - Create an Identity Pool with **Guest / Unauthenticated access** enabled.
   - Attach the scoped `iot:Connect`, `iot:Subscribe`, `iot:Publish`, `iot:Receive` IAM policy (see [cloud/README.md](../cloud/README.md)) to the unauthenticated role.
   - Copy the **Identity Pool ID** into `app/.env`.

---

## 3. Testing Without Full Physical Hardware

- **Real ESP32 (USB Serial):** Flash firmware directly to the ESP32 plugged into your laptop to verify Wi-Fi, AWS IoT TLS MQTT, Serial Monitor logs, and simulate `INPUT_PULLUP` pins (`GPIO 16`, `14`, `33`) using a jumper wire to `GND`.
- **Wokwi Simulator (`wokwi.com` / VS Code Wokwi):** Visually verify SG90 servo rotation (`0°` / `90°`), `SSD1306` OLED text, Red/Green LEDs, and buzzer patterns before final Sintra board assembly.

---

## 4. Incremental Feature Implementation Plan (1-by-1)

Each feature is completed end-to-end (firmware + companion app + cloud wiring), verified, and committed/pushed before moving to the next:

1. **Setup Step:** Populate local `firmware/include/secrets.h` and `app/.env` (never committed).
2. **Feature 1 — Smart Deadbolt & Auto-Lock (`feature1_lock.h` + `LockControlCard.tsx`):** SG90 servo (`0°`/`90°`), Manual Override button, Red/Green LEDs, Auto-Lock toggle + `5s–60s` slider & live countdown.
3. **Feature 2 — Door Ajar & Forced-Entry (`feature2_security.h` + `SecurityAlarmCard.tsx`):** Push-to-make door switch (`GPIO 33`), Forced-Entry & Door-Ajar alarms, pulsing buzzer, Ajar timeout & Silence Alarm.
4. **Feature 3 — Visitor Doorbell & Smart Display (`feature3_visitor.h` + `VisitorAccessCard.tsx`):** Doorbell button, chime, `SSD1306` OLED prompts, Approve/Deny & Guest Mode.
5. **Feature 4 — Cloud Telemetry & Audit Log (`feature4_telemetry.h` + `useAwsIotMqtt.ts` + `AuditLogTable.tsx`):** Wi-Fi/MQTT auto-reconnect, `ArduinoJson` pub/sub, Cognito WebSockets, Supabase `door_logs` query, filters & CSV export.
