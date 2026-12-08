---
name: "Beatspan — Design System"
description: "Mobile-first dark neon design system for Beatspan, a Brazilian gospel music party card game built for nighttime table play."
---

## Overview

Beatspan is a companion app for a physical Brazilian gospel music party card game. Players gather around a table—often at night—scan QR codes on the back of physical cards to hear a song, and place the card on a chronological timeline by guessing its release year. Because the phone is passed from hand to hand, every screen prioritizes immediate legibility at a glance, generous touch targets, and minimal cognitive load.

The visual language is **dark-only nightclub neon—clean, welcoming, and high-contrast**. A deep near-black violet canvas (`#08050D`) lets soft colored glows, luminous gradients, and crisp white typography take center stage without visual clutter. There is no light mode and no bottom navigation bar; each screen centers on a single clear focus and one primary action anchored at the bottom.

### Brand Identity

- **Logo:** A bold letter **"B"** with a Latin cross cut out of its counter, preceded by three rounded equalizer bars, filled with a vertical gradient from violet (`#6C2BFF`) through pink (`#E84BC7`) to orange (`#FF8A3D`).
- **Wordmark:** **"BEATSPAN"** in white (`#F8F7FC`), thin geometric uppercase with wide letter spacing, where both **"A"** letters are replaced by small faceted triangles (the first violet `#6C2BFF`, the second orange `#FF8A3D`).
- **Tagline:** **"MUSIC. FAITH. CONNECT."** in widely spaced uppercase filled with the brand gradient.

## Colors

The palette is strictly dark-mode. Deep violet-blacks ground the interface so vibrant gradients, pink neon rings, and cyan accents pop cleanly in dim rooms. Exact brand and functional hex values are preserved verbatim:

- **Background & Surfaces:** `#08050D` for the main app canvas, `#110B1A` for elevated cards and containers, and `#000000` for the QR camera viewfinder and modal overlays.
- **Gradients (CSS `linear-gradient`):**
  - *Primary Gradient* (main buttons, selected states, active switch track): `90deg` left-to-right `#6C2BFF` -> `#FF469E`.
  - *Play Now Gradient* (home screen CTA only): `90deg` left-to-right `#6C2BFF` -> `#FF7A1A`.
  - *Brand / Loading Gradient* (logo, tagline, loading spinner): `#6C2BFF` -> `#E84BC7` -> `#FF8A3D`.
  - *Error Gradient*: `#FF1B8D` -> `#FF5A1B`.
  - *Offline Screen Gradient*: `135deg` diagonal `#FF1B8D` -> `#FF8A00`.
- **Accents & Status:** Accent pink `#FF1B8D`, soft pink `#FFB0CB` (outline buttons, pills), lavender `#CDBDFF` (settings titles, radio rings, back button outline), cyan `#2CCBF5` (glowing circle icons, accordions, bullets), preview badge `#06B6D4`, inline underlined links `#FFC850`, Spotify green `#1DB954` (strictly for Spotify account elements), and form error red `#E32636`.

```yaml
colors:
  background: "#08050D"
  on-background: "#F8F7FC"
  surface: "#110B1A"
  on-surface: "#F8F7FC"
  surface-variant: "#1F1928"
  on-surface-variant: "#A9A2B5"
  camera-black: "#000000"
  primary: "#6C2BFF"
  on-primary: "#FFFFFF"
  primary-gradient-end: "#FF469E"
  play-gradient-end: "#FF7A1A"
  brand-mid: "#E84BC7"
  brand-end: "#FF8A3D"
  accent-pink: "#FF1B8D"
  soft-pink: "#FFB0CB"
  lavender: "#CDBDFF"
  cyan: "#2CCBF5"
  preview-badge: "#06B6D4"
  on-preview-badge: "#08050D"
  link-gold: "#FFC850"
  spotify-green: "#1DB954"
  on-spotify-green: "#08050D"
  error: "#E32636"
  on-error: "#FFFFFF"
  error-gradient-end: "#FF5A1B"
  offline-gradient-end: "#FF8A00"
  outline: "#342D3E"
  outline-muted: "#4B4355"
```

## Typography

**Montserrat** is the sole typeface across all Beatspan screens, chosen for its geometric clarity, wide weight range, and strong uppercase presence in dark environments.

- **Screen Headlines:** `22px–32px` ExtraBold (`800`) or Black (`900`), uppercase and centered for instant recognition across the table.
- **Section Titles:** `20px–24px` Bold (`700`).
- **Body Copy:** `14px–18px` Regular (`400`) with `1.5` line height; secondary/supporting copy uses `#A9A2B5` or `70%` white (`rgba(248, 247, 252, 0.7)`).
- **Button Labels:** `14px` Black (`900`) uppercase with generous tracking (`1.4px`).
- **Icons:** Material Symbols Rounded (`Material Symbols Rounded`), rendered in white (`#F8F7FC`) or cyan (`#2CCBF5`).

