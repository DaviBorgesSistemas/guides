# Prompts do Google Stitch — Estante

![Estante: rastreador de leitura com comunidade](assets/banner.svg)

Cole o **Prompt 1** primeiro para criar o projeto com o sistema visual. Depois use os prompts de tela (2 a 22) um a um, no mesmo projeto, para manter a consistência. Estilo derivado das imagens de `.claude/estilo-referencia/` (apenas visual: paleta, cantos, densidade).

## Prompt 1 — Projeto completo (design system + tela inicial)

```
Design a mobile app called "Estante", a reading tracker with a light social layer, for Brazilian Portuguese readers. It combines a complete bookshelf (Reading, Want to read, Read, Dropped) with a clean, fast, progress-focused interface. UI text in Brazilian Portuguese.

DESIGN DIRECTION
- Tone: calm, warm, premium, bookish but modern. Airy and uncluttered, never childish.
- Background: pure white (#FFFFFF). Cards: very pale blue surface (#EEF3FC) with a 1px hairline ring (#E2E9F5) plus a very soft, diffused navy-tinted shadow, 16px corner radius. Inner chips and buttons use fully rounded pill shapes.
- Primary color: deep navy blue (#143A7A) for primary buttons, active tab, progress bars, screen titles and the center action button; white text on primary. Soft blue tint (#DCE6F8) for highlighted areas, selected chips and progress tracks. Accent amber (#F0A23B) only for star ratings and the reading streak flame (streak chip background #FDEFD9). Text: dark navy (#1A2744), muted blue-gray (#7A869E) for secondary text, hairlines #E2E9F5. Error/destructive: brick red (#C2412D).
- Typography: Plus Jakarta Sans for UI, with weights 400/500/600/700/800 and tabular numbers for counters. Book titles use a refined serif (Lora 600/700) to evoke reading. Clear hierarchy: large friendly greeting, medium section titles with a small navy "Ver todos" link on the right; small uppercase letter-spaced labels under numbers in stat tiles.
- Icons: simple outlined line icons, 1.8px stroke, consistent size (22–24px), rounded caps and joins.
- Spacing: 8px grid, 16px screen margins, 12px gaps between cards, comfortable medium density.
- Book covers: portrait 2:3 rectangles, 10px radius, subtle shadow; use realistic generated cover art in varied colors.
- Bottom navigation: 6 slots — Início, Estante, Buscar (center, large circular navy button with a plus/search icon floating slightly above the bar), Social, Metas, Perfil. On desktop/web (>=900px) the bar becomes a left sidebar with the logo, a navy "Buscar livro" button on top, the same items as rows (active row in soft blue tint) and a theme toggle pinned at the bottom.

FIRST SCREEN: "Início" (home)
1. Header: avatar at left, greeting "Boa noite, Davi 👋" with small subtitle "Você leu 23 dias seguidos", notification bell at right. Amber flame chip showing the streak "23".
2. Large card "Lendo agora": cover on the left, title (serif), author, a navy progress bar with "212 / 368 páginas · 58%", a pill button "+ páginas", a soft round stopwatch button (⏱, starts a reading timer) and a small "Detalhes" text button. If there is more than one book being read, show a small horizontal pager indicator.
3. Card "Meta de 2026": circular progress ring in navy showing "14 de 24 livros", with a line below "Você está 2 livros à frente do ritmo" and a small "Editar meta" link.
4. Small card "Ranking de amigos" with a trophy: "Você está em 4º de 4 · 3 livros no ano" and a navy "Ver →" link.
4b. Section "Fila TBR" with links "Sortear" (dice) and "Ver fila", and a horizontal scroll of 5 book covers (ordered by priority) with titles underneath.
5. Section "Seus amigos estão lendo" with 3 compact rows: avatar, "Marina terminou *Dom Casmurro*" with 5 amber stars, and time ago.
6. Bottom navigation as described.
```

## Prompt 2 — Estante

