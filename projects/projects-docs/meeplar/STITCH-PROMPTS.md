# Meeplar — Prompts Stitch (v2, identidades por jogo)

![Meeplar: placar para jogos de tabuleiro](assets/banner.svg)

> **Nome:** Meeplar (meeple + placar), antes "Game Counter" / codinome "Tabletop Chronical". Os textos de interface dos prompts estão em inglês porque o Stitch responde melhor, mas o app final é pt-BR. Logo, paleta e temas: [DOCUMENTACAO.md](DOCUMENTACAO.md#6-identidade-visual) e [assets/](assets/).

A paleta anterior usava tons de dourado/oliva em todos os jogos, então os destaques se misturavam. Abaixo está uma paleta mais ampla e separada (um jogo por região da roda de cores) mais um **prompt completo e independente por jogo** — sem template compartilhado com placeholder `[COLOR]` desta vez.

**Atualização v2.1 — layouts temáticos, não só cor de destaque:** a tela de pontuação de cada jogo (seções 4–10) agora também tem sua **própria composição estrutural** inspirada no tema real daquele jogo, não apenas uma versão recolorida da mesma lista de card/stepper — ex.: Puerto Rico lê como um livro-razão de porto com cards de jogador estilo "berço de doca," Carcassonne como um mapa feito de ladrilhos quadrados, Terraforming Mars e Nucleum como painéis HUD sci-fi/industriais com medidores, Munchkin como uma ficha de personagem de RPG. As cores de identidade também são usadas de forma mais generosa agora (fundo cheio e uma textura de fundo específica do jogo substituindo o grão de pergaminho padrão nessas telas), não só uma borda fina de card ou badge. As 7 telas ainda compartilham o mesmo sistema tipográfico base (Cinzel/Inter), a mesma linguagem de raio de borda e o mesmo padrão de interação de stepper/badge, para que se leiam como uma única família de app — só composição, textura e intensidade de cor variam por jogo.

**Atualização v2.2 — jogos customizados:** os jogadores agora podem criar seu próprio jogo inteiramente pelo app (seções 1.5–1.7), escolhendo nome, ícone, cor de destaque, número de jogadores, e ou categorias de pontuação livres (agrupadas em seções, cada uma com seu próprio ícone) ou o modo Trilha de Nível emprestado do Munchkin. Jogos customizados aparecem em sua própria seção "Meus Jogos" na Seleção de Jogo e recebem uma tela de pontuação genérica mas alinhada à identidade visual do app — não um layout ilustrado sob medida como os 7 jogos nativos, já que a regra do jogo não é conhecida de antemão.

## Tabela de identidade de cores atualizada

| Jogo | Identidade | Cor de destaque primária | Secundária/acabamento |
|---|---|---|---|
| **Puerto Rico** | Azul colonial e latão | `#0a2540` (azul-marinho profundo) | `#b8860b` (latão, usado com moderação) |
| **Viticulture** | Adega toscana | `#6b1029` (bordô/vinho) | `#c9a13b` (dourado fosco, só em ícones de uvas/barris) |
| **Terraforming Mars** | Ferrugem e teal de terraformação | `#c1440e` (ferrugem marciana) | `#1f7a6c` (teal de terraformação, só em vegetação) |
| **Maracaibo** | Teal caribenho | `#0f8b8d` (turquesa) | `#e0b354` (areia) |
| **Munchkin** | Masmorra neon | `#9b1fb0` (magenta-roxo) | `#2b2b2b` (preto masmorra, para contraste) |
| **Carcassonne** | Floresta medieval e terracota | `#37552c` (verde floresta) | `#b5533c` (telhado terracota) |
| **Nucleum** | Brilho de reator industrial | `#232323` (grafite) | `#39ff88` (verde neon de reator, só como brilho) |

Isso espalha os jogos entre azul, vermelho-violeta, laranja, ciano, magenta, verde e preto quase absoluto+neon — nenhum vizinho na lista de seleção compartilha mais a mesma família de matiz.

---

## 0. Prompt Mestre (contexto do projeto)

```
I'm building a mobile app (not web) called **Meeplar** (meeple + "placar", Portuguese for scoreboard), a score counter for modern board games, supporting both group matches and solo matches. Every screen should follow the same design system across all future generations:

 **Overall style:** Tactile & Skeuomorphic-lite. Combines Material Design 3 structure (surface containers, FABs, standard interaction patterns) with a "physical" board-game skin: kraft/parchment paper, deep shadows like wooden blocks, a subtle paper-grain texture (~3% opacity) over the whole UI.

 **Base colors (shared shell):** parchment background `#f2e8cc`, elevated surfaces in kraft `#ede4d0`, near-black main text `#1e1b19`, neutral structural "Wood" `#3d2410` for borders/dividers/icons that aren't game-specific.

 **Per-game identity colors (each game gets its own accent, deliberately spread across the color wheel so they never blend together):**
 - Puerto Rico — deep colonial navy `#0a2540`, with brass `#b8860b` used only as a thin secondary trim
 - Viticulture — wine cellar burgundy `#6b1029`, with muted gold `#c9a13b` only on grape/barrel icons
 - Terraforming Mars — Martian rust orange `#c1440e`, with a small terraform-teal `#1f7a6c` accent reserved for greenery/oxygen elements
 - Maracaibo — Caribbean turquoise `#0f8b8d`, with warm sand `#e0b354` accents
 - Munchkin — neon dungeon magenta-purple `#9b1fb0`, against near-black `#2b2b2b` for contrast
 - Carcassonne — medieval forest green `#37552c`, with terracotta roof-tile `#b5533c` accents
 - Nucleum — industrial graphite `#232323` as the base, with a neon reactor-green glow `#39ff88` used only for active/highlighted values

 These identity colors should be used generously (full background washes, headers, borders, primary buttons, score numbers) on each game's own scoring screen, not just as a thin card trim — the goal is that each game's screen is instantly recognizable by color alone, even with the UI blurred. Beyond color, each game's scoring screen also gets its **own structural layout** inspired by that game's real-world theme (e.g. a harbor ledger, a wine label, a mission-control HUD, a tile map, a character sheet) instead of reusing one generic card/stepper template for every game — see sections 4–10 for the specific composition of each.

 **Typography:** Cinzel (serif, "epic") for all score numbers, game titles, and headlines — scores should feel "engraved." Inter for labels, body text, metadata, and instructional copy.

 **Shapes:** softly rounded corners (4px on buttons/inputs, 8px on cards), never fully rounded — evoking slightly blunted cardboard game pieces.

 **Header:** fixed top bar with a subtle "wood" texture pattern, centered uppercase title in Cinzel using that game's identity color, menu icon on the left, history icon on the right.

 **Bottom navigation:** fixed bar with 3 items — Players, Scores, Leaderboard — with the active item highlighted in a gold pill.

 **Format:** all screens at mobile viewport (~390x844px), single column, minimum 44–48px touch targets, respecting safe areas (notch/home indicator).

 **Ambient audio feature (integrated across the whole app):** each game can have a **local ambient audio playlist**, imported from audio files on the user's own phone (not streaming, not an external link). While a match is in progress, a **fixed mini player** appears on scoring screens, styled in that game's identity color. There's a dedicated **"Ambient Playlist"** screen per game to import/manage tracks. The game selection screen shows a visual indicator on games that already have a playlist configured.

I'll send you one prompt per screen from now on, keeping this design system and each game's own identity color consistent.
```

---

## 0.5 Ícone do App / Logo
```
Design an app icon for **Meeplar**, a board-game score-counter mobile app. Square 1024x1024, safe area centered so it crops to a rounded-square (22% radius) icon. Flat vector, no photo-realism, no gradients; it must read clearly at 24 px.

Background: solid wood brown `#3D2410`. Main subject, centered and filling about 70% of the square: a classic **meeple** (the wooden person-shaped game piece: round head, arms spread wide, tapered body, two legs) in solid gold `#C8A040` with softly rounded corners. On the meeple's torso, cut out in the background color, a **tally mark**: four short vertical strokes crossed by one diagonal stroke (the "five-bar gate" of counting). The meeple says "board games", the tally says "score counter", and together they say "Meeplar". Symbol only, no text.

Also provide the same icon recolored per game, keeping the exact same shapes and only swapping the two colors (background / meeple): Puerto Rico `#0A2540` / `#D4A62A`; Viticulture `#6B1029` / `#C9A13B`; Terraforming Mars `#1C1411` / `#C1440E`; Maracaibo `#0F8B8D` / `#E0B354`; Munchkin `#9B1FB0` / `#2B2B2B`; Carcassonne `#37552C` / `#F2E8CC`; Nucleum `#232323` / `#39FF88`. The tally marks always use the background color.

Wordmark (separate from the icon, for splash and store listing): "Meeplar" in Cinzel bold, wood brown `#3D2410` on parchment `#F2E8CC`, tagline "Placar para jogos de tabuleiro." in Inter.
```

## 0.6 Tema do app por jogo (galeria)
```
Create a "theme gallery" reference board for **Meeplar**, mobile app (390x844), to show how the whole app re-skins itself while a match of each game is open. Layout: a 2-column grid of 8 miniature phone frames, each showing the SAME Scoreboard screen (header with game title, three player cards with names Ana / Bruno / Carla and big totals 128 / 114 / 97, one row "Buildings  +  12  -", bottom nav Players / Scores / Leaderboard) in a different theme, with a caption under each frame.

Themes (page background / accent / trim): Meeplar default (parchment `#F2E8CC`, wood `#3D2410`, gold `#C8A040`, used on game selection and history); Puerto Rico (navy `#0A2540`, brass `#B8860B`); Viticulture (burgundy `#6B1029`, muted gold `#C9A13B`); Terraforming Mars (near-black `#1C1411`, rust `#C1440E`, teal `#1F7A6C` only for greenery); Maracaibo (turquoise `#0F8B8D`, sand `#E0B354`); Munchkin (near-black `#2B2B2B`, magenta `#9B1FB0`); Carcassonne (forest green `#37552C`, terracotta `#B5533C`); Nucleum (graphite `#232323`, reactor green `#39FF88` only as glow).

What changes per theme: background, header, accent, score numbers, primary button, the meeple icon in the header, and the texture. What NEVER changes: Cinzel for numbers and titles, Inter for labels, corner radii (4px buttons, 8px cards), 48px touch targets, spacing, bottom-navigation structure, and the positions of the - / + controls. A player should recognize the app instantly and the game by color alone.
```

---

## 1. Seleção de Jogo (tela inicial)
```
Create the "Game Selection" home screen for a mobile app. Toggle at the top to switch between "Group" and "Solo" mode (pill shape with active state highlighted). Below it, a vertical list of game cards, each using its own identity color as an 8px left border AND as the color of the game title text (not just a thin trim): Puerto Rico in navy `#0a2540`, Viticulture in wine burgundy `#6b1029`, Terraforming Mars in rust orange `#c1440e`, Maracaibo in turquoise `#0f8b8d`, Munchkin in neon magenta `#9b1fb0`, Carcassonne in forest green `#37552c`, Nucleum in graphite `#232323` with a neon green `#39ff88` score/badge accent. Each card: cover icon/image on the left, game name in Cinzel in its identity color, subtitle with player count and duration in Inter, "chevron_right" arrow on the right. Add a small translucent circular badge in the top-right corner of each card, with a headphones icon in that game's identity color, visible **only** on games that already have an ambient playlist configured (show this badge on 2–3 cards as an example); tapping the badge opens that game's "Ambient Playlist" screen without opening the full card. Below the catalog list, any user-created custom games appear in their own "My Games" section with a small "CUSTOM" label chip next to the game name (same card style, using that custom game's own chosen accent color from section 1.5). At the very bottom, two secondary rows: "+ Create Custom Game" (leads to screen 1.5) and "View match history."
```

---

## 1.5 Criar Jogo Customizado

```
Create a "Create Custom Game" screen for a mobile app, opened from the "+ Create Custom Game" row on Game Selection, used to let the player define their own board game to track scores for — same purpose as the 7 built-in games (Puerto Rico, Viticulture, etc.), but fully user-configured. Neutral Wood/parchment palette with a small preview accent (the color the user is currently picking, see below) — no fixed game identity yet, since the user is creating one. TopAppBar with a back button, title "New Game," a "Save" text button on the right (disabled until the minimum required fields are filled). Content, top to bottom: a "Game Name" text input (underline style, like the app's other name inputs); an "Icon & Color" row — a horizontal scrollable set of ~12 simple emoji/icon options to represent the game (dice, castle, ship, sword, etc.) and, next to it, a row of selectable color swatches (8–10 options spanning the color wheel) so the custom game gets its own identity color and badge icon, the selected icon+color shown live in a small preview chip at the top of the section; a "Players" card with two number steppers side by side, "Min" and "Max"; a segmented control "Scoring Type" with two options — "Score Categories" (numeric categories with +/-, like Puerto Rico) and "Level Track" (a 1–10 level trail, like Munchkin) — the rest of the screen changes depending on this choice. When "Score Categories" is selected: a "Categories" card with a running list of added categories (each row: small icon, category name, section/group label, a drag handle to reorder, and a trash icon to remove) and a dashed "+ Add Category" row at the bottom, opening the modal in section 1.6. When "Level Track" is selected: a simpler card showing "Levels 1 to 10, first to reach 10 wins" as fixed copy (no further configuration needed, mirroring Munchkin's rules) with a small preview of the 10-pip track style. Full-width primary "Save Game" button at the bottom, using the user's chosen color as its background, disabled until Name + at least 2 categories (or Level Track selected) + valid Min/Max are set.
```

---

## 1.6 Adicionar / Editar Categoria de Pontuação (modal)

```
Create an "Add Category" modal dialog for a mobile app, opened from the "+ Add Category" row on the Create Custom Game screen (also reused for editing an existing category by tapping it). Kraft `#ede4d0` surface, 8px radius, thin Wood `#3d2410` border, soft "wood block" drop shadow, centered on screen, max-width ~340px, dimmed background behind it — matching the other modals in section 16. Dialog title "New Category" (or "Edit Category") in Cinzel. A "Category Name" text input (underline style), a "Section" text input below it with a small helper caption "Group categories together, e.g. \"Buildings\" or \"Bonuses\" — leave blank for no grouping," and a row of the same ~12 simple icon options as screen 1.5 to pick a small icon for this category (used next to its +/- row on the scoring screen). Two buttons at the bottom, right-aligned: a text-only "Cancel" button (Wood-colored, no fill) and a filled "Add" (or "Save") primary button in Gold `#c8a040` with dark text — when editing an existing category, a secondary "Remove Category" text button in an error/red tone appears left-aligned, mirroring the Edit Player dialog's destructive-action pattern (section 16.2).
```

---

## 1.7 Jogo Customizado — Tela de Pontuação (layout temático genérico)

```
Create the scoring screen for a **user-created custom game** in a mobile app — unlike the 7 built-in games, this one has no bespoke illustrated layout (the user could create any game), so it uses a clean, flexible version of the shared parchment/wood/Cinzel design system, tinted in the accent color the user picked for this game in "Create Custom Game" (shown here as an example with a teal accent, but must clearly read as user-configurable, not a fixed brand color). TopAppBar with the custom game's name in Cinzel in its chosen accent color, and its chosen small icon next to the title. Right below the header, the fixed ambient audio mini player, tinted in the same accent color. If the game's Scoring Type is "Score Categories": a list of player cards, one per player, each with a header (player color dot, name, total score in a badge using the game's accent color) and a body listing that game's user-defined categories grouped by their section labels (falling back to a single ungrouped list if no sections were set), each row with the category's chosen icon, its name, and a -/+ stepper — visually this should look like a slightly simpler version of the built-in games' category lists (no illustrated theming), so it's clear this is the "generic but still on-brand" template applied to any custom ruleset. If the game's Scoring Type is "Level Track": reuse the same 10-pip level-trail layout as the Munchkin Level Tracker screen (section 8), but recolored in the custom game's own accent instead of Munchkin's fixed magenta, and without the dark dungeon-comic background texture (kept on the standard parchment shell instead, since this is a generic template, not Munchkin's specific theme).
```

---

## 2. Configuração de Partida

```
Create the "Match Setup" screen for a mobile app, opened after choosing a game on the previous screen. TopAppBar with a back button, game name in Cinzel using that game's own identity color (e.g. navy for Puerto Rico, magenta for Munchkin), history icon. Content: a "Number of Players" card with a stepper; a participating-players selection card (list with avatar, name, and player color dot, with a selection checkbox); an option to quickly add a new player. Below that, a "Each player on their own phone" toggle row (label on the left, switch on the right, switch accent in the game's identity color) with a small helper caption "Other players join with a room code" — when enabled, starting the match leads to the Room Code (host) screen instead of straight to scoring. Full-width primary button at the bottom, "Start Match," using the game's identity color as its background, fixed above the safe area.
```

---

## 3. Gerenciamento de Jogadores

```
Create the "Players" screen for a mobile app. This screen is game-agnostic, so use the neutral Wood/parchment palette (no single game's identity color dominates here). Search field at the top with a magnifying-glass icon and a Wood-colored bottom border. Vertical list of player cards, each with: a 4px colored side trim (player's own personal color, distinct from game colors), a circular avatar with a border in the player's color, name in Cinzel, and summarized stats in small uppercase Inter labels (matches played, wins). Floating action button (FAB) in the bottom-right corner to add a new player, in gold with an "elevated" shadow.
```

---

## 4. Puerto Rico — Tela de Pontuação (layout "Livro-Razão do Porto")

```
Create the Puerto Rico scoring screen for a mobile app, themed as a **colonial harbor ledger** — not a generic card list. Dominant navy `#0a2540` used generously as a full background wash (not just a thin accent), with brass `#b8860b` for structural lines and highlights, inside the shared Cinzel/Inter typography system. Background texture: a faint nautical-chart pattern (thin compass rose lines, longitude/latitude grid at ~4% opacity) instead of the default parchment grain, to set this screen apart the moment it opens. TopAppBar with "PUERTO RICO" in brass Cinzel over navy, a small sailing-ship icon next to it. Right below the header, the fixed ambient audio mini player in navy/brass tones. Below it, a list of player cards styled as **dock berths**: each card has a ship-wheel or anchor emblem on its left edge instead of a plain color dot, the player's name on a small brass nameplate, and the total score shown inside a **ship's porthole (circular badge)** in Cinzel gold, with a thin brass ring around it. Card body organized as three "cargo holds" side by side (not a plain vertical list): "Buildings" (warehouse/palace icons), "Shipping" (ship/colonist icons), "Other" (plantation/bonus icons) — each hold is its own small sub-card with a subtle inset shadow (like a ship's cargo compartment), containing rows with icon, category name, and a -1/+1 control styled like a brass ship's lever.
```

---

## 5. Viticulture — Tela de Pontuação (layout "Rótulo de Vinho")

```
Create the Viticulture scoring screen for a mobile app, composed like a **hand-labeled wine bottle / cellar ledger**, not a generic stepper list. Dominant deep burgundy `#6b1029` as a full background wash, muted gold `#c9a13b` for engraved-looking borders and filigree details, inside the shared Cinzel/Inter system. Background texture: a very subtle wood-barrel grain (horizontal curved lines, low opacity) instead of the default parchment grain. TopAppBar styled like an oval wine label with "VITICULTURE" in elegant Cinzel and a small grape-cluster icon/vignette above the title. Right below the header, the fixed ambient audio mini player in wine tones. "Active Player" card at the top styled as an actual **wine label**: an oval/shield-shaped frame in gold, the player's name in small caps at the top of the label, and the total VP as a large vintage-style number in the center (like a "vintage year" on a real label), on a burgundy background with a thin gold double-border. Below it, category rows are laid out like **cellar shelf entries** — each a horizontal card with a small barrel or bottle-silhouette icon on the left, category name, and a -/+ stepper on the right, separated by thin gold horizontal rules (like shelf edges) rather than plain card gaps: "VP Track," "Residence," "Special Structures," "Wine Order Cards," "Mama Bonus," "Papa Bonus."
```

---

## 6. Terraforming Mars — Tela de Pontuação (layout "HUD de Controle de Missão")

```
Create the Terraforming Mars scoring screen for a mobile app, composed as a **sci-fi mission-control HUD**, a deliberate departure from the parchment look elsewhere in the app (justified in-universe as "you've left Earth"). Dark near-black background (not parchment) with Martian rust `#c1440e` as the dominant structural color and glowing terraform-teal `#1f7a6c` reserved for greenery/oxygen readouts, inside the shared Cinzel/Inter system (Cinzel now rendered with a subtle rust-colored outer glow, like an instrument-panel readout). Background texture: a faint topographic contour-line pattern (like a Mars elevation map) at low opacity instead of parchment grain. TopAppBar styled like a HUD strip with "TERRAFORMING MARS" in glowing rust Cinzel, a small planet/dome icon next to it. Right below the header, the fixed ambient audio mini player in dark rust tones. Player summary at the top as a **circular gauge/dial** (like a real terraform-rating dial with tick marks around the edge) showing the current Terraform Rating (TR) as a big glowing number in the center, with a thin needle-style indicator. Below it, category tiles arranged as a **console grid of individual gauge panels** (2 columns, each panel with a distinct dark bezel and a small colored LED-style indicator dot next it its icon): "TR Track" (rust gauge), "Milestones" (trophy), "Awards" (medal), "Greeneries" (leaf icon glowing teal), "Cities" (building), "Cards & Bonuses" (card icon) — each panel with a -/+ stepper styled like a physical toggle switch.
```

---

## 7. Maracaibo — Tela de Pontuação (layout "Mapa de Viagem")

```
Create the Maracaibo scoring screen for a mobile app, composed as a **Caribbean voyage route map**, not a plain grid of cards. Dominant Caribbean turquoise `#0f8b8d` as a full background wash with warm sand `#e0b354` for coastline-style borders and dividers, inside the shared Cinzel/Inter system. Background texture: a faint old-map pattern (thin wave lines and a compass rose watermark) at low opacity instead of parchment grain. TopAppBar with "MARACAIBO" in sand-colored Cinzel over turquoise, a small compass-rose or galleon icon next to it. Right below the header, the fixed ambient audio mini player in turquoise tones. Horizontally scrollable row of player-selector pills styled as small **ship tokens on a route**, connected by a thin dashed "sailing line," active player highlighted with a filled sand-colored ship icon, others as turquoise outlines. Below it, category tiles arranged along a **vertical "port stop" timeline**: a sand-colored vertical line runs down the left edge connecting each category tile like ports of call on a route, each tile a small rounded "port" node with its icon (flag, handshake, scroll, book, hammer, coin, card, star for Presence/Alliances/Missions/Stories/Buildings/Gold/VP Cards/Extras), category name, current value in large Cinzel, and a -/+ stepper.
```

---

## 8. Munchkin — Trilha de Nível (layout "Ficha de Personagem")

```
Create the "Munchkin Level Tracker" screen for a mobile app, composed as a **tabletop-RPG character sheet / dungeon comic poster**, with a neon-dungeon identity (`#9b1fb0` magenta-purple as the dominant background wash against near-black `#2b2b2b` panels, breaking from the light-parchment look on purpose) while keeping the shared Cinzel/Inter typography and rounded-corner rules. Background texture: a subtle cracked-stone dungeon-wall pattern at low opacity instead of parchment grain, plus a few small scattered comic-style ink splatter/claw-mark decorations in the corners. TopAppBar with "MUNCHKIN" in neon magenta Cinzel on a dark background with a jagged/torn bottom edge (like a ripped comic panel), a small dragon or door icon next to it. Right below the header, the fixed ambient audio mini player in dark/neon-magenta tones. Active-player card styled as a **character sheet card**: a dark parchment-like panel with a magenta border drawn like a hand-inked comic panel border, the current level shown very large in Cinzel with a neon glow inside a shield/crest shape (like a level badge on an RPG sheet), and large "+ Level" / "− Level" buttons styled like chunky dungeon-crawler UI buttons (thick beveled edges) in magenta. Below it, an "Other Players" section: a horizontal row of small "character token" cards (circular portrait frame with a class icon/emoji, name below, magenta-outlined level badge overlapping the bottom edge of the portrait like a game HUD).
```

---

## 9. Carcassonne — Tela de Pontuação (layout "Mapa de Ladrilhos de Território")

```
Create the Carcassonne scoring screen for a mobile app, composed as a **map made of game tiles**, not a plain card list. Dominant medieval forest green `#37552c` as a full background wash with terracotta roof-tile `#b5533c` for borders and dividers, inside the shared Cinzel/Inter system. Background texture: a faint parchment-map pattern with hand-drawn-style thin road/river lines at low opacity. TopAppBar with "CARCASSONNE" in terracotta Cinzel over forest green, a small castle/tower icon next to it. Right below the header, the fixed ambient audio mini player in forest-green tones. Active-player summary styled as a small **castle banner** at the top (a shield/pennant shape) showing name and total score large in Cinzel, with a small "+N this round" delta indicator on a fluttering ribbon end. Below it, scoring categories are arranged as a **2×2 grid of square "tiles"** (mimicking actual Carcassonne game tiles — each with a thick beveled border like a physical cardboard tile and a tiny illustrated corner icon: a city wall silhouette for Cities, a road line for Roads, a little monastery roof for Monasteries, a fenced field for Gardens), each tile showing its scoring rule as a small caption and a -/+ stepper in forest green; a separate row below, visually distinct with a terracotta dashed border framing it like a "scroll" for "End of Game" bonuses (Fields/Farmers, Trade goods, other end-game bonuses).
```

---

## 10. Nucleum — Tela de Pontuação (layout "Painel de Controle do Reator")

```
Create the Nucleum scoring screen for a mobile app, composed as an **industrial reactor control panel**, a deliberate departure from parchment (justified in-universe: "you're inside the power plant"). Dark graphite `#232323` background used generously (panels, header, cards) with neon reactor-green `#39ff88` glow reserved for active values, gauge fills, and highlighted numbers, inside the shared Cinzel/Inter system (Cinzel rendered with a faint green glow, like backlit control-panel lettering). Background texture: a fine metal-diamond-plate or circuit-trace pattern at low opacity instead of parchment grain. TopAppBar styled like a riveted metal panel strip with "NUCLEUM" in glowing green Cinzel, a small power-plant/gear icon next to it. Right below the header, the fixed ambient audio mini player in graphite/neon-green tones. Top card showing current turn player and total score as a **circular reactor-core gauge** (concentric rings, the outer ring filling clockwise with neon green as score increases, the number glowing in the center). Below it, a **bento-style grid of individual gauge/meter panels**, each a dark riveted-metal tile with a graphite border and a small analog-style meter arc or vertical fill-bar behind its neon-green value: "Power Plants" (factory icon), "Transmission" (power-line icon), "Connected Cities" (city icon with a connection-multiplier readout), "Uranium" (radioactive icon), "Technologies" (gear icon), "Contracts" (document icon), "Empire Track" (crown icon), "Victory Tokens" (star icon), "Extras" (plus icon) — each panel with a -/+ stepper styled like a physical panel toggle.
```

---

## 11. Minha Pontuação Solo

```
Create the "My Solo Score" screen for a mobile app, for matches played alone. This screen uses the currently selected game's identity color (e.g. navy for a solo Puerto Rico game) applied to the score number and progress bar, on top of the shared parchment/wood/Cinzel shell. TopAppBar with the game name + "· SOLO", in that game's identity color. Mini player of ambient audio, fixed, right below the header, also tinted in the game's identity color. Centered main score card with the player's name, large total score number in Cinzel in the game's identity color, and a thin gradient bar at the bottom of the card. Below it, a list of scoring categories as individual cards, each with the category name, current value highlighted, and quick-adjust buttons (-5, -1, +1, +5) in a "tactile" style (inset shadow, like a physical button).
```

---

## 12. Resultado Solo (fim da partida solo)

```
Create the "Solo Result" screen for a mobile app, shown when finishing a solo match, tinted in that game's identity color for the score and accents. Standard TopAppBar. Centered header "Match Finished" in a label using the game's identity color, game name in Cinzel below it. Main score card with a decorative frame, large final number with a subtle glow in the game's identity color, and a short feedback line about the performance. Below it, a "Breakdown" card with a header in the game's identity color and a list of categories with their individual values. If an ambient playlist was playing during the match, show a mini player in a "wrapping up" state (no active progress bar, a button to pause/turn it off for good) at the bottom of the screen, above the main "Save to History" button.
```

---

## 13. Classificação Final (fim da partida em grupo)

```
Create the "Final Standings" screen for a mobile app, shown at the end of a group match, tinted in the played game's identity color for headers and the winner's highlight. Standard TopAppBar. Sticky sub-header with "Final Standings" in Cinzel (game's identity color) and the match nickname/name in Inter below it. Ranking list of players from 1st to last place: 1st place card with a gold border and a crown, the rest numbered with the player's own personal color trim (not the game color, to avoid confusion); each card shows position, player color dot/bar, name, and final score highlighted in the game's identity color. Main "Save to History" button at the bottom.
```

---

## 14. Histórico de Partidas

```
Create the "History" screen for a mobile app. This is a cross-game screen, so keep it neutral (parchment/wood), using each past match's game identity color only as a small side trim per row, not as the dominant screen color. TopAppBar with a title and a "Clear" button (trash icon, error color) on the right. "Top Winners" section at the top: 3-column grid with the top 3 players by win count, gold/silver/bronze medals, name, and number of wins. Below it, a vertical list of past matches, each in a card with: game icon/emoji, side trim in that match's game identity color, game name, date and winner, with a tap effect to open the match detail.
```

---

## 15. Playlist Ambiente (por jogo)

```
Create the "Ambient Playlist" screen for a mobile app, opened from the headphones badge on the Game Selection screen or from a button on that game's scoring screen. The whole screen is tinted in that game's identity color (header, toggle accent, track trims), on top of the shared parchment/wood shell. TopAppBar with a back button, game name in Cinzel in that game's identity color. Right below the header, a settings toggle "Auto-play when match starts" (label on the left, switch on the right, switch accent in the game's identity color). Full-width "Import audio from device" button in the game's identity color (upload_file icon), with small text below reading "Files are saved only on this device." Vertical list of already-imported tracks, each in a card with a colored side trim in the game's identity color, music-note icon, file name, duration, an individual play/pause button, and a trash icon to remove it — all with comfortable touch targets. Fixed volume bar at the bottom, above the safe area, with a speaker icon and an edge-to-edge slider in the game's identity color. Empty state (no tracks yet): a simple centered illustration of a vinyl record or headphones with the text "No playlist yet — import a song from your phone to play during matches of [Game Name]."
```

---

## 16. Modais e Diálogos

```
The screens above reference several quick actions ("quickly add a new player" on Match Setup and Player Management, ending a match, resetting scores, clearing history) that need their own dedicated modal/dialog design instead of relying on a generic system alert. Generate each of the following as an overlay dialog on top of a dimmed/blurred background, reusing the shared parchment/wood/Cinzel design system — dialogs are surface containers in Kraft `#ede4d0` with an 8px radius, a thin Wood `#3d2410` border, and a soft "wood block" drop shadow, centered on screen, max-width ~340px.
```

### 16.1 Adicionar Jogador (adição rápida)

```
Create an "Add Player" modal dialog for a mobile app, opened from the Match Setup screen or the Players screen FAB. Dialog title "New Player" in Cinzel over the Kraft surface. A single text input for the player's name, underline style (not full border), with a placeholder like "Player name." Below it, a horizontal row of 6 selectable color dots (the fixed PLAYER_COLORS palette) for the player's personal color, the selected dot shown with a ring/border. Two buttons at the bottom, right-aligned: a text-only "Cancel" button (Wood-colored text, no fill) and a filled "Add" primary button in Gold `#c8a040` with dark text. Keyboard-safe layout (dialog shifts up when the keyboard is open, in a mobile mock this just means placing the input high enough in the dialog).
```

### 16.2 Editar / Remover Jogador

```
Create an "Edit Player" modal dialog for a mobile app, opened by tapping an existing player card on the Players screen. Same Kraft surface and structure as the Add Player dialog: title "Edit Player," name input pre-filled, the same 6-dot color selector with the player's current color pre-selected. Below the input, a secondary destructive action row: a text button "Remove Player" in an error/red tone, left-aligned, separated from the Cancel/Save buttons by a thin divider — tapping it should visually suggest a nested confirmation step (e.g. a small inline warning "This will remove [Name] from all future matches" that appears expanded once tapped, with a final red "Remove" button and a "Keep Player" button). Primary "Save" button in Gold on the right, "Cancel" text button next to it.
```

### 16.3 Confirmar Saída da Partida ("partida será perdida")

```
Create a "Leave Match?" confirmation dialog for a mobile app, shown when the player tries to go back to Game Selection while a match is in progress. Kraft surface, a warning icon (triangle with exclamation) in a muted amber tone at the top center, title "Leave Match?" in Cinzel, body text in Inter: "Your current progress hasn't been saved to history yet. If you leave now, this match will be lost." Two full-width stacked buttons at the bottom: a filled destructive "Leave Match" button in a red/error tone, and below it a text-only "Stay" button in Wood color (no fill), acting as the safer default/cancel action.
```

### 16.4 Confirmar Zerar Pontuação ("zerar pontos")

```
Create a "Reset Match?" confirmation dialog for a mobile app, shown when the user taps a "reset scores" action mid-match to zero out all current points and start over with the same players. Kraft surface, a refresh/reset icon at the top in the current game's identity color (shown here in Puerto Rico navy as an example), title "Reset Scores?" in Cinzel, body text: "All current scores for this match will be set back to zero. This can't be undone." Two side-by-side buttons at the bottom: an outlined "Cancel" button (Wood border and text) and a filled "Reset" button in the game's identity color with light text.
```

### 16.5 Confirmar Limpeza do Histórico

```
Create a "Clear History?" confirmation dialog for a mobile app, opened from the trash icon on the History screen's TopAppBar. Kraft surface, a trash/delete icon at the top in a red/error tone, title "Clear All History?" in Cinzel, body text: "This will permanently delete all [N] saved matches and can't be undone." Two side-by-side buttons: outlined "Cancel" (Wood) and filled destructive "Clear All" (red/error background, white text).
```

### 16.6 Encerrar Partida / Salvar Resultado

```
Create an "End Match" confirmation dialog for a mobile app, shown when the user taps "Finish Match" from the scoring screen, right before moving to Final Standings. Kraft surface, a checkered-flag or trophy icon at the top in Gold, title "Finish this match?" in Cinzel, body text: "Final scores will be saved to history and this match will be closed." A compact read-only mini-ranking preview inside the dialog (top 3 players with position number and score, in small Inter text) so the user can double check before confirming. Two side-by-side buttons: outlined "Keep Playing" (Wood) and filled primary "Finish & Save" (Gold background, dark text).
```

### 16.7 Excluir Jogo Customizado

```
Create a "Delete Custom Game?" confirmation dialog for a mobile app, opened when the user swipes or long-presses a custom game card in the "My Games" section of Game Selection and chooses to delete it entirely (different from removing a single category while editing one, in section 1.6 — this deletes the whole game definition). Kraft surface, a trash/delete icon at the top in a red/error tone, title "Delete [Game Name]?" in Cinzel, body text in Inter: "This game's setup (categories, icon, and color) will be permanently deleted. Matches already saved in your history won't be affected." Two side-by-side buttons: outlined "Cancel" (Wood border and text) and filled destructive "Delete Game" (red/error background, white text).
```

### 16.8 Conexão Perdida (sincronização P2P)

```
Create a "Connection Lost" alert dialog for a mobile app, shown to a guest device when it loses its peer-to-peer connection to the host in the middle of a synced match (different from the "Match not found" error on the Join Match screen, section 18, which happens before ever connecting). Kraft surface, a broken-signal/disconnected-plug icon at the top in a muted amber tone, title "Connection Lost" in Cinzel, body text in Inter: "You've lost connection to [Host Name]'s match. You can keep playing on your own screen — we'll try to reconnect automatically." A small inline spinner next to a "Reconnecting..." label below the body text, animating while a reconnect attempt is in progress. Two side-by-side buttons: outlined "Play Offline" (Wood, dismisses the dialog and lets the guest keep scoring locally, shown alongside the offline indicator from section 4) and filled primary "Try Now" (game's identity color, forces an immediate reconnect attempt).
```

### 16.9 Falha ao Imprimir

```
Create a "Print Failed" alert dialog for a mobile app, shown on the Print Receipt screen (section 19) when sending data to an already-paired Bluetooth thermal printer fails (different from the "No printer connected" banner on that same screen, which covers the case of no printer paired at all — this covers a paired printer that failed mid-print, e.g. out of paper, out of range, or powered off). Kraft surface, a printer icon with a small red exclamation badge at the top, title "Couldn't Print" in Cinzel, body text in Inter: "Check that [Printer Name] is powered on, has paper, and is within range, then try again." Two side-by-side buttons: outlined "Save as Text Instead" (Wood, falls back to the no-printer text-save flow) and filled primary "Try Again" (game's identity color, retries the same print job).
```

---

## 17. Sincronização Multi-Dispositivo — Código de Sala (Host)

```
Create a "Share Match" screen for a mobile app, shown to the host right after Match Setup when the "Each player on their own phone" toggle was enabled — instead of jumping straight to scoring, the host waits here for the other players to join over local Bluetooth/Wi-Fi Direct. Tinted in the chosen game's identity color on top of the shared parchment/wood/Cinzel shell. TopAppBar with the game name in Cinzel. Centered "room code" card styled like a wax-seal stamp: a large 4-character code (e.g. "7K2P") in huge Cinzel, a small broadcasting/signal-wave icon beside it, on a Wood-colored card with a thick border. Helper text below in Inter: "Ask other players to open Game Counter and enter this code." Below that, a live "Connected Players" list: each row slides/fades in as a player joins, with a green pulsing dot, player color dot, and name — an empty placeholder row style ("Waiting for players...") shown when no one has joined yet. Full-width primary "Start Match" button at the bottom in the game's identity color, disabled/greyed out until at least one other player has joined (with a small caption clarifying the minimum), turning active once ready.
```

---

## 18. Sincronização Multi-Dispositivo — Entrar em Partida (Guest)

```
Create a "Join Match" screen for a mobile app, opened when a player chooses to join someone else's match instead of starting their own. Neutral Wood/parchment palette (no single game's identity color, since the game isn't known yet at this point). TopAppBar with a back button, title "Join Match." Centered content: an instructional line in Inter ("Enter the code shown on the host's phone"), then a large 4-character code input styled like the app's other "notebook" inputs (underline segments, one per character, big Cinzel digits/letters as typed), auto-advancing focus between segments. Below it, a primary "Join" button in Gold, disabled until all 4 characters are filled. Three distinct states to design as variants: (1) idle/typing state as described; (2) "searching" state — button replaced by a centered pulsing radar/signal icon and the text "Looking for match..."; (3) error state — a small inline error banner above the input in a red/error tone reading "Match not found. Check the code and try again," with the input segments outlined in red.
```

---

## 19. Impressão de Recibo — Preview da Pontuação Final

```
Create a "Print Receipt" screen for a mobile app, opened from a "Print Score" button on the Final Standings or Solo Result screen, used to preview and send the final score to a Bluetooth thermal printer. TopAppBar with a back button, title "Receipt." Below the header, if no printer is paired yet, a dismissible banner in a muted amber tone with a Bluetooth icon: "No printer connected — tap to pair," spanning the width of the screen. Main content: a receipt card styled like real thermal paper — warm off-white background, a perforated/torn-edge strip pattern at the top and bottom (small repeating semi-circle cutouts against the page background) — but with the current game's identity color used for the receipt's title and dashed section dividers (e.g. rendered here in Puerto Rico navy as an example), everything else in monospace black text on the paper background: centered bold app name, the game's name in caps, match date, a dashed divider, then one row per player in final ranking order ("1. RAFAEL — 142 PTS", "2. JOANA — 118 PTS", ...), another dashed divider, and a small centered footer line "Printed via Game Counter." Below the receipt card, two full-width stacked buttons: a primary "Print" button in the game's identity color with a printer icon (showing a small centered spinner while sending data, per the microinteractions spec), and a secondary outlined "Save as Text" button as a no-printer fallback.
```

## 19.1 Impressão Térmica — Arte Real do Recibo (formato ESC/POS)

```
Design the actual printed output of a thermal receipt printer — not an app screen or a phone mockup, but the literal flat artwork that would come out of a 58mm Bluetooth thermal printer, to use as a visual reference for how the ESC/POS print job should be laid out. Canvas: a narrow vertical strip, 384px wide (the standard print width for a 58mm thermal printer at 203dpi) by whatever height the content needs, pure white background, pure black content only — no grayscale, no gradients, no drop shadows, no rounded corners, no color accents of any kind, since thermal printers can only mark or not mark each dot. Typography: a monospace font throughout (like Courier or a similar fixed-width face), mimicking real ESC/POS text rendering — a larger/bold weight only where a real thermal printer's "double height/double width" mode would be used (the app name and the final "match finished" line), regular weight for everything else. Layout, top to bottom: centered bold "GAME COUNTER" as the masthead, a thin dashed line made of repeated hyphens or a printer-style dotted rule, the game's name in caps (e.g. "PUERTO RICO") centered, the match date and time left-aligned, another dashed rule, then one plain text line per player in final ranking order using fixed-width alignment so names and scores line up in columns like a real receipt ("1. RAFAEL .......... 142 PTS", "2. JOANA ........... 118 PTS", using dot-leaders or spaces for alignment, not proportional spacing), another dashed rule, a centered "MATCH FINISHED" line in the bold double-size style, and a small centered footer line "game counter app" in regular weight, ending in a few blank lines (the paper feed before the auto-cut). No UI chrome, no buttons, no phone frame, no background texture — this must read as a literal print sample, cropped tight to the paper's edges.
```

### Nota técnica
O Stitch só gera a aparência (HTML/Tailwind estático). A lógica real de tocar áudio local entre telas (salvar o arquivo, colocar em loop, manter tocando ao navegar entre telas), a sincronização P2P entre os dispositivos host e guest (telas 17–18), e o envio de dados para a impressora térmica Bluetooth (telas 19 e 19.1) precisam ser implementados depois, fora do Stitch — me avise quando as telas estiverem prontas que eu construo essas partes. A seção 19.1 é só uma referência visual de layout: a geração real do recibo impresso usa comandos ESC/POS (texto + linhas + corte de papel) enviados via Bluetooth para a impressora, não uma imagem renderizada.
