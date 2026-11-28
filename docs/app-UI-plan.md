# Companion App UI & Design System Plan

Design specification for the **Smart Access & Door Security System** companion web/mobile application (`app/`), built with **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, **Lucide React**, and **Framer Motion**.

---

## 1. Color Palette

Built around four core brand colors with harmonized in-between tones for surfaces, borders, text, and semantic hardware states.

### Core Brand Colors

| Token | Hex | RGB | Role |
| :--- | :--- | :--- | :--- |
| **Deep Plum** | `#774D78` | `rgb(119, 77, 120)` | Primary brand accent, active nav items, primary CTAs |
| **Muted Lavender** | `#AF8EB1` | `rgb(175, 142, 177)` | Secondary accent, hover states, focus rings, badges |
| **Sage Mist** | `#B7D0CC` | `rgb(183, 208, 204)` | Calm/secure highlights, info surfaces, secondary pills |
| **Warm Cream** | `#F1E3C4` | `rgb(241, 227, 196)` | Light-mode canvas base & dark-mode primary text |

### Light Mode (Default — Warm Cream Theme)

| Role | Hex | Usage |
| :--- | :--- | :--- |
| **App Background** | `#F1E3C4` | Main page canvas (Warm Cream) |
| **Card Surface** | `#FAF3E6` | Elevated cream cards & navbar surface |
| **Subtle Surface / Hover** | `#E8D7B4` | Input backgrounds, table headers, hover fills |
| **Border / Divider** | `#DECBA4` | `1px` card borders and row dividers |
| **Primary Text** | `#2B1B2C` | Deep plum-charcoal for crisp readability on cream |
| **Secondary Text** | `#634B64` | Muted plum-gray for labels & timestamps |
| **Primary CTA / Active** | `#774D78` | Lock/Unlock primary actions, active nav indicator |
| **Secondary Accent** | `#AF8EB1` | Toggles, sliders, subtle highlights |
| **Secure / Locked** | `#4E7C74` (on `#B7D0CC` bg) | `LOCKED` & `CLOSED` badges, MQTT Connected pill |
| **Caution / Unlocked** | `#B4692B` (on `#F7DFC2` bg) | `UNLOCKED`, `OPEN` / Door Ajar warning |
| **Alarm / Forced Entry** | `#B83B48` (on `#F9D6DA` bg) | `FORCED ENTRY` banner & Silence Alarm CTA |

### Dark Mode (Deep Plum-Charcoal Theme)

| Role | Hex | Usage |
| :--- | :--- | :--- |
| **App Background** | `#161017` | Deep plum-charcoal canvas |
| **Card Surface** | `#211822` | Elevated dark plum cards & navbar surface |
| **Subtle Surface / Hover** | `#2D212F` | Input backgrounds, table headers, hover fills |
| **Border / Divider** | `#3B2C3D` | `1px` card borders and row dividers |
| **Primary Text** | `#F1E3C4` | Warm Cream text for comfortable contrast |
| **Secondary Text** | `#AF8EB1` | Muted Lavender for labels, metadata, timestamps |
| **Primary CTA / Active** | `#AF8EB1` (hover `#774D78`) | Active nav items, interactive buttons |
| **Secondary Accent** | `#774D78` | Accent pills, slider tracks, switch backgrounds |
| **Secure / Locked** | `#B7D0CC` (on `#1F3330` bg) | `LOCKED` & `CLOSED` badges, MQTT Connected pill |
| **Caution / Unlocked** | `#E6B37E` (on `#38291B` bg) | `UNLOCKED`, `OPEN` / Door Ajar warning |
| **Alarm / Forced Entry** | `#F07882` (on `#3B1B20` bg) | `FORCED ENTRY` banner & Silence Alarm CTA |

---

## 2. Typography

- **Primary UI Font:** `Plus Jakarta Sans` or `Inter` (clean geometric sans-serif for headings, labels, and navigation).
- **Monospace Font:** `JetBrains Mono` (for `BEC039-Capstone-Thing-Nave`, timestamps, `triggerSource` tags, countdown timers, and `autoLockDurationSec`).
- **Type Scale:**
  - **Splash / App Brand:** `24px–28px`, `font-bold`, tracking `-0.02em`
  - **Screen Title:** `20px–22px`, `font-semibold`
  - **Status Hero Readout:** `28px–32px`, `font-bold`, uppercase (`LOCKED` / `UNLOCKED`)
  - **Body & Controls:** `14px–15px`, `font-medium`
  - **Badges & Table Meta:** `12px`, `font-medium`, uppercase or monospace

