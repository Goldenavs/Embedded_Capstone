# Hardware: BOM, Pinout & Physical Assembly

Hardware specifications and safety guidelines for the **Smart Access & Door Security System** prototype based on the BEC039 Wokwi build.

---

## Bill of Materials (BOM)

| Component (Qty) | Specification & Purpose |
| :--- | :--- |
| **ESP32 DevKitC V4** (1) | 30-pin Wi-Fi/Bluetooth MCU; main system controller |
| **SG90 Micro Servo Motor** (1) | Deadbolt actuator mechanism (`0°` locked / `90°` unlocked) |
| **Tactile Push Buttons** (2) | Manual override (`GPIO 16`) & Visitor doorbell (`GPIO 14`) |
| **Red & Green LEDs + Resistors** (1 set) | Red LED on `GPIO 2` (`330Ω`) & Green LED on `GPIO 26` (`220Ω`) |
| **MC-38 Magnetic Reed Switch** (1) | Door status sensor (magnetic contact for Open/Closed detection) |
| **Active Piezo Buzzer** (1) | Audible security alarm & doorbell chime on `GPIO 32` |
| **0.96" I2C OLED SSD1306** (1) | `128x64` display for status & visitor prompts (`GPIO 21/22`) |
| **5V 2A Power Supply & PSU** (1) | Dedicated 5V rail for high-current servo load |
| **Mini Door Mockup** (1) | Physical test frame mounting servo latch and magnet |

---

## ESP32 GPIO Pinout & Wiring Specifications

| GPIO Pin | Device | Wiring & Configuration Notes |
| :--- | :--- | :--- |
| **GPIO 13** | SG90 Servo Signal *(Baseline)* | PWM output pin. Servo `VCC` connects to external 5V rail; Servo `GND` connects to common ground. |
| **GPIO 16** | Manual Override Button *(Baseline)* | Active `LOW` input using internal `INPUT_PULLUP`. Toggles deadbolt state when pressed. |
| **GPIO 2** | Red LED *(Baseline)* | Active `HIGH` output via `330Ω` resistor. Indicates `LOCKED` or `ALARM` state. |
| **GPIO 26** | Green LED *(New)* | Active `HIGH` output via `220Ω` resistor. Indicates `UNLOCKED` state. |
| **GPIO 14** | Visitor Doorbell Button *(New)* | Active `LOW` input using internal `INPUT_PULLUP`. Triggers doorbell event & notification. |
| **GPIO 33** | MC-38 Magnetic Reed Switch *(New)* | Active `LOW` input using internal `INPUT_PULLUP` (`HIGH` = Door Open, `LOW` = Door Closed / Magnet Present). |
| **GPIO 32** | Active Piezo Buzzer *(New)* | Active `HIGH` digital output for alarm pattern generation and chime chirps. |
| **GPIO 21 / 22** | 0.96" I2C OLED SSD1306 *(New)* | I2C bus connection: `SDA` on `GPIO 21`, `SCL` on `GPIO 22`. Powered by `3.3V` supply (`0x3C`). |

---

## Hardware Assembly & Power Safety Guidelines

- **Dedicated Servo Power Rail:** Never power the SG90 servo motor directly from the ESP32 `3.3V` or `5V` pin. High current spikes during motor stall or rapid movement can brown out the microcontroller. Always feed external `5V` power to the servo `VCC` pin.
- **Common Ground Requirement:** Connect the external 5V power supply ground (`GND`) directly to the ESP32 `GND` pin to ensure a shared reference voltage for PWM signals.
- **Physical Door Frame Alignment:** Mount the MC-38 reed switch body on the static door frame and the magnet piece on the moving door edge. Ensure clear physical alignment within a `10mm` gap when closed.
