---
name: "Evolift"
description: "Warm, high-contrast mobile design system for Evolift, an offline-first workout logging app built for one-handed mid-workout use."
---

# Evolift — Design System

## Overview

Evolift is a workout logging app for people who train anywhere — at any gym, at home, or outdoors — with no account required and full offline reliability. Because it is used mid-workout, often one-handed with elevated heart rate and sweat, every surface prioritizes immediate legibility, generous tap targets (minimum 48px), and calm visual hierarchy.

The aesthetic is **Soft Warm Minimalism**: airy off-white surfaces, generous rounded corners, subtle warm-tinted elevation instead of heavy borders, and a signature warm orange gradient that energizes primary actions without neon harshness. Light mode is the default; a warm espresso dark variant supports low-light gyms and evening sessions.

## Colors

The palette anchors on a warm alabaster surface (`#faf7f5`) and crisp white cards (`#FFFFFF`) paired with deep espresso ink (`#221712`) for effortless outdoor and gym readability. Energy comes from the signature warm orange gradient (`135deg`, `#e8430c` -> `#f4631a` -> `#ff8a1f`) reserved for primary CTAs, the hero workout card, active chips, and active segmented controls.

- **Brand & Gradient Stops:** `brand-orange` (`#e8430c`), `brand-orange-mid` (`#f4631a`), and `brand-orange-light` (`#ff8a1f`) form the signature `135deg` gradient. `accent-tint` (`#fdeadf`) fills icon tiles, muscle tags, and the active bottom-nav pill.
- **Semantic Status:** `success` (`#1FB57A`) on `success-bg` (`#E3F6EE`) confirms completed sets; `danger` (`#E5487D`) on `danger-bg` (`#FDE8EF`) marks destructive actions; `record-gold` (`#A8780A`) highlights personal records; `rest-teal` (`#0E8C8C`) powers the rest timer.
- **Tonal Companions:** Derived tonal steps (`primary-10` through `primary-95`, `neutral-10` through `neutral-95`) support subtle hover/pressed states and accessible text pairings without altering brand hexes.

```yaml
colors:
  brand-orange: "#e8430c"
  brand-orange-mid: "#f4631a"
  brand-orange-light: "#ff8a1f"
  accent-tint: "#fdeadf"
  success: "#1FB57A"
  success-bg: "#E3F6EE"
  danger: "#E5487D"
  danger-bg: "#FDE8EF"
  record-gold: "#A8780A"
  rest-teal: "#0E8C8C"
  primary-40: "#B12D00"
  primary-90: "#FFDBD1"
  primary-95: "#FFEDE8"
  neutral-10: "#221A15"
  neutral-40: "#685C56"
  neutral-90: "#F0DFD7"
  light:
    surface: "#faf7f5"
    on-surface: "#221712"
    surface-card: "#FFFFFF"
    on-surface-card: "#221712"
    surface-fill: "#f5eeea"
    on-surface-fill: "#221712"
    muted: "#8f827b"
    divider: "#ede4df"
    dashed-border: "#f2c9b3"
    primary: "#B12D00"
    on-primary: "#FFFFFF"
  dark:
    surface: "#171210"
    on-surface: "#fbf4f0"
    surface-card: "#231c19"
    on-surface-card: "#fbf4f0"
    card-border: "#3d312b"
    surface-fill: "#2e2521"
    on-surface-fill: "#fbf4f0"
    muted: "#b3a39a"
    accent: "#ff8a4c"
    primary: "#ff8a4c"
    on-primary: "#221712"
```

## Typography

**Poppins** drives all interface hierarchy, paired with **DM Mono** for rest timers and muscle-group tags. Root screen titles are 26px bold, left-aligned with tight letter-spacing; section labels are 16px semibold; body copy is 14px medium; metadata stays at 11–12px muted.

All workout numbers (weights, reps, volume, streaks) use `font-variant-numeric: tabular-nums` with semibold weight so columns never jitter while logging sets. The wordmark **"evolift"** is always lowercase, Poppins Bold Italic. Icons are outline-style with `1.8px` stroke width and round caps (`stroke-linecap="round" stroke-linejoin="round"`).