```
Using the same Estante design system (white background, pale blue rounded cards, navy primary, serif book titles), design the "Estante" (bookshelf) screen.
- Title "Minha estante" with a search icon and a grid/list view toggle at the top right.
- Segmented pill tabs below: "Lendo (3)", "Relendo (1)", "Quero ler (18)", "Lidos (42)", "Abandonados (2)". "Lendo" is selected (filled navy pill, white text). The "Quero ler" tab is the TBR queue (see the TBR prompt).
- Custom shelf chips (Skoob-style): "Todas as prateleiras", "⭐ Favoritos", "📕 Tenho", "🔁 Troco", "🤝 Emprestado" with counts (selected chip uses soft blue tint).
- Sort dropdown ("Ordem padrão", "Título", "Autor", "Maior nota") and a grid/list toggle.
- 3-column grid of portrait book covers. Under each cover: title (serif, 2 lines max), author in muted text. For books being read, a thin navy progress bar under the cover with the percentage. For read books, show the amber star rating instead.
- A pill banner at the bottom of the list: "Importar do Skoob ou Goodreads (CSV)".
- Bottom navigation with "Estante" active.
```

## Prompt 3 — Buscar e adicionar livro

```
Using the same Estante design system, design the "Buscar" (search) screen.
- Large rounded search field "Título, autor ou ISBN" with a soft blue pill button "Escanear" (barcode icon) on the right.
- Search-mode chips below the field: "Tudo", "Título", "Autor", "ISBN" (the field placeholder changes with the mode; search ignores accents).
- Genre filter chips: "Todos", "Ficção", "Ficção científica", "Fantasia", "Não ficção", "Tecnologia".
- Result list of cards: cover at left, title (serif), author, year and page count in muted text, the community average rating (amber star + "4,3"), and at the right a navy pill button "+ Adicionar" with a chevron. 
- Show one result expanded with a bottom sheet "Adicionar à estante" offering four large selectable options with icons: "Quero ler", "Lendo agora", "Já li", "Abandonei". Primary confirm button "Adicionar".
- Empty state variant: soft illustration of an open book and the text "Procure um livro para começar".
```

## Prompt 4 — Detalhe do livro

```
Using the same Estante design system, design the "Detalhe do livro" screen as a full-height sheet.
- Top: large cover centered with a soft shadow, serif title, author, tags (pages, year, genre) as small pills.
- Status selector as a segmented control: Lendo / Relendo / Quero ler / Lido / Abandonado (current = Lendo, wraps to two lines on mobile).
- Card "Progresso": slider in navy, "Página 212 de 368 · 58%", quick buttons "+10", "+25", "Editar", and a primary button "Registrar sessão de leitura".
- Card "Sua nota": five amber stars with half-star support and a text field "Escreva sua resenha" with a small segmented control "🌍 Público / 👥 Seguidores / 🔒 Privado" under the caption "Quem pode ver sua nota e resenha".
- Card "Anotações e trechos": list of quotes with page numbers and a "+ Adicionar anotação" link.
- Community block under the title: average rating with stars ("4,3 · comunidade") and counters "lendo · leram · querem".
- Card "Sinopse" and card "Prateleiras" with toggle chips: Favoritos, Tenho, Troco, Emprestado.
- Card "Resenhas da comunidade": avatar, name, stars, short text and a heart-like counter.
- Section "Edições e leituras anteriores".
```

## Prompt 5 — Metas e estatísticas

```
Using the same Estante design system, design the "Metas" screen.
- Hero card with a large circular progress ring in navy: "14 / 24 livros", subtitle "Meta de 2026", and a small pill "2 livros à frente do ritmo".
- Two segmented tabs under the title: "Minha meta" (selected) and "Estatísticas do ano" (see the annual stats prompt).
- Row of three compact stat cards: "Páginas lidas 4.812", "Sequência 23 dias" (amber flame), "Tempo médio 38 min/dia".
- Card "Livros por mês": a bar chart with 12 rounded navy bars, the current month highlighted darker, clean axis labels.
- Card "Gêneros lidos": horizontal bars per genre with counts, in tints of navy blue.
- Card "Seus desafios": list of joined challenges with name, emoji, progress bar and "2 / 4" (trophy when complete).
- Button "Retrospectiva 2026" with a sparkle icon that opens the annual stats tab.
```

## Prompt 6 — Perfil e listas

