---
name: "Evolift"
description: "Soft, warm-orange mobile fitness design system built for one-handed, offline mid-workout logging in Brazilian Portuguese."
---

## Overview

**Evolift** is a mobile-first workout logging design system crafted for people who train anywhere—commercial gyms, home setups, or outdoors—with zero account friction and full offline reliability. Because it is used mid-workout between sets, often with one hand and elevated heart rate, every interface decision prioritizes generous tap targets, effortless thumb reach, immediate visual contrast, and large, scannable numbers.

The aesthetic is **soft, airy, and warm-tactile**: a cream-tinted canvas (`#faf7f5`), crisp white elevated cards with generous rounded corners and warm ambient shadows, and a signature warm orange gradient (`135deg`, `#e8430c` → `#f4631a` → `#ff8a1f`) that brings energy without harsh neon or heavy borders. Light mode is the default experience; a deliberate dark variant (`#171210` surface, `#231c19` cards) supports low-light training environments.

### Brand Mark & Wordmark

- **Logo Mark:** A white geometric monogram centered inside a rounded square (`22px`–`28px` radius depending on size) filled with the signature `135deg` orange gradient (`#e8430c` → `#f4631a` → `#ff8a1f`). The mark consists of three solid, forward-leaning slanted parallelogram bars stacked vertically to form a stylized letter **E**, with the middle bar noticeably shorter than the top and bottom bars. Flat, geometric, sharp corners.
- **Wordmark:** `evolift` in lowercase **Poppins Bold Italic** (`700`, italic, tight tracking `-0.03em`).

## Colors

Evolift pairs warm off-white surfaces with high-contrast espresso-brown ink (`#221712`) and an energetic warm-orange accent family. Color is never the sole indicator of state—status tones are always paired with clear Brazilian Portuguese labels, icons, or container fills.

- **Signature Gradient:** `linear-gradient(135deg, #e8430c 0%, #f4631a 50%, #ff8a1f 100%)` — reserved for primary CTA buttons, the active workout hero card, active filter chips, active segmented control pills, and the Evolift app icon background.
- **Semantic Status:** Success (`#1FB57A` on `#E3F6EE`), Danger/Destructive (`#E5487D` on `#FDE8EF`), Personal Record Gold (`#A8780A`), and Rest Timer Teal (`#0E8C8C`).

```yaml
colors:
  accent-orange: "#e8430c"
  gradient-mid: "#f4631a"
  secondary-orange: "#ff8a1f"
  accent-tint: "#fdeadf"
  success: "#1FB57A"
  success-bg: "#E3F6EE"
  danger: "#E5487D"
  danger-bg: "#FDE8EF"
  record-gold: "#A8780A"
  rest-teal: "#0E8C8C"
  light:
    primary: "#b83205"
    on-primary: "#FFFFFF"
    surface: "#faf7f5"
    surface-card: "#FFFFFF"
    surface-subtle: "#f5eeea"
    divider: "#ede4df"
    dashed-border: "#f2c9b3"
    on-surface: "#221712"
    muted: "#8f827b"
  dark:
    primary: "#ff8a4c"
    on-primary: "#171210"
    surface: "#171210"
    surface-card: "#231c19"
    surface-subtle: "#2e2521"
    border: "#3d312b"
    on-surface: "#fbf4f0"
    muted: "#b3a39a"
```

## Typography

**Poppins** handles all UI headings, labels, body copy, and numeric workout metrics, paired with **DM Mono** for countdown timers and compact muscle-group tags.

- **Root Screen Titles:** `26px` Bold (`700`), left-aligned, tight letter-spacing (`-0.6px`).
- **Numeric Discipline:** All weight, rep, volume, and set numbers use `font-variant-numeric: tabular-nums` (`fontFeature: "tnum"`) in Semibold (`600`) so digits align cleanly as sets are logged.
- **Timers & Tags:** `DM Mono` (`500`) keeps rest countdowns steady without horizontal jitter and gives muscle-group pills a crisp, technical badge feel.

```yaml
typography:
  display-num:
    fontFamily: "Poppins"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.6px
    fontFeature: "tnum"
  headline-lg:
    fontFamily: "Poppins"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.6px
  title-md:
    fontFamily: "Poppins"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.2px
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
    fontFeature: "tnum"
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
    fontSize: 22px
    fontWeight: 500
    lineHeight: 26px
    letterSpacing: -0.4px
  mono-sm:
    fontFamily: "DM Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.4px
```

