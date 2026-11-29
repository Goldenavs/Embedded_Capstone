# CPE461 Capstone — Smart Access & Door Security System

> **IoT-Enabled Deadbolt with Intrusion Detection, Visitor Access & Cloud Telemetry**

A 4-feature hardware-and-software smart door security system built on ESP32 (`board-esp32-devkit-c-v4`), AWS IoT Core (TLS MQTT & Cognito WebSockets), Supabase PostgreSQL, and a React + TypeScript + Tailwind CSS companion dashboard.

---

## Repository Structure

```text
Embedded_Capstone/
├── app/          # React + TypeScript + Vite + Tailwind CSS v4 companion dashboard
├── cloud/        # AWS IoT Core rules, Cognito IAM policy, and Supabase PostgreSQL schema
├── docs/         # UI design system plan and project specification PDF
├── firmware/     # Modular ESP32 C++ firmware (PlatformIO / Arduino) & MQTT protocol
├── hardware/     # Bill of Materials (BOM), ESP32 GPIO pinout, wiring & power safety
├── .github/      # Frontend CI checks, Auto PR Summary workflow, and PR template
├── .gitignore
└── README.md
```

| Folder | Description | Documentation |
| :--- | :--- | :--- |
| `firmware/` | ESP32 C++ firmware modules, PlatformIO config, `secrets.h.example`, and MQTT schemas | [firmware/README.md](./firmware/README.md) |
| `app/` | Companion web/mobile dashboard (4 feature screens, Neo-Brutalist UI) | [app/package.json](./app/package.json) |
| `cloud/` | AWS IoT Core setup checklist, Rule SQL, Cognito policy, and `door_logs` SQL | [cloud/README.md](./cloud/README.md) |
| `hardware/` | BOM, GPIO pinout table, wiring notes, and power safety guidelines | [hardware/README.md](./hardware/README.md) |
| `docs/` | Companion App UI & Design System Plan | [docs/app-UI-plan.md](./docs/app-UI-plan.md) |

---

## Quick Start for Teammates

### 1. Companion App (`app/`)
```bash
cd app
cp .env.example .env   # Fill in your group's AWS & Supabase credentials
npm install
npm run dev
```

### 2. ESP32 Firmware (`firmware/`)
```bash
cd firmware
cp include/secrets.h.example include/secrets.h   # Fill in Wi-Fi & AWS IoT certs
```
Open `firmware/` in VS Code with the **PlatformIO** extension to build and upload to `esp32dev`.

> **Important:** Never commit `app/.env` or `firmware/include/secrets.h` — both are excluded in `.gitignore`.

---

## 4-Member Feature Ownership Matrix

| Member & Feature | Firmware & Hardware (`firmware/`) | Companion App (`app/src/components/`) |
| :--- | :--- | :--- |
| **Member 1**<br>*Smart Deadbolt & Auto-Lock Engine* | `feature1_lock.h` — SG90 servo (`GPIO 13`), Manual Override (`GPIO 16`), Red/Green LEDs (`GPIO 2` / `GPIO 26`), dedicated 5V rail & auto-lock timer | `LockControlCard.tsx` — live `LOCKED` / `UNLOCKED` status, Lock/Unlock buttons, Auto-Lock toggle & `5s–60s` slider |
| **Member 2**<br>*Door Ajar & Forced-Entry Security* | `feature2_security.h` — MC-38 Reed Switch (`GPIO 33`) & Active Piezo Buzzer (`GPIO 32`) for forced-entry & door-ajar alarms | `SecurityAlarmCard.tsx` — `OPEN` / `CLOSED` badge, forced-entry alert banner, Ajar timeout setting & Silence Alarm |
| **Member 3**<br>*Visitor Doorbell & Smart Door Display* | `feature3_visitor.h` — Doorbell Button (`GPIO 14`) & `0.96"` I2C OLED `SSD1306` (`GPIO 21/22`) | `VisitorAccessCard.tsx` — live Approve / Deny prompt, Guest Mode toggle & OLED preview |
| **Member 4**<br>*Cloud Telemetry & Audit Log Analytics* | `feature4_telemetry.h` — Wi-Fi / MQTT auto-reconnect, `ArduinoJson` v7 serializer & AWS IoT Rule to Supabase | `AuditLogTable.tsx` & `useAwsIotMqtt.ts` — Cognito WebSocket MQTT, Supabase `door_logs` table, filters & CSV export |
