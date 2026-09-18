# Stitch Prompts — Game Counter (Tabletop Chronical) — v2, per-game identities

The previous palette leaned too hard on gold/olive across every game, so accents blurred together. Below is a wider, more separated palette (one game per region of the color wheel) plus a **full, standalone prompt per game** — no shared template with a `[COLOR]` placeholder this time.

## Updated color identity table

| Game | Identity | Primary accent | Secondary/trim |
|---|---|---|---|
| **Puerto Rico** | Colonial navy & brass | `#0a2540` (deep navy) | `#b8860b` (brass, used sparingly) |
| **Viticulture** | Tuscan wine cellar | `#6b1029` (burgundy/wine) | `#c9a13b` (muted gold, only for grapes/barrels icons) |
| **Terraforming Mars** | Rust & terraform teal | `#c1440e` (Martian rust) | `#1f7a6c` (terraform teal, greenery only) |
| **Maracaibo** | Caribbean teal | `#0f8b8d` (turquoise) | `#e0b354` (sand) |
| **Munchkin** | Neon dungeon | `#9b1fb0` (magenta-purple) | `#2b2b2b` (dungeon black, for contrast) |
| **Carcassonne** | Medieval forest & terracotta | `#37552c` (forest green) | `#b5533c` (terracotta roof) |
| **Nucleum** | Industrial reactor glow | `#232323` (graphite) | `#39ff88` (neon reactor green, glow only) |

This spreads the games across blue, red-violet, orange, cyan, magenta, green, and near-black+neon — no two neighbors on the selection list share a hue family anymore.

---

## 0. Master Prompt (project context)

> I'm building a mobile app (not web) called **Game Counter** (project codename: Tabletop Chronical), a score counter for modern board games, supporting both group matches and solo matches. Every screen should follow the same design system across all future generations:
>
> **Overall style:** Tactile & Skeuomorphic-lite. Combines Material Design 3 structure (surface containers, FABs, standard interaction patterns) with a "physical" board-game skin: kraft/parchment paper, deep shadows like wooden blocks, a subtle paper-grain texture (~3% opacity) over the whole UI.
>
> **Base colors (shared shell):** parchment background `#f2e8cc`, elevated surfaces in kraft `#ede4d0`, near-black main text `#1e1b19`, neutral structural "Wood" `#3d2410` for borders/dividers/icons that aren't game-specific.
>
> **Per-game identity colors (each game gets its own accent, deliberately spread across the color wheel so they never blend together):**
> - Puerto Rico — deep colonial navy `#0a2540`, with brass `#b8860b` used only as a thin secondary trim
> - Viticulture — wine cellar burgundy `#6b1029`, with muted gold `#c9a13b` only on grape/barrel icons
> - Terraforming Mars — Martian rust orange `#c1440e`, with a small terraform-teal `#1f7a6c` accent reserved for greenery/oxygen elements
> - Maracaibo — Caribbean turquoise `#0f8b8d`, with warm sand `#e0b354` accents
> - Munchkin — neon dungeon magenta-purple `#9b1fb0`, against near-black `#2b2b2b` for contrast
> - Carcassonne — medieval forest green `#37552c`, with terracotta roof-tile `#b5533c` accents
> - Nucleum — industrial graphite `#232323` as the base, with a neon reactor-green glow `#39ff88` used only for active/highlighted values
>
> These identity colors should be used generously (headers, borders, primary buttons, score numbers) on each game's own scoring screen, not just as a thin card trim — the goal is that each game's screen is instantly recognizable by color alone, even with the UI blurred.
>
> **Typography:** Cinzel (serif, "epic") for all score numbers, game titles, and headlines — scores should feel "engraved." Inter for labels, body text, metadata, and instructional copy.
>
> **Shapes:** softly rounded corners (4px on buttons/inputs, 8px on cards), never fully rounded — evoking slightly blunted cardboard game pieces.
>
> **Header:** fixed top bar with a subtle "wood" texture pattern, centered uppercase title in Cinzel using that game's identity color, menu icon on the left, history icon on the right.
>
> **Bottom navigation:** fixed bar with 3 items — Players, Scores, Leaderboard — with the active item highlighted in a gold pill.
>
> **Format:** all screens at mobile viewport (~390x844px), single column, minimum 44–48px touch targets, respecting safe areas (notch/home indicator).
>
> **Ambient audio feature (integrated across the whole app):** each game can have a **local ambient audio playlist**, imported from audio files on the user's own phone (not streaming, not an external link). While a match is in progress, a **fixed mini player** appears on scoring screens, styled in that game's identity color. There's a dedicated **"Ambient Playlist"** screen per game to import/manage tracks. The game selection screen shows a visual indicator on games that already have a playlist configured.
>
> I'll send you one prompt per screen from now on, keeping this design system and each game's own identity color consistent.

