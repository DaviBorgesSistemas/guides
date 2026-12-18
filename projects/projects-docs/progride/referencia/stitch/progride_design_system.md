---
name: "Progride — Design System"
description: "Mobile-first and responsive web design system for Progride, a Brazilian Portuguese home-workout challenge app with per-exercise color themes, soft lilac surfaces, and monospaced progress metrics."
---

## Overview

Progride is a friendly, energetic, and motivating home-workout challenge app and responsive web companion in Brazilian Portuguese. Users pick a progressive bodyweight or cardio challenge (100 flexões, 50 barras, 300 agachamentos, 300 abdominais, correr 40 min, alongamento), complete a max test, follow a 3-workouts-per-week plan, and train with a guided timer.

The visual language balances warmth and athletic clarity without neon or aggressive stock-fitness clichés: crisp white rounded cards float over a soft lilac canvas in light mode (and deep twilight plum in dark mode, automatic by default), anchored by a signature purple-to-magenta gradient (`135deg #6C3CE0 → #9A3CCC → #C13CB4`) and tabular monospaced numbers. The **Progride** logo pairs three ascending steps with an upward arrow in white over the brand gradient, alongside the lowercase `progride` wordmark in Poppins 700.

## Colors

Brand, state, and per-exercise theme colors remain consistent across modes, while backgrounds, cards, surfaces, hairlines, and text adapt cleanly between Light and Dark themes.

- **Per-Exercise Themes:** Program, Session, and Done screens dynamically re-theme buttons, gradients, progress rings, active tab pills, and subtle background glows to match the active exercise:
  - **Flexões (Push-ups — Default):** `#6C3CE0` → `#C13CB4`
  - **Barras (Pull-ups):** `#2F6BF0` → `#27B3E6`
  - **Agachamentos (Squats):** `#E0771A` → `#F2B02E`
  - **Abdominais (Sit-ups):** `#E5487D` → `#F2765E`
  - **Corrida (Running):** `#139A68` → `#2FC9A0`
  - **Alongamento (Stretching):** `#A63CC1` → `#E0589E`
- **Core Navigation:** Home (`Início`), Progress (`Progresso`), and Tips (`Dicas`) always use the default purple-to-magenta brand gradient.
- **Dark Mode Tints:** The soft tinted fills used in light mode (`#F2EEFB` or exercise-tinted chips) become the active exercise color at 20% opacity in dark mode.

```yaml
colors:
  brand-purple: "#6C3CE0"
  brand-mid: "#9A3CCC"
  brand-magenta: "#C13CB4"
  pushups-start: "#6C3CE0"
  pushups-end: "#C13CB4"
  pullups-start: "#2F6BF0"
  pullups-end: "#27B3E6"
  squats-start: "#E0771A"
  squats-end: "#F2B02E"
  situps-start: "#E5487D"
  situps-end: "#F2765E"
  running-start: "#139A68"
  running-end: "#2FC9A0"
  stretching-start: "#A63CC1"
  stretching-end: "#E0589E"
  error: "#E5487D"
  warning: "#F29A2E"
  success: "#1FB57A"
  info: "#3D7BF2"
  primary-90: "#E8DDFF"
  primary-95: "#F5EEFF"
  light:
    primary: "#6C3CE0"
    on-primary: "#FFFFFF"
    secondary: "#C13CB4"
    on-secondary: "#FFFFFF"
    background: "#ECE8F6"
    on-background: "#1B1530"
    card: "#FFFFFF"
    on-card: "#1B1530"
    surface: "#F7F5FC"
    on-surface: "#1B1530"
    surface-alt: "#F2EEFB"
    on-surface-alt: "#5111C6"
    outline: "#DDD7EE"
    muted: "#615C6D"
  dark:
    primary: "#6C3CE0"
    on-primary: "#FFFFFF"
    secondary: "#C13CB4"
    on-secondary: "#FFFFFF"
    background: "#120E1F"
    on-background: "#F3EFFC"
    card: "#231C3D"
    on-card: "#F3EFFC"
    surface: "#1A1530"
    on-surface: "#F3EFFC"
    surface-alt: "#2B2349"
    on-surface-alt: "#E8DDFF"
    outline: "#352C58"
    muted: "#A29CBB"
```