```yaml
typography:
  display-lg:
    fontFamily: "Poppins"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.75px
    fontFeature: "tnum"
  display-lg-mobile:
    fontFamily: "Poppins"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.5px
    fontFeature: "tnum"
  headline-lg:
    fontFamily: "Poppins"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.5px
  title-md:
    fontFamily: "Poppins"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Poppins"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Poppins"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Poppins"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
  label-xs:
    fontFamily: "Poppins"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.1px
  mono-lg:
    fontFamily: "DM Mono"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 32px
    letterSpacing: -0.5px
    fontFeature: "tnum"
  mono-sm:
    fontFamily: "DM Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

Designed for **375x812 portrait mobile** with a fluid single-column layout anchored to **20px side margins** and **12px vertical gaps between cards**. Interactive targets (buttons, set rows, bottom-nav items, chips) maintain at least **44–48px** height for reliable one-handed thumb reach mid-set.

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

Hierarchy relies on **tonal surface layering and soft warm-tinted ambient shadows** rather than heavy outlines:

- **Light mode:** Cards float on `#faf7f5` using `#FFFFFF` fill and a diffused warm shadow (`0 6px 20px -4px rgba(34, 23, 18, 0.06)`). Primary gradient buttons and the hero card carry a soft warm orange glow (`0 8px 20px -4px rgba(232, 67, 12, 0.28)`). Secondary white pills use a subtle lift (`0 4px 12px rgba(34, 23, 18, 0.06)`).
- **Dark mode:** Shadows give way to subtle `1px` borders (`#3d312b`) on `#231c19` cards over `#171210` surface.
- **Bottom sheets:** Float above a dimmed backdrop (`rgba(34, 23, 18, 0.4)`) with `#faf7f5` surface and a centered grab handle.
- **No neon glows, no heavy borders.** Dashed borders (`1.5px dashed #f2c9b3`) are reserved exclusively for empty/add-exercise slots.

## Shapes

Generous, friendly radii unify every surface:

- **Hero card:** `28px`
- **Floating bottom nav:** `26px`
- **Standard cards:** `22px`
- **Inputs & numeric steppers:** `16px`
- **Bottom sheets:** `30px` top-left and top-right radius
- **Buttons, chips & segmented pills:** `9999px` (fully rounded)
- **Logo mark:** Rounded square (`14px`–`18px` depending on scale) housing three flat, geometric, forward-slanted white parallelograms stacked to form a stylized `E` with a shorter middle bar and sharp corners.

```yaml
rounded:
  sm: 8px
  DEFAULT: 16px
  md: 16px
  lg: 22px
  xl: 26px
  2xl: 28px
  sheet: 30px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and tactile without distracting mid-workout:

- **Tap & toggle feedback:** `100ms` fast response with subtle scale (`0.97` on press) for set checkmarks, chips, and buttons.
- **Segmented control & pill transitions:** `180ms` smooth ease-out slide.
- **Bottom sheet entrance:** `260ms` decelerating curve (`cubic-bezier(0.2, 0, 0, 1)`); exit in `180ms`.
- **Restraint:** No decorative looping animations. Respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  pill-switch:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 260ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

All UI copy is in **Brazilian Portuguese**, written for clarity under physical fatigue:

- **Tone:** Encouraging, direct, and grounded — never loud or gimmicky. Example: *"Bora treinar"*, *"Registrar série"*, *"Novo recorde pessoal!"*.
- **Capitalisation:** Sentence case across titles, buttons, chips, and navigation labels (*"Meu treino"*, *"Exercícios"*, *"Estatísticas"*, *"Perfil"*).
- **Terminology:** Use consistent Portuguese training terms: *Série* (set), *Repetições / Reps*, *Carga* (weight in `kg`), *Descanso* (rest timer), *Recorde* (PR).
- **Action Labels:** Verb-first where action is taken (*"Iniciar treino"*, *"Adicionar exercício"*, *"Finalizar"*); concise nouns for navigation and filters.
- **Numbers & Units:** Tabular figures everywhere (`72,5 kg`, `01:30`, `12 reps`).

## Brand Mark & Logo

The Evolift mark sits inside a rounded square filled with the signature `135deg` orange gradient (`#e8430c` -> `#f4631a` -> `#ff8a1f`). Inside, three solid white forward-slanted parallelograms stack vertically to form a stylized letter **E**, with the middle bar noticeably shorter than the top and bottom bars. All bar corners are sharp and geometric. Paired beside the mark, the wordmark **"evolift"** is set in lowercase **Poppins Bold Italic**.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Drawer** → `@components/drawer.html` — `drawer-left`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
