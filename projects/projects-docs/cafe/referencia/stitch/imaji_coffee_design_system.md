---
name: "Imaji Coffee — Design System"
description: "Calm, editorial, warm design system for Imaji Coffee's table-ordering mobile web app and responsive store manager & cashier dashboard."
---

## Overview

**Imaji Coffee** is a specialty coffee shop product built around two calm, tactile digital surfaces:

1. **Customer Table Web App (Mobile Only — 375×812 portrait, max-width 430px):** Guests scan a table QR code, browse the menu, send orders straight to the coffee bar, call the waiter, track each order's progress, and close their tab from their phone—no login required (logging in is optional for collecting loyalty points).
2. **Store Manager & Cashier Dashboard (Responsive Web — 1440×900 desktop, 375×812 mobile):** Live order queue, point of sale (PDV), menu availability, customers, analytics, and settings. Desktop features a floating left sidebar; below `900px` the sidebar collapses into a slide-in drawer and a floating bottom navigation bar appears.

The visual language is **calm, editorial, and warm**, inspired by natural-products e-commerce and boutique café menus. Deep petrol green, blush rose, and terracotta anchor an airy off-white canvas paired with an elegant serif for headlines, light cards with soft layered shadows, generous whitespace, product photography on blush backdrops, and small uppercase letter-spaced labels.

### Decorative Motifs & Brand Mark

- **Wavy Hill Lines:** Soft wavy "hill" silhouettes along the bottom of hero areas and product image tiles (white at `7–10%` opacity on petrol hero surfaces; subtle blush/white tint on image tiles).
- **Hero Icon Halo:** A thin circular ring with a dashed inner ring behind hero icons.
- **Brand Mark:** A rounded-square app icon (`22%` corner radius) filled in petrol `#0F4C55` with a soft aqua wave (`#16626C`) across the bottom fifth; centered inside is a blush (`#F2C3B3`) coffee bean tilted ~28° with a petrol curved slit. Paired with the wordmark **"IMAJI"** in `DM Serif Display` and **"COFFEE CO."** in small letter-spaced `Inter` below.

### Do's and Don'ts

- **Do** use generous whitespace, soft layered shadows, and sentence-case serif headlines with the final key word or phrase italicized in terracotta.
- **Do** keep all UI copy in Brazilian Portuguese (`pt-BR`) and currency in Brazilian format (`R$ 6,50`).
- **Don't** use neon colors, glassmorphism, harsh outlines, or gradients on buttons.

## Colors

Imaji Coffee defaults to a warm **Light Theme** and includes a deliberate **Dark Theme** for low-light café environments.

- **Light Mode:** Warm off-white background (`#FAF6F3`), crisp white cards (`#FFFFFF`), hairline borders (`#EFE5E0`), stronger borders (`#E2D3CC`), deep petrol ink (`#0F3F45`), petrol primary (`#0F4C55`) with hover (`#3E7F86`), blush surfaces (`#F8DFD6`, `#FBE7E0`), rose chart bars (`#F1C7B9`), and terracotta/clay (`#B9694F`) for headline emphasis, stars, favorite hearts, count badges, level pills, and quote marks.
- **Dark Mode:** Deep petrol ground (`#0A2A2F`), elevated cards (`#103840`), subtle borders (`#1D4A51`), warm cream ink (`#F6ECE7`), hero (`#0D343A`), blush surfaces (`#16454C`), blush primary accent (`#F2C3B3`) with dark petrol text (`#0A2A2F`), and clay (`#E9A28A`).
- **Semantic Statuses:** Success (`#2C8566` on `#E3F2EC` light / `#5CCB9E` dark), Warning / In Progress (`#A36A25` on `#FBF0DF` light / `#E9B467` dark), Error / Cancelled (`#C2475A` on `#FBE8EB` light / `#F08A9A` dark).

```yaml
colors:
  petrol: "#0F4C55"
  aqua-wave: "#16626C"
  warm-tan: "#C98A73"
  light:
    background: "#FAF6F3"
    on-background: "#0F3F45"
    surface: "#FFFFFF"
    on-surface: "#0F3F45"
    surface-blush: "#F8DFD6"
    on-surface-blush: "#0F3F45"
    surface-soft: "#FBE7E0"
    on-surface-soft: "#0F3F45"
    primary: "#0F4C55"
    on-primary: "#FFFFFF"
    primary-hover: "#3E7F86"
    on-primary-hover: "#FFFFFF"
    hero: "#0F4C55"
    on-hero: "#FFFFFF"
    hero-highlight: "#F3CFC2"
    secondary-text: "#46666A"
    muted-text: "#86999A"
    placeholder-text: "#BACACA"
    border-hairline: "#EFE5E0"
    border-strong: "#E2D3CC"
    rose: "#F1C7B9"
    terracotta: "#B9694F"
    success: "#2C8566"
    success-container: "#E3F2EC"
    warning: "#A36A25"
    warning-container: "#FBF0DF"
    error: "#C2475A"
    error-container: "#FBE8EB"
  dark:
    background: "#0A2A2F"
    on-background: "#F6ECE7"
    surface: "#103840"
    on-surface: "#F6ECE7"
    surface-blush: "#16454C"
    on-surface-blush: "#F6ECE7"
    primary: "#F2C3B3"
    on-primary: "#0A2A2F"
    hero: "#0D343A"
    on-hero: "#F6ECE7"
    secondary-text: "#C6D6D4"
    muted-text: "#8FAAAA"
    border-hairline: "#1D4A51"
    border-strong: "#1D4A51"
    terracotta: "#E9A28A"
    success: "#5CCB9E"
    warning: "#E9B467"
    error: "#F08A9A"
```