---

## 0.5 App Icon / Logo

> Design an app icon/logo for **Game Counter** (Tabletop Chronical), a board-game score-counter mobile app. Square format (1024x1024, safe-area centered so it crops well to a rounded-square app icon), flat/vector illustration style — no photo-realism, no gradients beyond subtle shading, must read clearly at small sizes (like a real home-screen icon). Background: solid deep Wood color `#3d2410` (or a very subtle wood-grain texture at low contrast), giving it a "carved wooden game box" feel rather than the light parchment used inside the app. Main subject, centered: a stylized quill or tally-counter icon combined with a single six-sided die, rendered in Gold `#c8a040` line-art with the die's pips as small parchment-colored `#f2e8cc` dots — symbolizing "counting scores for board games." Keep the mark simple enough to work as a monochrome favicon too. Typography (only if a wordmark version is requested separately, not inside the square icon itself): the app name set in Cinzel, gold on wood, for use on a splash screen or the app store listing page — not embedded in the icon itself, which should stay symbol-only. Provide the icon on a plain wood-colored background with no other UI chrome around it.

---

## 1. Game Selection (home screen)

> Create the "Game Selection" home screen for a mobile app. Toggle at the top to switch between "Group" and "Solo" mode (pill shape with active state highlighted). Below it, a vertical list of game cards, each using its own identity color as an 8px left border AND as the color of the game title text (not just a thin trim): Puerto Rico in navy `#0a2540`, Viticulture in wine burgundy `#6b1029`, Terraforming Mars in rust orange `#c1440e`, Maracaibo in turquoise `#0f8b8d`, Munchkin in neon magenta `#9b1fb0`, Carcassonne in forest green `#37552c`, Nucleum in graphite `#232323` with a neon green `#39ff88` score/badge accent. Each card: cover icon/image on the left, game name in Cinzel in its identity color, subtitle with player count and duration in Inter, "chevron_right" arrow on the right. Add a small translucent circular badge in the top-right corner of each card, with a headphones icon in that game's identity color, visible **only** on games that already have an ambient playlist configured (show this badge on 2–3 cards as an example); tapping the badge opens that game's "Ambient Playlist" screen without opening the full card. At the bottom of the list, a secondary "View match history" button. Fixed bottom navigation bar with Players / Scores / Leaderboard.

---

## 2. Match Setup

> Create the "Match Setup" screen for a mobile app, opened after choosing a game on the previous screen. TopAppBar with a back button, game name in Cinzel using that game's own identity color (e.g. navy for Puerto Rico, magenta for Munchkin), history icon. Content: a "Number of Players" card with a stepper; a participating-players selection card (list with avatar, name, and player color dot, with a selection checkbox); an option to quickly add a new player. Full-width primary button at the bottom, "Start Match," using the game's identity color as its background, fixed above the safe area.

---

## 3. Player Management

> Create the "Players" screen for a mobile app. This screen is game-agnostic, so use the neutral Wood/parchment palette (no single game's identity color dominates here). Search field at the top with a magnifying-glass icon and a Wood-colored bottom border. Vertical list of player cards, each with: a 4px colored side trim (player's own personal color, distinct from game colors), a circular avatar with a border in the player's color, name in Cinzel, and summarized stats in small uppercase Inter labels (matches played, wins). Floating action button (FAB) in the bottom-right corner to add a new player, in gold with an "elevated" shadow.

---

## 4. Puerto Rico — Scoring Screen

> Create the Puerto Rico scoring screen for a mobile app, with a colonial navy-and-brass identity (`#0a2540` as the dominant accent, `#b8860b` brass used sparingly on icons and dividers) inside the shared parchment/wood/Cinzel design system. TopAppBar with "PUERTO RICO" in navy Cinzel, a small sailing-ship icon next to it. Right below the header, the **fixed ambient audio mini player** in navy tones (track name, play/pause/prev/next, thin progress bar, local-source icon). Below it, a list of player cards, one per player: header with player color dot, name in uppercase, total score in a navy badge with the number in Cinzel gold; a thin progress bar showing % relative to the leader; card body split into three sections — "Buildings" (icons: warehouse, palace), "Shipping" (icons: ship, colonist), and "Other" (icons: plantation, bonus/extra points) — each row with an icon, category name, and a -1/+1 control next to the current value.

---

## 5. Viticulture — Scoring Screen

