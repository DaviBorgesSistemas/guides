---
name: "Meeplar Tactile Board-Game System"
description: "Tactile, skeuomorphic-lite mobile design system for Meeplar combining Material Design 3 structure with parchment, kraft paper, carved wood, and per-game identity themes."
---

## Overview

Meeplar (meeple + *placar*, Portuguese for scoreboard) is a mobile score counter for modern board games, supporting both group matches and solo play. The interface feels like a physical tabletop ledger and wooden game box brought to life: warm parchment and kraft paper surfaces, a subtle ~3% paper-grain overlay across the entire UI, deep block-like shadows, and engraved serif numerals.

The design balances **Material Design 3** structural clarity (surface containers, fixed navigation bars, tactile FABs, 44–48px touch targets) with a **Tactile & Skeuomorphic-lite** tabletop skin. While the shared app shell uses parchment, kraft, and dark wood, each supported board game transforms its own scoring screen with a dedicated, unmistakable color identity and thematic layout structure—from a colonial harbor ledger to a Martian mission-control HUD.

## Colors

The shared shell is anchored in warm physical materials: **Parchment** (`#f2e8cc`) as the base canvas, **Kraft** (`#ede4d0`) for elevated cards and containers, near-black **Ink** (`#1e1b19`) for primary typography, and **Wood** (`#3d2410`) for structural borders, dividers, and non-game-specific icons. **Brass Gold** (`#b8860b`) highlights the active bottom navigation pill and key shared accents.

Each board game claims a distinct region of the color wheel so its scoring screen is recognizable by color alone—even when blurred—using its primary identity color generously across background washes, headers, borders, primary buttons, and engraved score numbers:

- **Puerto Rico:** Deep colonial navy (`#0a2540`) with brass (`#b8860b`) used only as a thin secondary trim.
- **Viticulture:** Wine cellar burgundy (`#6b1029`) with muted gold (`#c9a13b`) reserved for grape and barrel icons.
- **Terraforming Mars:** Martian rust orange (`#c1440e`) with terraform teal (`#1f7a6c`) reserved for greenery and oxygen elements.
- **Maracaibo:** Caribbean turquoise (`#0f8b8d`) with warm sand (`#e0b354`) accents.
- **Munchkin:** Neon dungeon magenta-purple (`#9b1fb0`) paired against near-black (`#2b2b2b`) for high-contrast dungeon punch.
- **Carcassonne:** Medieval forest green (`#37552c`) with terracotta roof-tile (`#b5533c`) accents.
- **Nucleum:** Industrial graphite (`#232323`) base with neon reactor-green glow (`#39ff88`) reserved exclusively for active or highlighted values.

```yaml
colors:
  parchment: "#f2e8cc"
  on-parchment: "#1e1b19"
  kraft: "#ede4d0"
  on-kraft: "#1e1b19"
  wood: "#3d2410"
  on-wood: "#f2e8cc"
  ink: "#1e1b19"
  brass: "#b8860b"
  on-brass: "#1e1b19"

  puerto-rico: "#0a2540"
  on-puerto-rico: "#FFFFFF"
  puerto-rico-trim: "#b8860b"

  viticulture: "#6b1029"
  on-viticulture: "#FFFFFF"
  viticulture-accent: "#c9a13b"

  terraforming-mars: "#c1440e"
  on-terraforming-mars: "#FFFFFF"
  terraforming-mars-accent: "#1f7a6c"

  maracaibo: "#0f8b8d"
  on-maracaibo: "#151211"
  maracaibo-accent: "#e0b354"

  munchkin: "#9b1fb0"
  on-munchkin: "#FFFFFF"
  munchkin-contrast: "#2b2b2b"

  carcassonne: "#37552c"
  on-carcassonne: "#FFFFFF"
  carcassonne-accent: "#b5533c"

  nucleum: "#232323"
  on-nucleum: "#FFFFFF"
  nucleum-glow: "#39ff88"

  light:
    primary: "#3d2410"
    on-primary: "#f2e8cc"
    secondary: "#b8860b"
    on-secondary: "#1e1b19"
    surface: "#f2e8cc"
    on-surface: "#1e1b19"
    surface-container: "#ede4d0"
    on-surface-variant: "#50453e"
    outline: "#3d2410"
    error: "#ba1a1a"
    on-error: "#ffffff"
```