```
Using the same Estante design system, design the "Perfil" screen.
- Header with large avatar, name "Davi Borges", handle "@davi", short bio, and a pill button "Editar perfil"; small counters "42 lidos · 128 seguidores · 96 seguindo".
- Segmented tabs: "Estante", "Resenhas", "Listas".
- "Listas" tab: 2-column grid of cards, each showing a collage of 3 overlapping covers, list title ("Melhores de 2026", "Ficção científica"), and the number of books, plus a card "+ Nova lista".
- A "Compartilhar estante" pill button that generates an image card.
- Bottom navigation with "Perfil" active.
```

## Prompt 7 — Comunidade (Feed)

```
Using the same Estante design system, design the "Social" screen, "Feed" tab.
- Title "Comunidade" and segmented pill tabs: "Feed" (selected), "Grupos", "Desafios", "Pessoas".
- Vertical list of activity cards from people the user follows: small avatar, "Marina terminou" with time ago at the right, a compact book row (small cover, serif title, author, amber stars), an optional short review quote, and a footer with a heart-like button with counter and a comment button with counter.
- Empty state when following nobody: illustration of two people and the text "Siga pessoas para ver a atividade delas aqui" with a navy pill "Encontrar pessoas".
- Bottom navigation with "Social" active.
```

## Prompt 8 — Comunidade (Grupos, Desafios e Pessoas)

```
Using the same Estante design system, design three states of the "Social" screen.
1. "Grupos" tab: a full-width navy pill button "+ Criar grupo" at the top, a section "Meus grupos" (cards with a navy chip "Meu grupo" and a lock for private clubs) and a section "Descobrir grupos". Cards with a rounded emoji tile, group name (serif), "1.243 membros", "Lendo: Dom Casmurro" and a pill button "Entrar" (becomes soft blue "Participando" when joined). Tapping a card opens a bottom sheet with the group's emoji, description, "Leitura do mês" with the book cover, a short "Discussão" with two posts (avatar, name, text) and a button "Entrar no grupo" / "Sair do grupo".
2. "Desafios" tab: cards with emoji tile, challenge name ("Clássicos brasileiros", "Viagem pelas estrelas", "Mil páginas", "Leitor curioso"), description and a pill "Participar". Joined challenges show a navy progress bar and "2 / 4"; completed ones show "Desafio concluído!" with a trophy.
3. "Pessoas" tab: cards with avatar, name, handle, "142 livros · 9 em comum" and a pill "Seguir" (becomes "Seguindo").
On desktop (>=900px) show these lists in 2 columns.
```

## Prompt 9 — Versão web (desktop)

Este prompt cria o layout web e as telas Estante, Buscar e Metas. As demais telas web estão nos prompts 19 (Início), 20 (Social), 21 (Perfil) e 22 (modais e login): gere todas para o web ficar completo como no protótipo.

```
Using the same Estante design system, adapt the app to a responsive web layout at 1440x900.
- Left sidebar (248px, pale blue card surface, right hairline border): book icon + logo "Estante" in bold navy, a navy pill button "Buscar livro" on top, then rows with icon + label: Início, Estante, Social, Metas, Perfil. The active row has a soft blue background; hover uses the same tint. A theme toggle row sits at the bottom.
- Main area on the white background, content centered with max width 1040px and 40px side padding.
- "Estante": responsive grid of covers (auto-fill, ~150px), toolbar with shelf chips, sort dropdown and grid/list toggle; list mode shows 2 columns of horizontal cards.
- "Buscar": results in 2 columns.
- "Metas": ring card on the left (340px) and, on the right, the three stat cards and the monthly bar chart; "Gêneros lidos" and "Seus desafios" below spanning the full width.
- Book detail and "Adicionar à estante" open as a centered modal (520px wide, 28px radius) over a dimmed backdrop instead of a bottom sheet.
- Hover states on covers (lift 3px) and buttons (slightly darker).
- Generate three separate screens: "Estante", "Buscar" and "Metas", each with its own sidebar state.
```

## Prompt 10 — Escanear código de barras