Icons: Material Symbols Rounded

```yaml
typography:
  display-lg:
    fontFamily: "Montserrat"
    fontSize: 32px
    fontWeight: 900
    lineHeight: 38px
    letterSpacing: 1.5px
  headline-lg:
    fontFamily: "Montserrat"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: 0.75px
  headline-md:
    fontFamily: "Montserrat"
    fontSize: 22px
    fontWeight: 800
    lineHeight: 28px
    letterSpacing: 0.5px
  title-lg:
    fontFamily: "Montserrat"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: 0px
  title-md:
    fontFamily: "Montserrat"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Montserrat"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 27px
    letterSpacing: 0px
  body-md:
    fontFamily: "Montserrat"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Montserrat"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Montserrat"
    fontSize: 14px
    fontWeight: 900
    lineHeight: 18px
    letterSpacing: 1.4px
  label-md:
    fontFamily: "Montserrat"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 1.5px
  label-sm:
    fontFamily: "Montserrat"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 1.8px
```

## Layout & Spacing

Designed exclusively for **Android portrait (`375x812`)** in a single-column fluid layout with `16px–24px` horizontal side margins. Screens contain few elements, generous vertical breathing room, and a single primary action anchored cleanly near the bottom thumb zone. There is no bottom navigation bar; top navigation uses `44px` circular back or close buttons.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
  page-margin-compact: 16px
```

## Elevation & Depth

Hierarchy is built through **tonal layering, subtle translucent borders, and soft neon glows** rather than heavy drop shadows:

- **Standard Cards:** `#110B1A` surface with a `1px` white border at `15%` opacity (`rgba(255, 255, 255, 0.15)`).
- **Form & Player Cards:** Deep black ambient shadow (`0 16px 40px rgba(0, 0, 0, 0.75)`) to separate the active player or input sheet from the background.
- **Hero Icon Rings:** Circular badges framed by a `2px` `#FF469E` border and a soft pink outer glow (`0 0 28px rgba(255, 70, 158, 0.45)`).
- **Primary CTAs:** Subtle colored glow (`0 8px 24px rgba(108, 43, 255, 0.35)`) matching the button's gradient so the primary action stands out immediately in low light.

## Shapes

Rounded, tactile geometry makes every target feel friendly and effortless to tap when passing the phone around a table:

- **Buttons:** `56px` tall full pills (`28px` / `9999px` radius).
- **Header Round Buttons:** `44px` full circles (`9999px` radius).
- **Standard & Selectable Option Cards / Text Fields:** `12px` corner radius.
- **Form Cards:** `16px` corner radius.
- **Player Cards:** `32px` corner radius.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 28px
  2xl: 32px
  full: 9999px
```

## Motion & Micro-interaction

Motion is energetic yet controlled—responsive enough for party-game pacing without distracting from the physical card game:

- **Tactile Press Feedback:** Buttons and selectable cards scale slightly (`scale(0.97)`) within `120ms` on tap.
- **Screen & Card Transitions:** Smooth deceleration (`250ms`) when a scanned song card or modal enters.
- **Loading Spinner:** Continuous `900ms` linear rotation on the `72px` brand-gradient ring while resolving a scanned track.
- **Restraint:** Respect `prefers-reduced-motion`; animate only `transform` and `opacity`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
  spinner-loop:
    duration: 900ms
    delay: 0ms
    timingFunction: linear
```

## Voice & Content Strategy

All UI copy is written in **Brazilian Portuguese (`pt-BR`)**.

- **Tone of Voice:** Welcoming, upbeat, and concise—like a friendly host explaining the next move at a game night. Avoid stiff or overly technical phrasing (e.g., use *"Aponte a câmera para o QR Code da carta"* rather than *"Inicialize o leitor óptico"*).
- **Capitalisation:** Headlines and primary button labels use **UPPERCASE** (`"JOGAR AGORA"`, `"ESCANEAR CARTA"`, `"CONECTAR SPOTIFY"`). Body copy, settings descriptions, and form placeholders use **Sentence case**.
- **Terminology:** Keep game terms consistent: *carta* (card), *linha do tempo* (timeline), *rodada* (round), *prévia* (preview), *configurações* (settings).
- **Action Labels:** Always use clear verb-first action phrases (*"Tocar agora"*, *"Tentar novamente"*, *"Voltar ao início"*).
- **Error & Offline States:** State clearly what happened and give one immediate recovery action (*"Sem conexão com a internet. Verifique seu Wi-Fi e tente novamente."*).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Loading** → `@components/loading.html` — `loading-linear`, `loading-linear-2`, `loading-circular`, `loading-circular-2`, `loading-meter`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
