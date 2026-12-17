---
name: "Utilitários — Design System"
description: "Calm, tactile pocket-calculator design system in Brazilian Portuguese for 12 everyday money and decision tools, with light/dark themes and per-tool accent identity."
---

## Overview

**Utilitários** is a calm, plain-spoken suite of 12 browser-only financial and everyday decision calculators in Brazilian Portuguese. The interface feels like a trustworthy pocket calculator that explains itself: soft green-tinted canvas (`#EAF0EE`), crisp white cards with 1px hairline borders and gentle layered shadows, generous touch targets (`>= 44px`), and large tabular numerals that make numbers effortless to scan.

- **Audience:** Everyday Brazilian users making quick decisions on mobile (`375px`) or desktop (`1280px`, max content width `1120px`) without sign-ups, jargon, or clutter.
- **Visual Direction:** Modern utilitarian minimalism—neutral dark-ink primary controls (`#1B2A2E` in light, `#EEF3F2` in dark) paired with a dedicated, color-blindness-checked accent hue per tool. Color is never the sole cue; every tool pairs its accent with a 24px stroked SVG icon (1.75px stroke, round caps and joins, Lucide-style, zero emojis) and a clear Portuguese name.

## Colors

Light mode anchors on a soft green-tinted page (`#EAF0EE`) and pure white cards (`#FFFFFF`) separated by hairline (`#DCE5E2`) and input (`#BCCAC6`) borders. Active controls, selected chips, and primary buttons use dark ink (`#1B2A2E` with `#FFFFFF` text)—never the tool accent. Each tool's accent appears strictly as:
1. A `4px` top rule on the result card
2. The `52px` or `56px` icon tile (`13%` accent tint fill + `22%` accent border)
3. The `12px` uppercase kicker
4. The `2px` focus ring (`2px` offset) and `3px` soft input focus halo
5. The primary result figure (`34px–48px` bold) and winning stat-box highlight

Dark mode uses deep slate-teal surfaces (`#1F2A2F` page, `#2A373D` cards, `#34444B` secondary fills) with border-only elevation (no drop shadows) and accents lightened ~48% toward white for AA text contrast.

```yaml
colors:
  brand: "#0F7A5A"
  brand-deep: "#0A4B3A"
  tool-autofin: "#0F9D54"
  tool-combustivel-tile: "#D97706"
  tool-combustivel: "#B45309"
  tool-parcelar: "#2563EB"
  tool-rachar: "#C2415B"
  tool-santo-novela: "#7C5CD6"
  tool-dias: "#0E7490"
  tool-pomodoro: "#4338CA"
  tool-sorteio: "#A21CAF"
  tool-dado: "#4D7C0F"
  tool-conversor: "#475569"
  tool-imc: "#A41F56"
  tool-viagem: "#7C4521"
  light:
    background: "#EAF0EE"
    surface: "#FFFFFF"
    surface-variant: "#F3F6F5"
    outline: "#BCCAC6"
    outline-variant: "#DCE5E2"
    primary: "#1B2A2E"
    on-primary: "#FFFFFF"
    on-surface: "#1B2A2E"
    on-surface-variant: "#526367"
    success: "#09723D"
    on-success: "#FFFFFF"
    warning: "#A34A07"
    on-warning: "#FFFFFF"
    danger: "#B83550"
    on-danger: "#FFFFFF"
    info: "#2563EB"
    on-info: "#FFFFFF"
  dark:
    background: "#1F2A2F"
    surface: "#2A373D"
    surface-variant: "#34444B"
    outline: "#52656D"
    outline-variant: "#3D4E56"
    primary: "#EEF3F2"
    on-primary: "#1B2A2E"
    on-surface: "#EEF3F2"
    on-surface-variant: "#A8B8BD"
    success: "#35D585"
    on-success: "#0B2618"
    warning: "#F5B44A"
    on-warning: "#2A1903"
    danger: "#FF8FA5"
    on-danger: "#330A14"
    info: "#7EB0FF"
    on-info: "#0A1D3D"
    tool-autofin: "#82CCA6"
    tool-combustivel: "#D9A67D"
    tool-parcelar: "#8DADF5"
    tool-rachar: "#E09BA9"
    tool-santo-novela: "#BBA8EA"
    tool-dias: "#82B8C6"
    tool-pomodoro: "#9C96E4"
    tool-sorteio: "#CF87D6"
    tool-dado: "#A2BA82"
    tool-conversor: "#9FA7B1"
    tool-imc: "#D08B9F"
    tool-viagem: "#BA9C89"
```

## Typography