## Layout & Spacing

Designed specifically for **375×812 portrait** mobile viewports and one-handed mid-workout operation:

- **Screen Margins & Rhythm:** `20px` horizontal page margins, `12px` vertical gap between stacked cards, and `20px`–`24px` between distinct sections.
- **Tap Targets:** All interactive controls (set completion toggles, stepper buttons, bottom nav items, chips) maintain a minimum `44px × 44px` hit area, with primary actions at `52px`–`56px` height.
- **Bottom Clearance:** Scrollable screens reserve `104px` bottom padding so content clears the floating bottom navigation bar.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  card-gap: 12px
  gutter-md: 16px
  page-margin: 20px
  section: 24px
  nav-clearance: 104px
```

## Elevation & Depth

Evolift avoids heavy drop shadows and thick borders in favor of **soft, warm-tinted ambient elevation**:

- **Light Mode Cards:** Pure white (`#FFFFFF`) cards float over the warm `#faf7f5` surface with `0 8px 24px -4px rgba(34, 23, 18, 0.06), 0 2px 6px -1px rgba(34, 23, 18, 0.03)` and zero borders.
- **Primary Gradient Actions:** Elevated with a soft warm-orange glow: `0 10px 24px -6px rgba(232, 67, 12, 0.35)`.
- **Floating Bottom Nav:** `0 12px 32px -4px rgba(34, 23, 18, 0.10), 0 2px 8px rgba(34, 23, 18, 0.04)`.
- **Dark Mode Cards:** Switch from ambient shadow to a crisp `1px solid #3d312b` border on `#231c19` surface.
- **Empty / Add Slots:** Use `1.5px dashed #f2c9b3` over `#faf7f5` or `#f5eeea`.
- **Icons:** Consistent outline style, `1.8px` stroke width, round line caps and round joins.

## Shapes

Generous, friendly corner radii soften every surface and reinforce the approachable, non-intimidating tone:

- **Hero Card:** `28px` radius (`rounded-hero`)
- **Floating Bottom Nav:** `26px` radius (`rounded-nav`)
- **Standard Cards:** `22px` radius (`rounded-card`)
- **Inputs & Subtle Boxes:** `16px` radius (`rounded-input`)
- **Bottom Sheet:** `30px` top-left and top-right radius (`rounded-sheet`) with a `36px × 4px` centered grab handle
- **Buttons, Chips & Nav Pills:** Full pill (`9999px`, `rounded-full`)

```yaml
rounded:
  sm: 8px
  DEFAULT: 16px
  input: 16px
  card: 22px
  nav: 26px
  hero: 28px
  sheet: 30px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and tactile—never sluggish or distracting while resting between sets:

- **Button & Chip Press:** Quick `120ms` scale-down (`scale(0.97)`) on active press so one-handed taps register unmistakably.
- **Set Completion & Segment Switch:** `180ms` smooth ease-out transition for background fills and checkmark pops.
- **Bottom Sheet Entry/Exit:** `260ms` decelerating slide-up (`cubic-bezier(0.2, 0, 0, 1)`) with a dimmed backdrop (`rgba(34, 23, 18, 0.38)`).
- **Restraint:** Respect `prefers-reduced-motion`; animate only `transform` and `opacity`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  segment-switch:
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

All UI copy is written in **Brazilian Portuguese**, using an encouraging, direct, and clear tone tailored to people mid-workout:

- **Tone:** Friendly, practical, and motivating without clichés or fitness-bro jargon. Example: *"Pronto para treinar?"*, *"Adicionar série"*, *"Descanso concluído"*.
- **Capitalisation:** Sentence case across all screen titles, buttons, chips, and navigation labels (*"Meu treino"*, *"Novo treino"*, *"Finalizar treino"*).
- **Navigation Labels:**
  - `Meu treino` (Dumbbell icon)
  - `Exercícios` (Search icon)
  - `Estatísticas` (Bar chart icon)
  - `Perfil` (User icon)
- **Action Labels:** Clear verb-first phrases (*"Iniciar treino"*, *"Registrar série"*, *"Excluir exercício"*).
- **Numbers & Units:** Use metric units (`kg`, `min`, `s`) and Brazilian decimal formatting where appropriate (`62,5 kg`), with `DM Mono` for timers (`01:30`) and muscle tags (`PEITO`, `COSTAS`, `PERNAS`).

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
