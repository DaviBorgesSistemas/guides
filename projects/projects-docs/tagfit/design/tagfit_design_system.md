---
name: "Tagfit — Tactile NFC Gym Companion"
description: "Tactile, luggage-tag inspired mobile design system for Tagfit, an NFC-first gym companion built for one-handed mid-workout logging."
---

## Overview

Tagfit is a gym companion app where every machine carries a physical NFC tag. Designed for one-handed, mid-workout use on a 375x812 portrait viewport with an iOS-style status bar, the interface feels like a physical NFC tag or gym locker luggage label you can press—never a soft wellness app.

- **Personality:** Energetic, physical, and a bit playful. High-contrast ink outlines, hard offset shadows, and pressable sticker-like surfaces give every tap immediate mechanical feedback.
- **Theme Polarity:** Strictly **Light Mode** on raw-paper and warm off-white surfaces. Never dark mode, no soft blurry shadows, and no glassmorphism.
- **Language:** Brazilian Portuguese (`pt-BR`) for all UI copy, labels, and status messages.
- **Signal Moments:** The signature indigo-to-cyan gradient (`135deg`, `#4559E8` → `#3A8EE6` → `#2BB3E0`) is reserved exclusively for active NFC signal moments: primary CTA buttons, the workout hero card, the center floating NFC button, user avatar badge, active scan ring, and personal-record (PR) set chips.

## Colors

The palette pairs warm paper-like neutrals with crisp `#151B30` ink outlines, a high-energy `#D6FF3A` Volt lime highlight, and a `#4559E8` → `#2BB3E0` NFC signal gradient.

- **Page & Surfaces:** Raw paper `#DCDACF` (with a faint `18px` dot grid in ink at 16% opacity) frames the `#F6F4EE` app surface, `#FFFFFF` cards, `#ECEBE3` subtle fills, and `#CFCCBF` dashed dividers.
- **Ink & Text:** `#151B30` is used for all 2px outlines, hard offset shadows, and primary text. `#6F7590` is used for muted secondary metadata.
- **Signal & Volt:** Indigo-blue `#4559E8` (primary) and cyan `#2BB3E0` (secondary) form the 135deg signal gradient. Volt `#D6FF3A` highlights active navigation, today's date in the week strip, status badges, white-on-gradient action buttons, and section-label markers—always paired with `#151B30` ink text or outline.
- **Semantic, Muscle Groups & HR Zones:** Distinct color-coded tiles and strokes identify muscle groups (Chest, Back, Legs, Shoulders, Arms, Core) and 5 heart-rate zones (Z1–Z5).

```yaml
colors:
  paper: "#DCDACF"
  surface: "#F6F4EE"
  on-surface: "#151B30"
  on-surface-muted: "#6F7590"
  card: "#FFFFFF"
  on-card: "#151B30"
  subtle: "#ECEBE3"
  on-subtle: "#151B30"
  divider: "#CFCCBF"
  ink: "#151B30"
  primary: "#4559E8"
  on-primary: "#FFFFFF"
  signal-mid: "#3A8EE6"
  secondary: "#2BB3E0"
  on-secondary: "#151B30"
  volt: "#D6FF3A"
  on-volt: "#151B30"
  tint: "#E4E7FD"
  on-tint: "#151B30"
  success: "#1FB57A"
  on-success: "#151B30"
  success-bg: "#E3F6EE"
  on-success-bg: "#151B30"
  danger: "#E5487D"
  on-danger: "#151B30"
  danger-bg: "#FDE8EF"
  on-danger-bg: "#151B30"
  warning: "#A36015"
  warning-bg: "#FDF0E0"
  on-warning-bg: "#A15E15"
  info: "#0C7C7D"
  info-bg: "#E0F4F4"
  on-info-bg: "#151B30"
  muscle-chest-bg: "#E8ECFD"
  muscle-chest-stroke: "#4559E8"
  muscle-back-bg: "#E0F4F4"
  muscle-back-stroke: "#0F9FA0"
  muscle-legs-bg: "#E3F6EE"
  muscle-legs-stroke: "#1A9E6B"
  muscle-shoulders-bg: "#FDE8EF"
  muscle-shoulders-stroke: "#E5487D"
  muscle-arms-bg: "#FDF0E0"
  muscle-arms-stroke: "#D97B12"
  muscle-core-bg: "#EEF0F4"
  muscle-core-stroke: "#6B7280"
  hr-z1: "#9AA3B8"
  hr-z2: "#0F9FA0"
  hr-z3: "#1FB57A"
  hr-z4: "#F29A2E"
  hr-z5: "#E5487D"
```

## Typography

Two Google Fonts power the entire system: **Space Grotesk** for expressive, tight-tracked headings and legible mid-workout body copy, and **DM Mono** for uppercase section labels, all numeric readouts (stats, set values `80x12`, weekday dates, ring counters), NFC tag IDs (`NFC:EQ:001`), and thermal workout receipts.

