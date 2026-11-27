# Smart Access & Door Security System

> **IoT-Enabled Deadbolt with Intrusion Detection, Visitor Access & Cloud Telemetry**

Expanding the baseline BEC039 AWS IoT Core door lock prototype (`board-esp32-devkit-c-v4`) into a 4-feature hardware-and-software system with real-time MQTT control, automated security enforcement, visitor doorbell workflows, and persistent cloud audit trails.

---

## Repository Structure

```text
Embedded_Capstone/
├── app/          # React 18 + TypeScript + Vite + Tailwind CSS companion dashboard
├── cloud/        # AWS IoT Core rules, Cognito IAM policy, and Supabase PostgreSQL schema
├── docs/         # 8-day execution roadmap & live defense verification checklist
├── firmware/     # Modular ESP32 C++ firmware (PlatformIO / Arduino) & MQTT protocol
├── hardware/     # Bill of Materials (BOM), ESP32 GPIO pinout, wiring & power safety
├── .gitignore
└── README.md
```

| Folder | Description | Documentation |
| :--- | :--- | :--- |
| `firmware/` | ESP32 C++ firmware modules, libraries, and MQTT JSON schemas | [firmware/README.md](./firmware/README.md) |
| `app/` | Companion web dashboard (React, Vite, Tailwind, AWS IoT WebSockets, Supabase) | [app/README.md](./app/README.md) |
| `cloud/` | AWS IoT Core Rule SQL, Cognito Identity Pool policy, and `door_logs` SQL | [cloud/README.md](./cloud/README.md) |
| `hardware/` | BOM, GPIO pinout table, wiring notes, and power safety guidelines | [hardware/README.md](./hardware/README.md) |
| `docs/` | 4-phase roadmap (Days 1–8) and 4-demo defense checklist | [docs/README.md](./docs/README.md) |

---

## Project Objectives

1. **Two-Way Cloud Communication:** Establish secure TLS MQTT between the ESP32 and AWS IoT Core, plus real-time WebSocket MQTT connectivity for the companion app.
2. **4 Vertical-Slice Features:** Divide work across four team members so everyone contributes to both ESP32 firmware/wiring and companion app development.
3. **Local Visual & Audio Feedback:** Provide status and alerts via Red/Green LEDs, a `0.96"` I2C OLED (`SSD1306`), and an active piezo buzzer alongside physical manual override and doorbell buttons.
4. **Persistent Audit Trail:** Persist hardware state transitions into Supabase PostgreSQL via AWS IoT Rules for historical security auditing and CSV export.

---

## 4-Member Feature Ownership Matrix

| Member & Feature | Hardware Scope | Companion App Scope |
| :--- | :--- | :--- |
| **Member 1**<br>*Smart Deadbolt & Auto-Lock Engine* | SG90 servo (`GPIO 13`), Manual Override Button (`GPIO 16`), Red/Green LEDs (`GPIO 2` / `GPIO 26`), dedicated 5V rail, non-blocking PWM & auto-lock timer | **Lock Control Panel:** live `LOCKED` / `UNLOCKED` status, Lock/Unlock buttons, Auto-Lock toggle, and `5s–60s` duration slider |
| **Member 2**<br>*Door Ajar & Forced-Entry Security* | MC-38 Magnetic Reed Switch (`GPIO 33`) & Active Piezo Buzzer (`GPIO 32`) for forced-entry and door-ajar alarms | **Door Integrity Monitor:** `OPEN` / `CLOSED` badge, forced-entry alert banner, Ajar timeout setting, and Silence Alarm button |
| **Member 3**<br>*Visitor Doorbell & Smart Door Display* | Outside Doorbell Button (`GPIO 14`) & `0.96"` I2C OLED `SSD1306` (`GPIO 21/22`) rendering lock status, AWS status, and visitor prompts | **Visitor Access Card:** live Approve / Deny prompt and Guest Mode toggle |
| **Member 4**<br>*Cloud Telemetry & Audit Log Analytics* | Wi-Fi / MQTT auto-reconnect state machine, JSON telemetry serializer, and AWS IoT Rule routing to Supabase | **Audit Log Table:** timestamps, states, trigger source filters, and CSV export |

---

## Baseline Prototype Context (BEC039 Wokwi Build)

- **MCU:** `board-esp32-devkit-c-v4`
- **Baseline Peripherals:** SG90 Servo on `GPIO 13` (`0°` Locked / `90°` Unlocked), Manual Override Button on `GPIO 16`, Red LED (`330Ω`) on `GPIO 2`
- **Connectivity:** `secrets.h` TLS MQTT connectivity to AWS IoT Core (`us-west-2`)
