---
name: "Beatspan"
description: "Dark-only nightclub-neon mobile design system for Beatspan, a Brazilian gospel music party card game."
---

# Beatspan — Mobile Design System

## Overview

Beatspan is a Brazilian gospel music party card game played by groups around a table, often at night, with a single Android phone passed from hand to hand. Physical cards feature a QR code on the back; players scan the code with the app, listen to the song, and place the card on a physical timeline by guessing the release year. Scoring and the timeline happen on the table—the app focuses strictly on scanning and playback.

The visual identity is **dark-only, nightclub-neon, clean, and welcoming**. A near-black violet canvas (`#08050D`) lets soft colored glows, large centered headlines, and vibrant violet-to-pink-to-orange gradients pop without eye strain in dim rooms. Every screen keeps elements minimal and readable at a glance, with generous 56px pill touch targets and one clear primary action anchored at the bottom. There is **no light mode** and **no bottom navigation bar**.

### Brand & Logo Rules
- **App Icon / Mark:** Bold rounded letter **"B"** with a Latin cross cut out of its counter, preceded on the left by three rounded vertical equalizer bars of increasing height (the bars hug the B and the tallest bar wraps its stem). Filled with a diagonal gradient from violet `#6C2BFF` (top) to pink `#E84BC7` (middle) to orange `#FF8A1F` (bottom).
- **Wordmark:** **"BEATSPAN"** in white — wide, squared, geometric uppercase with thin outline-like strokes (Orbitron-inspired, very wide letter spacing), where both letters **"A"** are replaced by small faceted crystal triangles (the first dark violet, the second burnt orange).
- **Tagline:** **"MUSIC. FAITH. CONNECT."** in widely spaced uppercase with a violet → pink → coral gradient.
- **UI Language:** All interface copy, labels, and feedback messages are in **Brazilian Portuguese (`pt-BR`)**.

---

## Colors

The palette is strictly dark-mode, anchored on a near-black violet background (`#08050D`) and deep plum card surfaces (`#110B1A`). Vibrant neon gradients carry primary actions, selected states, and brand moments, while cyan (`#2CCBF5`) and soft pink (`#FFB0CB`) provide crisp secondary accents.

### Gradients (CSS Tokens)
- **Primary Gradient** (main buttons, selected states, switch ON track): `linear-gradient(90deg, #6C2BFF 0%, #FF469E 100%)`
- **Play Now Gradient** (home screen CTA only): `linear-gradient(90deg, #6C2BFF 0%, #FF7A1A 100%)`
- **Brand / Loading / Preview-Unavailable Diagonal Gradient:** `linear-gradient(135deg, #6C2BFF 0%, #E84BC7 50%, #FF8A3D 100%)`
- **Error Gradient:** `linear-gradient(90deg, #FF1B8D 0%, #FF5A1B 100%)`
- **Offline Screen Diagonal Gradient:** `linear-gradient(135deg, #FF1B8D 0%, #FF8A00 100%)`
- **Logo Mark Diagonal Gradient:** `linear-gradient(135deg, #6C2BFF 0%, #E84BC7 50%, #FF8A1F 100%)`

### Full-Screen Gradient Exceptions
Two screens break away from the `#08050D` dark canvas:
1. **Offline Screen:** Full-screen diagonal gradient (`#FF1B8D` → `#FF8A00`).
2. **Preview Unavailable Error Screen:** Full-screen diagonal brand gradient (`#6C2BFF` top-left → `#E84BC7` middle → `#FF8A3D` bottom-right) with a white pill button and `#6C2BFF` label.

### Special Usage Rules
- **Spotify Green (`#1DB954`):** Reserved exclusively for Spotify account connection elements.
- **Inline Links (`#FFC850`):** Always underlined.
- **Preview Badge (`#06B6D4`):** Used for audio preview status pills.

```yaml
colors:
  bg-base: "#08050D"
  bg-splash: "#1A1024"
  card-surface: "#110B1A"
  camera-black: "#000000"
  brand-violet: "#6C2BFF"
  brand-pink: "#FF469E"
  brand-magenta: "#E84BC7"
  brand-coral: "#FF8A3D"
  brand-orange: "#FF8A1F"
  play-orange: "#FF7A1A"
  accent-pink: "#FF1B8D"
  soft-pink: "#FFB0CB"
  lavender: "#CDBDFF"
  cyan: "#2CCBF5"
  preview-cyan: "#06B6D4"
  link-gold: "#FFC850"
  spotify-green: "#1DB954"
  error-red: "#E32636"
  error-orange: "#FF5A1B"
  offline-orange: "#FF8A00"
  text-primary: "#F8F7FC"
  text-muted: "#A9A2B5"
  primary-10: "#20005F"
  primary-20: "#370096"
  primary-80: "#CDBDFF"
  secondary-20: "#640037"
  secondary-80: "#FFB0CB"
  tertiary-20: "#003543"
  tertiary-80: "#49D6FF"
  neutral-10: "#1E1A23"
  neutral-20: "#332E39"
  neutral-30: "#4A4550"
  dark:
    primary: "#6C2BFF"
    on-primary: "#F8F7FC"
    primary-container: "#370096"
    on-primary-container: "#E8DEFF"
    secondary: "#CDBDFF"
    on-secondary: "#20005F"
    surface: "#08050D"
    on-surface: "#F8F7FC"
    surface-container: "#110B1A"
    surface-container-high: "#1A1024"
    on-surface-variant: "#A9A2B5"
    outline: "#4A4550"
    error: "#E32636"
    on-error: "#FFFFFF"
```

---

## Typography

