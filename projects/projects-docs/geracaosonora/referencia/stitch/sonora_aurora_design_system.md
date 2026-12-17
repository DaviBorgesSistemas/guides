---
name: "Sonora Aurora"
description: "A warm, modern 2026 music-school mobile design system blending soft bone-ivory surfaces, glowing amber gradients, floating glass navigation, and tactile monospace data."
---

## Overview

**Sonora Aurora** is a warm, modern 2026 design system crafted for a music-school mobile application (native portrait `375x812`). It evokes the warmth of acoustic wood, brass instruments, and sunlit practice studios—soft, elegant, and musical without ever feeling dated or sterile.

- **Brand Personality:** Warm, encouraging, musical, and refined.
- **Design Style:** Soft Modern Glass & Tactile Elevation—generous rounded corners (`20px–28px`), floating frosted-glass navigation, subtle amber gradients, and diffused ambient shadows.
- **Anti-Patterns (Strict Don'ts):**
  - Never use pure black (`#000000`) or pure white (`#FFFFFF`) as primary page grounds or primary ink.
  - Avoid flat 2018 Material Design surfaces, harsh 1px grid borders, or sharp rectangular corners.
  - Avoid neon, cyberpunk, or dark-club aesthetics.
  - Never draw a phone bezel, device frame, or outer margin around mobile screens—design full-bleed `375x812` native app canvases with a top status bar and floating bottom navigation inside the screen edges.

## Colors

The palette pairs a warm bone-ivory paper ground (`#FBF8F2`) and near-black espresso ink (`#171410`) with luminous **Amber** (`#EFB13C` to `#C9862A`) for musical energy and primary actions, **Teal** (`#1FAFA0`) for progress and confirmation, and **Coral** (`#E15A46`) for alerts and destructive actions.

- **Ink & Neutrals:** `ink` (`#171410`) for primary copy, `ink-secondary` (`#5B5548`) for muted metadata, `ink-faint` (`#B9B2A2`) for hairlines and placeholders, `paper` (`#FBF8F2`) for the app canvas, `surface-tint` (`#F2ECDD`) for inputs, chips, and ghost buttons, and `surface-card` (`#FFFFFF`) for elevated cards.
- **Brand Amber:** `amber-400` (`#EFB13C`), `amber-500` (`#E7A73C`), `amber-600` (`#C9862A`), and `amber-100` (`#FBE8C3`) for gradients, active tab chips, and soft badges.
- **Accents:** `teal-500` (`#1FAFA0`) for completed lessons and positive states; `coral-500` (`#E15A46`) for alerts and delete actions.

```yaml
colors:
  ink: "#171410"
  splash-ground: "#0E0C08"
  ink-secondary: "#5B5548"
  ink-faint: "#B9B2A2"
  paper: "#FBF8F2"
  surface-tint: "#F2ECDD"
  surface-card: "#FFFFFF"
  amber-400: "#EFB13C"
  amber-500: "#E7A73C"
  amber-600: "#C9862A"
  amber-100: "#FBE8C3"
  amber-700: "#9E6E00"
  teal-500: "#1FAFA0"
  teal-700: "#006A61"
  coral-500: "#E15A46"
  coral-700: "#AB3424"
  accent-magenta: "#D9468F"
  accent-purple: "#7C5CBF"
  light:
    primary: "#7E5700"
    on-primary: "#FFFFFF"
    primary-container: "#FBE8C3"
    on-primary-container: "#281900"
    secondary: "#006A61"
    on-secondary: "#FFFFFF"
    secondary-container: "#B4FFF3"
    on-secondary-container: "#00201C"
    tertiary: "#AB3424"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEDEA"
    on-tertiary-container: "#400100"
    surface: "#FBF8F2"
    on-surface: "#171410"
    surface-variant: "#F2ECDD"
    on-surface-variant: "#5B5548"
    outline: "#B9B2A2"
    outline-variant: "#E9E1DA"
```

## Typography

**Inter** serves as the clean, modern sans-serif across both headings and body copy (mirroring native SF Pro clarity), with bold weights and slightly tight letter-spacing on headings and regular weight in warm dark gray (`#171410` / `#5B5548`) for body text. **Source Code Pro** renders all numeric data—lesson times, practice durations, dates, and counters—for a crisp, rhythmic "data" feel (`tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.8px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Designed natively for **375x812 portrait mobile** (`Stitch App mode`). Content sits on a fluid single-column vertical flow with generous `20px` horizontal page margins, `16px` card gutters, and `24px` section rhythm. Leave `96px` bottom safe padding so scrollable content clears the floating bottom navigation pill.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  page-margin: 20px
  section: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal warmth, frosted glassmorphism, and soft diffused shadows**—never harsh drop shadows or heavy outlines:

- **Cards:** White/paper elevated surfaces (`#FFFFFF`) with soft warm-tinted ambient shadows (`0 10px 30px -8px rgba(23, 20, 16, 0.08)`), optionally accented by a thin colored left bar (`amber-400`, `teal-500`, or `coral-500`).
- **Floating Bottom Navigation:** Semi-transparent white (`rgba(255, 255, 255, 0.82)`) with `backdrop-filter: blur(20px)`, inset `16px` from the left, right, and bottom screen edges, and a soft elevated shadow (`0 14px 36px -6px rgba(23, 20, 16, 0.14)`).
- **Primary Pill Buttons:** Linear gradient from `amber-400` (`#EFB13C`) to `amber-600` (`#C9862A`) with a warm amber glow shadow (`0 10px 24px -6px rgba(201, 134, 42, 0.42)`).
- **Ghost Top-Bar Buttons:** Circular `38px` buttons with `surface-tint` (`#F2ECDD`) background, sitting above a subtle `1px` `ink-faint/30` hairline divider.

## Shapes

Generous, organic radii give Sonora Aurora its signature softness: `20px–28px` on cards and containers, `9999px` full pills on primary/secondary buttons, badges, and the floating bottom navigation bar.

```yaml
rounded:
  sm: 8px
  DEFAULT: 16px
  md: 20px
  lg: 24px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Motion is musical, fluid, and tactile. Interactive taps respond immediately with a gentle scale (`scale(0.97)`), while surfaces glide into place with a smooth deceleration curve. A subtle **5-bar animated equalizer/waveform icon** acts as the signature musical motif for active practice or live sessions. Always honor `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
  equalizer-pulse:
    duration: 900ms
    delay: 0ms
    timingFunction: ease-in-out
```

## Voice & Content Strategy

- **Tone of Voice:** Warm, encouraging, and clear—like a supportive music mentor. Use Portuguese for UI navigation labels (`Home`, `Agenda`, `Notificações`, `Material`, `Perfil`) and concise, motivating copy.
- **Capitalisation:** Sentence case for headings, card titles, and body copy; crisp title case for short navigation tab labels.
- **Numeric Data:** Always render lesson times (`14:30`), durations (`45 min`), dates (`14 Dez`), and practice streaks (`12 dias`) in `Source Code Pro` (`tabular-nums`) so numbers align cleanly.
- **Action Labels:** Specific verb phrases (`Agendar aula`, `Iniciar prática`, `Salvar material`) rather than generic labels.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