```
Using the same Estante design system, design the barcode scanner as a bottom sheet (centered modal on desktop).
- Title "Escanear código de barras" with the subtitle "Aponte a câmera para o código de barras (ISBN) da contracapa."
- A 4:3 camera viewfinder with 18px radius, dark background, a white rounded rectangle guide frame and an amber horizontal scan line.
- Status text below: "Procurando código…".
- Field "Ou digite o ISBN" with a numeric input and a navy pill "Buscar".
- Fallback state (no camera or permission denied): viewfinder hidden and the message "Não foi possível abrir a câmera. Digite o ISBN abaixo."
- Result: when a code matches, close the scanner and open the book detail; otherwise show "ISBN não está no catálogo".
```

## Prompt 11 — Ranking de leitura

```
Using the same Estante design system, design the "Social" screen, "Ranking" tab (reading leaderboard).
- Segmented pill tabs at the top: "Feed", "Ranking" (selected), "Grupos", "Desafios", "Pessoas".
- Metric tabs: "Livros" (selected), "Páginas", "Sequência". Below, two small chip groups: period "Ano / Mês" (hidden for "Sequência", replaced by the muted text "Dias seguidos lendo") and scope "Amigos / Geral".
- Summary card with a medal: "Você está em 4º de 4" and the line "Faltam 7 livros para ultrapassar Rafael" (or "Você lidera o ranking! 🎉").
- Podium with the top 3 (order: 2nd, 1st, 3rd): avatar, name and a rounded-top block with a medal emoji and the value. The 1st block is solid navy with white text, the others use the soft blue tint, heights 96 / 74 / 58px.
- Full list as cards: position number, small avatar, name and handle, value with unit ("21 livros", "6.020 págs", "66 dias"). The current user's row has a 2px navy outline and says "Você". Users not followed show a navy pill "Seguir".
- Bottom navigation with "Social" active.
```

## Prompt 12 — Estatísticas do ano (retrospectiva)

```
Using the same Estante design system, design the "Metas" screen, tab "Estatísticas do ano".
- Segmented tabs: "Minha meta", "Estatísticas do ano" (selected).
- Grid of compact stat tiles (2 columns on mobile, 4 on desktop), each with a small muted label and a bold value: "Livros lidos", "Páginas lidas", "Horas de leitura (est.)", "Média por mês", "Melhor mês" (e.g. "Março · 380 págs"), "Nota média que você deu" (amber star), "Gênero favorito", "Autor mais lido", "Maior livro", "Menor livro", "Sequência" (flame), "Ranking entre amigos" (trophy, e.g. "2º", tappable).
- Wide card "Páginas por mês": 12 rounded navy bars, current month darker.
- Card "Distribuição das suas notas": five horizontal bars from 5★ to 1★ with counts.
- Card "Seus melhores do ano": up to five rows with small cover, serif title, author and amber stars.
- Pill button "Compartilhar retrospectiva" that generates a shareable image card.
```

## Prompt 13 — Fila TBR (to be read)

```
Using the same Estante design system, design the "Estante" screen with the "Quero ler (4)" tab selected, showing the TBR (to be read) queue.
- Summary card "Fila TBR": "4 livros · 1.968 págs · ≈ 66 dias de leitura (30 págs/dia)" with two soft blue pills: "🎲 Sortear próximo" and "Compartilhar fila".
- Ordered list of cards (2 columns on desktop). Each card: a navy numbered circle (1, 2, 3…), small cover, serif title, author, "688 págs · ≈ 23 dias no seu ritmo". The first card shows a soft blue chip "Próximo da fila".
- Under each card's text, an action row: small round buttons ▲ (move up), ▼ (move down), ⤒ (move to top) — disabled when not applicable — and a navy pill "Começar a ler" aligned right (moves the book to "Lendo").
- Sort dropdown showing "Ordem da fila (TBR)" as the default option.
- Variant: bottom sheet "O sorteio escolheu" with a dice icon, large cover, title, author · pages, and buttons "Começar a ler", "Sortear de novo", "Mover para o topo da fila".
```

## Prompt 14 — Criar clube do livro