**Montserrat** is the unified UI typeface across all screens, leveraging weight contrast (Regular `400` through Black `900`) and uppercase tracking to create immediate hierarchy in low-light party environments. **Source Code Pro** is available as a monospace companion for technical or QR metadata if needed.

- **Screen Headlines:** `22px–32px`, ExtraBold (`800`) or Black (`900`), uppercase and centered.
- **Section Titles:** `20px–24px`, Bold (`700`).
- **Body Copy:** `14px–18px`, Regular (`400`), line-height `1.5`. Secondary text uses `70%` white opacity or `#A9A2B5`.
- **Button Labels:** `14px`, Black (`900`), uppercase with generous letter spacing.
- **Icons:** Material Symbols Rounded, rendered in white (`#F8F7FC`) or cyan (`#2CCBF5`).

Icons: Material Symbols Rounded

```yaml
typography:
  headline-lg:
    fontFamily: "Montserrat"
    fontSize: 32px
    fontWeight: 900
    lineHeight: 38px
    letterSpacing: 0.5px
  headline-md:
    fontFamily: "Montserrat"
    fontSize: 24px
    fontWeight: 800
    lineHeight: 30px
    letterSpacing: 0.25px
  headline-sm:
    fontFamily: "Montserrat"
    fontSize: 22px
    fontWeight: 800
    lineHeight: 28px
    letterSpacing: 0.25px
  title-lg:
    fontFamily: "Montserrat"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: 0px
  title-md:
    fontFamily: "Montserrat"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Montserrat"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 27px
    letterSpacing: 0px
  body-md:
    fontFamily: "Montserrat"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Montserrat"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Montserrat"
    fontSize: 14px
    fontWeight: 900
    lineHeight: 18px
    letterSpacing: 1.2px
  label-md:
    fontFamily: "Montserrat"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 1.5px
  label-sm:
    fontFamily: "Montserrat"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 1px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.5px
```

---

## Layout & Spacing

Designed specifically for **Android portrait (`375x812`)** in a single-column centered flow. Side margins stay between **16px and 24px**. Screens avoid dense grids, multi-tab bars, or bottom navigation bars so players can pass the phone around effortlessly.

- **Top Header Strip:** Round 44px header buttons (`back` with thin lavender outline and arrow; `close` with 8% white fill and X) sit inside a slightly lighter dark strip at the top of the screen (`#110B1A` or `rgba(255,255,255,0.04)`).
- **Bottom Action Zone:** One clear 56px pill primary action anchored at the bottom with safe padding.
- **Spacing Scale:** Built on a 4px/8px grid.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  gutter: 16px
  margin-sm: 16px
  margin-lg: 24px
  xl: 32px
  section: 48px
  button-height: 56px
  header-btn: 44px
```

---

## Elevation & Depth

Depth is achieved through **ambient neon glows**, **hairline translucent borders**, and **deep black shadows** rather than light-mode drop shadows:

- **Standard & Option Cards:** `#110B1A` fill with a `1px solid rgba(255, 255, 255, 0.15)` border. Selected option cards switch to a `1px` gradient border (`#6C2BFF` → `#FF469E`).
- **Form & Player Cards:** Elevated with a deep black shadow (`0 16px 40px rgba(0, 0, 0, 0.75)`).
- **Hero Icons:** Sit inside a circular container with a `2px solid #FF469E` ring and a soft pink neon glow (`0 0 24px rgba(255, 70, 158, 0.45)`).
- **Ambient Backdrop Glows:** Soft radial violet (`rgba(108, 43, 255, 0.25)`) and pink (`rgba(255, 70, 158, 0.20)`) blurs behind hero elements.

---

## Shapes

Generous pill curves for interactive controls paired with crisp `12px–32px` rounded containers:

- **Primary & Secondary Buttons:** `56px` tall full pills (`28px` / `9999px` radius).
- **Standard Cards, Selectable Option Cards & Text Fields:** `12px` radius.
- **Form Cards:** `16px` radius.
- **Player Cards:** `32px` radius.
- **Header Buttons, Switches & Hero Icon Rings:** `9999px` full circles/pills.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  pill: 28px
  xl: 32px
  full: 9999px
```

---

## Motion & Micro-interaction

Motion feels snappy, musical, and tactile without distracting players during a fast-paced party round:

- **Interactive Press:** Immediate scale/opacity feedback (`120ms`) on 56px pill buttons and 44px header controls.
- **Surface Transitions:** Smooth deceleration (`250ms`) when opening modals, accordions, or player cards.
- **Loading Ring:** Continuous `72px` spinning ring with the brand gradient (`#6C2BFF` → `#E84BC7` → `#FF8A3D`) paired with a spaced uppercase caption below.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
  spinner-loop:
    duration: 1000ms
    delay: 0ms
    timingFunction: linear
```

---

## Voice & Content Strategy

All UI text is written in **Brazilian Portuguese (`pt-BR`)** with an energetic, welcoming, and direct tone suited for friends and church/youth groups playing together:

- **Tone of Voice:** Warm, upbeat, and effortless to read in a dim room (e.g., *"Aponte a câmera para o QR Code"*, *"Qual é o ano desta música?"*).
- **Capitalisation:** Screen headlines and primary pill button labels use **ALL CAPS** for instant scannability; body copy and settings descriptions use **sentence case**.
- **Action Labels:** Short verb-first phrases (*"JOGAR AGORA"*, *"ESCANEAR CARTA"*, *"TENTAR NOVAMENTE"*).
- **Error & Empty States:** Direct, reassuring, and always paired with a clear recovery button (e.g., *"Sem conexão"* with *"TENTAR NOVAMENTE"*).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Loading** → `@components/loading.html` — `loading-linear`, `loading-linear-2`, `loading-circular`, `loading-circular-2`, `loading-meter`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
