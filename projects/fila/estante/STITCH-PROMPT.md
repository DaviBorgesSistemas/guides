# Prompts do Google Stitch — Estante

Cole o **Prompt 1** primeiro para criar o projeto com o sistema visual. Depois use os prompts de tela (2 a 18) um a um, no mesmo projeto, para manter a consistência. Estilo derivado das imagens de `.claude/estilo-referencia/` (apenas visual: paleta, cantos, densidade).

## Prompt 1 — Projeto completo (design system + tela inicial)

```
Design a mobile app called "Estante", a reading tracker with a light social layer, for Brazilian Portuguese readers. It combines a complete bookshelf (Reading, Want to read, Read, Dropped) with a clean, fast, progress-focused interface. UI text in Brazilian Portuguese.

DESIGN DIRECTION
- Tone: calm, warm, premium, bookish but modern. Airy and uncluttered, never childish.
- Background: warm off-white (#F4F1EA). Cards: pure white with very soft, diffused shadows (no hard borders), 20px corner radius. Inner chips and buttons use fully rounded pill shapes.
- Primary color: deep forest green (#2F5D46) for primary buttons, active tab, progress bars and the center action button. Soft green tint (#E3EDE6) for highlighted areas and selected chips. Accent amber (#D98E3F) only for star ratings and the reading streak flame. Text: near-black green (#1F2A24), muted gray-green (#6B766F) for secondary text. Error/destructive: muted brick red.
- Typography: a rounded geometric sans-serif (Poppins or similar) for UI, with weights 400/500/600/700. Book titles use a refined serif (Lora or similar) to evoke reading. Clear hierarchy: large friendly greeting, medium section titles with a small green "View all" link on the right.
- Icons: simple outlined line icons, 1.5px stroke, consistent size (24px), rounded caps. Active tab icons are filled.
- Spacing: 8px grid, 16px screen margins, 12px gaps between cards, comfortable medium density.
- Book covers: portrait 2:3 rectangles, 10px radius, subtle shadow; use realistic generated cover art in varied colors.
- Bottom navigation: 6 slots — Início, Estante, Buscar (center, large circular green button with a plus/search icon floating slightly above the bar), Social, Metas, Perfil. On desktop/web (>=900px) the bar becomes a left sidebar with the logo, a green "Buscar livro" button on top and the same items as rows.

FIRST SCREEN: "Início" (home)
1. Header: avatar at left, greeting "Boa noite, Davi 👋" with small subtitle "Você leu 23 dias seguidos", notification bell at right. Amber flame chip showing the streak "23".
2. Large white card "Lendo agora": cover on the left, title (serif), author, a green progress bar with "212 / 368 páginas · 58%", a pill button "+ páginas", a soft round stopwatch button (⏱, starts a reading timer) and a small "Detalhes" text button. If there is more than one book being read, show a small horizontal pager indicator.
3. Card "Meta de 2026": circular progress ring in green showing "14 de 24 livros", with a line below "Você está 2 livros à frente do ritmo" and a small "Editar meta" link.
4. Small card "Ranking de amigos" with a trophy: "Você está em 4º de 4 · 3 livros no ano" and a green "Ver →" link.
4b. Section "Fila TBR" with links "Sortear" (dice) and "Ver fila", and a horizontal scroll of 5 book covers (ordered by priority) with titles underneath.
5. Section "Seus amigos estão lendo" with 3 compact rows: avatar, "Marina terminou *Dom Casmurro*" with 5 amber stars, and time ago.
6. Bottom navigation as described.
```

## Prompt 2 — Estante

```
Using the same Estante design system (warm off-white background, white rounded cards, forest green primary, serif book titles), design the "Estante" (bookshelf) screen.
- Title "Minha estante" with a search icon and a grid/list view toggle at the top right.
- Segmented pill tabs below: "Lendo (3)", "Relendo (1)", "Quero ler (18)", "Lidos (42)", "Abandonados (2)". "Lendo" is selected (filled green pill, white text). The "Quero ler" tab is the TBR queue (see the TBR prompt).
- Custom shelf chips (Skoob-style): "Todas as prateleiras", "⭐ Favoritos", "📕 Tenho", "🔁 Troco", "🤝 Emprestado" with counts (selected chip uses soft green tint).
- Sort dropdown ("Ordem padrão", "Título", "Autor", "Maior nota") and a grid/list toggle.
- 3-column grid of portrait book covers. Under each cover: title (serif, 2 lines max), author in muted text. For books being read, a thin green progress bar under the cover with the percentage. For read books, show the amber star rating instead.
- A pill banner at the bottom of the list: "Importar do Skoob ou Goodreads (CSV)".
- Bottom navigation with "Estante" active.
```

