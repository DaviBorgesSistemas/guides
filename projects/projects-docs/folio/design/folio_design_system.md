---
name: "Folio — Mobile Design System"
description: "Material 3 tonal dark-first design system with frosted glass layers, soft radial ambient glows, and Plus Jakarta Sans typography for a calm, content-first local photo and video gallery app on Android."
---

## Overview

**Folio** is a local photo and video gallery app for Android (390×844 portrait) that reads on-device media, organizes it by folder, and provides a full-screen viewer, built-in image editor, trash bin, and PIN-protected vault. The interface is quiet, calm, and confident—built to step back and let photography and video lead.

The visual language pairs **Material 3 Tonal Dark** surfaces with **frosted glassmorphism** layers floating over a near-black canvas (`#121318`) illuminated by three soft radial ambient glows (violet top-left, pink right at ~28% height, teal bottom-left). Large rounded geometry (`28px` cards, sheets, dialogs, and pill actions) creates an approachable, tactile rhythm without any bottom navigation bar. A companion **Light Theme** (`#E6E5F2` ground, `#FFFFFF` surface) is also supported.

### App Mark & Media Language
- **App Mark:** A small stack of three rounded photo cards fanned out; the front card is pale lavender with an orange-coral sun and two layers of violet-indigo mountains, grounded by a soft violet shadow.
- **Photo Content:** Stylized landscapes and abstract scenes in rich gradients (sunset peach to coral, deep blue dusk with a pale moon, golden hour with terracotta hills, aqua-pink pastel sky, dark teal night, violet-magenta, teal to blue) featuring rolling hills, city skylines with lit windows, or translucent overlapping circles. No people.
- **Iconography:** Material Symbols Outlined at `24px` (`22px` inside anchored menus).

## Colors

The primary theme is dark, anchored by near-black `#121318` for main screens and `#0A0A0B` for the immersive photo stage (viewer, editor, vault viewer). Periwinkle `#BFC2FF` serves as the primary accent, paired with `#272A78` text on accent and `#4A4E83` for large primary pill buttons. Destructive actions use `#FFB4AB` with `#690005` text.

### Atmospheric Glows & Glass Layers (CSS / Non-Hex Tokens)
- **Dark Ambient Glows:** Top-left violet `rgba(122,128,255,.34)`, right (~28% height) pink `rgba(255,128,190,.20)`, bottom-left teal `rgba(60,200,210,.20)`.
- **Dark Glass Surfaces:** Standard glass cards use `rgba(255,255,255,.07)` fill, `1px solid rgba(255,255,255,.14)` border, and `backdrop-filter: blur(22px)`. Floating action bars, bottom sheets, and dialogs use denser `rgba(34,35,44,.62)` with `22px` blur. Anchored menus use `rgba(34,35,44,.94)`.
- **Light Glass Surfaces:** Glass fill `rgba(0,0,0,.06)` with `rgba(0,0,0,.12)` border; floating bars use `rgba(255,255,255,.85)`; ambient glows are slightly stronger against `#E6E5F2`.
- **Neutral Dialog Pill & Selection Dimming:** Neutral dialog action pills use `rgba(255,255,255,.10)`. Selected photo tiles dim to `60%` opacity; unselected selection circles show a `2px` white border over `35%` black.

```yaml
colors:
  photo-stage: "#0A0A0B"
  editor-border: "#26272E"
  progress-track: "#27272D"
  idle-dot: "#2C2C32"
  toast-surface: "#E3E1E9"
  on-toast-surface: "#1B1B21"
  toast-action: "#3B3E8F"
  dark:
    background: "#121318"
    surface: "#1E1F25"
    surface-raised: "#292A31"
    outline: "#44454F"
    on-surface: "#E3E1E9"
    on-surface-muted: "#C5C5D0"
    primary: "#BFC2FF"
    on-primary: "#272A78"
    primary-button: "#4A4E83"
    on-primary-button: "#FFFFFF"
    secondary-container: "#3F4165"
    on-secondary-container: "#DFE0FF"
    danger: "#FFB4AB"
    on-danger: "#690005"
  light:
    background: "#E6E5F2"
    surface: "#FFFFFF"
    surface-raised: "#EDEDF6"
    outline: "#C6C5D0"
    on-surface: "#1B1B21"
    on-surface-muted: "#5B5C69"
    primary: "#4F55C7"
    on-primary: "#FFFFFF"
    primary-button: "#4F55C7"
    on-primary-button: "#FFFFFF"
    secondary-container: "#E1E0FF"
    on-secondary-container: "#1A1C5C"
    danger: "#BA1A1A"
    on-danger: "#FFFFFF"
```

## Typography

**Plus Jakarta Sans** is the sole typeface across the entire application. Large screen titles (`34px` extra-bold `800`) and big numeric readouts (`64px` extra-bold `800` with `tabular-nums`) establish calm authority, while `15px–16px` body copy and `11px` semibold action-bar labels keep chrome unobtrusive.