All text uses the native system UI sans-serif stack (`-apple-system, "Segoe UI", system-ui, sans-serif`) with zero web fonts for instant rendering and offline reliability. Money, dates, percentages, and table columns always apply `font-variant-numeric: tabular-nums` so digits align vertically without jitter.

- **Scale:** `12 / 14 / 16 / 18 / 22 / 30 / 48px` (plus `13px` helper text, `15px` card descriptions, and `34px–48px` key result numerals).
- **Icons:** 24px stroked inline SVGs (`stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, Lucide-compatible geometry). Never use emojis anywhere in the UI.

```yaml
typography:
  display-lg:
    fontFamily: "system-ui"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.03em
  display-lg-mobile:
    fontFamily: "system-ui"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.03em
  display-md:
    fontFamily: "system-ui"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.02em
  display-md-mobile:
    fontFamily: "system-ui"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: "system-ui"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.03em
  headline-md:
    fontFamily: "system-ui"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.02em
  title-md:
    fontFamily: "system-ui"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: "system-ui"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 25px
    letterSpacing: 0em
  body-md:
    fontFamily: "system-ui"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0em
  label-lg:
    fontFamily: "system-ui"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: "system-ui"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0em
  label-sm:
    fontFamily: "system-ui"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.1em
```

## Layout & Spacing

Mobile-first (`375px` base) scaling up to desktop (`1280px`) with a centered `1120px` max content width. Page horizontal gutters scale from `16px` (mobile) to `24px` (tablet) to `32px` (desktop).

- **Sticky Header:** `64px` height over a `1px` hairline border. Left: `32px` ink rounded square (`2x2` grid icon) + `"Utilitários"` (hidden on small mobile when breadcrumb is shown) + `"› Nome da ferramenta"`. Right: `44px` round theme toggle button (moon / sun).
- **Tool Page Grid:** Compact page head (`56px` accent icon tile, uppercase kicker, `30px` title, one-line subtitle) above a 2-column desktop layout—form cards on the left (`1fr`), sticky result card on the right (`<= 440px`). On mobile, single column with the result card directly below the form.
- **Horizontal Overflow:** The page never scrolls horizontally; wide tables scroll inside their own `360px`-tall container with sticky headers and sticky first column.
- **Touch Targets:** Minimum `44px × 44px` on all buttons, chips, switches, steppers, and icon controls.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  4xl: 64px
```

## Elevation & Depth

- **Light Mode:** White cards sit on `#EAF0EE` with a `1px` hairline border (`#DCE5E2`) and a gentle layered green-tinted shadow:
  - Standard card: `0 1px 2px rgba(20, 50, 40, 0.05), 0 6px 14px -8px rgba(20, 50, 40, 0.14)`
  - Result card: `0 2px 4px rgba(20, 50, 40, 0.06), 0 18px 32px -18px rgba(20, 50, 40, 0.28)`
- **Dark Mode:** Zero drop shadows. Hierarchy relies on tonal surface steps (`#1F2A2F` -> `#2A373D` -> `#34444B`) and crisp `1px` borders (`#3D4E56` / `#52656D`).

## Shapes

Consistent, friendly rounded geometry across all tiers, with full pills for interactive actions and chips.

```yaml
rounded:
  input: 10px
  tile: 14px
  card: 18px
  hero: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is subtle, purposeful, and strictly honors `prefers-reduced-motion: reduce`. Cards rise in with a short stagger (`opacity` + `translateY(6px)`), and the tool card's `32px` arrow button nudges right (`translateX(2px)`) while shifting to dark ink on hover. Focus rings are always `2px solid` in the active tool accent with `2px` offset.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  arrow-nudge:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  card-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Practical, plain-spoken, reassuring Brazilian Portuguese. Never use financial or technical jargon without an inline explanation or a glossary `"?"` hint sheet next to it.
- **Capitalisation:** Sentence case for titles, labels, buttons, and sentences (`"Calcular financiamento"`, `"Taxa de juros mensal"`); uppercase `12px` with `0.1em` tracking only for kickers (`"RESULTADO"`, `"DINHEIRO E COMPRAS"`) and table headers.
- **Action Labels:** Clear verb phrases naming the outcome (`"Calcular"`, `"Iniciar"`, `"Copiar tabela (CSV)"`, `"Rolar dados"`, `"Limpar"`). Optional fields explicitly include `"(opcional)"` in the label.
- **Numbers & Formatting:** Brazilian locale (`R$ 1.245,80`, `18,5`, `1,45% ao mês`) with `tabular-nums`. Reference disclaimers sit on light-fill rounded boxes (`"Valores de referência apenas para simulação"`).
- **Privacy Reassurance:** Footer and hero reinforce `"0 cadastros"`, `"100% no seu aparelho"`, and `"Nada sai do seu aparelho"`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