## Prompt 3 — Buscar e adicionar livro

```
Using the same Estante design system, design the "Buscar" (search) screen.
- Large rounded search field "Título, autor ou ISBN" with a soft green pill button "Escanear" (barcode icon) on the right.
- Search-mode chips below the field: "Tudo", "Título", "Autor", "ISBN" (the field placeholder changes with the mode; search ignores accents).
- Genre filter chips: "Todos", "Ficção", "Ficção científica", "Fantasia", "Não ficção", "Tecnologia".
- Result list of white cards: cover at left, title (serif), author, year and page count in muted text, the community average rating (amber star + "4,3"), and at the right a green pill button "+ Adicionar" with a chevron. 
- Show one result expanded with a bottom sheet "Adicionar à estante" offering four large selectable options with icons: "Quero ler", "Lendo agora", "Já li", "Abandonei". Primary confirm button "Adicionar".
- Empty state variant: soft illustration of an open book and the text "Procure um livro para começar".
```

## Prompt 4 — Detalhe do livro

```
Using the same Estante design system, design the "Detalhe do livro" screen as a full-height sheet.
- Top: large cover centered with a soft shadow, serif title, author, tags (pages, year, genre) as small pills.
- Status selector as a segmented control: Lendo / Relendo / Quero ler / Lido / Abandonado (current = Lendo, wraps to two lines on mobile).
- Card "Progresso": slider in green, "Página 212 de 368 · 58%", quick buttons "+10", "+25", "Editar", and a primary button "Registrar sessão de leitura".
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
- Hero card with a large circular progress ring in green: "14 / 24 livros", subtitle "Meta de 2026", and a small pill "2 livros à frente do ritmo".
- Two segmented tabs under the title: "Minha meta" (selected) and "Estatísticas do ano" (see the annual stats prompt).
- Row of three compact stat cards: "Páginas lidas 4.812", "Sequência 23 dias" (amber flame), "Tempo médio 38 min/dia".
- Card "Livros por mês": a bar chart with 12 rounded green bars, the current month highlighted darker, clean axis labels.
- Card "Gêneros lidos": horizontal bars per genre with counts, in tints of green.
- Card "Seus desafios": list of joined challenges with name, emoji, progress bar and "2 / 4" (trophy when complete).
- Button "Retrospectiva 2026" with a sparkle icon that opens the annual stats tab.
```

## Prompt 6 — Perfil e listas

```
Using the same Estante design system, design the "Perfil" screen.
- Header with large avatar, name "Davi Borges", handle "@davi", short bio, and a pill button "Editar perfil"; small counters "42 lidos · 128 seguidores · 96 seguindo".
- Segmented tabs: "Estante", "Resenhas", "Listas".
- "Listas" tab: 2-column grid of white cards, each showing a collage of 3 overlapping covers, list title ("Melhores de 2026", "Ficção científica"), and the number of books, plus a card "+ Nova lista".
- A "Compartilhar estante" pill button that generates an image card.
- Bottom navigation with "Perfil" active.
```

## Prompt 7 — Comunidade (Feed)

```
Using the same Estante design system, design the "Social" screen, "Feed" tab.
- Title "Comunidade" and segmented pill tabs: "Feed" (selected), "Grupos", "Desafios", "Pessoas".
- Vertical list of white activity cards from people the user follows: small avatar, "Marina terminou" with time ago at the right, a compact book row (small cover, serif title, author, amber stars), an optional short review quote, and a footer with a heart-like button with counter and a comment button with counter.
- Empty state when following nobody: illustration of two people and the text "Siga pessoas para ver a atividade delas aqui" with a green pill "Encontrar pessoas".
- Bottom navigation with "Social" active.
```

