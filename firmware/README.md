# Firmware (ESP32 C++)

Modular ESP32 firmware for the **Smart Access & Door Security System**, built on the BEC039 Wokwi baseline (`board-esp32-devkit-c-v4`).

---

## Directory Structure

```text
firmware/
├── include/
│   └── secrets.h.example    # Template for Wi-Fi & AWS IoT Core TLS certificates
├── src/
│   ├── shared_state.h       # Shared enums, state variables, pin definitions & topic config
│   ├── feature1_lock.h      # SG90 servo actuation, manual override button & auto-lock timer
│   ├── feature2_security.h  # MC-38 reed switch sensing, forced-entry & buzzer alarm logic
│   ├── feature3_visitor.h   # Doorbell button, Guest Mode & SSD1306 OLED visitor prompts
│   ├── feature4_telemetry.h # Wi-Fi/MQTT auto-reconnect & JSON telemetry serializer
│   └── main.cpp             # setup(), loop(), and module orchestration
├── platformio.ini           # PlatformIO esp32dev config & library dependencies
└── README.md
```

> **Security Note:** Copy `secrets.h.example` to `secrets.h` locally and fill in your Wi-Fi credentials and AWS IoT Core certificates (`AWS_CERT_CA`, `AWS_CERT_CRT`, `AWS_CERT_PRIVATE`, `AWS_IOT_ENDPOINT`). `secrets.h` is ignored by `.gitignore` and must never be committed.

---

## Required Libraries

- `PubSubClient`
- `ArduinoJson` (v7)
- `ESP32Servo`
- `Adafruit_SSD1306`
- `Adafruit_GFX`

---

## MQTT Topic Architecture

| Direction | Topic | Purpose |
| :--- | :--- | :--- |
| **Publish (Telemetry)** | `devices/<YOUR_THING_NAME>/data` | Published on lock state change, door open/close, alarm trigger, or doorbell press |
| **Subscribe (Commands)** | `devices/<YOUR_THING_NAME>/commands` | Receives remote lock/unlock, silence alarm, auto-lock duration, and guest mode updates |

---

## JSON Payload Schemas

### Telemetry Payload (ESP32 -> AWS IoT Core)

```json
{
  "lockState": "LOCKED",
  "doorState": "CLOSED",
  "alarmActive": false,
  "triggerSource": "MANUAL_OVERRIDE",
  "autoLockDurationSec": 10,
  "guestModeActive": false
}
```

### Command Payload (Companion App -> ESP32)

```json
{
  "command": "LOCK",
  "autoLockDurationSec": 15,
  "guestModeActive": true
}
```

Supported `command` values:
- `"LOCK"` / `"lock"` -> Locks deadbolt (`0°`), sets Red LED `HIGH`, Green LED `LOW`
- `"UNLOCK"` / `"unlock"` -> Unlocks deadbolt (`90°`), sets Green LED `HIGH`, starts auto-lock timer
- `"SILENCE_ALARM"` -> Clears `alarmActive` and turns off piezo buzzer