```
Using the same Estante design system, design the flow to create a book club.
1. Bottom sheet (centered modal on desktop) "Criar clube do livro" with the subtitle "Escolha o livro, defina o prazo e convide seus amigos." Fields: "Ícone" (row of 8 emoji chips, one selected with the soft blue tint), "Nome do clube" (text input, e.g. "Clube da Quinta"), "Descrição" (2-line text area), "Livro do mês" (dropdown listing "Título — Autor"), two side-by-side date fields "Início" and "Término", and "Visibilidade" as a two-option segmented control "🌍 Público" / "🔒 Só por convite". Primary button "Criar clube".
2. Club detail (admin view) as a full-height sheet: large emoji tile, club name in serif, "1 membro · 🌍 Público · você é o administrador". Cards: description; "Leitura do mês" with cover, title, pages and a row with a dropdown plus a soft pill "Trocar livro"; "Cronograma" listing weekly rows ("Semana 2 · 10/11" on the left, "págs 93–184" on the right) with the current week highlighted in soft blue; "Convidar amigos" with a navy link "🔗 Copiar link" and chips of followed people ("+ Marina", toggles to "✓ Marina"); "Discussão" with posts (avatar, name, text) and a composer (input + "Publicar"). A red ghost button "Excluir clube" at the bottom.
3. Member view of the same screen: no admin controls, button "Entrar no clube" / "Sair do clube"; the composer is replaced by "Entre no clube para participar da discussão." until joined.
```

## Prompt 15 — Tema escuro e seletor de aparência

```
Using the same Estante design system, create the DARK THEME variant of the "Início" and "Estante" screens, and the appearance selector.
- Dark palette: background deep navy-black (#0A1120), cards #131D31 with a hairline ring (#22304B) and soft black shadows, primary light periwinkle blue (#8EB1F3) with DARK text (#0A1734) on primary buttons and the center action button, soft blue tint #1D2D4F for selected chips and progress tracks, amber accent #F5B35A for stars and the streak flame (chip background #3A2E14), text #E5EBF7, muted text #93A0BA, hairlines #22304B, destructive #EF8A78.
- Keep the same layout, radii, typography (Plus Jakarta Sans for UI, Lora for book titles) and 24px line icons; book covers keep their colors with a subtle lighter shadow.
- Add a round theme button (sun/moon) next to the streak chip on "Início", and on desktop a "Tema claro / Tema escuro" row pinned to the bottom of the sidebar.
- On "Perfil", a section "Aparência" with a three-option segmented control: "☀️ Claro", "🌙 Escuro", "🖥️ Automático" (follows the system).
- Provide both light and dark versions side by side for the home screen to compare contrast.
```

## Prompt 16 — Cronômetro de leitura e sessões

```
Using the same Estante design system, design the reading timer flow.
1. Home with an active timer: a floating navy pill bar pinned to the top of the content (12px margins, soft shadow) showing a stopwatch icon, the elapsed time in tabular digits ("12:35"), the book title (ellipsis) and a white pill button "Parar". Content below shifts down.
2. Start points: the soft round "⏱" button next to "+ 10 págs" in the "Lendo agora" card, and a navy pill "▶ Iniciar" in the book detail card.
3. Bottom sheet "Registrar sessão" (centered modal on desktop): subtitle "1984 · 25 min de leitura", labeled numeric field "Páginas lidas nesta sessão", primary button "Salvar sessão" and a red ghost button "Descartar".
4. In "Detalhe do livro" a card "Sessões de leitura" listing the last three sessions (date at left, "28 min · 20 págs" muted at right) and, when the book was read more than once, the line "📚 Lido 2 vezes". While a session is running the card shows a soft chip "⏱ em andamento" instead of the start button.
5. Goals screen: the third stat card shows "42 min — por dia de leitura" (measured), and the annual stat tile is named "Horas (medidas + estimadas)".
```

## Prompt 17 — Empréstimos com prazo

```
Using the same Estante design system, design the book loan feature.
1. In "Detalhe do livro", a card "Empréstimo". Empty state: soft blue pill "+ Registrar empréstimo". Form state: title "Registrar empréstimo", two-option small segmented control "Emprestei a" / "Peguei emprestado de", field "Pessoa ou biblioteca", date field "Devolver até", buttons "Salvar" (navy) and "Cancelar" (soft).
2. Active loan state: "Emprestado a **Marina**" and a muted line "Devolver em 2 dia(s) · 05/11"; when overdue the line turns brick red: "Atrasado há 3 dia(s)". Buttons "Marcar como devolvido" (navy) and "Remover" (soft).
3. On "Início", above "Lendo agora", a card with a 4px amber left border titled "📦 Devoluções" listing rows like "Marina deve devolver: *O Hobbit*" with "em 2 d" on the right ("hoje", or "atrasado 3 d" in red). Tapping a row opens the book.
4. Shelf covers show a small 📦 in the tag line for books with an active loan.
```