## Prompt 8 — Comunidade (Grupos, Desafios e Pessoas)

```
Using the same Estante design system, design three states of the "Social" screen.
1. "Grupos" tab: a full-width green pill button "+ Criar clube do livro" at the top, a section "Meus clubes" (cards with a green chip "Meu clube" and a lock for private clubs) and a section "Descobrir clubes". White cards with a rounded emoji tile, group name (serif), "1.243 membros", "Lendo: Dom Casmurro" and a pill button "Entrar" (becomes soft green "Participando" when joined). Tapping a card opens a bottom sheet with the group's emoji, description, "Leitura do mês" with the book cover, a short "Discussão" with two posts (avatar, name, text) and a button "Entrar no grupo" / "Sair do grupo".
2. "Desafios" tab: cards with emoji tile, challenge name ("Clássicos brasileiros", "Viagem pelas estrelas", "Mil páginas", "Leitor curioso"), description and a pill "Participar". Joined challenges show a green progress bar and "2 / 4"; completed ones show "Desafio concluído!" with a trophy.
3. "Pessoas" tab: cards with avatar, name, handle, "142 livros · 9 em comum" and a pill "Seguir" (becomes "Seguindo").
On desktop (>=900px) show these lists in 2 columns.
```

## Prompt 9 — Versão web (desktop)

```
Using the same Estante design system, adapt the app to a responsive web layout at 1440x900.
- Left sidebar (248px, white, right hairline border): logo "Estante" in serif green, a green pill button "Buscar livro" on top, then rows with icon + label: Início, Estante, Social, Metas, Perfil. The active row has a soft green background.
- Main area on the warm off-white background, content centered with max width 1040px and 40px side padding.
- "Estante": responsive grid of covers (auto-fill, ~150px), toolbar with shelf chips, sort dropdown and grid/list toggle; list mode shows 2 columns of horizontal cards.
- "Buscar": results in 2 columns.
- "Metas": ring card on the left (340px) and, on the right, the three stat cards and the monthly bar chart; "Gêneros lidos" and "Seus desafios" below spanning the full width.
- Book detail and "Adicionar à estante" open as a centered modal (520px wide, 28px radius) over a dimmed backdrop instead of a bottom sheet.
- Hover states on covers (lift 3px) and buttons (slightly darker).
```

## Prompt 10 — Escanear código de barras

```
Using the same Estante design system, design the barcode scanner as a bottom sheet (centered modal on desktop).
- Title "Escanear código de barras" with the subtitle "Aponte a câmera para o código de barras (ISBN) da contracapa."
- A 4:3 camera viewfinder with 18px radius, dark background, a white rounded rectangle guide frame and an amber horizontal scan line.
- Status text below: "Procurando código…".
- Field "Ou digite o ISBN" with a numeric input and a green pill "Buscar".
- Fallback state (no camera or permission denied): viewfinder hidden and the message "Não foi possível abrir a câmera. Digite o ISBN abaixo."
- Result: when a code matches, close the scanner and open the book detail; otherwise show "ISBN não está no catálogo".
```

## Prompt 11 — Ranking de leitura

```
Using the same Estante design system, design the "Social" screen, "Ranking" tab (reading leaderboard).
- Segmented pill tabs at the top: "Feed", "Ranking" (selected), "Grupos", "Desafios", "Pessoas".
- Metric tabs: "Livros" (selected), "Páginas", "Sequência". Below, two small chip groups: period "Ano / Mês" (hidden for "Sequência", replaced by the muted text "Dias seguidos lendo") and scope "Amigos / Geral".
- Summary card with a medal: "Você está em 4º de 4" and the line "Faltam 7 livros para ultrapassar Rafael" (or "Você lidera o ranking! 🎉").
- Podium with the top 3 (order: 2nd, 1st, 3rd): avatar, name and a rounded-top block with a medal emoji and the value. The 1st block is solid forest green with white text, the others use the soft green tint, heights 96 / 74 / 58px.
- Full list as white cards: position number, small avatar, name and handle, value with unit ("21 livros", "6.020 págs", "66 dias"). The current user's row has a 2px green outline and says "Você". Users not followed show a green pill "Seguir".
- Bottom navigation with "Social" active.
```