- **Section Labels:** `DM Mono` `11.5px` uppercase with `0.1em` letter-spacing, always preceded by a `10px × 10px` Volt (`#D6FF3A`) square with a `2px` ink (`#151B30`) outline.
- **No Tiny Text:** Minimum functional metadata size is `11px`–`12px` (`10px` reserved strictly for compact monospaced label badges).
- **Icons:** Consistent outline style (`1.8px` stroke, round caps).

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -1px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.4px
  title-sm:
    fontFamily: "Space Grotesk"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: -0.2px
  body-md:
    fontFamily: "Space Grotesk"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Space Grotesk"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0px
  meta-sm:
    fontFamily: "Space Grotesk"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  mono-section:
    fontFamily: "DM Mono"
    fontSize: 11.5px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 1.15px
  mono-stat:
    fontFamily: "DM Mono"
    fontSize: 22px
    fontWeight: 500
    lineHeight: 26px
    letterSpacing: -0.5px
  mono-chip:
    fontFamily: "DM Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
  mono-badge:
    fontFamily: "DM Mono"
    fontSize: 10px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.4px
```

## Layout & Spacing

Built for a `375x812` portrait mobile viewport with generous `20px` side margins (`page-margin`) and `12px` vertical rhythm between cards (`card-gap`). Tap targets are oversized (`>= 44px` height) for sweaty, one-handed gym use.

- **Tag Motif:** The workout hero card and NFC scan card are styled as physical hanging luggage tags: a centered `46x11px` pill-shaped punched slot at the top edge (outlined in `2px` ink, filled with `#DCDACF` / `#F6F4EE`) and a `2px` dashed perforation line separating the tag header from the stats body.
- **Dividers:** Lists inside cards use `1.5px` dashed `#CFCCBF` hairline dividers rather than solid lines.
- **Brand Mark:** A `24%`-radius rounded square filled with the `135deg` signal gradient containing a bold white geometric `"T"` (rounded ends, thick crossbar, short stem) and two thin NFC signal arcs (inner solid, outer `60%` opacity) to the right of the stem. Paired with the `"tagfit"` wordmark (`"tag"` regular `#151B30`, `"fit"` bold `#4559E8`, tight tracking).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  card-gap: 12px
  gutter-md: 16px
  page-margin: 20px
  gutter-lg: 24px
  section: 28px
```

## Elevation & Depth

Hierarchy is purely tactile—created with **2px solid `#151B30` ink outlines** and **hard, un-blurred offset shadows**:

- **Standard Cards, Buttons, Inputs & Floating Nav:** `2px solid #151B30` border + `3px 3px 0 #151B30` hard offset shadow.
- **Small Elements (Chips, Badges, Icon Tiles, Week Strip Days, Segmented Control):** `1.5px`–`2px solid #151B30` border + `2px 2px 0 #151B30` hard offset shadow.
- **Input Focus State:** Hard offset shadow shifts from ink (`#151B30`) to indigo-blue (`2px 2px 0 #4559E8` or `3px 3px 0 #4559E8`).
- **Pressed State:** Interactive elements translate `3px` down-right (`transform: translate(3px, 3px)`) and their offset shadow disappears (`box-shadow: none`), mimicking a physical mechanical key or luggage tag button.
- **Future / Inactive Items:** Future days in the week strip and NFC tag ID chips use a `2px` dashed outline with no shadow.

## Shapes

Crisp, label-like corner radii distinguish structural containers from small metadata tags:

```yaml
rounded:
  badge: 6px
  tile: 10px
  input: 12px
  button: 14px
  card: 16px
  nav: 18px
  full: 9999px
```

## Motion & Micro-interaction

Motion is mechanical, crisp, and immediate—like snapping an NFC tag onto a reader or pressing a tactile switch.

- **Interactive Press:** Instant `80ms` linear/ease-out press down (`translate(3px, 3px)`) with zero bounce.
- **NFC Signal Pulse:** When scanning, the gradient scan ring pulses smoothly; once detected, it locks in with a crisp `180ms` snap.
- **Restraint:** Honor `prefers-reduced-motion` and animate only `transform` and `opacity`.

```yaml
motion:
  press-down:
    duration: 80ms
    delay: 0ms
    timingFunction: ease-out
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  signal-pulse:
    duration: 1400ms
    delay: 0ms
    timingFunction: ease-in-out
```

## Voice & Content Strategy

All UI copy is written in energetic, direct **Brazilian Portuguese (`pt-BR`)**:

- **Tone:** Direct, physical, motivating, never clinical or overly formal (*"Encoste o celular na máquina"*, *"Novo recorde!"*, *"Bora bater essa série"*).
- **Capitalisation:** Sentence case for headings, buttons, and list rows; uppercase `DM Mono` strictly for section labels (`TREINO DE HOJE`, `HISTÓRICO DA MÁQUINA`) and tag IDs (`NFC:EQ:001`).
- **Action Labels:** Short verb phrases naming the outcome (*"Registrar série"*, *"Ler tag NFC"*, *"Finalizar treino"*).
- **Numbers & Units:** `DM Mono` for all weights, reps (`80x12`), dates (`SEX 08`), timers (`01:30`), and NFC identifiers (`NFC:EQ:001`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
