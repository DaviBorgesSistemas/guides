---
name: "Vistoria — Engenharia Diagnóstica"
description: "Mobile-first light design system for Fidelix & Cavalcante's field building-pathology inspection app, built for one-handed outdoor legibility and offline reliability."
---

## Overview

**Vistoria** is the field inspection instrument for engineers and architects at **Fidelix & Cavalcante, Engenharia Diagnóstica**. The interface conveys calm, technical authority—precise like a calibrated diagnostic tool, yet approachable and effortless to operate with one hand while walking a job site in bright sunlight and without internet connectivity.

The visual language pairs a **Corporate / Modern** mobile structure with **soft, elevated surfaces**: a cool light-gray canvas (`#F5F6F8`), crisp white rounded cards with subtle navy-tinted shadows, generous touch targets (minimum 52px primary actions), and a disciplined **Navy (`#0C2543`) & Gold (`#E3B714`)** brand identity. Never neon, never dark mode, and never cluttered with heavy borders. All UI copy is in **Brazilian Portuguese**.

## Colors

The color architecture separates brand identity from semantic field diagnostics so inspectors never confuse brand accents with pathology severity or sync status.

- **Brand Navy (`#0C2543`)**: Primary actions, header bands, active navigation states, and primary ink. Guarantees maximum contrast in direct sunlight.
- **Brand Gold (`#E3B714`)**: Reserved for high-value focal accents—the raised center capture button icon, active indicators, annotated photo dots, and small badges. When gold text or icons appear on light surfaces, use **`gold-on-light` (`#8A6A00`)** to preserve WCAG AA legibility.
- **Surfaces & Neutrals**: Cool gray page canvas (`#F5F6F8`), pure white cards (`#FFFFFF`), soft icon-tile backgrounds (`#EEF1F6`), hairline dividers (`#DCE1E8`), and muted slate metadata (`#5A6B80`).
- **Severity (Semantic)**: Strictly outside the brand palette—**Leve** (`#1F8A55`), **Moderada** (`#B26B00`), and **Grave** (`#C2382B`), each paired with a 12% tint container (`#E3F2EA`, `#F8EBD6`, `#F9E3E0`) for chips.
- **Sync States**: **Sincronizado** (`#1F8A55`), **Pendente** (`#B26B00`), **Offline** (`#5A6B80`), and **Erro** (`#C2382B`).

```yaml
colors:
  brand-navy: "#0C2543"
  brand-gold: "#E3B714"
  gold-on-light: "#8A6A00"
  accent: "#E3B714"
  on-accent: "#0C2543"
  divider: "#DCE1E8"
  surface-tile: "#EEF1F6"
  success: "#1F8A55"
  on-success: "#0B0B0B"
  success-container: "#E3F2EA"
  on-success-container: "#145A37"
  warning: "#B26B00"
  on-warning: "#101010"
  warning-container: "#F8EBD6"
  on-warning-container: "#6B3F00"
  error: "#C2382B"
  on-error: "#FFFFFF"
  error-container: "#F9E3E0"
  on-error-container: "#7A1E15"
  offline: "#5A6B80"
  offline-container: "#EEF1F6"
  light:
    primary: "#0C2543"
    on-primary: "#FFFFFF"
    primary-container: "#EBF1FF"
    on-primary-container: "#0C2543"
    secondary: "#E3B714"
    on-secondary: "#0C2543"
    secondary-container: "#FFEFCC"
    on-secondary-container: "#574500"
    background: "#F5F6F8"
    on-background: "#0C2543"
    surface: "#FFFFFF"
    on-surface: "#0C2543"
    on-surface-muted: "#5A6B80"
    outline: "#DCE1E8"
```

## Typography

A three-family typographic system balances editorial authority, field legibility, and technical micro-labeling:

- **Source Serif 4** (`headline`, `display`): Large screen titles (`26px–28px`, semibold) and key inspection metrics.
- **Inter** (`body`): Body copy (`14px–15px`, medium), form inputs, list titles, and button labels. **Minimum `14px` for anything the user must read in the field.**
- **Montserrat** (`label`): Small uppercase category labels, status chips, and severity badges (`10px–11px`, semibold, `+0.06em` letter-spacing).

Icons use an outline style with `1.8px` stroke weight and rounded caps, tailored to construction and building pathology (crack, droplet, ruler, camera, map pin).