## Prompt 18 — Privacidade, relendo e exportação

```
Using the same Estante design system, design three additions.
1. "Perfil" sections after "Fila TBR": "Privacidade" (card with two three-option segmented controls: "Seu perfil e o ranking Geral" and "Visibilidade padrão dos novos livros", options "🌍 Público", "👥 Seguidores", "🔒 Privado", plus a muted helper text "Público aparece no ranking Geral. Seguidores: só quem você aprova. Privado: só você."), "Seus dados" (card with the text "Exporte estante, notas, sessões e empréstimos quando quiser." and two soft pills "⬇ CSV (estante)" and "⬇ JSON (tudo)") and "Aparência".
2. "Social > Ranking" with scope "Geral" when the profile is not public: instead of the position card show "🔒 Você não aparece no ranking Geral — Seu perfil está como 👥 Seguidores." with a navy pill "Tornar público". The podium and list remain.
3. "Estante" with the new "Relendo" tab selected: grid of covers with 0% progress bars; shelf items show 🔒 or 👥 icons for non-public visibility.
```

## Prompt 19 — Web: Início (1440x900)

```
Using the same Estante design system and the web layout from the "Versão web" prompt (248px pale blue left sidebar with logo, navy "Buscar livro" pill and rows Início, Estante, Social, Metas, Perfil; theme toggle pinned at the bottom of the sidebar), design the "Início" screen at 1440x900 with "Início" active in the sidebar. Main content on the white background, centered, max width 1040px, 40px side padding, 28px top padding. No mobile top bar and no bottom navigation.
- Header: large greeting "Olá, Davi!" (28px) and a muted line "Boa noite · 🔥 23 dias seguidos" (amber streak). Below, a wide rounded search field "Buscar título, autor ou ISBN" with a search icon.
- A card with a 4px amber left border "📦 Devoluções" listing two rows ("Marina deve devolver: *O Hobbit*" with "em 2 d" on the right).
- A soft blue welcome card "Bora ler hoje?" with the text "Registre a leitura de hoje e mantenha a sequência." and a navy pill "+ páginas".
- Section "Lendo agora" with a "Ver todos" link: a responsive grid of reading cards (auto-fill, min 230px, 3 per row at this width). Each card: cover on the left, serif title, author, navy progress bar, "212 / 368 págs · 58%", pill "+ páginas" and a round ⏱ button. The first card is slightly emphasized.
- A row of two cards side by side: "Meta de 2026" (navy progress ring "14 de 24", "Você está à frente do ritmo.", link "Ver metas →") and "🏆 Ranking de amigos" ("Você está em 4º de 4 · 3 livros no ano", link "Ver →").
- Card "🎲 Sem ideia do que ler?" ("Sorteie o próximo da sua fila TBR").
- Section "Fila TBR" (links "🎲 Sortear" and "Ver fila"): horizontal row of 8 covers (110px wide) with titles; covers lift 3px on hover.
- Section "Seus amigos estão lendo" (link "Ver comunidade"): card with 3 rows (avatar, "Marina terminou *Dom Casmurro*" with amber stars, time at right).
```

## Prompt 20 — Web: Social (1440x900)