> Create the Viticulture scoring screen for a mobile app, with a Tuscan wine-cellar identity (`#6b1029` deep burgundy as the dominant accent, muted gold `#c9a13b` only on grape/barrel icons) inside the shared parchment/wood/Cinzel design system. TopAppBar with "VITICULTURE" in burgundy Cinzel, a small grape-cluster icon next to it. Right below the header, the fixed ambient audio mini player in wine tones. "Active Player" card highlighted at the top, showing the player's name and total VP large in Cinzel on a burgundy background. Below it, a vertical list of category cards, each with a burgundy left border, an icon, and a -/+ stepper: "VP Track" (points marked on the main board), "Residence" (main dwelling structures), "Special Structures" (windmill, cellar, other upgrades), "Wine Order Cards" (fulfilled bottle orders), "Mama Bonus" (inherited passive abilities), "Papa Bonus" (starting resources / direct VP).

---

## 6. Terraforming Mars — Scoring Screen

> Create the Terraforming Mars scoring screen for a mobile app, with a rust-and-terraform-teal identity (`#c1440e` Martian rust as the dominant accent, small teal `#1f7a6c` accents reserved for greenery/oxygen elements) inside the shared parchment/wood/Cinzel design system. TopAppBar with "TERRAFORMING MARS" in rust-orange Cinzel, a small planet/dome icon next to it. Right below the header, the fixed ambient audio mini player in rust-orange tones. Player summary card at the top showing name and Terraform Rating (TR) large in Cinzel. Below it, a grid of category cards (2 columns): "TR Track" (rust icon, current terraform rating), "Milestones" (trophy icon, claimed milestones), "Awards" (medal icon, funded awards), "Greeneries" (leaf icon, in teal accent, oxygen/plant tiles placed), "Cities" (building icon, cities placed and adjacent greeneries), "Cards & Bonuses" (card icon, end-game card VP and resource bonuses) — each with a -/+ stepper.

---

## 7. Maracaibo — Scoring Screen

> Create the Maracaibo scoring screen for a mobile app, with a Caribbean-teal identity (`#0f8b8d` turquoise as the dominant accent, warm sand `#e0b354` as a secondary accent) inside the shared parchment/wood/Cinzel design system. TopAppBar with "MARACAIBO" in turquoise Cinzel, a small compass-rose or galleon icon next to it. Right below the header, the fixed ambient audio mini player in turquoise tones. Horizontally scrollable row of player-selector pills at the top (active player highlighted in turquoise, others in a neutral sand outline). Below it, a grid of category cards: "Presence" (flag icon), "Alliances" (handshake icon), "Missions" (scroll icon), "Stories" (book icon), "Buildings" (hammer icon), "Gold" (coin icon), "VP Cards" (card icon), "Extras" (star icon) — each card with a turquoise left border, the current value in large Cinzel, and a -/+ stepper.

---

## 8. Munchkin — Level Tracker

> Create the "Munchkin Level Tracker" screen for a mobile app, with a neon-dungeon identity (`#9b1fb0` magenta-purple as the dominant accent against near-black `#2b2b2b` card backgrounds for contrast, breaking from the light-parchment look on purpose to feel more like a dungeon-crawl comic) while keeping the same Cinzel/Inter typography and rounded-corner rules as the rest of the app. TopAppBar with "MUNCHKIN" in neon magenta Cinzel on a dark background, a small dragon or door icon next to it. Right below the header, the fixed ambient audio mini player in dark/neon-magenta tones. Active-player card in dark background with magenta border, showing the current level very large in Cinzel with a neon glow effect, and large "+ Level" / "- Level" buttons in magenta. Below it, an "Other Players" section: compact list of dark cards with a character-class icon/emoji, name, and a magenta-outlined badge showing the current level. Fixed bottom navigation bar matching the other screens, but with magenta as the active-item highlight on this screen only.

---

## 9. Carcassonne — Scoring Screen

> Create the Carcassonne scoring screen for a mobile app, with a medieval forest-and-terracotta identity (`#37552c` forest green as the dominant accent, terracotta roof-tile `#b5533c` as a secondary accent) inside the shared parchment/wood/Cinzel design system. TopAppBar with "CARCASSONNE" in forest-green Cinzel, a small castle/tower icon next to it. Right below the header, the fixed ambient audio mini player in forest-green tones. Active-player summary card with a forest-green left border showing name and total score large in Cinzel, with a small "+N this round" delta indicator. Below it, two grouped sections: "During the Game" (Cities — 2 pts per tile + shields, Roads — 1 pt per tile, Monasteries — 9 pts when complete, Gardens — abbey expansion) each with an icon, name, short scoring rule as a caption, and a -/+ stepper in forest green; and "End of Game" (Fields/Farmers, Trade goods, other end-game bonuses) styled with the terracotta accent to visually separate it from the "during game" section.