## Typography

Meeplar pairs **Cinzel** (a carved, monumental serif) with **Inter** (a crisp, legible geometric sans-serif).

- **Cinzel** is mandatory for all score numbers, game titles, top-bar headers, and section headlines—giving every point tally an engraved, tabletop-plaque weight.
- **Inter** is used for all UI labels, player names, metadata, rules notes, audio track titles, and instructional copy.

All score readouts use `tabular-nums` so digits align cleanly as scores increment or decrement.

```yaml
typography:
  display-lg:
    fontFamily: "Cinzel"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: 0.5px
  display-lg-mobile:
    fontFamily: "Cinzel"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: 0.25px
  score-hero:
    fontFamily: "Cinzel"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: 0.5px
  score-hero-mobile:
    fontFamily: "Cinzel"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: 0.25px
  headline-lg:
    fontFamily: "Cinzel"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: 0.5px
  headline-md:
    fontFamily: "Cinzel"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0.75px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.25px
```

## Layout & Spacing

All screens are designed for a **mobile viewport (~390x844px)** in a single-column flow, respecting top notch/status-bar and bottom home-indicator safe areas.

- **Fixed Top Header:** Wood-textured bar with a centered uppercase Cinzel title in the active game's identity color (or Wood on shell screens), a menu icon on the left, and a match-history icon on the right.
- **Fixed Mini Audio Player:** Appears above the bottom navigation during an active match, styled in the active game's identity color, displaying track title, play/pause, and skip controls for the user's local ambient playlist.
- **Fixed Bottom Navigation:** 3 items—**Players**, **Scores**, **Leaderboard**—with the active destination highlighted in a brass-gold pill.
- **Touch Targets:** Every interactive control (buttons, steppers, list rows, nav items, mini-player controls) meets a minimum **44–48px** hit target.

A 4px base grid governs all spacing so physical cards, wooden borders, and score cells align cleanly.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  page-margin: 16px
  touch-min: 48px
```

## Elevation & Depth

Depth is physical rather than ethereal. Cards, score tiles, and floating action buttons cast crisp, grounded, slightly warm drop shadows (`0 4px 0` or `0 6px 12px` tinted toward `#1e1b19` / `#3d2410`) reminiscent of stacked wooden tokens and thick punchboard tiles resting on parchment.

- **Paper Grain Overlay:** A subtle ~3% opacity SVG noise/paper-grain texture sits across the entire viewport (`pointer-events: none`) to unify digital surfaces with physical tabletop stock.
- **Borders:** Structural 1px–2px borders in Wood (`#3d2410` at 20%–100% opacity) or the active game's accent color reinforce tactile separation.

## Shapes

Meeplar avoids both sharp 0px rectangles and pill-shaped capsules on content surfaces. Corners are softly blunted—**4px** on buttons and inputs, **8px** on cards and containers—evoking die-cut cardboard game pieces and wooden chits. Even the active bottom-nav highlight uses a softly blunted pill (`8px` or `12px`) rather than a full stadium capsule.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 8px
  lg: 12px
```

## Motion & Micro-interaction

Interactions feel immediate and mechanical, like flipping a wooden score tile or pressing a brass counter.

- **Tap & Stepper Feedback:** Instant 100ms press-down (`translateY(1px)` and reduced shadow depth) so incrementing scores feels physical.
- **Surface Transitions:** Drawers, modals, and playlist sheets enter with a smooth 220ms deceleration and exit in 150ms.
- **Restraint:** Respect `prefers-reduced-motion`; animate only `transform` and `opacity`.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, crisp, and tabletop-literate—like a well-printed rulebook reference card. Never arcade-cheesy or overly corporate.
- **Capitalisation:** Uppercase **Cinzel** for top-bar game titles and major section headers; Sentence case **Inter** for labels, buttons, and empty states.
- **Terminology:** Use *Match* (not "session"), *Players* (not "users"), *Score* / *VP* (victory points), and *Ambient Playlist* (for local audio tracks).
- **Empty & Error States:** Concise, helpful, and action-oriented (e.g., *"No local tracks added yet. Import audio files from your device to set the table mood."*).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Stepper** → `@components/stepper.html` — `stepper-standard`, `stepper-invalid`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
