---
name: "Tagfit — Tactile NFC Gym Companion"
description: "Tactile, luggage-tag-inspired mobile design system for Tagfit, an NFC-enabled gym companion app built for one-handed mid-workout use."
---

## Overview

Tagfit is a mobile gym companion where every machine carries an NFC tag. The user taps their phone on a machine, identifies the equipment, views history and suggested load, and logs sets mid-workout with one hand.

The visual language is **Tactile / Physical**: it feels like a physical NFC luggage tag or gym locker label you can press—never a soft wellness app. Surfaces sit on raw paper (`#DCDACF`) with a faint 18px dot grid in ink at 16% opacity. Every card, button, input, chip, and navigation bar has a chunky `2px` solid ink outline (`#151B30`) and a crisp, un-blurred hard offset shadow. An indigo-to-cyan signal gradient is reserved strictly for active NFC and workout signal moments, paired with a sharp electric-lime highlight ("volt", `#D6FF3A`).

**Strict Constraints (Never Violate):**
- **Never dark mode.** Always render on light paper and cream surfaces.
- **No soft blurry shadows.** All elevation uses hard, un-blurred offset shadows in solid ink (`3px 3px 0 #151B30` for cards/buttons; `2px 2px 0 #151B30` for small elements).
- **No glassmorphism.** No backdrop blurs or frosted translucent cards.
- **No tiny text or cramped tap targets.** Built for mid-workout, one-handed portrait (`375x812`) use with an iOS-style status bar, generous `20px` side margins, and high-contrast ink-on-cream legibility.
- **Language:** All UI copy, labels, and sample data are in **Brazilian Portuguese**.

### Brand Mark & Wordmark

- **App Icon:** A rounded-square (`24%` border radius) filled with the signature `135deg` signal gradient (`#4559E8` -> `#3A8EE6` -> `#2BB3E0`). Inside sits a bold white geometric `"T"` with fully rounded ends (thick crossbar, short stem) and two thin NFC signal arcs (inner arc solid white, outer arc `60%` opacity white) to the right of the stem.
- **Wordmark:** `"tagfit"` in **Space Grotesk** with tight letter-spacing (`-0.035em`): `"tag"` in regular ink (`#151B30`), `"fit"` in bold primary indigo (`#4559E8`).
- **Placement:** Splash and login screens place the app icon directly on the signal gradient; in-app headers place the app icon at `28px` beside the `"tagfit"` wordmark.

## Colors

All colors operate in a single high-contrast light mode. Ink (`#151B30`) serves simultaneously as primary text, all `2px` structural outlines, and all hard offset shadows. Volt (`#D6FF3A`) is always paired with ink text or an ink outline. The signal gradient (`linear-gradient(135deg, #4559E8 0%, #3A8EE6 50%, #2BB3E0 100%)`) is reserved for NFC scan rings, primary CTAs, the workout hero card, the raised center NFC nav button, and user avatars.

```yaml
colors:
  page-bg: "#DCDACF"
  surface: "#F6F4EE"
  on-surface: "#151B30"
  card: "#FFFFFF"
  on-card: "#151B30"
  subtle: "#ECEBE3"
  divider: "#CFCCBF"
  ink: "#151B30"
  muted: "#6F7590"
  primary: "#4559E8"
  on-primary: "#FFFFFF"
  secondary: "#2BB3E0"
  signal-mid: "#3A8EE6"
  volt: "#D6FF3A"
  on-volt: "#151B30"
  tint: "#E4E7FD"
  success: "#167F56"
  success-bg: "#E3F6EE"
  danger: "#C43D6B"
  danger-bg: "#FDE8EF"
  warning: "#A36015"
  warning-bg: "#FDF0E0"
  info: "#0C7C7D"
  info-bg: "#E0F4F4"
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

**Space Grotesk** handles all interface headlines, body copy, and button labels. **DM Mono** handles all numeric data (stats, set values like `80x12`, weekday dates, ring counters), NFC tag IDs (e.g., `NFC:EQ:001`), thermal receipt copy, and uppercase section labels.

- **Section Labels:** Rendered in `DM Mono` `11.5px`, uppercase, `0.1em` letter-spacing, preceded by a `10px × 10px` volt (`#D6FF3A`) square with a `2px` solid ink outline.
- **Icons:** Consistent `1.8px` stroke weight with round caps (`stroke-linecap="round" stroke-linejoin="round"`).

