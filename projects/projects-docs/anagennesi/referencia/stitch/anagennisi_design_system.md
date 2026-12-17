---
name: "Anagennisi"
description: "Warm, calm, and airy 2026 visual system for the Anagennisi church community mobile companion app."
---

## Overview

Anagennisi is a warm, everyday companion app for a church community—designed as a space for reflection, connection, and belonging rather than a corporate dashboard or a gamified tracker. The visual language is light, calm, and unhurried: soft off-white and warm-linen backgrounds replace heavy solid app bars, generously rounded cards with soft ambient depth replace dense divided lists, and a soothing sage-green primary accent (nodding to the community's teal-and-dove heritage) is paired sparingly with warm terracotta and sunlit gold highlights.

## Colors

The palette pairs warm, paper-like neutrals with a grounded **Sage Green** primary accent for primary actions, active navigation pills, and key interactive states. **Terracotta** and **Warm Gold** are used sparingly for secondary highlights such as "New" or "Live" badges, never competing with primary calls to action.

- **Primary (Sage Green):** Calm, welcoming, and organic; used for primary pill buttons, active bottom-navigation pills, and key interactive highlights.
- **Secondary (Warm Terracotta) & Tertiary (Sunlit Gold):** Reserved for gentle status badges ("Live", "New"), event highlights, and warm accents that need to stand apart from primary actions.
- **Neutrals (Warm Ivory & Linen):** Soft off-white (`#FAF9F6`) and warm-gray (`#F5F3EF`) canvases paired with crisp `#FFFFFF` elevated cards and subtle warm-gray borders.

```yaml
colors:
  warm-ivory: "#FAF9F6"
  warm-linen: "#F5F3EF"
  sage-tint: "#E8F0EC"
  terracotta-badge: "#C55347"
  gold-highlight: "#FDC57E"
  light:
    primary: "#3A6452"
    on-primary: "#FFFFFF"
    primary-container: "#537D6A"
    on-primary-container: "#F5FFF7"
    secondary: "#A43B31"
    on-secondary: "#FFFFFF"
    secondary-container: "#FD7D6E"
    on-secondary-container: "#711611"
    tertiary: "#7C5417"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#986C2E"
    on-tertiary-container: "#FFFBFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FEF9F0"
    on-background: "#1D1C17"
    surface: "#FEF9F0"
    surface-dim: "#DED9D1"
    surface-bright: "#FEF9F0"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F8F3EB"
    surface-container: "#F2EDE5"
    surface-container-high: "#ECE8DF"
    surface-container-highest: "#E6E2DA"
    on-surface: "#1D1C17"
    surface-variant: "#DDE4DE"
    on-surface-variant: "#414944"
    outline: "#717974"
    outline-variant: "#C0C8C2"
    inverse-surface: "#32302B"
    inverse-on-surface: "#F5F0E8"
    inverse-primary: "#A3D0BA"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#A3D0BA"
    on-primary: "#0A3728"
    primary-container: "#6F9A85"
    on-primary-container: "#002418"
    secondary: "#FFB4AA"
    on-secondary: "#640B09"
    secondary-container: "#87261E"
    on-secondary-container: "#FF9F93"
    tertiary: "#F4BD76"
    on-tertiary: "#462A00"
    tertiary-container: "#B88847"
    on-tertiary-container: "#2E1A00"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#14130F"
    on-background: "#E6E2DA"
    surface: "#14130F"
    surface-dim: "#14130F"
    surface-bright: "#3B3934"
    surface-container-lowest: "#0F0E0A"
    surface-container-low: "#1D1C17"
    surface-container: "#21201B"
    surface-container-high: "#2B2A25"
    surface-container-highest: "#36352F"
    on-surface: "#E6E2DA"
    surface-variant: "#414944"
    on-surface-variant: "#C0C8C2"
    outline: "#8B938D"
    outline-variant: "#414944"
    inverse-surface: "#E6E2DA"
    inverse-on-surface: "#32302B"
    inverse-primary: "#3D6754"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

A warm, humanist-geometric pairing that feels softer and friendlier than legacy system Roboto. **Quicksand** (medium and semibold) brings gentle, rounded warmth to display and section headings, while **AR One Sans** delivers open, effortless legibility across body copy, event details, and navigation labels. **Source Code Pro** is reserved for occasional tabular figures or reference codes.

Icons use **Material Symbols Outlined** rendered in a light, thin-outline weight (`font-variation-settings: 'FILL' 0, 'wght' 300, 'GRAD' 0, 'opsz' 24`) with rounded terminals so every icon feels calm and approachable.

```yaml
typography:
  display-md:
    fontFamily: "Quicksand"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.4px
  display-md-mobile:
    fontFamily: "Quicksand"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Quicksand"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Quicksand"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-lg:
    fontFamily: "AR One Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "AR One Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "AR One Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0.1px
  body-md:
    fontFamily: "AR One Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "AR One Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.15px
  label-md:
    fontFamily: "AR One Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "AR One Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Designed mobile-first around a **Fluid Single-Column Grid** (390px base viewport, expanding cleanly up to a 640px centered reading column on tablet) with **20px** horizontal page margins and generous vertical breathing room (**24px–32px** between sections).

- **Card Internal Padding:** `18px` to `20px` (`gutter-lg`) on all sides so text and imagery never feel cramped.
- **No Dense List Dividers:** Separate items with vertical whitespace (`12px`–`16px` gaps) or individual rounded cards rather than hairline horizontal dividers.
- **Navigation Shell:** A light, spacious bottom navigation bar (`Home`, `Events`, `Groups`, `Give`, `Profile`) with `88px` bottom safe-area clearance on scrollable pages. Secondary utilities live in a clean "More" sheet/drawer rather than a solid dark app bar.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  card-pad: 20px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 28px
  page-margin: 20px
```

## Elevation & Depth

Hierarchy relies on **tonal surface warmth** and **extra-diffused ambient shadows** rather than heavy Material drop shadows.

- **Primary Cards:** Crisp `#FFFFFF` (`light-surface-container-lowest`) resting on `#FAF9F6` (`warm-ivory`) or `#F5F3EF` (`warm-linen`), paired with a subtle `1px` warm-gray border (`rgba(192, 200, 194, 0.45)`) and a soft, low-opacity shadow (`0 6px 24px -4px rgba(29, 28, 23, 0.05)`).
- **Bottom Navigation Bar:** Translucent light surface (`rgba(250, 249, 246, 0.92)` with subtle backdrop blur) and a whisper-thin top border, keeping the active tab highlighted with a soft sage-tinted pill (`#E8F0EC` / `sage-tint`).
- **No Hard Edges:** Never use sharp-cornered boxes or high-contrast drop shadows.

## Shapes

Every container and interactive element uses soft, organic curvature. Cards are generously rounded (`20px`–`24px`), inner thumbnails use `14px`–`16px`, and all primary/secondary buttons, filter chips, and active navigation indicators are full pills (`9999px`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 14px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is unhurried, organic, and gentle—supporting a calm, reflective atmosphere. Interactive taps respond promptly while drawers, sheets, and tab pills glide smoothly without bounce or overshoot. All transitions honor `prefers-reduced-motion` and animate only `transform` and `opacity`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 1, 1)
  pill-slide:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.25, 0.8, 0.25, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Warm, welcoming, unhurried, and trustworthy. Copy sounds like a thoughtful friend or pastor inviting you in—never corporate, never urgent or salesy, and never gamified (no streaks, points, or leaderboards).
- **Capitalisation:** Sentence case across headings, buttons, navigation labels, and badges (e.g., `"Join Sunday gathering"`, `"New reflection"`).
- **Button & Action Labels:** Clear, gentle verb phrases naming the outcome (`"Save my spot"`, `"Listen to reflection"`, `"Give once"`), avoiding generic `"Submit"` or `"OK"`.
- **Empty & Error States:** Reassuring and helpful (`"Nothing scheduled for today—take a quiet moment"` or `"We couldn't load this right now. Try again in a moment."`).
- **Dates & Times:** Friendly, human-readable formatting (`"Sunday, 10:00 AM"`, `"Today"`, `"In 2 days"`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