## Typography

Headlines pair **DM Serif Display** (regular `400`, sentence case, line-height `1.08`, letter-spacing `-0.01em`) with **Inter** for all UI, body, tabular numbers, and uppercase letter-spaced labels.

- **Headline Emphasis:** The key word or phrase at the end of a headline is set in terracotta `#B9694F` italic (e.g., *"O que vamos tomar **hoje?**"*). Never set headlines in all-caps.
- **Big Numbers:** Totals, loyalty streaks, and amounts to pay use `DM Serif Display`. Table cells and dashboard stat figures use `Inter` semibold with tabular figures (`tnum`).
- **Decorative Quote Mark:** Editorial quotes feature a decorative open-quote mark (`“`) in `Georgia` `30px` terracotta above the quote.
- **Icons:** Crisp `20px` outline icons with `1.6px` stroke width and round caps and joins (cup, iced drink, croissant, cake, bag, receipt, heart, star, clock, flame, bell, user, home, search, grid, POS terminal, chart, users, sliders).

```yaml
typography:
  display-lg:
    fontFamily: "DM Serif Display"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 43px
    letterSpacing: -0.4px
  display-lg-mobile:
    fontFamily: "DM Serif Display"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 35px
    letterSpacing: -0.32px
  headline-lg:
    fontFamily: "DM Serif Display"
    fontSize: 34px
    fontWeight: 400
    lineHeight: 37px
    letterSpacing: -0.34px
  headline-lg-mobile:
    fontFamily: "DM Serif Display"
    fontSize: 30px
    fontWeight: 400
    lineHeight: 33px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "DM Serif Display"
    fontSize: 23px
    fontWeight: 400
    lineHeight: 27px
    letterSpacing: -0.23px
  headline-sm:
    fontFamily: "DM Serif Display"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: -0.17px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 17px
    letterSpacing: 0px
  stat-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
    fontFeature: "tnum"
  label-lg:
    fontFamily: "Inter"
    fontSize: 12.5px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 2.5px
  label-md:
    fontFamily: "Inter"
    fontSize: 10.5px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 1.68px
  label-sm:
    fontFamily: "Inter"
    fontSize: 10px
    fontWeight: 700
    lineHeight: 12px
    letterSpacing: 0.8px
```

## Layout & Spacing

- **Customer Mobile App:** Portrait `375×812` with a centered content column capped at `430px` and `20px` side margins. Cards sit `12–16px` apart, with `26px` above uppercase section labels.
- **Dashboard (Desktop & Mobile):** `1440×900` desktop layout with a floating left petrol sidebar (`22px` radius, `16px` outer margin) and fluid main workspace. Below `900px`, the sidebar becomes a slide-in drawer and a `66px` floating bottom navigation bar (`24px` radius, `14px` from edges) appears with `14px` mobile side margins.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  section-top: 26px
  page-margin-mobile: 20px
  page-margin-dashboard-mobile: 14px
```

## Elevation & Depth

Cards float gently over the warm off-white canvas using soft, layered, petrol-tinted shadows rather than heavy borders or blurs:

- **Cards & Floating Surfaces:** `0 14px 30px -16px rgba(15, 63, 69, 0.28), 0 2px 6px rgba(15, 63, 69, 0.05)`
- **Filled Buttons:** `0 12px 24px -12px rgba(15, 76, 85, 0.25)`
- **Borders:** Hairline `#EFE5E0` (`1px`) for subtle separation and `#E2D3CC` (`1.5px`) for search inputs, steppers, and outline pill buttons. No glassmorphism, no neon glows, no harsh outlines.

## Shapes

Generous, organic radii reinforce the calm boutique café feel:

- **Customer Cards & Dashboard Sidebar:** `22px`
- **Dashboard Cards & Product Photo Tiles:** `18px`
- **Inputs & Icon Buttons:** `14px`
- **Status Pills:** `8px`
- **Customer Bottom Nav Bar:** `30px` (`24px` on dashboard mobile bottom nav)
- **Pill Buttons, Search Field, Category Chips, Stepper & Toggles:** Full pill (`9999px`)

```yaml
rounded:
  status: 8px
  input: 14px
  tile: 18px
  card: 22px
  nav-dashboard: 24px
  nav-customer: 30px
  full: 9999px
```

## Motion & Micro-interaction

Motion is **gentle and springy**, evoking the unhurried tactile feel of a café ritual. Interactive feedback (favorite hearts, count badge pops, chip selection, toggles) responds with a subtle overshoot spring, while drawers and bottom sheets decelerate smoothly into place. Always honour `prefers-reduced-motion` and animate only `transform` and `opacity`.

```yaml
motion:
  state-change:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Serene, welcoming, and premium-but-simple—*"cada xícara é um pequeno ritual diário"*. Never loud, pushy, or overly promotional.
- **Language & Currency:** All UI text in **Brazilian Portuguese (`pt-BR`)**. Currency formatted in BRL with comma decimal separator (`R$ 6,50`).
- **Capitalisation:** Headlines in sentence case (`DM Serif Display`); section labels, category chips, pill button labels, and mobile top-bar titles (`MESA 07`) in uppercase `Inter` with generous letter-spacing.
- **Terminology & Labels:** Use café-native terms (*Comanda*, *Mesa*, *Em preparo*, *Chamar garçom*, *Fechar conta*). Action buttons name the outcome (*"ADICIONAR +"*, *"VER PEDIDO"*, *"FECHAR COMANDA"*).
- **Empty & Error States:** Warm, helpful, and direct, always offering a clear next step (*"Sua comanda ainda está vazia — explore o cardápio para começar."*).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