---

## 10. Nucleum — Scoring Screen

> Create the Nucleum scoring screen for a mobile app, with an industrial reactor-glow identity (`#232323` graphite as the dominant background/accent, neon reactor-green `#39ff88` glow reserved for active values and highlighted numbers) inside the shared parchment/wood/Cinzel design system — the header and score badges should feel like an industrial control panel against the parchment shell. TopAppBar with "NUCLEUM" in graphite Cinzel with a subtle neon-green glow, a small power-plant/gear icon next to it. Right below the header, the fixed ambient audio mini player in graphite/neon-green tones. Top card showing current turn player and total score, the score number glowing neon green on a dark badge. Below it, a bento-style grid of category cards, each dark with a graphite border and neon-green value: "Power Plants" (factory icon), "Transmission" (power-line icon), "Connected Cities" (city icon, shows a connection multiplier), "Uranium" (radioactive icon), "Technologies" (gear icon), "Contracts" (document icon, government and private contracts), "Empire Track" (crown icon), "Victory Tokens" (star icon), "Extras" (plus icon) — each with a -/+ stepper.

---

## 11. My Solo Score

> Create the "My Solo Score" screen for a mobile app, for matches played alone. This screen uses the currently selected game's identity color (e.g. navy for a solo Puerto Rico game) applied to the score number and progress bar, on top of the shared parchment/wood/Cinzel shell. TopAppBar with the game name + "· SOLO", in that game's identity color. Mini player of ambient audio, fixed, right below the header, also tinted in the game's identity color. Centered main score card with the player's name, large total score number in Cinzel in the game's identity color, and a thin gradient bar at the bottom of the card. Below it, a list of scoring categories as individual cards, each with the category name, current value highlighted, and quick-adjust buttons (-5, -1, +1, +5) in a "tactile" style (inset shadow, like a physical button).

---

## 12. Solo Result (end of solo match)

> Create the "Solo Result" screen for a mobile app, shown when finishing a solo match, tinted in that game's identity color for the score and accents. Standard TopAppBar. Centered header "Match Finished" in a label using the game's identity color, game name in Cinzel below it. Main score card with a decorative frame, large final number with a subtle glow in the game's identity color, and a short feedback line about the performance. Below it, a "Breakdown" card with a header in the game's identity color and a list of categories with their individual values. If an ambient playlist was playing during the match, show a mini player in a "wrapping up" state (no active progress bar, a button to pause/turn it off for good) at the bottom of the screen, above the main "Save to History" button.

---

## 13. Final Standings (end of group match)

> Create the "Final Standings" screen for a mobile app, shown at the end of a group match, tinted in the played game's identity color for headers and the winner's highlight. Standard TopAppBar. Sticky sub-header with "Final Standings" in Cinzel (game's identity color) and the match nickname/name in Inter below it. Ranking list of players from 1st to last place: 1st place card with a gold border and a crown, the rest numbered with the player's own personal color trim (not the game color, to avoid confusion); each card shows position, player color dot/bar, name, and final score highlighted in the game's identity color. Main "Save to History" button at the bottom.

---

## 14. Match History

> Create the "History" screen for a mobile app. This is a cross-game screen, so keep it neutral (parchment/wood), using each past match's game identity color only as a small side trim per row, not as the dominant screen color. TopAppBar with a title and a "Clear" button (trash icon, error color) on the right. "Top Winners" section at the top: 3-column grid with the top 3 players by win count, gold/silver/bronze medals, name, and number of wins. Below it, a vertical list of past matches, each in a card with: game icon/emoji, side trim in that match's game identity color, game name, date and winner, with a tap effect to open the match detail.

---

## 15. Ambient Playlist (per game)

> Create the "Ambient Playlist" screen for a mobile app, opened from the headphones badge on the Game Selection screen or from a button on that game's scoring screen. The whole screen is tinted in that game's identity color (header, toggle accent, track trims), on top of the shared parchment/wood shell. TopAppBar with a back button, game name in Cinzel in that game's identity color. Right below the header, a settings toggle "Auto-play when match starts" (label on the left, switch on the right, switch accent in the game's identity color). Full-width "Import audio from device" button in the game's identity color (upload_file icon), with small text below reading "Files are saved only on this device." Vertical list of already-imported tracks, each in a card with a colored side trim in the game's identity color, music-note icon, file name, duration, an individual play/pause button, and a trash icon to remove it — all with comfortable touch targets. Fixed volume bar at the bottom, above the safe area, with a speaker icon and an edge-to-edge slider in the game's identity color. Empty state (no tracks yet): a simple centered illustration of a vinyl record or headphones with the text "No playlist yet — import a song from your phone to play during matches of [Game Name]."

