---
name: "Estante"
description: "A calm, warm, bookish yet modern mobile-first design system for Brazilian Portuguese readers, pairing crisp white surfaces and pale-blue cards with deep navy accents and refined serif book titles."
---

## Overview

Estante is a reading tracker with a light social layer designed for Brazilian Portuguese readers. The visual language is calm, warm, premium, and bookish without ever feeling cluttered or nostalgic. Pure white backgrounds give generous breathing room, while pale-blue cards with hairline rings and soft navy-tinted shadows organize reading progress, goals, and social activity into clear, scannable blocks.

## Colors

The palette pairs a pure white canvas with very pale blue card surfaces and a deep navy primary reserved for key actions, active navigation, and progress indicators. Amber is used exclusively for star ratings and the reading streak flame.

- **Primary (`primary`):** Deep navy blue (`#143A7A`) for primary buttons, active navigation items, progress bars, screen titles, and the floating center search action.
- **Primary Container (`primary-container`):** Soft blue tint (`#DCE6F8`) for highlighted areas, selected chips, and progress tracks.
- **Surface & Cards (`surface`, `surface-container`):** Pure white (`#FFFFFF`) page background with very pale blue (`#EEF3FC`) card surfaces and `#E2E9F5` hairline rings.
- **Accent (`accent`, `accent-container`):** Warm amber (`#F0A23B`) strictly for star ratings and the reading streak flame, paired with `#FDEFD9` for the streak chip background.
- **Text (`on-surface`, `on-surface-variant`, `icon-muted`):** Dark navy (`#1A2744`) for primary text, cool slate (`#5A667E`) for secondary text meeting WCAG AA contrast, and muted blue-gray (`#7A869E`) for subtle icons and dividers.
- **Error (`error`):** Brick red (`#C2412D`) for destructive actions and validation errors.

```yaml
colors:
  primary: "#143A7A"
  on-primary: "#FFFFFF"
  primary-container: "#DCE6F8"
  on-primary-container: "#143A7A"
  surface: "#FFFFFF"
  on-surface: "#1A2744"
  surface-container: "#EEF3FC"
  on-surface-variant: "#5A667E"
  outline: "#E2E9F5"
  outline-variant: "#E2E9F5"
  icon-muted: "#7A869E"
  accent: "#F0A23B"
  on-accent: "#1A2744"
  accent-container: "#FDEFD9"
  on-accent-container: "#663E00"
  error: "#C2412D"
  on-error: "#FFFFFF"
```

## Typography

Estante uses a dual-font pairing: **Plus Jakarta Sans** (weights 400, 500, 600, 700, 800) for all UI copy, navigation, buttons, and tabular counters (`tabular-nums`), and **Lora** (weights 600, 700) for book titles to evoke literary warmth.

Icons use inline `<svg>` line icons with a consistent `1.8px` stroke, rounded caps (`stroke-linecap="round"`), rounded joins (`stroke-linejoin="round"`), and a `22px–24px` bounding box. Do not use Material Symbols or emoji icons.

```yaml
typography:
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.4px
  book-title-lg:
    fontFamily: "Lora"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  book-title-sm:
    fontFamily: "Lora"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 19px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 17px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.2px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0.7px
```

## Layout & Spacing

The layout follows an 8px spatial grid with 16px screen margins on mobile and 12px vertical gaps between cards for a comfortable medium density. On viewports `>= 900px` (`lg:` / custom desktop breakpoint), the bottom navigation bar transitions into a persistent left sidebar with the Estante brand mark, a top navy "Buscar livro" button, navigation rows (active row in `#DCE6F8`), and a theme toggle pinned to the bottom.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  card-gap: 12px
  page-margin: 16px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
```

## Elevation & Depth

Surfaces rely on subtle tonal separation (`#EEF3FC` cards on `#FFFFFF` canvas) reinforced by a 1px `#E2E9F5` hairline ring and a very soft, diffused navy-tinted shadow (`0 6px 20px -4px rgba(20, 58, 122, 0.06)`). Book covers use a portrait `2:3` aspect ratio with a subtle drop shadow (`0 4px 12px rgba(20, 58, 122, 0.12)`). Never use heavy drop shadows or glassmorphism blur.

## Shapes

Cards use a `16px` corner radius (`rounded-lg`), book covers use a `10px` corner radius (`rounded-md`), and all inner chips, progress bars, and action buttons use fully rounded pill shapes (`rounded-full`).

```yaml
rounded:
  sm: 6px
  md: 10px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are quiet and responsive—micro-interactions on buttons and chips settle in `150ms` with `ease-out`, while progress bars and drawer transitions decelerate smoothly over `250ms`. Honour `prefers-reduced-motion` and animate only `transform`, `opacity`, and `color`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

All UI copy is written in natural, warm Brazilian Portuguese (`pt-BR`).
- **Tone:** Encouraging, calm, and literary—never pushy or gamified to excess.
- **Capitalisation:** Sentence case for headings, buttons, and navigation items (e.g., "Lendo agora", "Meta de 2026", "Ver todos").
- **Numbers:** Tabular numerals (`tabular-nums`) for all page counts, percentages, streaks, and reading goals.
- **Actions:** Clear verb-led or concise action labels ("+ páginas", "Sortear", "Ver fila", "Editar meta").

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Avatar** → `@components/avatar.html` — `avatar-image`, `avatar-editable`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
