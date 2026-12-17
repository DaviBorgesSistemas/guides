---
name: "Anil — Vibrant Social System"
description: "Mobile-first design system for Anil, a clean, high-contrast Brazilian Portuguese photo-sharing social network with a calm lavender-white canvas, confident indigo actions, and a spectrum gradient reserved for brand moments."
---

## Overview

**Anil** is a photo-sharing social network built from a single Flutter codebase for Android, iOS, and web, with mobile portrait (`375x812`) as the primary canvas and adaptive layouts for tablet and desktop.

The visual direction is **Vibrant Social System** — energetic, high-contrast, and uncluttered. User photography is the hero; the surrounding chrome stays calm, bright, and out of the way. A single confident indigo drives interactive actions, while a warm-to-indigo spectrum gradient is reserved strictly for brand moments: unseen story rings, the `AO VIVO` badge, the logo mark, and the create button highlight. Light theme only, with crisp `1px` hairlines, generous `8px`-grid whitespace, and soft elevation reserved solely for floating surfaces. No glassmorphism, no neon, and no gradients on regular buttons.

## Colors

The palette pairs a faint lavender-white canvas (`#FCF8FF`) and crisp white cards (`#FFFFFF`) with deep charcoal-ink text (`#1B1B24`) and a single confident indigo (`#413FD6`) for primary actions. Muted lavender-slate (`#575897`) handles secondary metadata, `#F1EDFA` provides subtle fills for inputs, received chat bubbles, and skeletons, and `#E3DEF0` draws `1px` hairlines and seen story rings.

- **Primary (`#413FD6`):** Buttons, text links, active focus rings, sent chat bubbles, and active profile/tab indicators. Hover and pressed states shift to `#5B5BF0` (`primary-container`); selected tints and avatar placeholders use `#E4E1FF` (`primary-soft`).
- **Secondary (`#575897`):** Secondary and muted text, timestamps, locations, and inactive metadata.
- **Tertiary (`#8F4000`):** Warm amber-brown accent used sparingly for `Novo` badges (on `#FFF1E6`), verified-style marks, and mention highlights.
- **Spectrum Gradient (brand moments only):** `linear-gradient(135deg, #FF9F1C 0%, #D6249F 50%, #413FD6 100%)` — used exclusively for unseen story rings, `AO VIVO` pills, the logo mark, brand splash, and create button highlight. Never used on regular buttons.
- **Semantic:** `#ED4956` for errors and filled like hearts; `#2ECC71` for success states.

```yaml
colors:
  primary: "#413FD6"
  on-primary: "#FFFFFF"
  primary-container: "#5B5BF0"
  on-primary-container: "#FFFFFF"
  primary-soft: "#E4E1FF"
  on-primary-soft: "#1B1B24"
  secondary: "#575897"
  on-secondary: "#FFFFFF"
  tertiary: "#8F4000"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#FFF1E6"
  on-tertiary-container: "#8F4000"
  background: "#FCF8FF"
  on-background: "#1B1B24"
  surface: "#FFFFFF"
  on-surface: "#1B1B24"
  surface-subtle: "#F1EDFA"
  on-surface-variant: "#575897"
  outline: "#E3DEF0"
  outline-variant: "#E3DEF0"
  error: "#ED4956"
  on-error: "#1E1E1E"
  error-container: "#FFEDEA"
  on-error-container: "#93000A"
  success: "#2ECC71"
  on-success: "#1B1B24"
  like: "#ED4956"
  spectrum-warm: "#FF9F1C"
  spectrum-magenta: "#D6249F"
  spectrum-indigo: "#413FD6"
```

## Typography

**Poppins** (`600`, `700`) anchors brand identity and screen-level hierarchy: the lowercase `anil` wordmark (`700`), screen titles (`22px/600`), profile names (`18px/600`), and section titles (`16px/600`). **Inter** (`400`, `600`, `700`) powers all UI and body copy: `14px/400` body text, `14px/600` usernames and buttons, `12px/400` metadata and relative timestamps, `11px/400` avatar captions, and `10px/700` live badges. Counters (likes, followers, comments) use Inter `600` with tabular figures (`tnum`) and compact Brazilian Portuguese formatting (`1,2 mil`, `12,4 mi`).

Icons use a consistent `1.75px` outline stroke with rounded caps (`Material Symbols Outlined` for system UI, with active navigation and action states switching to filled `#1B1B24` or `#ED4956` for likes).

```yaml
typography:
  brand-wordmark:
    fontFamily: "Poppins"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.5px
  screen-title:
    fontFamily: "Poppins"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.3px
  profile-name:
    fontFamily: "Poppins"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  section-title:
    fontFamily: "Poppins"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-username:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-button:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  counter-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
    fontFeature: "tnum"
  meta-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  caption-xs:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 14px
    letterSpacing: 0px
  badge-xs:
    fontFamily: "Inter"
    fontSize: 10px
    fontWeight: 700
    lineHeight: 12px
    letterSpacing: 0.4px
```