```yaml
typography:
  display-title:
    fontFamily: "Space Grotesk"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -1.05px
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
  label-md:
    fontFamily: "Space Grotesk"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0px
  meta-sm:
    fontFamily: "Space Grotesk"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  section-label:
    fontFamily: "DM Mono"
    fontSize: 11.5px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 1.15px
  mono-lg:
    fontFamily: "DM Mono"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.5px
  mono-md:
    fontFamily: "DM Mono"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "DM Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  chip-mono:
    fontFamily: "DM Mono"
    fontSize: 10px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.4px
```

## Layout & Spacing

Designed for **375x812 portrait mobile** with an iOS-style status bar at the top and a floating bottom navigation bar anchored above the home indicator.

- **Page Background:** Raw paper (`#DCDACF`) with a subtle `18px` dot grid in ink (`#151B30`) at `16%` opacity (`radial-gradient(rgba(21,27,48,0.16) 1px, transparent 1px)` at `18px 18px`). The app canvas sits on `#F6F4EE`.
- **Margins & Rhythm:** Generous `20px` horizontal page margins and `12px` vertical spacing between stacked cards.
- **Dividers:** Lists and tag-card perforations use dashed `2px` or hairline `#CFCCBF` dividers—never solid hairlines.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 20px
  section: 24px
  page-margin: 20px
```

## Elevation & Depth

Elevation is strictly physical and graphic, never atmospheric:
- **Chunky Outlines:** Every card, button, input, chip, and nav bar has a `2px solid #151B30` border (`1.5px` on compact rectangular chips/badges).
- **Hard Offset Shadows:** Standard interactive/containment surfaces use `3px 3px 0 #151B30`. Small elements (chips, week-strip day cards, segmented controls, inputs) use `2px 2px 0 #151B30`. Future week-strip days use a dashed outline with no shadow.
- **Focus State:** Focused inputs shift their hard offset shadow from ink to primary indigo-blue (`2px 2px 0 #4559E8` or `3px 3px 0 #4559E8`).
- **Tag Motif:** Workout hero cards and NFC scan cards mimic a physical hanging luggage tag: a centered `46px × 11px` pill-shaped outlined slot (`#F6F4EE` or `#DCDACF` fill with `2px` ink border) near the top edge, and a `2px` dashed perforation line separating the header from stats.

## Shapes

Corners are crisp and sticker-like, scaled to element size so nested tiles and chips sit cleanly inside `16px` cards.

```yaml
rounded:
  chip: 6px
  tile: 10px
  input: 12px
  button: 14px
  card: 16px
  nav: 18px
  full: 9999px
```

## Motion & Micro-interaction

Motion mimics pressing a physical sticker or mechanical switch.
- **Pressed State:** On active press, buttons, cards, and chips translate `3px` down and `3px` right (`translate(3px, 3px)`), while their `3px 3px 0 #151B30` shadow collapses to `0px 0px 0 #151B30` (`2px` for small elements).
- **Restraint:** Transitions are snappy (`80ms–120ms`). Nothing bounces softly or floats idly.

```yaml
motion:
  press:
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
```

## Voice & Content Strategy

- **Language:** Brazilian Portuguese (`pt-BR`) for every label, button, status, and example.
- **Tone:** Energetic, physical, and slightly playful—like a gym locker tag or training logbook, never clinical or overly soft.
- **Capitalisation:** Sentence case for headings, list rows, and buttons (`"Registrar série"`, `"Treino de hoje"`). Uppercase `DM Mono` for section labels (`"PRÓXIMO EXERCÍCIO"`), tag IDs (`"NFC:EQ:001"`), and status badges (`"ATIVO"`, `"NOVO PR"`).
- **Numbers & Sets:** Always rendered in `DM Mono` with compact notation (`80x12`, `3 séries`, `01:45`, `12/05`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