## Prompt 12 — Estatísticas do ano (retrospectiva)

```
Using the same Estante design system, design the "Metas" screen, tab "Estatísticas do ano".
- Segmented tabs: "Minha meta", "Estatísticas do ano" (selected).
- Grid of compact white stat tiles (2 columns on mobile, 4 on desktop), each with a small muted label and a bold value: "Livros lidos", "Páginas lidas", "Horas de leitura (est.)", "Média por mês", "Melhor mês" (e.g. "Março · 380 págs"), "Nota média que você deu" (amber star), "Gênero favorito", "Autor mais lido", "Maior livro", "Menor livro", "Sequência" (flame), "Ranking entre amigos" (trophy, e.g. "2º", tappable).
- Wide card "Páginas por mês": 12 rounded green bars, current month darker.
- Card "Distribuição das suas notas": five horizontal bars from 5★ to 1★ with counts.
- Card "Seus melhores do ano": up to five rows with small cover, serif title, author and amber stars.
- Pill button "Compartilhar retrospectiva" that generates a shareable image card.
```

## Prompt 13 — Fila TBR (to be read)

```
Using the same Estante design system, design the "Estante" screen with the "Quero ler (4)" tab selected, showing the TBR (to be read) queue.
- Summary card "Fila TBR": "4 livros · 1.968 págs · ≈ 66 dias de leitura (30 págs/dia)" with two soft green pills: "🎲 Sortear próximo" and "Compartilhar fila".
- Ordered list of white cards (2 columns on desktop). Each card: a green numbered circle (1, 2, 3…), small cover, serif title, author, "688 págs · ≈ 23 dias no seu ritmo". The first card shows a soft green chip "Próximo da fila".
- Under each card's text, an action row: small round buttons ▲ (move up), ▼ (move down), ⤒ (move to top) — disabled when not applicable — and a green pill "Começar a ler" aligned right (moves the book to "Lendo").
- Sort dropdown showing "Ordem da fila (TBR)" as the default option.
- Variant: bottom sheet "O sorteio escolheu" with a dice icon, large cover, title, author · pages, and buttons "Começar a ler", "Sortear de novo", "Mover para o topo da fila".
```

## Prompt 14 — Criar clube do livro

```
Using the same Estante design system, design the flow to create a book club.
1. Bottom sheet (centered modal on desktop) "Criar clube do livro" with the subtitle "Escolha o livro, defina o prazo e convide seus amigos." Fields: "Ícone" (row of 8 emoji chips, one selected with the soft green tint), "Nome do clube" (text input, e.g. "Clube da Quinta"), "Descrição" (2-line text area), "Livro do mês" (dropdown listing "Título — Autor"), two side-by-side date fields "Início" and "Término", and "Visibilidade" as a two-option segmented control "🌍 Público" / "🔒 Só por convite". Primary button "Criar clube".
2. Club detail (admin view) as a full-height sheet: large emoji tile, club name in serif, "1 membro · 🌍 Público · você é o administrador". Cards: description; "Leitura do mês" with cover, title, pages and a row with a dropdown plus a soft pill "Trocar livro"; "Cronograma" listing weekly rows ("Semana 2 · 10/11" on the left, "págs 93–184" on the right) with the current week highlighted in soft green; "Convidar amigos" with a green link "🔗 Copiar link" and chips of followed people ("+ Marina", toggles to "✓ Marina"); "Discussão" with posts (avatar, name, text) and a composer (input + "Publicar"). A red ghost button "Excluir clube" at the bottom.
3. Member view of the same screen: no admin controls, button "Entrar no clube" / "Sair do clube"; the composer is replaced by "Entre no clube para participar da discussão." until joined.
```

## Prompt 15 — Tema escuro e seletor de aparência