---

## 3. Layout, Splash Screen & Navigation Architecture

### 3.1 Splash Screen (Initial Load)
- Displayed on initial app launch (`~1.2s–1.5s` or until initial state/fonts settle).
- Centered brand emblem (animated shield/deadbolt icon in `#774D78` / `#F1E3C4`), project title **Smart Access**, and subtle loading bar/pulse.
- Smoothly fades and scales out (`AnimatePresence`) into the active feature screen.

### 3.2 Responsive Navigation (Top on Web, Bottom on Mobile)
- **Desktop / Tablet (`md:` and up):**
  - **Top Navbar:** Sticky header containing:
    - Left: App logo & title + Thing ID pill (`BEC039-Capstone-Thing-Nave`)
    - Center: 4 Feature Screen tabs with animated active pill indicator (`layoutId`)
    - Right: AWS IoT MQTT live connection status pill + Light/Dark theme toggle
- **Mobile (`< md`):**
  - **Compact Top Bar:** App title, live MQTT status dot, and Light/Dark theme toggle.
  - **Fixed Bottom Navbar:** 4 icon + short-label tabs (`Deadbolt`, `Security`, `Visitor`, `Audit`) with safe-area padding and active pill highlight.

### 3.3 Global Forced-Entry Alert Banner
- Whenever `alarmActive === true`, a persistent, high-contrast alert banner slides down below the top bar across **all 4 screens**, displaying `FORCED ENTRY DETECTED` and a one-tap **Silence Alarm** button.

---

## 4. The 4 Feature Screens

Each of the 4 core features from the team ownership matrix gets its own dedicated screen:

| # | Screen & Nav Label | Component | Owner | Key UI Elements |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Deadbolt**<br>*Smart Deadbolt & Auto-Lock* | `LockControlCard.tsx` | Member 1 | Hero `LOCKED` / `UNLOCKED` status ring, tactile Lock & Unlock buttons, Auto-Lock toggle, `5s–60s` duration slider, live auto-lock countdown |
| **2** | **Security**<br>*Door Ajar & Forced-Entry* | `SecurityAlarmCard.tsx` | Member 2 | `OPEN` / `CLOSED` reed switch badge, Forced-Entry alert state, Door Ajar timeout setting, Silence Alarm button |
| **3** | **Visitor**<br>*Doorbell & Smart Display* | `VisitorAccessCard.tsx` | Member 3 | Live incoming doorbell prompt card with **Approve (Unlock)** / **Deny** actions, **Guest Mode** toggle (suppresses chime), OLED preview state |
| **4** | **Audit**<br>*Cloud Telemetry & Logs* | `AuditLogTable.tsx` | Member 4 | Supabase `door_logs` table/list with timestamps, `lock_state`, `door_state`, `alarm_active`, `trigger_source` filter chips, Refresh & **Export CSV** |

---

## 5. Subtle Animations (`framer-motion`)

- **Splash Screen:** Smooth logo scale-in + opacity fade-out exit (`0.4s`, `easeOut`).
- **Screen Transitions:** `AnimatePresence mode="wait"` with subtle `y: 8 -> 0` and opacity fade (`200ms`) when switching between the 4 screens.
- **Navbar Active Indicator:** Framer Motion shared `layoutId="activeNavPill"` for fluid sliding between tabs on both top and bottom navbars.
- **Tactile Controls:** `whileTap={{ scale: 0.97 }}` on Lock/Unlock, Approve/Deny, and Silence Alarm buttons.
- **Status Pulses:** Gentle breathing pulse on the live MQTT dot, active Forced-Entry banner, and incoming Doorbell ring state.

---

## 6. Planned Frontend Dependencies

```bash
npm install mqtt @supabase/supabase-js lucide-react framer-motion clsx tailwind-merge
```