```yaml
typography:
  display-lg:
    fontFamily: "Source Serif 4"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.3px
  headline-lg:
    fontFamily: "Source Serif 4"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Source Serif 4"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
  body-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 22px
  body-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  button-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
  label-md:
    fontFamily: "Montserrat"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.66px
  label-sm:
    fontFamily: "Montserrat"
    fontSize: 10px
    fontWeight: 600
    lineHeight: 12px
    letterSpacing: 0.6px
```

## Layout & Spacing

Designed for **Portrait `375×812`** mobile viewports with an iOS-style status bar and generous thumb-zone ergonomics for one-handed operation.

- **Page Margins**: `20px` horizontal side margins.
- **Card Rhythm**: `12px` vertical gap between stacked cards; `16px` internal card padding.
- **Bottom Clearance**: Leave `108px` bottom padding on scrollable views so content clears the floating bottom navigation bar and raised center capture button.
- **Touch Targets**: Primary buttons have a minimum height of `52px`; list rows and segmented severity tiles are at least `56px` tall.

```yaml
spacing:
  xs: 4px
  sm: 8px
  card-gap: 12px
  md: 16px
  page-margin: 20px
  lg: 24px
  xl: 32px
  nav-clearance: 108px
```

## Elevation & Depth

Hierarchy is established through **soft, navy-tinted ambient shadows** on pure white cards resting on the `#F5F6F8` canvas, paired with hairline `#DCE1E8` dividers inside list cards—never heavy borders.

- **Card Elevation**: `0 4px 14px -6px rgba(12, 37, 67, 0.18)` on `#FFFFFF` surfaces.
- **Floating Bottom Nav**: `0 8px 24px -6px rgba(12, 37, 67, 0.22)` on a `#FFFFFF` bar with `24px` corner radius.
- **Raised Center Action**: `58px` `#0C2543` circle with a crisp `5px` `#FFFFFF` ring and `#E3B714` `+` icon, lifted slightly above the floating nav bar.
- **Inputs**: Flat `#FFFFFF` with `1.5px solid #DCE1E8` resting border, transitioning to `2px solid #0C2543` on focus.

## Shapes

The shape language blends technical precision with modern approachability:

- **Cards**: `16px` radius (`rounded-lg`).
- **Floating Bottom Nav**: `24px` radius (`rounded-xl`).
- **Icon Tiles & Photo Thumbnails**: `12px` radius (`rounded-md`); thumbnails are `64×64px` squares with a gold indicator dot (`#E3B714`) when annotated.
- **Form Inputs**: `10px` radius (`rounded`).
- **Buttons, Chips & Sync Badges**: Full pill (`9999px`, `rounded-full`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, immediate, and functional—built for rapid field entry without distracting delays.

- **Tap & State Feedback**: `100ms` `ease-out` for button presses, severity tile selection, and input focus rings.
- **Sheet & Modal Transitions**: `240ms` `cubic-bezier(0.2, 0, 0, 1)` on enter; `160ms` `cubic-bezier(0.3, 0, 1, 1)` on exit.
- **Restraint**: Respect `prefers-reduced-motion`; never animate layout-shifting properties or use decorative loops. Sync indicators update cleanly without jitter.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

All interface copy is written in **Brazilian Portuguese** with a **technical, trustworthy, and efficient** tone—like a precise field instrument, never chatty or consumer-casual.

- **Capitalisation**: Sentence case for titles, buttons, and list items (*"Novo apontamento"*, *"Laudo em revisão"*). Uppercase `Montserrat` strictly for short `10px–11px` severity/category chips (*"LEVE"*, *"MODERADA"*, *"GRAVE"*).
- **Terminology**: Use consistent building-pathology terms: *Vistoria* (inspection), *Apontamento* (finding), *Patologia* (pathology), *Laudo* (technical report), *Pavimento* / *Ambiente* (floor / room).
- **Action Labels**: Direct verb + object (*"Registrar apontamento"*, *"Fotografar patologia"*, *"Sincronizar agora"*).
- **Offline & Error Copy**: State status plainly with next action (*"Modo offline — 3 apontamentos salvos no aparelho"*).
- **Units & Formatting**: Metric units with comma decimals (`0,35 mm`, `2,40 m`), 24-hour time (`14:30`), and `DD/MM/AAAA` dates.

## Brand Identity & Logo

- **Full Logo**: Use the attached **Fidelix & Cavalcante / Engenharia Diagnóstica** logo image (gold diamond mark above wordmark on transparent background) on `#0C2543` navy surfaces; never redraw, recolor, or restyle it.
- **Compact Mark**: In top bars or app icons, use only the attached gold diamond symbol. When no image asset is attached, render a rounded-square `#0C2543` mark with a `#E3B714` `"FC"` monogram placeholder.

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