```yaml
typography:
  display-xl:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 64px
    fontWeight: 800
    lineHeight: 72px
    letterSpacing: -1.5px
    fontFeature: "tnum"
  display-xl-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.5px
    fontFeature: "tnum"
  display-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 34px
    fontWeight: 800
    lineHeight: 40px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 800
    lineHeight: 28px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 17px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
```

## Layout & Spacing

Folio targets **Android mobile portrait (`390×844`)** with a **fluid edge-to-edge layout** and generous safe-area margins (`24px` horizontal padding on main screens and dialogs; `14px` inset for floating action bars from left, right, and bottom edges). **There is no bottom navigation bar anywhere in the app.**

- **Photo Grid:** Square tiles with `4px` gaps.
- **Folder Cover Mosaic:** `2×2` photo grid with `2px` internal gaps.
- **Bottom Sheets:** `28px` top padding, `24px` horizontal padding.
- **Dialogs:** `24px` internal padding and `24px` side margins from screen edges.

```yaml
spacing:
  mosaic-gap: 2px
  grid-gap: 4px
  gutter-sm: 8px
  bar-inset: 14px
  gutter-md: 16px
  page-margin: 24px
  sheet-top: 28px
  section: 32px
```

## Elevation & Depth

Hierarchy is expressed through **frosted glass translucency** and **tonal surface layering** rather than heavy drop shadows:
- **Canvas Ground (`#121318` / `#E6E5F2`):** Base layer with three soft radial ambient glows.
- **Tonal Surfaces (`#1E1F25` → `#292A31`):** Used for non-glass structural containers and editor toolbars (`#121318` with `1px solid #26272E` borders).
- **Standard Glass (`rgba(255,255,255,.07)` + `blur(22px)` + `1px rgba(255,255,255,.14)`):** Cards and informational containers.
- **Dense Glass (`rgba(34,35,44,.62)` + `blur(22px)`):** Floating action bars (`68px` tall), bottom sheets, and modal dialogs.
- **Anchored Menus (`rgba(34,35,44,.94)` + `blur(22px)`):** High-opacity frosted menus (`236px` wide) so menu items remain crisp over busy photo grids.

## Shapes

Large, friendly rounded corners define Folio's silhouette:
- **Cards, Sheets, Dialogs & Floating Bars:** `28px` radius (bottom sheets use `28px` top-left and top-right radius).
- **Anchored Menus:** `24px` radius (`52px` row height).
- **Folder Cover Mosaic:** `20px` outer corner radius.
- **Photo Tiles:** `12px` corner radius.
- **Primary & Dialog Action Buttons, Toasts, Switches, Selection Dots:** Full pill (`9999px` / `28px` on `56px`-tall primary buttons, `24px` on `48px`-tall dialog pills and toasts).

```yaml
rounded:
  mosaic-inner: 2px
  tile: 12px
  mosaic-outer: 20px
  menu: 24px
  card: 28px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, responsive, and content-respectful:
- **State Changes:** `120ms` ease-out for selection dimming (`100%` → `60%`), switch toggles, and button presses.
- **Sheets, Dialogs & Menus:** `240ms` decelerating curve (`cubic-bezier(0.2, 0, 0, 1)`) on enter, `160ms` accelerating curve (`cubic-bezier(0.3, 0, 1, 1)`) on exit.
- **Loading Indicator:** Three `8px` dots pulsing sequentially from idle (`#2C2C32`) to accent (`#BFC2FF`) with a soft periwinkle glow (`900ms` staggered loop).

```yaml
motion:
  state-change:
    duration: 120ms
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
  loading-pulse:
    duration: 900ms
    delay: 0ms
    timingFunction: ease-in-out
```

## Voice & Content Strategy

All UI copy is written in **Brazilian Portuguese (`pt-BR`)** with a **quiet, confident, and respectful** tone—never chatty, never technical, and never intrusive.

- **Capitalization:** Sentence case across all headings, buttons, menu rows, and floating bar labels (e.g., `"Mover para o cofre"`, `"Excluir permanentemente"`, `"Restaurar"`).
- **Terminology:** Consistent Brazilian Portuguese terms for core concepts: *Pastas* (folders), *Lixeira* (trash bin), *Cofre* (vault), *Editar* (editor), *Selecionar* (select).
- **Action Labels:** Clear, outcome-focused verb phrases (`"Desbloquear"`, `"Mover para a lixeira"`, `"Desfazer"`). Avoid generic `"OK"` when a specific verb fits (`"Confirmar"`, `"Excluir"`, `"Cancelar"`).
- **Feedback & States:** Brief, reassuring confirmations via floating toast pills (`"Item movido para a lixeira"`) paired with an optional `"Desfazer"` mini pill (`#3B3E8F` text).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Toast** → `@components/toast.html` — `toast-success`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