## Layout & Spacing

Anil uses a strict **8px grid** (`8px`, `16px`, `24px`, `32px`, with `4px` micro-steps for tight icon/text pairs). Mobile portrait (`375x812`) is the primary layout target with `16px` horizontal screen margins, a `56px` white top app bar with a `1px` bottom hairline, and a `64px` white bottom navigation bar with a `1px` top hairline. Post media runs full-bleed (`1:1` or `4:5`) inside feed cards without side rounding.

- **Tablet (`>= 768px`):** Feed column centers at `600px` max width; navigation adapts to a compact rail.
- **Desktop (`>= 1024px`):** Persistent left navigation sidebar (`240px`) with soft floating elevation, centered `600px` feed, and optional contextual suggestions rail on wide viewports (`>= 1280px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  screen-margin: 16px
  topbar-height: 56px
  bottomnav-height: 64px
```

## Elevation & Depth

Anil is a **flat, hairline-defined** system. Surfaces separate through clean contrast (`#FFFFFF` cards on `#FCF8FF` canvas) and crisp `1px` `#E3DEF0` borders rather than drop shadows.

Floating elevation (`0 8px 24px rgba(27, 27, 36, 0.08)`) is reserved strictly for ephemeral or floating chrome: **bottom sheets**, **dropdown menus**, **floating action buttons**, and the **desktop sidebar**. Never apply drop shadows to feed cards, story trays, buttons, or inputs.

## Shapes

Corner radii follow clear functional tiers:

- **Media (`0px` / `none`):** Post photos and carousel frames sit square-edged, edge-to-edge inside post cards.
- **Controls (`8px` / `DEFAULT`):** Primary/secondary buttons (`40px` tall), text inputs (`44px` tall), and the center `Criar` navigation button (`40px` square).
- **Containers (`16px` / `lg`):** Cards and bottom sheets (bottom sheets round top corners only: `16px 16px 0 0`).
- **Pills & Avatars (`9999px` / `full`):** Filter chips, `AO VIVO` and `Novo` badges, carousel counters, avatars (`24px`, `32px`, `48px`, `64px`), and story rings.

```yaml
rounded:
  none: 0px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is snappy, tactile, and respectful of `prefers-reduced-motion`. Only `transform` and `opacity` are animated:

- **Like pop:** Heart icon scales `1 -> 1.3 -> 1` with a subtle `-8deg` tilt over `280ms`.
- **Double-tap photo heart:** Large white heart fades and scales up (`0.6 -> 1.1 -> 1`) at the photo center, then fades out.
- **Screen transitions:** Horizontal slide (`260ms`) matching native mobile navigation.
- **Bottom sheets & modals:** Fade + upward slide (`240ms` enter with deceleration, `160ms` exit with acceleration).
- **Skeletons:** `#F1EDFA` blocks with a gentle horizontal shimmer matching exact avatar, text line, and media shapes.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  like-pop:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  double-tap-heart:
    duration: 600ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  screen-slide:
    duration: 260ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  sheet-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  sheet-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

All UI copy is written in **Brazilian Portuguese** with a **lively, friendly, and uncluttered** tone — warm without slang overload, concise so photography stays central.

- **Capitalisation:** Sentence case across headings, buttons, tabs, and menu items (`Ver todos os 14 comentários`, `Editar perfil`, `Publicar foto`). The wordmark `anil` is always lowercase.
- **Terminology:** Consistent Portuguese terms: `Início`, `Buscar`, `Criar`, `Explorar`, `Perfil`, `Seguir`, `Seguindo`, `Curtidas`, `Comentários`, `Salvar`, `Mensagens`, `Notificações`, `AO VIVO`, `Novo`.
- **Button & action labels:** Clear action verbs (`Seguir`, `Enviar`, `Publicar`, `Salvar`). Follow toggles between primary `Seguir` and secondary `Seguindo` with a chevron.
- **Numbers & relative time:** Tabular figures with Brazilian decimal comma and compact suffixes (`1,2 mil`, `12,4 mi`, `128 curtidas`). Relative timestamps use concise Portuguese phrasing (`agora`, `há 15 min`, `há 2 h`, `há 3 d`).
- **Empty & error states:** Helpful and direct, always offering a next action (`Ainda não há publicações por aqui. Siga pessoas para ver fotos no seu feed.` / `Não foi possível carregar. Tentar novamente.`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Avatar** → `@components/avatar.html` — `avatar-image`, `avatar-editable`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Skeleton** → `@components/skeleton.html` — `skeleton-text`, `skeleton-card`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
