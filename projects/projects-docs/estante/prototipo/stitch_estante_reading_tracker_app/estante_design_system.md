---
name: "Estante — Design System"
description: "Warm, calm, bookish-modern mobile and responsive web reading tracker design system in Brazilian Portuguese."
---

## Overview

**Estante** is a reading tracker with a light social layer designed for Brazilian Portuguese readers. The interface feels calm, warm, premium, and bookish without ever feeling heavy, cluttered, or childish. Generous warm off-white breathing room (`#F4F1EA`) frames pure white floating cards with soft, diffused shadows and no hard borders. Deep forest green (`#2F5D46`) anchors primary actions and reading progress, while warm amber (`#D98E3F`) is reserved strictly for star ratings and the reading streak flame.

## Colors

The palette pairs a warm paper-like off-white canvas with crisp white cards, deep forest green actions, and restrained amber accents.

- **Primary (`#2F5D46`):** Deep forest green for primary buttons, active navigation state, progress bars, and the center search action button.
- **Primary Container (`#E3EDE6`):** Soft sage-green tint for highlighted areas, secondary icon buttons, and selected chips.
- **Accent Amber (`#D98E3F`):** Used exclusively for star ratings and the reading streak flame.
- **Surfaces:** Warm off-white (`#F4F1EA`) page background with pure white (`#FFFFFF`) elevated cards.
- **Text:** Near-black forest green (`#1F2A24`) for primary text and muted gray-green (`#6B766F`) for secondary metadata.
- **Error:** Muted brick red (`#B84A39`) for destructive actions and validation states.

```yaml
colors:
  primary: "#2F5D46"
  on-primary: "#FFFFFF"
  primary-container: "#E3EDE6"
  on-primary-container: "#1F2A24"
  accent-amber: "#D98E3F"
  amber-container: "#FDF3E7"
  on-amber-container: "#6A3B00"
  surface: "#F4F1EA"
  surface-card: "#FFFFFF"
  surface-subtle: "#ECE8DF"
  on-surface: "#1F2A24"
  on-surface-variant: "#5A655E"
  outline: "#C9C6C0"
  outline-variant: "#E5E2DB"
  error: "#B84A39"
  on-error: "#FFFFFF"
  error-container: "#FCECE9"
  on-error-container: "#7A271B"
```

## Typography

A dual-font pairing balances friendly modern utility with literary warmth. **Poppins** (weights 400, 500, 600, 700) handles all UI chrome, greetings, section headers, progress metrics, and controls. **Lora** (weights 500, 600, 700) is used exclusively for book titles to evoke print typography. Numeric metrics and page counts use `tabular-nums`.

Icons use simple outlined 24px line icons with a 1.5px stroke and rounded caps (`stroke-linecap="round" stroke-linejoin="round"`). Active navigation tab icons switch to a filled state.

```yaml
typography:
  headline-lg:
    fontFamily: "Poppins"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Poppins"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Poppins"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
  serif-lg:
    fontFamily: "Lora"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
  serif-md:
    fontFamily: "Lora"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
  serif-sm:
    fontFamily: "Lora"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
  body-lg:
    fontFamily: "Poppins"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
  body-md:
    fontFamily: "Poppins"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
  body-sm:
    fontFamily: "Poppins"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
  label-lg:
    fontFamily: "Poppins"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
  label-md:
    fontFamily: "Poppins"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
  label-sm:
    fontFamily: "Poppins"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
```

## Layout & Spacing

Built on a strict **8px grid** with **16px** mobile screen margins (`page-margin`), **12px** gaps between stacked cards (`card-gap`), and **20px** section spacing (`section-gap`). Comfortable medium density keeps every card scannable without crowding.

On mobile (`< 900px`), navigation sits in a 6-slot bottom bar (`Início`, `Estante`, `Buscar` as a raised circular green button, `Social`, `Metas`, `Perfil`). On desktop (`>= 900px`), navigation transitions to a persistent left sidebar featuring the Estante brand mark, a top primary `"Buscar livro"` pill button, and the navigation items as vertical rows.

```yaml
spacing:
  xs: 4px
  sm: 8px
  card-gap: 12px
  page-margin: 16px
  section-gap: 20px
  lg: 24px
  xl: 32px
```

## Elevation & Depth

Cards float above the warm `#F4F1EA` background using **soft, diffused ambient shadows** (`0 4px 20px -2px rgba(31, 42, 36, 0.06), 0 1px 4px rgba(31, 42, 36, 0.03)`) with **no hard borders**. Book covers (2:3 portrait ratio) carry a subtle grounding shadow (`0 4px 12px rgba(31, 42, 36, 0.12)`). The floating center `Buscar` action button uses a slightly deeper forest-tinted shadow (`0 6px 16px rgba(47, 93, 70, 0.28)`).

## Shapes

Cards use a generous **20px** corner radius (`rounded-card`). Book covers use a **10px** corner radius (`rounded-cover`). Inner chips, badges, progress bars, and action buttons use fully rounded pill shapes (`rounded-full`).

```yaml
rounded:
  sm: 6px
  cover: 10px
  md: 12px
  lg: 16px
  card: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are calm and tactile. State changes (button presses, chip selection, tab switches) settle within `150ms` using `ease-out`. Progress bars and ring indicators ease smoothly over `350ms` with a decelerating curve.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  progress-fill:
    duration: 350ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

All UI copy is written in natural, warm **Brazilian Portuguese** (`pt-BR`), using sentence case for headings, buttons, and labels. Actions are concise and outcome-oriented (`+ páginas`, `Editar meta`, `Sortear`, `Ver fila`, `Ver tudo`). Numbers use clean Brazilian formatting (`14 de 24 livros`, `212 / 368 páginas · 58%`, `4º de 4`, `há 2h`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Avatar** → `@components/avatar.html` — `avatar-image`, `avatar-editable`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
