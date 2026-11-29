# Companion App UI & Design System Plan

Design specification for the **Smart Access & Door Security System** companion web/mobile application (`app/`), built with **React 18**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Lucide React**, and **Framer Motion**.

---

## 1. Visual Aesthetic: Neo-Brutalist / Tactile Paper

Inspired by [scramble.clorky.dev](https://scramble.clorky.dev/), the interface uses a **tactile neo-brutalist paper aesthetic**:
- **Crisp `2px` Borders:** `border-2 border-[var(--ink)]` on cards, buttons, badges, inputs, and navbar dividers.
- **Consistent `6px` Corners:** `.rounded-brutal` (`border-radius: 6px`) across all interactive elements and containers.
- **Hard Offset Shadows (Zero Blur):** Solid, unblurred offset shadows (`4px 4px 0 var(--shadow-ink)`) that physically depress when clicked.
- **Window-Style Feature Cards:** Each of the 4 feature screens is framed like a tactile console card with a dark header strip (`JetBrains Mono`, uppercase tracking) and clean paper body.

---

## 2. Color Palette (Warm Cream + Prominent Purple Highlights)

Built around the four core brand colors with harmonized in-between tones so **Deep Plum (`#774D78`)** and **Muted Lavender (`#AF8EB1`)** are prominent highlights in **both Light Mode and Dark Mode**.

### Core Brand Colors

| Token | Hex | RGB | Role |
| :--- | :--- | :--- | :--- |
| **Deep Plum** | `#774D78` | `rgb(119, 77, 120)` | Primary highlight, 3D CTA buttons, active nav & focus |
| **Muted Lavender** | `#AF8EB1` | `rgb(175, 142, 177)` | Secondary highlight, toggles, badges, dark-mode primary CTA |
| **Sage Mist** | `#B7D0CC` | `rgb(183, 208, 204)` | Secure / `LOCKED` / `CLOSED` / Connected status badges |
| **Warm Cream** | `#F1E3C4` | `rgb(241, 227, 196)` | Light-mode canvas background & dark-mode primary text |

### Light Mode (Default — Warm Cream & Plum)

| Role | Variable | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas** | `--canvas` | `#F1E3C4` | Main page & sticky navbar background |
| **Paper Surface** | `--paper` | `#FAF5E8` | Elevated card & modal surfaces |
| **Shade / Hover** | `--shade` | `#E6D5B0` | Input fills, table headers, flat button hover |
| **Ink (Borders & Shadows)** | `--ink` | `#241725` | Primary text, `2px` borders, hard offset shadows |
| **Soft Ink** | `--ink-soft` | `#4E3B50` | Body copy & secondary nav labels |
| **Muted Ink** | `--muted` | `#7B667D` | Captions, timestamps, metadata |
| **Primary Accent (Plum)** | `--accent` | `#774D78` | Primary 3D buttons, active nav indicator, key highlights |
| **Primary Accent Hover** | `--accent-strong` | `#5F3B60` | Hover state for `#774D78` 3D buttons |
| **Secondary Accent (Lavender)** | `--accent-soft` | `#AF8EB1` | Secondary 3D buttons, sliders, Guest Mode & toggles |
| **Accent Wash** | `--accent-wash` | `#EDE2EE` | Soft purple tint for topic/source badges & active pills |
| **Accent Ink** | `--accent-ink` | `#FAF5E8` | Cream text on `#774D78` buttons |
| **Secure / Sage** | `--sage` | `#B7D0CC` | `LOCKED`, `CLOSED`, & MQTT `Connected` badges (`#241725` text) |
| **Caution / Amber** | `--warning` | `#E5A95E` | `UNLOCKED` & `OPEN` / Door Ajar states |
| **Danger / Crimson** | `--danger` | `#D6604D` | `FORCED ENTRY` banner & Silence Alarm 3D CTA |

### Dark Mode (Deep Plum-Charcoal & Lavender/Cream)

| Role | Variable | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas** | `--canvas` | `#161017` | Deep plum-charcoal page background |
| **Paper Surface** | `--paper` | `#211822` | Elevated dark plum card surfaces |
| **Shade / Hover** | `--shade` | `#2D212F` | Input fills, table headers, flat button hover |
| **Ink (Text & Borders)** | `--ink` | `#F1E3C4` | Warm Cream text & `2px` borders |
| **Shadow Ink** | `--shadow-ink` | `#0B070C` | Hard offset shadow behind dark cards/buttons |
| **Soft Ink** | `--ink-soft` | `#D7C7B2` | Body copy & secondary nav labels |
| **Muted Ink** | `--muted` | `#AF8EB1` | Metadata, timestamps, secondary icons |
| **Primary Accent (Lavender)** | `--accent` | `#AF8EB1` | Primary 3D buttons & active nav highlight |
| **Primary Accent Hover** | `--accent-strong` | `#967399` | Hover state for primary 3D buttons |
| **Secondary Accent (Plum)** | `--accent-soft` | `#774D78` | Secondary 3D buttons, toggles, accent washes |
| **Accent Wash** | `--accent-wash` | `#332235` | Dark plum tint for badges & active pills |
| **Accent Ink** | `--accent-ink` | `#161017` | Dark ink text on `#AF8EB1` buttons |
| **Secure / Sage** | `--sage` | `#B7D0CC` | `LOCKED`, `CLOSED`, & MQTT `Connected` badges |
| **Caution / Amber** | `--warning` | `#E6B37E` | `UNLOCKED` & `OPEN` / Door Ajar states |
| **Danger / Crimson** | `--danger` | `#E36D5B` | `FORCED ENTRY` banner & Silence Alarm 3D CTA |

---

## 3. Typography

Matching the crisp geometric + technical pairing from the reference:
- **Display & Body Font:** `Space Grotesk` (weights `400`, `500`, `700`, `900`)
  - **Headings (`h1` / Hero Readout):** `font-weight: 900` (`font-black`), tight tracking (`-0.03em`), `line-height: 0.98`
  - **Body & Card Titles:** `font-weight: 400–700`, `line-height: 1.6`
- **Monospace UI & Metadata Font:** `JetBrains Mono` (weights `400`, `700`)
  - Used for navbar links (`12px`, `font-bold`, `uppercase`, `tracking-wider`), card headerbars (`11px`, `tracking-[0.18em]`), status badges (`10px–12px`, `font-bold`, `uppercase`), timestamps, `triggerSource` tags, and countdown timers.

---

## 4. 3D Tactile Button Mechanics

All primary and secondary action buttons use the **hard-offset 3D press effect**:
- **Base State:**
  - `border: 2px solid var(--ink)`
  - `border-radius: 6px` (`.rounded-brutal`)
  - `box-shadow: 4px 4px 0 var(--shadow-ink)` (`.shadow-brutal`)
- **Hover State:**
  - `transform: translate(-2px, -2px)` (lifts up-left)
  - `box-shadow: 6px 6px 0 var(--shadow-ink)` (`.shadow-brutal-lg`)
- **Active (Pressed) State:**
  - `transform: translate(4px, 4px)` (presses down-right into the shadow)
  - `box-shadow: none`
- **Transition:** `100ms` snappy transition on `transform`, `box-shadow`, and `background-color`.
- **Small Pill / Badge Variant:** `.shadow-brutal-sm` (`2px 2px 0 var(--shadow-ink)`).

---

## 5. Layout, Splash Screen & Navigation Architecture

### 5.1 Splash Screen (Initial Load)
- Displays on initial launch (`~1.2s`) on `--canvas` (`#F1E3C4` / `#271F29`).
- Framed neo-brutalist badge with `border-2`, `.shadow-brutal`, animated shield/deadbolt icon in `#774D78`, `Space Grotesk` brand title (**CPE461 Capstone**), and `JetBrains Mono` subtitle (`BEC039 · INITIALIZING`).
- Exits smoothly via Framer Motion `AnimatePresence`.

### 5.2 Responsive Navigation (Top on Web, Bottom on Mobile)
- **Desktop / Tablet (`md:` and up):**
  - Sticky **Top Navbar** (`border-b-2 border-[var(--ink)] bg-[var(--canvas)]`):
    - Left: Brand mark + **CPE461 Capstone** title
    - Center: 4 Feature Screen tabs (`JetBrains Mono`, uppercase) with shared `layoutId` active pill in `--accent` / `--accent-wash`
    - Right: Live AWS IoT MQTT status badge + Light/Dark theme toggle button (`.shadow-brutal-sm`, matching `h-8` height)
- **Mobile (`< md`):**
  - Compact top bar (Brand + MQTT status dot + Theme toggle).
  - Fixed **Bottom Navbar** (`border-t-2 border-[var(--ink)] bg-[var(--canvas)]`) with 4 icon + uppercase mono label tabs (`Deadbolt`, `Security`, `Visitor`, `Audit`).

### 5.3 Global Forced-Entry Alert Banner
- Whenever `alarmActive === true`, a full-width `border-2` banner in `--danger` with `.shadow-brutal` slides down across **all 4 screens**, displaying `FORCED ENTRY DETECTED` and a 3D **Silence Alarm** button.

---

## 6. The 4 Feature Screens

| # | Screen & Nav Label | Component | Owner | Key UI Elements |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Deadbolt**<br>*Smart Deadbolt & Auto-Lock* | `LockControlCard.tsx` | Member 1 | Window-framed card, hero `LOCKED` / `UNLOCKED` readout, 3D Lock & Unlock buttons (`#774D78` / `#AF8EB1`), Auto-Lock toggle, `5s–60s` slider, live countdown |
| **2** | **Security**<br>*Door Ajar & Forced-Entry* | `SecurityAlarmCard.tsx` | Member 2 | `OPEN` / `CLOSED` reed switch badge, Forced-Entry status panel, Door Ajar timeout setting, 3D Silence Alarm button |
| **3** | **Visitor**<br>*Doorbell & Smart Display* | `VisitorAccessCard.tsx` | Member 3 | Live incoming doorbell prompt with 3D **Approve (Unlock)** / **Deny** buttons, **Guest Mode** toggle, mini `SSD1306` OLED preview |
| **4** | **Audit**<br>*Cloud Telemetry & Logs* | `AuditLogTable.tsx` | Member 4 | `triggerSource` filter chips (`.shadow-brutal-sm`), `2px`-bordered log table/cards, Refresh & 3D **Export CSV** button |

---

## 7. Subtle Animations (`framer-motion`)

- **Splash Screen:** Scale-in & opacity fade-out exit (`0.35s`, `easeOut`).
- **Screen Transitions:** `AnimatePresence mode="wait"` with subtle `y: 8 -> 0` and opacity fade (`180ms`) between the 4 screens.
- **Navbar Active Indicator:** Shared `layoutId` spring pill across desktop top nav and mobile bottom nav.
- **Status Pulses:** Subtle breathing indicator on live MQTT status, active Forced-Entry banner, and incoming Doorbell prompt (respecting `prefers-reduced-motion`).

---

## 8. Frontend Dependencies

```bash
npm install mqtt @supabase/supabase-js lucide-react framer-motion clsx tailwind-merge
```