---

## 16. Modals & Dialogs

> The screens above reference several quick actions ("quickly add a new player" on Match Setup and Player Management, ending a match, resetting scores, clearing history) that need their own dedicated modal/dialog design instead of relying on a generic system alert. Generate each of the following as an overlay dialog on top of a dimmed/blurred background, reusing the shared parchment/wood/Cinzel design system — dialogs are surface containers in Kraft `#ede4d0` with an 8px radius, a thin Wood `#3d2410` border, and a soft "wood block" drop shadow, centered on screen, max-width ~340px.

### 16.1 Add Player (quick add)

> Create an "Add Player" modal dialog for a mobile app, opened from the Match Setup screen or the Players screen FAB. Dialog title "New Player" in Cinzel over the Kraft surface. A single text input for the player's name, underline style (not full border), with a placeholder like "Player name." Below it, a horizontal row of 6 selectable color dots (the fixed PLAYER_COLORS palette) for the player's personal color, the selected dot shown with a ring/border. Two buttons at the bottom, right-aligned: a text-only "Cancel" button (Wood-colored text, no fill) and a filled "Add" primary button in Gold `#c8a040` with dark text. Keyboard-safe layout (dialog shifts up when the keyboard is open, in a mobile mock this just means placing the input high enough in the dialog).

### 16.2 Edit / Remove Player

> Create an "Edit Player" modal dialog for a mobile app, opened by tapping an existing player card on the Players screen. Same Kraft surface and structure as the Add Player dialog: title "Edit Player," name input pre-filled, the same 6-dot color selector with the player's current color pre-selected. Below the input, a secondary destructive action row: a text button "Remove Player" in an error/red tone, left-aligned, separated from the Cancel/Save buttons by a thin divider — tapping it should visually suggest a nested confirmation step (e.g. a small inline warning "This will remove [Name] from all future matches" that appears expanded once tapped, with a final red "Remove" button and a "Keep Player" button). Primary "Save" button in Gold on the right, "Cancel" text button next to it.

### 16.3 Confirm Match Exit ("partida será perdida")

> Create a "Leave Match?" confirmation dialog for a mobile app, shown when the player tries to go back to Game Selection while a match is in progress. Kraft surface, a warning icon (triangle with exclamation) in a muted amber tone at the top center, title "Leave Match?" in Cinzel, body text in Inter: "Your current progress hasn't been saved to history yet. If you leave now, this match will be lost." Two full-width stacked buttons at the bottom: a filled destructive "Leave Match" button in a red/error tone, and below it a text-only "Stay" button in Wood color (no fill), acting as the safer default/cancel action.

### 16.4 Confirm Reset Score ("zerar pontos")

> Create a "Reset Match?" confirmation dialog for a mobile app, shown when the user taps a "reset scores" action mid-match to zero out all current points and start over with the same players. Kraft surface, a refresh/reset icon at the top in the current game's identity color (shown here in Puerto Rico navy as an example), title "Reset Scores?" in Cinzel, body text: "All current scores for this match will be set back to zero. This can't be undone." Two side-by-side buttons at the bottom: an outlined "Cancel" button (Wood border and text) and a filled "Reset" button in the game's identity color with light text.

### 16.5 Confirm Clear History

> Create a "Clear History?" confirmation dialog for a mobile app, opened from the trash icon on the History screen's TopAppBar. Kraft surface, a trash/delete icon at the top in a red/error tone, title "Clear All History?" in Cinzel, body text: "This will permanently delete all [N] saved matches and can't be undone." Two side-by-side buttons: outlined "Cancel" (Wood) and filled destructive "Clear All" (red/error background, white text).

### 16.6 End Match / Save Result

> Create an "End Match" confirmation dialog for a mobile app, shown when the user taps "Finish Match" from the scoring screen, right before moving to Final Standings. Kraft surface, a checkered-flag or trophy icon at the top in Gold, title "Finish this match?" in Cinzel, body text: "Final scores will be saved to history and this match will be closed." A compact read-only mini-ranking preview inside the dialog (top 3 players with position number and score, in small Inter text) so the user can double check before confirming. Two side-by-side buttons: outlined "Keep Playing" (Wood) and filled primary "Finish & Save" (Gold background, dark text).

### Technical note
Stitch only generates the look (static HTML/Tailwind). The actual logic for playing local audio across screens (storing the file, looping it, keeping it playing while navigating between screens) needs to be implemented afterward, outside of Stitch — ping me once the screens are ready and I'll build that part.