## Typography

**Poppins** (400–700) handles all UI copy, headings, badges, and buttons, while **DM Mono** (400–500) is reserved for timers, rep counters, set lists (`8 · 9 · 7 · 8 · 10+`), and percentages with `tabular-nums`. Micro labels use 11px uppercase with generous letter spacing.

Icons use inline `<svg>` elements with `stroke-width="1.75"`, `stroke-linecap="round"`, and `stroke-linejoin="round"` rather than icon fonts, ensuring uniform stroke weight across navigation, exercise cards, and controls.

```yaml
typography:
  display-lg:
    fontFamily: "Poppins"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Poppins"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.3px
  headline-lg:
    fontFamily: "Poppins"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Poppins"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Poppins"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Poppins"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Poppins"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Poppins"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Poppins"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  micro-label:
    fontFamily: "Poppins"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.8px
  mono-timer:
    fontFamily: "DM Mono"
    fontSize: 48px
    fontWeight: 500
    lineHeight: 54px
    letterSpacing: -1px
  mono-timer-mobile:
    fontFamily: "DM Mono"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.5px
  mono-lg:
    fontFamily: "DM Mono"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: -0.4px
  mono-md:
    fontFamily: "DM Mono"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "DM Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first single-column layout built on a strict **8px grid** with **16px** horizontal side margins (`page-margin`). On responsive web viewports (`md` / `lg`), the same components expand into a centered max-width container (`max-w-5xl`) with a persistent top or side navigation bar replacing the mobile bottom tab bar.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  page-margin: 16px
```

## Elevation & Depth

Cards combine a crisp **1px hairline** (`#DDD7EE` in light mode, `#352C58` in dark mode) with layered soft shadows: `0 1px 2px rgba(108, 60, 224, 0.08)` and `0 8px 24px rgba(108, 60, 224, 0.10)` in light mode. In dark mode, shadows shift to deeper neutral tones (`0 1px 2px rgba(0, 0, 0, 0.35)` and `0 10px 28px rgba(0, 0, 0, 0.45)`) while hairlines maintain clear surface separation.

## Shapes

Generous, friendly curvature scales by container tier: `10px` for chips and small badges, `16px` for cards and primary buttons (`48px` height), `22px` for bottom sheets and `24px` for centered confirmation dialogs, and `9999px` (`full`) for progress bars, pills, and the center "Treinar" action button. Inputs use a `44px` minimum height.

```yaml
rounded:
  chip: 10px
  card: 16px
  button: 16px
  sheet: 22px
  dialog: 24px
  full: 9999px
```

## Motion & Micro-interaction

Screen transitions slide horizontally with navigation direction; cards enter in a subtle vertical cascade; progress bars grow smoothly and numeric counters count up on load; the guided timer ring animates continuously with `stroke-dashoffset`. All animations respect `prefers-reduced-motion: reduce`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  card-cascade:
    duration: 280ms
    delay: 40ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  screen-slide:
    duration: 300ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  ring-progress:
    duration: 450ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
```

## Voice & Content Strategy

- **Language:** 100% Brazilian Portuguese (`pt-BR`).
- **Tone:** Energetic, friendly, and encouraging without drill-sergeant aggression ("Você consegue!", "Próximo passo", "Mais um treino concluído").
- **Capitalisation:** Sentence case for headings, buttons, and list items; uppercase `11px` micro-labels for section eyebrows and metadata.
- **Terminology:** Consistent domain terms — *Desafio* (challenge), *Série* (set), *Teste máximo* (max test), *Sequência* (streak), *Treinar* (train), *Concluído* (done).
- **Numbers:** Repetitions and timers use `DM Mono` with middle-dot separators for set lists (`8 · 9 · 7 · 8 · 10+`, where `+` marks the final max-effort set).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Accordion** → `@components/accordion.html` — `accordion-single`, `accordion-group`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
