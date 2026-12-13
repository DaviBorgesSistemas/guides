# Anil — Prompts Stitch

![Anil: rede social em Flutter e Go](assets/banner.svg)

Prompts em inglês para o Google Stitch, gerados a partir dos tokens do design system "Vibrant Social System" ([design.json](design/design.json)), do [logo](assets/logo.svg) e das telas listadas na [ARQUITETURA.md, Parte 5](ARQUITETURA.md#parte-5---prompt-para-google-stitch-uiux). O Anil ainda não tem protótipo HTML; os nomes de usuário e textos dos prompts são fictícios.

**Como usar:** cole primeiro o **Design System** (abaixo) em um projeto novo do Stitch; depois gere uma tela por vez colando o prompt da tela. Cada prompt de tela repete o essencial do estilo para funcionar isolado.

## Projeto existente no Stitch

Já existe um projeto gerado a partir do prompt original da Parte 5 (antes destes prompts):

- **Link:** https://stitch.withgoogle.com/projects/6014852401916255642 (projeto **privado**: só abre logado na conta Google dona; para os outros, o link não leva a lugar nenhum)
- **Dispositivo:** mobile · **Telas:** 26 (feed, perfil, stories, direct, notificações, criação de post etc.) · **Última atualização:** 2026-08-19
- A thumbnail que o Stitch fornecia era um link temporário do Google e expirou; por isso foi trocada pelo banner acima. Para guardar as telas no repo, exporte-as do Stitch como PNG para `design/telas/`.

| Token | Valor |
|---|---|
| Primary | `#413fd6` (container `#5b5bf0`) |
| Secondary | `#575897` |
| Tertiary | `#8f4000` |
| Background (light) | `#fcf8ff` |
| Texto / linhas | `#1B1B24` / `#E3DEF0` |
| Erro / sucesso (provisórios) | `#ED4956` / `#2ECC71` |
| Gradiente spectrum | `#FF9F1C → #D6249F → #413fd6` (só stories, live, badges) |
| Fontes | Poppins 600/700 (títulos), Inter (corpo) |
| Grid / radius | 8px · cards 16px, botões 8px, avatares circulares |

| Superfície | Mobile (375x812) | Web (1440x900) |
|---|---|---|
| App | prompts 1 a 11 | prompt 12 |

---

## Design System (colar primeiro)

```
Create a mobile-first design system for "Anil", a photo-sharing social network: users post single photos or carousels, follow each other, watch 24-hour stories, like, comment and save posts, chat in real time via direct messages and get live notifications. One Flutter codebase for Android, iOS and web: mobile portrait 375x812 is the main target; tablet and desktop web adapt the same components. All UI text in Brazilian Portuguese.

LOOK & FEEL: "Vibrant Social System" — energetic, high contrast and clean. Content (photos) is the hero; the chrome is calm and light, with a single confident indigo for actions. A warm-to-indigo "spectrum" gradient is reserved for brand moments only: unseen story rings, live badges, the logo, the create button highlight. Generous whitespace, crisp 1px hairlines, very soft shadows only on floating elements (bottom sheets, menus, FAB). Own identity: do not imitate any existing social app's logo, icons or layout signatures. Light theme only for now. No glassmorphism, no neon, no gradients on regular buttons.

COLORS
- Background #FCF8FF (faint lavender white); surfaces and cards #FFFFFF; hairlines and dividers #E3DEF0; subtle fill (inputs, received chat bubbles, skeletons) #F1EDFA.
- Text #1B1B24; secondary / muted text #575897 (secondary token).
- Primary #413FD6 (buttons, links, active icons, focus rings, sent chat bubbles); primary container #5B5BF0 (pressed/hover, selected chips); soft primary tint #E4E1FF (selected backgrounds, avatar placeholder).
- Tertiary #8F4000 (warm accent: badges like "Novo", verified-style marks, mention highlights) used sparingly.
- Spectrum gradient: linear 135deg #FF9F1C -> #D6249F -> #413FD6. Only for unseen story rings, "AO VIVO" badge, logo mark and brand splash.
- Semantic (provisional): error / like-heart filled #ED4956; success #2ECC71. Seen story ring: #E3DEF0.

TYPOGRAPHY
- Headings and branding: Poppins 600/700. Wordmark "anil" Poppins 700 lowercase. Screen titles 22px/600; profile name 18px/600; section titles 16px/600.
- UI and body: Inter. Body 14px/400, usernames 14px/600, meta and timestamps 12px/400 muted, captions under avatars 11px. Counters (likes, followers) Inter 600 with tabular figures; compact format "1,2 mil", "12,4 mi".

SPACING, SHAPE & ELEVATION
- 8px grid: paddings and gaps 8, 16, 24, 32. Screen side margin 16px.
- Radii: cards and bottom sheets 16px (sheets only on top corners), buttons and inputs 8px, chips 999px, avatars and story circles fully round, media inside post cards square-edged edge to edge.
- Borders: 1px #E3DEF0. Elevation: only bottom sheets, menus and the desktop sidebar get a soft shadow (0 8px 24px rgba(27,27,36,0.08)).

COMPONENTS
- Top app bar (56px, white, hairline bottom): logo mark + wordmark left; right icons: direct (paper-plane) and notifications (bell) with a small #ED4956 dot when unread.
- Bottom navigation (5 items, white, hairline top): Início (home), Buscar (search), Criar (center, a 40px rounded-square primary #413FD6 button with white "+"), Explorar (compass), Perfil (24px avatar with a primary ring when active). Active icons filled in #1B1B24, inactive outline.
- Story circle: 64px avatar inside a 3px ring; unseen = spectrum gradient ring, seen = #E3DEF0 ring; 2px white gap between ring and avatar; username 11px below, truncated. Own story first with a small primary "+" badge.
- Post card: header (32px avatar, username 600, location 12px muted, "..." menu), media 1:1 or 4:5 full width (carousel with small dots below, active dot primary and a "1/3" pill top-right), action row (heart, comment, send, and save at the far right; outline icons 24px that fill when active, heart fills #ED4956), likes "128 curtidas" bold, caption (username bold + text, "mais" to expand), "Ver todos os 14 comentários" muted, relative time "há 2 h" 12px muted.
- Buttons: primary (filled #413FD6, white Inter 600 14px, 8px radius, 40px tall), secondary (#F1EDFA fill, #1B1B24 text), text link (#413FD6). Follow button primary; "Seguindo" secondary with chevron.
- Inputs: 44px tall, #F1EDFA fill, 1px #E3DEF0 border, 8px radius; focus border 1.5px #413FD6; error border #ED4956 with helper text below.
- Chips / segmented tabs: pill chips, selected = #E4E1FF fill with #413FD6 text; profile tabs are icon tabs with a 2px #1B1B24 underline on the active one.
- List row: 48px avatar, two text lines (bold + muted), trailing element (time, thumbnail, button or unread dot in #413FD6).
- Badges: "AO VIVO" pill with spectrum gradient fill and white bold 10px text; "Novo" small pill #8F4000 text on #FFF1E6.
- Skeletons: #F1EDFA blocks with a gentle shimmer, in the exact shape of avatars, text lines and media.
- Icons: outline, 1.75px stroke, rounded caps, consistent set.

MOTION: like = heart scales 1 -> 1.3 -> 1 with a slight tilt; double-tap on a photo shows a big white heart in the center (fade + scale); screens slide horizontally; sheets and modals fade + slide up.

LOGO / BRAND MARK: a ring drawn with the spectrum gradient (thick stroke), containing a soft #E4E1FF disc with a simple indigo #413FD6 person silhouette (round head + shoulders), and a small solid #413FD6 circle with a white "+" overlapping the ring at the bottom-right, like adding a new story. App icon: the mark on #FCF8FF with 22% corner radius. Wordmark "anil" in Poppins 700 lowercase #1B1B24 next to the mark.

Tone: lively, friendly and modern, but uncluttered — the photos bring the color, the interface stays out of the way.
```

---

## 1. Login e cadastro

```
Design the LOGIN and SIGN-UP screens of "Anil", a photo-sharing social network (mobile 375x812, Brazilian Portuguese UI), following the Anil "Vibrant Social System": background #FCF8FF, white surfaces, hairlines #E3DEF0, primary #413FD6, text #1B1B24, muted #575897, Poppins 600/700 for titles and Inter for UI, 8px grid, 8px radius on buttons and inputs, spectrum gradient (#FF9F1C -> #D6249F -> #413FD6) only on the logo. Show TWO phone frames side by side.

FRAME A — LOGIN: content centered vertically, 24px side margins.
1. Logo mark 72px (spectrum gradient ring with an indigo person silhouette on a #E4E1FF disc and a small "+" badge) and the wordmark "anil" Poppins 700 32px below it.
2. Input "E-mail ou usuário" pre-filled "marina.alves".
3. Input "Senha" with dots and an eye icon on the right.
4. Right-aligned text link "Esqueci minha senha" in #413FD6.
5. Primary button "Entrar" full width, 44px.
6. Divider with "ou" centered in muted text.
7. Bottom, pinned above a hairline: "Não tem conta? Cadastre-se" with "Cadastre-se" as a #413FD6 bold link.

FRAME B — SIGN-UP: top bar with a back arrow and title "Criar conta" (Poppins 600 20px).
1. Inputs: "Nome completo" (Marina Alves), "Usuário" (marina.alves, with a small green #2ECC71 check and helper "Disponível"), "E-mail" (marina@email.com), "Senha".
2. Password strength meter under the password: 4 short segments, 3 filled (#ED4956 -> amber -> #2ECC71 progression, here "Boa" in green text), helper "Use 8+ caracteres com letras e números".
3. Checkbox "Li e aceito os Termos de uso e a Política de privacidade" with the two terms as links.
4. Primary button "Cadastrar" full width. Disabled style example not needed.
Also show inline error on one field in a small inset: the "E-mail" input with #ED4956 border and helper "Este e-mail já está em uso".
```

---

## 2. Feed (Início)

```
Design the HOME FEED of "Anil", a photo-sharing social network (mobile 375x812, Brazilian Portuguese UI), following the Anil "Vibrant Social System": background #FCF8FF, white cards, hairlines #E3DEF0, primary #413FD6, text #1B1B24, muted #575897, error/like #ED4956, Poppins for brand/titles, Inter for UI, 8px grid; spectrum gradient (#FF9F1C -> #D6249F -> #413FD6) only on unseen story rings and the logo.

Top to bottom:
1. Top app bar 56px: logo mark 28px + wordmark "anil" on the left; on the right a bell icon with a small red dot and a paper-plane (direct) icon with a "3" badge in #413FD6.
2. Stories row (horizontal scroll, 16px padding, hairline below): first "Seu story" (your avatar with a small #413FD6 "+" badge, no ring), then 64px story circles with spectrum gradient rings for unseen (lucas.dev, bia.costa, cafe.da.vila, rafa_m) and grey #E3DEF0 rings for seen (joao.p, ana.luz). One of them has a small "AO VIVO" gradient pill overlapping the bottom of the ring.
3. Post card 1 (full width, no side margins for the media): header avatar 32px + "bia.costa" (600) + location "Ouro Preto, MG" muted + "..." menu; a 4:5 photo of colorful colonial houses on a hillside; carousel dots below (1 of 3 active in #413FD6) and a "1/3" dark pill top-right of the media; action row: outline heart (filled red #ED4956, since liked), comment, send, and bookmark at the right; "Curtido por lucas.dev e outras 1.284 pessoas" (bold names); caption "bia.costa fim de semana de ladeiras e café coado ☕️ ... mais"; "Ver todos os 48 comentários" muted; "há 2 h" 12px muted.
4. Post card 2 starting below (cropped by the bottom nav): header "cafe.da.vila" with a small "Novo" pill in tertiary #8F4000 text on #FFF1E6, a square photo of a latte on a wooden table.
5. Bottom navigation (5 items): Início (active, filled), Buscar, Criar (center 40px rounded-square #413FD6 button with white "+"), Explorar, Perfil (24px avatar).
Also show, as a small inset next to the phone, the LOADING state: skeleton story circles and one skeleton post card (#F1EDFA blocks with shimmer: circle avatar, two text lines, big media rectangle).
```

---

## 3. Stories

```
Design the STORY VIEWER and the STORY CREATOR of "Anil", a photo-sharing social network (mobile 375x812, Brazilian Portuguese UI), following the Anil "Vibrant Social System": primary #413FD6, text #1B1B24, Poppins + Inter, spectrum gradient (#FF9F1C -> #D6249F -> #413FD6) for brand moments. Stories last 24 hours. Show TWO phone frames side by side.

FRAME A — VIEWER: full-bleed photo (a sunset over a city skyline) with a subtle dark gradient at top and bottom for legibility.
1. Top: progress bar split in 3 thin white segments (first full, second half, third empty at 40% opacity); below it a 32px avatar with spectrum ring, "lucas.dev" white 600, "há 3 h" white 70%, and on the right a "..." and an "X" close icon.
2. Center-left: a text sticker "primeiro dia no estúdio novo ✨" in Poppins 600 on a white rounded label.
3. Bottom: a pill input with white 1px border and placeholder "Enviar mensagem" plus a heart and a paper-plane icon to the right.
Tap zones hinted subtly: left third = previous, right two thirds = next (no visible UI, just a note).

FRAME B — CREATOR: camera preview of a desk with a laptop and a plant.
1. Top: "X" close left; right column of white icon buttons: "Aa" text, sticker, music note, sparkles (effects).
2. Bottom: big white shutter button 72px centered with a spectrum gradient outer ring; on the left a gallery thumbnail 36px rounded 8px; on the right a flip-camera icon.
3. Mode tabs above the shutter: "STORY" (active, white bold) and "POST", "AO VIVO" in white 60%.
4. After capture state as a small inset: preview with two bottom buttons, "Seus stories" (avatar + label, translucent dark pill) and "Amigos próximos" (green #2ECC71 star pill), and a white circular "next" arrow button.
```

---

## 4. Perfil

```
Design the PROFILE screen of "Anil", a photo-sharing social network (mobile 375x812, Brazilian Portuguese UI), following the Anil "Vibrant Social System": background #FCF8FF, white surfaces, hairlines #E3DEF0, primary #413FD6, secondary buttons #F1EDFA, text #1B1B24, muted #575897, Poppins 600 for names, Inter for UI, 8px grid; spectrum gradient only on story rings. Show TWO phone frames: my own profile and another user's profile.

FRAME A — MY PROFILE ("marina.alves"):
1. Top bar: lock icon + "marina.alves" (Poppins 600 20px) with a small chevron (switch account) on the left; "+" (create) and a hamburger menu (opens settings) on the right.
2. Header row: 86px avatar with a spectrum ring (has an active story); to its right three counters in a row, number bold 16px over label 12px muted: "124 Publicações", "1,2 mil Seguidores", "348 Seguindo".
3. Name "Marina Alves" 600, bio "Fotografia de rua e café. BH ↔ SP 📷", a link "marina.photo" in #413FD6.
4. Two buttons in a row: "Editar perfil" and "Compartilhar perfil" (secondary #F1EDFA, 8px radius, 32px tall), plus a small square add-person icon button.
5. Highlights row: 64px circles with #E3DEF0 ring and labels "Viagens", "Café", "Rua", "Estúdio", and a dashed "+ Novo".
6. Tabs (icons): grid (active, 2px #1B1B24 underline), reels-like vertical video, and tagged (person in a square).
7. 3-column grid, 2px gaps, square thumbnails of street photography and coffee shots; a small carousel icon top-right on two thumbnails and a play icon on one.
8. Bottom navigation with Perfil active.

FRAME B — OTHER USER ("lucas.dev"), public account: same header but buttons "Seguir" (primary #413FD6, full width half) and "Mensagem" (secondary), plus a "Seguido por bia.costa e outras 12 pessoas" line with tiny overlapping avatars.
Also show as a small inset the PRIVATE ACCOUNT state: header visible, grid replaced by a centered lock icon in a 64px outlined circle, "Esta conta é privada" (600) and "Siga para ver as fotos e vídeos." muted, with button "Seguir" and, after tapping, "Solicitado" (secondary).
```

---

## 5. Criar post

```
Design the CREATE POST flow of "Anil", a photo-sharing social network (mobile 375x812, Brazilian Portuguese UI), following the Anil "Vibrant Social System": background #FCF8FF, white surfaces, hairlines #E3DEF0, primary #413FD6, text #1B1B24, muted #575897, Poppins + Inter, 8px grid, 8px radius on inputs and buttons. Posts can have 1 to 10 photos (carousel). Show TWO phone frames side by side.

FRAME A — STEP 1, PICK MEDIA:
1. Top bar: "X" close left, title "Nova publicação" centered (Poppins 600 16px), "Avançar" text button in #413FD6 bold on the right.
2. Large square preview of the selected photo (a bowl of açaí on a beach table) with a small "4:5 / 1:1" crop toggle icon at bottom-left.
3. Toolbar row: "Recentes ▾" dropdown on the left; on the right a "Selecionar vários" pill (active, #E4E1FF fill with #413FD6 text) and a camera icon button.
4. 4-column gallery grid with 2px gaps; multi-select mode shows numbered circles on selected thumbnails (1, 2, 3 in #413FD6 with white numbers) and an empty white-ringed circle on the others.

FRAME B — STEP 2, DETAILS:
1. Top bar: back arrow, "Nova publicação", and nothing on the right.
2. Row: 72px square thumbnail of the first photo with a small "3" stack badge, next to a multiline caption input "Escreva uma legenda..." filled with "praia vazia, açaí gelado e nenhum plano 🌊 #domingo".
3. List rows with icons and chevrons: "Marcar pessoas", "Adicionar localização" (filled: "Porto Seguro, BA" with a small x), "Configurações avançadas".
4. Toggle row "Ocultar curtidas" (off).
5. Primary button "Compartilhar" full width, fixed at the bottom above the safe area.
Also show as a small inset the UPLOADING state on the feed: a thin #413FD6 progress bar under the top app bar with a 32px thumbnail and "Publicando... 64%".
```

---

## 6. Explorar e busca

```
Design the EXPLORE and SEARCH screens of "Anil", a photo-sharing social network (mobile 375x812, Brazilian Portuguese UI), following the Anil "Vibrant Social System": background #FCF8FF, hairlines #E3DEF0, primary #413FD6, text #1B1B24, muted #575897, chips selected #E4E1FF with #413FD6 text, Poppins + Inter, 8px grid. Show TWO phone frames.

FRAME A — EXPLORE:
1. Search input at the top (44px, #F1EDFA fill, 8px radius, search icon, placeholder "Buscar").
2. Horizontal pill chips: "Para você" (selected), "Fotografia", "Comida", "Viagem", "Arte", "Esportes".
3. Masonry-free grid of 3 columns with no gaps: square thumbnails of varied subjects (street art, plated food, mountains, a dog, architecture); every few rows one tile spans 2x2 (a vertical video with a small play icon and "12,4 mil" views at the bottom-left in white).
4. Bottom navigation with Explorar active.

FRAME B — SEARCH (input focused, keyboard hidden for clarity):
1. Search input with text "luc" and a clear "x"; "Cancelar" text button on the right.
2. Tabs: "Contas" (active, underline), "Tags", "Lugares".
3. Result rows: 48px avatar + username bold (matching part "luc" in #413FD6) + name and "Seguido por bia.costa" muted, trailing "Seguir" small primary button or "Seguindo" secondary: lucas.dev, lucia.ferraz, luca.arts, lucianoviagens.
4. Section "Recentes" with "Ver tudo" link and two rows with a trailing "x".
Also show as a small inset the EMPTY state: magnifier icon in a 64px outlined circle, "Nenhum resultado para "xyzz"" and "Confira a grafia ou tente outro termo." muted.
```

---

## 7. Direct — conversas

```
Design the DIRECT MESSAGES INBOX of "Anil", a photo-sharing social network with real-time chat (mobile 375x812, Brazilian Portuguese UI), following the Anil "Vibrant Social System": background #FCF8FF, white surfaces, hairlines #E3DEF0, primary #413FD6, text #1B1B24, muted #575897, Poppins + Inter, 8px grid; spectrum gradient only on story rings.

Top to bottom:
1. Top bar: back arrow, "marina.alves ▾" (Poppins 600 18px), and a compose (pencil-square) icon on the right.
2. Search input "Pesquisar" (#F1EDFA fill).
3. A horizontal row of 64px "notes" avatars of online friends, each with a small green #2ECC71 online dot at bottom-right and a tiny speech-bubble note above some ("partiu praia?").
4. Header row: "Mensagens" (600) and on the right "Pedidos (2)" as a #413FD6 link.
5. Conversation rows (72px): 48px avatar (with spectrum ring when the person has a story), username, preview line + " · 4 min" muted; unread rows have username and preview in bold #1B1B24 and a 8px #413FD6 dot on the right; read rows muted with a small camera icon on the right:
   - bia.costa — "Enviou uma foto" · 4 min (unread)
   - lucas.dev — "bora revisar aquele PR amanhã?" · 32 min (unread)
   - Grupo "Fotos de rua BH" (stacked double avatar) — "ana.luz: sábado 8h na praça" · 2 h
   - joao.p — "Você: valeu! 🙌" · ontem
   - cafe.da.vila — "Seu pedido de mensagem foi aceito" · 3 d
Also show as a small inset the EMPTY state: paper-plane icon in a 64px outlined circle, "Suas mensagens" (600), "Envie fotos e mensagens privadas para amigos." and a primary button "Enviar mensagem".
```

---

## 8. Direct — chat

```
Design the DIRECT CHAT conversation of "Anil", a photo-sharing social network with real-time chat over WebSocket (mobile 375x812, Brazilian Portuguese UI), following the Anil "Vibrant Social System": background #FCF8FF, primary #413FD6, received bubbles #F1EDFA, text #1B1B24, muted #575897, hairlines #E3DEF0, Poppins + Inter, 8px grid.

Top to bottom:
1. Top bar: back arrow, 32px avatar with green online dot, "Bia Costa" (600) over "Ativa agora" (12px, #2ECC71), and on the right phone and video icons.
2. Centered date chip "Hoje 14:02" 11px muted.
3. Messages (max width 75%, 18px radius with the corner nearest the sender at 4px, 8px between bubbles of the same sender, 16px between senders):
   - Received (left, #F1EDFA, #1B1B24 text, with a 24px avatar only on the last bubble of a group): "olha a luz que pegou na ladeira 😍" and a shared photo (rounded 16px, 220px wide) of a sunlit cobblestone street.
   - Sent (right, #413FD6, white text): "que foto!!", "manda o RAW depois?".
   - Received: a shared post card preview (small header with "lucas.dev", square thumbnail, caption first line) inside a white bubble with hairline border.
   - Sent: "vi agora, top" with a small "Visto" 11px muted label under the last sent bubble.
   - Reaction: a small white pill with "❤️" overlapping the bottom-left corner of one received bubble.
4. Typing indicator: received-style bubble with three animated dots, labelled "digitando...".
5. Composer fixed at the bottom: a #413FD6 circular camera button on the left, a pill input "Mensagem..." (#F1EDFA), and on the right mic, gallery and sticker icons; when text is typed they are replaced by a bold "Enviar" in #413FD6 (show this variant as a small inset).
```

---

## 9. Notificações

```
Design the NOTIFICATIONS (activity) screen of "Anil", a photo-sharing social network with real-time notifications (mobile 375x812, Brazilian Portuguese UI), following the Anil "Vibrant Social System": background #FCF8FF, white surfaces, hairlines #E3DEF0, primary #413FD6, text #1B1B24, muted #575897, Poppins + Inter, 8px grid.

Top to bottom:
1. Top bar: back arrow and title "Notificações" (Poppins 600 20px).
2. A row "Pedidos para seguir" with two overlapping 32px avatars, "rafa_m + 1 outra pessoa" muted and a #413FD6 dot + chevron on the right.
3. Section "Hoje" (Poppins 600 16px):
   - 44px avatar of bia.costa + "bia.costa curtiu sua foto. 2 min" (username bold, time muted) + 44px square thumbnail on the right; this row is unread with a #E4E1FF background tint.
   - Stacked double avatar + "lucas.dev e outras 23 pessoas curtiram sua publicação. 1 h" + thumbnail.
   - Avatar + "ana.luz comentou: "que cores! 🔥" 3 h" + thumbnail.
4. Section "Esta semana":
   - Avatar + "joao.p começou a seguir você. 2 d" + "Seguir de volta" small primary button.
   - Avatar + "cafe.da.vila mencionou você em um comentário: "@marina.alves vem provar" 4 d" + thumbnail; the mention in #413FD6.
5. Section "Mais antigas":
   - Avatar + "rafa_m começou a seguir você. 3 sem" + "Seguindo" secondary button.
6. Bottom navigation (no active tab highlighted for this screen, or Início active).
Also show as a small inset an in-app real-time toast at the top of the feed: white rounded 16px card with soft shadow, 32px avatar, "lucas.dev curtiu sua foto" and a 32px thumbnail, sliding down from the top.
```

---

## 10. Comentários (bottom sheet)

```
Design the COMMENTS bottom sheet of "Anil", a photo-sharing social network (mobile 375x812, Brazilian Portuguese UI), following the Anil "Vibrant Social System": white sheet with 16px top corners and soft shadow over a dimmed feed (#1B1B24 at 40%), hairlines #E3DEF0, primary #413FD6, like #ED4956, text #1B1B24, muted #575897, Poppins + Inter, 8px grid.

The sheet covers about 75% of the screen:
1. Grab handle (36x4px #E3DEF0, centered) and title "Comentários" (600 16px) centered, hairline below.
2. Comment rows: 32px avatar, username 600 + relative time muted on the same line, comment text 14px, a row of muted actions "Responder" and "Ver tradução" (12px); a small outline heart with a count on the far right (one filled #ED4956).
   - lucas.dev · 2 h — "essa luz tá absurda 🔥" — 24 likes (liked)
   - ana.luz · 1 h — "onde é isso??" — "— Ver 2 respostas" in muted below
     - indented reply (avatar 24px): bia.costa (author, with a small "Autor" pill #E4E1FF / #413FD6) · 50 min — "@ana.luz Ouro Preto, rua Direita" with the mention in #413FD6
   - joao.p · 20 min — "salvei pra próxima viagem"
3. Quick emoji reaction row above the input: ❤️ 🙌 🔥 👏 😢 😍 😮 😂.
4. Input fixed at the bottom: 32px own avatar, pill input "Adicione um comentário para bia.costa...", and "Publicar" in #413FD6 bold (disabled at 40% when empty; show enabled with text "concordo!").
Also show as a small inset the EMPTY state: "Ainda não há comentários" (600) and "Inicie a conversa." muted, centered in the sheet.
```

---

## 11. Configurações

```
Design the SETTINGS screen of "Anil", a photo-sharing social network (mobile 375x812, Brazilian Portuguese UI), following the Anil "Vibrant Social System": background #FCF8FF, white grouped cards with 16px radius and 1px #E3DEF0 border, primary #413FD6, error #ED4956, text #1B1B24, muted #575897, Poppins + Inter, 8px grid.

Top to bottom:
1. Top bar: back arrow and "Configurações e atividade" (Poppins 600 18px).
2. Search input "Pesquisar".
3. Section label "Sua conta" (12px muted, uppercase not required) and a white card with rows (24px outline icon left, label, optional value muted, chevron right, hairline dividers):
   - person icon "Editar perfil"
   - lock "Privacidade da conta" — value "Pública"
   - bell "Notificações"
   - bookmark "Salvos"
4. Section "Como você usa o Anil":
   - moon "Tema" — value "Claro"
   - heart-off "Curtidas e visualizações"
   - shield "Bloqueados" — value "2"
5. Section "Sobre": info "Ajuda", document "Termos e privacidade".
6. A separate card with "Adicionar conta" in #413FD6 and "Sair" in #ED4956 (no icons).
7. Footer muted 11px centered: "Anil v1.0.0".
Also show, as a second smaller frame, the PRIVACY detail: a toggle row "Conta privada" (on, #413FD6 track) with helper text "Quando sua conta é privada, só seguidores aprovados podem ver suas fotos e vídeos." and below it a list "Pedidos pendentes (2)" with Aceitar (primary) / Recusar (secondary) small buttons per row.
```

---

## 12. Web (desktop)

```
Design the DESKTOP WEB layout of "Anil", a photo-sharing social network built with Flutter web (1440x900, Brazilian Portuguese UI), following the Anil "Vibrant Social System": background #FCF8FF, white surfaces, hairlines #E3DEF0, primary #413FD6, text #1B1B24, muted #575897, Poppins for brand and titles, Inter for UI, 8px grid, 16px card radius; spectrum gradient (#FF9F1C -> #D6249F -> #413FD6) only on story rings and the logo.

Layout in three columns:
1. LEFT SIDEBAR (fixed, 244px, white, hairline right border): logo mark + wordmark "anil" at the top; nav items with 24px icons + labels (Inter 15px), 48px tall, 8px radius hover #F1EDFA: Início (active: bold, filled icon), Buscar, Explorar, Mensagens (with "3" badge in #413FD6), Notificações (red dot), Criar (a primary #413FD6 rounded-square icon), Perfil (24px avatar). At the bottom: "Mais" (hamburger).
2. CENTER FEED (max width 470px, centered in the remaining space): stories row (64px rings) at the top, then post cards as in mobile but with 16px radius and hairline border: header, 4:5 media, actions, likes, caption, comments link, time, and an inline "Adicione um comentário..." input with "Publicar".
3. RIGHT COLUMN (320px, starts 64px from the feed): own account row (44px avatar, "marina.alves", "Marina Alves" muted, "Mudar" link), title "Sugestões para você" muted 600 with "Ver tudo", five suggestion rows (32px avatar, username, "Segue você" or "Seguido por ana.luz" muted, "Seguir" link in #413FD6), then tiny muted footer links "Sobre · Ajuda · Privacidade · Termos" and "© 2026 Anil".
Also show TABLET (768px) as a small second frame: sidebar collapsed to a 72px icons-only rail, feed centered at max 600px, no right column.
```