```
Using the same Estante design system, create the DARK THEME variant of the "Início" and "Estante" screens, and the appearance selector.
- Dark palette: background deep green-black (#121714), cards #1C2420 with very soft black shadows, primary light forest green (#6DBA93) with DARK text (#0E1A13) on primary buttons and the center action button, soft green tint #2A4436 for selected chips and progress tracks, amber accent #E5A55A for stars and the streak flame, text #E8EEEA, muted text #98A59D, hairlines #2B3630, destructive #E27D70.
- Keep the same layout, radii, typography (rounded sans for UI, serif for book titles) and 24px line icons; book covers keep their colors with a subtle lighter shadow.
- Add a round theme button (sun/moon) next to the streak chip on "Início", and on desktop a "Tema claro / Tema escuro" row pinned to the bottom of the sidebar.
- On "Perfil", a section "Aparência" with a three-option segmented control: "☀️ Claro", "🌙 Escuro", "🖥️ Automático" (follows the system).
- Provide both light and dark versions side by side for the home screen to compare contrast.
```

## Prompt 16 — Cronômetro de leitura e sessões

```
Using the same Estante design system, design the reading timer flow.
1. Home with an active timer: a floating forest-green pill bar pinned to the top of the content (12px margins, soft shadow) showing a stopwatch icon, the elapsed time in tabular digits ("12:35"), the book title (ellipsis) and a white pill button "Parar". Content below shifts down.
2. Start points: the soft round "⏱" button next to "+ 10 págs" in the "Lendo agora" card, and a green pill "▶ Iniciar" in the book detail card.
3. Bottom sheet "Registrar sessão" (centered modal on desktop): subtitle "1984 · 25 min de leitura", labeled numeric field "Páginas lidas nesta sessão", primary button "Salvar sessão" and a red ghost button "Descartar".
4. In "Detalhe do livro" a card "Sessões de leitura" listing the last three sessions (date at left, "28 min · 20 págs" muted at right) and, when the book was read more than once, the line "📚 Lido 2 vezes". While a session is running the card shows a soft chip "⏱ em andamento" instead of the start button.
5. Goals screen: the third stat card shows "42 min — por dia de leitura" (measured), and the annual stat tile is named "Horas (medidas + estimadas)".
```

## Prompt 17 — Empréstimos com prazo

```
Using the same Estante design system, design the book loan feature.
1. In "Detalhe do livro", a card "Empréstimo". Empty state: soft green pill "+ Registrar empréstimo". Form state: title "Registrar empréstimo", two-option small segmented control "Emprestei a" / "Peguei emprestado de", field "Pessoa ou biblioteca", date field "Devolver até", buttons "Salvar" (green) and "Cancelar" (soft).
2. Active loan state: "Emprestado a **Marina**" and a muted line "Devolver em 2 dia(s) · 05/11"; when overdue the line turns brick red: "Atrasado há 3 dia(s)". Buttons "Marcar como devolvido" (green) and "Remover" (soft).
3. On "Início", above "Lendo agora", a white card with a 4px amber left border titled "📦 Devoluções" listing rows like "Marina deve devolver: *O Hobbit*" with "em 2 d" on the right ("hoje", or "atrasado 3 d" in red). Tapping a row opens the book.
4. Shelf covers show a small 📦 in the tag line for books with an active loan.
```

## Prompt 18 — Privacidade, relendo e exportação

```
Using the same Estante design system, design three additions.
1. "Perfil" sections after "Fila TBR": "Privacidade" (white card with two three-option segmented controls: "Seu perfil e o ranking Geral" and "Visibilidade padrão dos novos livros", options "🌍 Público", "👥 Seguidores", "🔒 Privado", plus a muted helper text "Público aparece no ranking Geral. Seguidores: só quem você aprova. Privado: só você."), "Seus dados" (card with the text "Exporte estante, notas, sessões e empréstimos quando quiser." and two soft pills "⬇ CSV (estante)" and "⬇ JSON (tudo)") and "Aparência".
2. "Social > Ranking" with scope "Geral" when the profile is not public: instead of the position card show "🔒 Você não aparece no ranking Geral — Seu perfil está como 👥 Seguidores." with a green pill "Tornar público". The podium and list remain.
3. "Estante" with the new "Relendo" tab selected: grid of covers with 0% progress bars; shelf items show 🔒 or 👥 icons for non-public visibility.
```