```
Using the same Estante design system and web layout (left sidebar, "Social" active; main content max 1040px centered), design the "Comunidade" screen at 1440x900 in its five tabs. Title "Comunidade" (28px) and segmented pill tabs: "Feed", "Ranking", "Grupos", "Desafios", "Pessoas".
1. "Feed" (selected): small filter chips "Todos" / "Amigos"; activity cards in a responsive grid (auto-fill, min 280px, 2–3 columns): avatar, "Marina terminou" with time ago, compact book row (small cover, serif title, author, amber stars), optional review quote, footer with like and comment counters.
2. "Ranking": scope segmented control "Amigos" / "Geral" and period chips "Ano" / "Mês"; a podium with the top 3 (avatars, medals, books count) next to a card with my position ("Você está em 4º · 3 livros"), then the full ranked list below.
3. "Grupos": navy pill "+ Criar grupo", sections "Meus grupos" and "Descobrir grupos" as a 2–3 column grid of group cards (emoji tile, serif name, "1.243 membros", "Lendo: Dom Casmurro", pill "Entrar" / soft "Participando", lock for private clubs, navy chip "Meu grupo").
4. "Desafios": grid of challenge cards (emoji tile, name, description, pill "Participar"; joined ones with navy progress "2 / 4"; completed with trophy "Desafio concluído!").
5. "Pessoas": search field and a grid of person cards (avatar, name, handle, "142 livros · 9 em comum", pill "Seguir" / "Seguindo").
Clicking a group, challenge or person opens a centered modal (520px, 28px radius, dimmed blurred backdrop) instead of a bottom sheet.
```

## Prompt 21 — Web: Perfil (1440x900)

```
Using the same Estante design system and web layout (left sidebar, "Perfil" active; main content max 1040px centered), design the "Perfil" screen at 1440x900.
- Profile hero card (32px top padding): large avatar, name "Davi Borges", "@davi", italic bio "“Leio de tudo, mas volto sempre aos clássicos.”", counters "128 Seguidores · 96 Seguindo · 41 Amigos" and a pill "Editar perfil".
- A row of 5 stat tiles across the full width: "6.420 páginas", "42 Lido", "2 Lendo", "18 Quero ler", "1 Relendo".
- Small segmented tag chips (e.g. "❤️ Favoritos 7", "🎧 Audiobook 3", "📦 Emprestado 1").
- Card "Complete seu perfil" with "67%", a navy progress bar and option rows for missing steps.
- Card "Meta de 2026" (ring + text).
- Section "Listas": grid of list cards (auto-fill, min 220px): 3 overlapping covers, title ("Melhores de 2026", "Ficção científica"), book count, plus a "+ Nova lista" card.
- Section "Fila TBR": horizontal row of numbered covers ("1. Duna").
- Section "Resenhas recentes": review cards in 2 columns (small cover, serif title, stars, excerpt).
- Sections "Privacidade" (two three-option segmented controls "🌍 Público / 👥 Seguidores / 🔒 Privado"), "Seus dados" (pills "⬇ CSV (estante)" and "⬇ JSON (tudo)") and "Aparência" (palette swatches Marinho, Esmeralda, Oliva, Azul, Roxo and segmented "☀️ Claro / 🌙 Escuro / 🖥️ Automático"), laid out in 2 columns.
- Ghost buttons at the end (max 360px wide): "Compartilhar estante", "Restaurar dados de exemplo" (brick red), "Sair da conta".
```

## Prompt 22 — Web: modais e login (1440x900)

```
Using the same Estante design system and web layout, design these desktop states at 1440x900. Every bottom sheet from mobile becomes a centered modal: 520px wide, max 88% height with internal scroll, 28px radius, hairline border, no grab handle, over a dimmed and blurred backdrop showing the screen behind.
1. "Detalhe do livro" modal over "Estante": cover, serif title, author, pages/year; shelf status chips (Lendo, Quero ler, Lido, Abandonado, Relendo); progress bar with "+ páginas" and navy pill "▶ Iniciar"; rating stars; cards "Sessões de leitura", "Datas de leitura", "Notas e citações", "Empréstimo" and tag chips.
2. "Registrar sessão" modal over "Início": "1984 · 25 min de leitura", field "Páginas lidas nesta sessão", button "Salvar sessão", red ghost "Descartar". Also show the navy timer pill pinned at the top of the main content ("⏱ 12:35 · 1984 · Parar").
3. "Adicionar à estante" modal over "Buscar": book row and options Lendo / Quero ler / Lido with privacy selector.
4. "Criar clube do livro" modal over "Social": name, emoji picker, description, private toggle, book of the month.
5. Login page (no sidebar): split layout — left half with the navy brand panel, logo "Estante" and tagline "Sua estante, suas metas e seus grupos de leitura."; right half with a centered card "Entrar" (fields "E-mail ou usuário" and "Senha", link "Esqueci minha senha", navy button "Entrar", link "Criar conta"). Include the "Criar conta" and "Recuperar senha" variants of the card.
```
