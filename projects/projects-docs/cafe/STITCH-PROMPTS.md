# Imaji Coffee — Prompts Stitch

![Imaji Coffee: pedido na mesa e painel da cafeteria](assets/banner.svg)

Prompts em inglês para o Google Stitch, gerados a partir dos protótipos v3 `imaji-customer-app.html` e `imaji-dashboard.html` (substituídos pelos protótipos montados com as telas do Stitch em [prototipo/](prototipo/index.html) e [prototipo/painel/](prototipo/painel/index.html)) (cores, fontes, componentes, telas e dados reais). A cafeteria "Imaji Coffee Co." é fictícia.

**Como usar:** cole primeiro o **Design System** (abaixo) em um projeto novo do Stitch; depois gere uma tela por vez colando o prompt da tela. Cada prompt de tela repete o essencial do estilo para funcionar isolado.

| Superfície | Web (desktop) | Mobile |
|---|---|---|
| App do cliente | não existe (o app é só mobile, aberto pelo QR da mesa) | prompts 1 a 7 |
| Painel da loja | prompts 8 a 13 | prompts 14 a 19 |

---

## Design System (colar primeiro)

```
Create a design system for "Imaji Coffee", a specialty coffee shop product with two surfaces:
1) a mobile web app for the customer at the table: they scan the table QR code, browse the menu, send as many orders as they want straight to the coffee bar, call the waiter, follow each order and close the tab from the phone (no login required; logging in only collects loyalty points). Mobile only: portrait 375x812, content column max 430px.
2) a responsive web dashboard for the store manager and cashier: live order queue, point of sale, menu availability, customers, analytics and settings. Desktop 1440x900 with a floating left sidebar; below 900px the sidebar becomes a slide-in drawer and a floating bottom nav appears (mobile 375x812).

LOOK & FEEL: calm, editorial and warm, like a natural-products e-commerce or a boutique café menu. Deep petrol green, blush rose and terracotta, with an elegant serif for headlines. Light cards with soft layered shadows, generous whitespace, product photos on blush backdrops, small uppercase letter-spaced labels. Decorative motif: soft wavy "hill" lines at the bottom of hero areas and image tiles, and a thin circular ring (with a dashed inner ring) behind hero icons. Gentle, springy motion. Light theme by default plus a dark theme. No neon, no glassmorphism, no harsh outlines, no gradients on buttons.

COLORS — LIGHT
- Background #FAF6F3 (warm off-white); cards #FFFFFF; hairline borders #EFE5E0, stronger borders #E2D3CC.
- Text (ink) #0F3F45; secondary #46666A; muted #86999A; placeholder #BACACA.
- Primary accent: petrol #0F4C55 (solid buttons, active chips, progress, center nav button); petrol hover #3E7F86.
- Hero surfaces (welcome screen, login art, dashboard sidebar): petrol #0F4C55, with white wavy hills at 7-10% opacity and highlights in light blush #F3CFC2.
- Blush #F8DFD6 (promo strip, image tile backdrop, active sidebar item); soft accent #FBE7E0 (status pill bg, hover); rose #F1C7B9 (chart bars).
- Terracotta / clay #B9694F: the highlighted italic word in headlines, filled stars, favorite hearts, count badges, level pill, quote marks. Warm tan #C98A73.
- Semantic: success #2E8B6A on #E3F2EC; warning / in progress #B9792A on #FBF0DF; error / cancelled #C2475A on #FBE8EB.
COLORS — DARK
- Background #0A2A2F; cards #103840; borders #1D4A51; ink #F6ECE7; secondary #C6D6D4; muted #8FAAAA.
- Accent becomes blush #F2C3B3 with dark text #0A2A2F on it; hero #0D343A; blush surfaces #16454C; clay #E9A28A; success #5CCB9E, warning #E9B467, error #F08A9A.

TYPOGRAPHY
- Headlines: DM Serif Display, regular 400, sentence case (NOT uppercase), line-height 1.08, letter-spacing -0.01em. The key word or phrase at the end is set in terracotta #B9694F italic, e.g. "O que vamos tomar *hoje?*". Sizes: welcome 40px, screen headlines 30-34px, card titles 23px, product names in grids 17px.
- UI: Inter. Body 14px; meta 12px. Labels: 10.5px, weight 600, UPPERCASE, letter-spacing 0.16em, secondary color. Mobile top-bar titles: Inter 12.5px UPPERCASE, letter-spacing 0.2em ("MESA 07" with the number in accent).
- Big numbers (totals, streak, amount to pay): DM Serif Display. Table and stat numbers: Inter semibold, tabular figures. Currency "R$ 6,50" (Brazilian format).
- Decorative open-quote mark (") in Georgia 30px, terracotta, above quotes.

SHAPE & ELEVATION
- Radii: cards 22px (dashboard cards 18px), product photo tiles 18px, inputs 14px, icon buttons 14px, search field and chips full pill, buttons full pill.
- Shadow: soft and layered — 0 14px 30px -16px rgba(15,63,69,.28) plus 0 2px 6px rgba(15,63,69,.05). Filled buttons: 0 12px 24px -12px rgba(15,76,85,.25).
- Spacing: 20px side margins on mobile (14px in the dashboard on mobile), 12-16px between cards, 26px above section labels.

COMPONENTS
- Pill button (56px tall): UPPERCASE letter-spaced label on the left and a 40px round icon circle on the right (arrow/chevron/check). Filled: solid petrol #0F4C55, white text, icon circle in white 16%. Outline: transparent with a 1.5px petrol border, petrol text, petrol icon circle with a white icon. On the petrol hero: white button with petrol text.
- Search field: pill, 1.5px #E2D3CC border, no shadow, search icon.
- Category chips: 34px pills, UPPERCASE 10.5px letter-spaced; inactive transparent with secondary text; active solid petrol with white text.
- Product card (customer grid): no card container — a square photo tile (18px radius, blush backdrop, faint wavy hills), a white 32px circular heart button at the top-right (terracotta outline, filled when favorited), a petrol quantity badge at the top-left when in the order; below, the name in DM Serif Display 17px and the price in Inter 12px secondary on the same line, a row of 5 small filled terracotta stars with the rating "4.9" in muted, and a full-width 40px petrol pill "ADICIONAR +".
- Segmented selectors (size P/M/G, sugar level): equal cells with a thin border; active cell petrol with white text; size letters in 20px regular.
- Stepper: "−  1  +" in a pill with a 1.5px #E2D3CC border.
- Status pills (8px radius, 10px bold): Recebido petrol on #FBE7E0; Em preparo #B9792A on #FBF0DF; Concluído / Entregue #2E8B6A on #E3F2EC; Cancelado #C2475A on #FBE8EB.
- Progress ring: thin rose track with a petrol arc and the percentage in the center.
- Toggles: pill switch, petrol when on.
- Toast: petrol pill at the bottom with a check icon and white text.
- Icons: outline, 1.6px stroke, round caps and joins, 20px (cup, iced drink, croissant, cake, bag, receipt, heart, star, clock, flame, bell, user, home, search, grid, POS terminal, chart, users, sliders).
- Customer bottom nav: white floating bar, 30px radius, 5 items (Início, Favoritos, a raised 64px solid petrol circular bag button in the center with a ring in the page color and a terracotta count badge, Comanda, Perfil); active item in petrol.
- Floating "Ver pedido" bar (customer): solid petrol pill with item count, label and total.
- Dashboard sidebar (desktop): petrol #0F4C55 panel, 22px radius, floating with margin; brand at top (blush rounded-square with the bean mark, "IMAJI" serif 22px white, "COFFEE CO." small); label "MENU PRINCIPAL" in white 50%; items in white 78% with icon + label + chevron; active item blush #F8DFD6 with petrol text and a small blush bar on its left edge; open-orders count badge in terracotta.
- Dashboard bottom nav (mobile): floating translucent white bar, 24px radius, 66px tall, 14px from the edges; 5 icon buttons: Pedidos, Cardápio, a raised 64px solid petrol circle with the bean mark in the center (Painel), PDV, Análises.
- Charts: line in petrol with a soft fill and white points, bars in rose #F1C7B9 with the last bar petrol, donut in #0F4C55 / #3E7F86 / #C98A73 / #F1C7B9; dark tooltip with tan title.

LOGO / BRAND MARK: rounded-square app icon (22% radius) filled petrol #0F4C55 with a soft aqua wave (#16626C) across the bottom fifth; centered, a blush (#F2C3B3) coffee bean tilted ~28 degrees with a petrol curved slit. Wordmark: "IMAJI" in DM Serif Display with "COFFEE CO." in small letter-spaced Inter below.

Language: all UI text in Brazilian Portuguese. Currency in BRL (R$ 6,50).

Tone: serene, welcoming and premium-but-simple — "each cup is a small daily ritual", never loud or salesy.
```

---

## App do cliente (mobile)

### 1. Abertura e entrar

```
Design the WELCOME and LOGIN screens of "Imaji Coffee", the customer table-ordering app (mobile 375x812, Brazilian Portuguese UI), following the Imaji design system: off-white #FAF6F3, petrol #0F4C55, blush #F8DFD6, terracotta #B9694F, DM Serif Display sentence-case headlines with the key word in terracotta italic, Inter UI, uppercase letter-spaced labels, solid petrol pill buttons with a round icon circle on the right, soft shadows. Show TWO phone frames side by side.

FRAME A — WELCOME: the whole screen is petrol #0F4C55, no bottom nav.
1. Top ~46%: white wavy "hill" layers rising from the bottom at 7-10% opacity, a thin 230px white ring (22% opacity) with a dashed inner ring, and a large outline coffee cup icon in light blush #F3CFC2 (thin 1.1px stroke) floating in the center of the ring. A small round theme-toggle button (moon) at the top-right, white 12% fill.
2. Below, left-aligned with 26px margins: a blush Georgia open-quote mark, then the headline "Cada xícara é um pequeno ritual *diário.*" (DM Serif Display 40px, white, 3 lines, "diário." in blush #F3CFC2 italic).
3. Signature line, small uppercase letter-spaced, white 60%: "— MESA 07 · IMAJI COFFEE CO."
4. Pinned at the bottom: white pill button "VER CARDÁPIO" with petrol text and a petrol icon circle with a white chevron.

FRAME B — LOGIN (optional, step 1 of 2), off-white background:
1. Top bar: back chevron, centered "ENTRAR".
2. A petrol tile (18px radius, ~180px tall) with faint white hills, the thin white ring and the coffee-bean mark in blush.
3. Headline "Entre e *junte pontos.*" (32px, highlight in terracotta italic) and a secondary line "A cada 10 cafés, um é por nossa conta. Seus favoritos e pedidos ficam salvos."
4. Label "CELULAR"; input with a bold "+55" prefix and value "(11) 98765-4321"; hint below "Enviaremos um código por SMS."
5. Filled petrol pill "RECEBER CÓDIGO" with arrow circle.
6. Centered small "OU" divider, then outline pill "CONTINUAR SEM CONTA".
7. Tiny muted footer "Ao entrar, você concorda com os Termos de uso e a Política de privacidade."
Optionally show the code step as an inset: headline "Digite o *código.*", "Enviamos 4 dígitos para +55 (11) 98765-4321.", four large square OTP boxes, a muted "Reenviar em 0:28" link and the filled pill "ENTRAR".
```

### 2. Início / cardápio

```
Design the HOME / MENU screen of "Imaji Coffee" customer app (mobile 375x812, Brazilian Portuguese UI), Imaji design system: off-white #FAF6F3, petrol #0F4C55, blush #F8DFD6, terracotta #B9694F, DM Serif Display sentence-case headlines with a terracotta italic highlight, Inter UI, uppercase letter-spaced labels, outline icons 1.6px, soft shadows.

Top to bottom:
1. Promo strip (38px, blush #F8DFD6, uppercase 10px letter-spaced): "ATENDIMENTO NA MESA 07" ("07" in terracotta) and a small square-ish outlined button "CHAMAR ATENDENTE" (1.5px ink border).
2. Top bar: menu icon button (left), centered "MESA 07" with "07" in petrol, bag icon button (right) with a small terracotta count badge "2".
3. Greeting label "BOA TARDE ✦ MESA 07" (muted), then headline "O que vamos tomar *hoje?*" (34px, 2 lines, "hoje?" terracotta italic).
4. Search pill (1.5px #E2D3CC border, search icon): placeholder "Buscar no cardápio".
5. Horizontal category chips: TODOS (active, solid petrol, white text), QUENTES, GELADOS, COMIDAS, DOCES.
6. Featured white card "DESTAQUE DO DIA": square photo of a caramel macchiato on a blush backdrop on the left; on the right the label, product name "Caramel Macchiato" in DM Serif Display 23px, meta row "★ 4.9 · 3 min · 210 kcal" (terracotta star), price "R$ 6,50" and a 32px round petrol "+" button.
7. Section row: label "MAIS PEDIDOS" and muted "ESTA SEMANA"; horizontal rail of compact white cards (photo tile, name, "3 min ★ 4.9", price, round petrol "+"): Caramel Macchiato R$ 6,50, Matcha Latte R$ 5,80, Cold Brew R$ 4,50, Espresso Tonic R$ 4,90, Croissant R$ 3,80, Choco Lava Cake R$ 6,00.
8. Section row: label "CARDÁPIO" and muted "12 ITENS"; 2-column grid of product cards WITHOUT card containers: square 18px-radius photo tile on blush, white circular heart at the top-right, name in DM Serif Display 17px with the price "R$ 6,50" in small secondary Inter on the same line, five small filled terracotta stars with "4.9", and a full-width petrol pill "ADICIONAR +". Items: Caramel Macchiato R$ 6,50 (favorited, filled heart), Flat White R$ 5,00, Matcha Latte R$ 5,80 (favorited), Cappuccino R$ 4,80, Cold Brew R$ 4,50, Vanilla Frappé R$ 6,20. One tile shows a petrol quantity badge "1" at the top-left.
9. Floating solid petrol bar above the nav: count "2", "Ver pedido · Mesa 07", total "R$ 11,30" and an arrow circle.
10. Bottom nav (white, 30px radius): Início (active, petrol), Favoritos, raised solid petrol circular bag button in the center with terracotta badge "2", Comanda (receipt), Perfil.
Empty search state inline: "Nada encontrado para “mocha”."
```

### 3. Detalhe do item

```
Design the PRODUCT DETAIL screen of "Imaji Coffee" customer app (mobile 375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, petrol #0F4C55, blush #F8DFD6, terracotta #B9694F, DM Serif Display sentence-case headlines, Inter, uppercase labels, solid petrol pill buttons, soft shadows).

1. Top bar: back chevron, centered "DETALHES", heart icon button (filled terracotta when favorited).
2. Hero tile (full width minus margins, 18px radius, ~300px): blush backdrop with faint wavy hills and a soft oval pedestal, product photo of a caramel macchiato; small pill at the top-left "★ POPULAR".
3. Header row: name "Caramel Macchiato" (DM Serif Display 32px) and price "R$ 6,50" in ink on the right.
4. Tags row (small pills with icons): "3 min", "210 kcal", "4.9".
5. Description: "Espresso, leite vaporizado e calda de caramelo" (secondary text).
6. Option "TAMANHO": 3 segmented cells — P "240 ml" "− R$ 1,00"; M "350 ml" "padrão" (active, petrol fill, white text); G "470 ml" "+ R$ 1,50". Size letters in 20px regular.
7. Option "LEITE": chips Integral (active), Desnatado, Aveia "+ R$ 1,50", Sem leite.
8. Option "AÇÚCAR": 4 segmented cells each with 0-3 small dots above the label: Sem, Pouco, Normal (active), Extra.
9. Label "OBSERVAÇÕES" and a textarea with placeholder "Ex.: sem canela, bem quente…".
10. Sticky bottom action bar (white with soft top shadow): bordered stepper "−  1  +" on the left and a solid petrol pill "ADICIONAR · R$ 6,50" with a bag icon circle on the right.
Note: food and sweets (e.g. Croissant) show no size/milk/sugar options, only observations and quantity.
```

### 4. Novo pedido

```
Design the NEW ORDER (cart) screen of "Imaji Coffee" customer app (mobile 375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 22px cards with soft layered shadows, petrol #0F4C55, blush, terracotta #B9694F, DM Serif Display, Inter, uppercase labels, solid petrol pill buttons). The order goes straight to the coffee bar and into the table tab; payment only happens when closing the tab.

1. Top bar: back chevron, centered "NOVO PEDIDO", trash icon button.
2. Section row: label "ITENS" and muted "MESA 07".
3. Line cards (white card, small square photo tile on the left, info in the middle, small bordered stepper on the right):
   - "Caramel Macchiato", options "M · 350 ml · Integral · Açúcar normal", note in quotes "“bem quente”", price "R$ 6,50", qty 1.
   - "Cold Brew", "G · 470 ml · Sem açúcar", "R$ 6,00", qty 1.
   - "Croissant", "R$ 7,60", qty 2.
4. Label "OBSERVAÇÃO GERAL" and a textarea "Algo que a barra precisa saber?".
5. Summary card: "Este pedido · 4 itens  R$ 20,10"; "Já na comanda  R$ 11,30"; bold total "Comanda da mesa  R$ 31,40"; hint with a petrol receipt icon "Vai direto para a barra e entra na comanda da Mesa 07. Você paga só ao fechar a conta."
6. Sticky bottom: solid petrol pill "ENVIAR PARA A BARRA · R$ 20,10" with an arrow circle.
Also show a small second frame with the EMPTY state: bag icon in a blush circle, title "Pedido vazio", text "Escolha algo do cardápio. A gente prepara e leva até a mesa." and an outline pill "VER CARDÁPIO".
```

### 5. Comanda da mesa

```
Design the TABLE TAB / ORDER TRACKING screen of "Imaji Coffee" customer app (mobile 375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 22px cards, petrol #0F4C55, blush, terracotta #B9694F, DM Serif Display sentence-case headlines with terracotta italic highlight, Inter, uppercase labels, status pills).

1. Top bar: centered "COMANDA · MESA 07" ("07" petrol), bell icon on the right.
2. Top card: on the left a 124px progress ring (rose track, petrol arc at 50%) with "50%" and tiny "CONCLUÍDO" inside; on the right a 4-row legend with small petrol dots of decreasing opacity: "Pedido #4827", "Previsão ~4 min", "Itens 4", "Enviado 15:42".
3. Headline "Preparando *seu café*" (32px) and secondary line "O barista está trabalhando nele agora."
4. Step track card: 4 steps connected by a line partially filled in petrol — 1 Recebido (done, check), 2 Preparando (current, petrol ring), 3 Finalizando, 4 Pronto.
5. Section row: label "PEDIDOS DA MESA" and muted "2 PEDIDOS". Card listing rounds, newest first:
   - "Pedido #4827 · 15:42", small line "1× Caramel Macchiato (M · 350 ml · Integral · Açúcar normal) · 1× Cold Brew (G · 470 ml · Sem açúcar) · 2× Croissant", right side "R$ 20,10" and pill "Preparando" (petrol on #FBE7E0).
   - "Pedido #3519 · 15:10", "1× Matcha Latte · 1× Iced Matcha", "R$ 11,30" and pill "Entregue" (success).
6. Summary card: "Consumo · 2 pedidos  R$ 31,40"; row "Taxa de serviço (10%)" with muted "Opcional" and an ON toggle; "Serviço  R$ 3,14"; bold "Total da mesa  R$ 34,54"; divider, row "Dividir por" with a stepper "2" and bold "R$ 17,27 cada".
7. Two pill buttons side by side: outline "PEDIR MAIS" (+) and solid petrol "FECHAR CONTA" (receipt).
8. Bottom nav with "Comanda" active and a small dot on its icon.
Toast example at the bottom: "Pedido #4827 a caminho da mesa".
```

### 6. Fechar conta

```
Design the CLOSE THE TAB screens of "Imaji Coffee" customer app (mobile 375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 22px cards, petrol #0F4C55, blush, terracotta #B9694F, DM Serif Display sentence-case headlines with terracotta italic highlight, Inter, uppercase labels, solid petrol pill buttons). Show TWO phone frames.

FRAME A — CHOOSE PAYMENT:
1. Top bar: back chevron, centered "FECHAR CONTA".
2. Headline "Sua conta, *Mesa 07.*"; secondary "Confira o consumo, divida se quiser e escolha como pagar."
3. Item card: rows with quantity, name, options in small muted text and price on the right: "1× Caramel Macchiato (M · 350 ml · Integral) R$ 6,50", "1× Cold Brew (G · 470 ml) R$ 6,00", "2× Croissant R$ 7,60", "1× Matcha Latte R$ 5,80", "1× Iced Matcha R$ 5,50".
4. Summary card: "Consumo · 2 pedidos R$ 31,40", "Taxa de serviço (10%) · Opcional" toggle ON, "Serviço R$ 3,14", bold "Total da mesa R$ 34,54", "Dividir por" stepper 1 with "1 pessoa".
5. Hint with a terracotta clock icon: "1 pedido ainda está em preparo. Você pode pedir a conta mesmo assim."
6. Label "COMO VAI PAGAR?" and three selectable white cards (icon tile, title, subtitle, round radio on the right): "Pix — Código gerado aqui no app" (selected, petrol border and check), "Cartão na mesa — O atendente leva a maquininha", "Pagar no caixa — Dinheiro ou cartão, na saída".
7. Solid petrol pill "PEDIR A CONTA · R$ 34,54".

FRAME B — TAB REQUESTED (Pix):
1. Centered card: 64px petrol circle with a white check and a soft blush halo, headline "Conta *pedida.*" (30px), text "Use o código abaixo no app do seu banco. O atendente confirma na mesa."
2. Amount block: tiny uppercase muted "TOTAL DA MESA" and "R$ 34,54" in DM Serif Display 36px.
3. Pix box (soft blush-white background, 14px radius): a small monospace copy-paste code wrapping over 2-3 lines and a full-width outline pill "COPIAR CÓDIGO".
4. Same summary card below.
5. Buttons stacked: outline "TROCAR PAGAMENTO" (chevron-left) and solid petrol "PAGAMENTO FEITO · ENCERRAR" (check).
```

### 7. Favoritos e perfil

```
Design the FAVORITES and PROFILE screens of "Imaji Coffee" customer app (mobile 375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 22px cards, petrol #0F4C55, blush #F8DFD6, terracotta #B9694F, DM Serif Display, Inter, uppercase labels). Show TWO phone frames.

FRAME A — FAVORITES:
1. Top bar: back chevron, centered "FAVORITOS".
2. Section row: label "SEUS PREFERIDOS" and muted "2 ITENS".
3. 2-column grid of product cards (no container: blush photo tile, filled terracotta heart, serif name + price, stars, petrol "ADICIONAR +" pill): Caramel Macchiato R$ 6,50, Matcha Latte R$ 5,80.
4. Floating "Ver pedido" bar and bottom nav with "Favoritos" active.
Include a small empty-state inset: heart icon in a blush circle, "Nada salvo ainda", "Toque no coração de um item para guardá-lo aqui.", outline pill "EXPLORAR CARDÁPIO".

FRAME B — PROFILE:
1. Top bar: back chevron, centered "MEU PERFIL", bell with a small dot.
2. Centered: large circular avatar with initials "MC", name "Mariana" (DM Serif Display 30px), tagline "CAFÉ • CALMA • CONSTÂNCIA." (uppercase letter-spaced muted), small terracotta pill "NÍVEL 12" with white text.
3. Three stat columns: "Visitas 24", "Pedidos 58", "Pontos 1.240" (labels small muted, numbers large).
4. Loyalty card "CARTÃO FIDELIDADE": a row of 10 round stamps, 7 filled petrol, 3 empty; text "Faltam **3 cafés** para o próximo por nossa conta."
5. Menu list card (outline icon, label, chevron, hairline dividers): Cardápio (active, petrol), Comanda da mesa, Favoritos, Pagamentos, Cupons, Configurações, "Tema escuro" with a toggle, "Sair da conta".
6. Bottom nav with "Perfil" active.
```

---

## Painel da loja — web (desktop)

### 8. Entrar

```
Design the LOGIN page of the "Imaji Coffee" store dashboard (desktop 1440x900, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, petrol #0F4C55 hero, blush #F8DFD6, terracotta #B9694F, DM Serif Display sentence-case headlines with terracotta italic highlight, Inter, uppercase letter-spaced labels, solid petrol pill buttons, soft shadows).

Two-column layout:
LEFT (about 55%, petrol #0F4C55 panel with 26px radius and 16px outer margin): small uppercase tag at the top-left "IMAJI · CAFÉ DE ESPECIALIDADE" in white 60%; a theme toggle icon top-right; faint white wavy hills rising from the bottom; a thin white circular ring with a dashed inner ring; a large coffee-bean mark in terracotta outline floating on a soft pedestal in the ring. Bottom-left quote: terracotta open-quote mark, "Toda grande manhã começa no *balcão.*" (DM Serif Display, white, "balcão." italic in blush) and "— IMAJI COFFEE CO." small.
RIGHT (form, max 400px, vertically centered):
1. Brand: petrol rounded-square with the bean mark, "IMAJI" in serif and "COFFEE CO." small letter-spaced.
2. Label "PAINEL DA LOJA"; headline "Bom te ver *de novo.*"; secondary "Entre para acompanhar a fila, vender no balcão e ver os números do dia."
3. Role segmented control with icons: "Gerente" (active, petrol) | "Caixa".
4. Field "E-mail" (mail icon) placeholder "voce@imajicoffee.com"; field "Senha" (lock icon, eye toggle) placeholder "Mínimo de 6 caracteres". Show an inline error state below in #C2475A: "A senha precisa ter pelo menos 6 caracteres."
5. Row: checkbox "Lembrar de mim" (checked) and link "Esqueci a senha".
6. Solid petrol pill "ENTRAR" full width.
7. Muted footer: "Protótipo: qualquer e-mail válido e senha com 6+ caracteres." and bold "Rua das Flores, 123 · São Paulo".
```

### 9. Visão do dia

```
Design the DASHBOARD HOME of the "Imaji Coffee" store dashboard (desktop 1440x900, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 18px cards with soft layered shadows, petrol #0F4C55, blush #F8DFD6, terracotta #B9694F, DM Serif Display sentence-case headlines with terracotta italic highlight, Inter with tabular numbers, uppercase letter-spaced labels, status pills).

SIDEBAR (260px, floating petrol #0F4C55 panel, 22px radius): brand "IMAJI / COFFEE CO." with a blush bean mark; label "MENU PRINCIPAL"; items with icon and chevron: Painel (active: blush fill, petrol text, blush bar on the left), PDV, Pedidos (terracotta count badge "3"), Cardápio, Clientes, Análises, Ajustes. At the bottom: "META DO DIA" mini card (white 7% fill) "R$ 936 de R$ 1.200" with a 78% blush bar, and the user row: avatar "JD", "João Dias", "Gerente da loja", logout icon.

TOP BAR: headline "Boa tarde, *João.*" (32px) with muted date "Domingo, 13 de dezembro"; search pill "Buscar pedido ou cliente"; theme and bell icon buttons; solid petrol pill "NOVA VENDA +".

CONTENT:
Row 1 (3 cards):
- "META DO DIA" with link "Detalhes": progress ring 78% "ATINGIDO" and a legend "Faturamento R$ 936,40", "Meta R$ 1.200", "Faltam R$ 263,60".
- "FILA AGORA" with link "Ver tudo": 3 queue rows, each with a round checkbox on the left, item name in bold with a small muted line below, and the elapsed time on the right: "Caramel Macchiato — #4821 · Mariana Costa · Mesa 07 — 2 min"; "Cold Brew + Croissant — #4820 · Lucas Ferreira · Mesa 03 — 5 min"; "Matcha Latte — #4819 · Sofia Almeida · Mesa 12 — 9 min".
- "SEQUÊNCIA" card with faint wavy hills: big "24" in DM Serif Display 54px terracotta, "DIAS NA META", "Recorde da loja: 31 dias." and the bean mark.
Row 2 (4 stat cards, label + small icon tile + big value + delta): Faturamento "R$ 936,40" "▲ 12,4% vs ontem"; Pedidos "72" "▲ 8 vs ontem"; Ticket médio "R$ 13,00" "▲ 1,2% vs ontem"; Cancelados "4" "▼ 2 vs ontem" (green, since fewer is better).
Row 3 (2 cards): "FATURAMENTO" line chart (petrol line with soft fill, white points) with segmented "Dia | Semana | Mês"; "PEDIDOS POR SEMANA — Últimas 4 semanas" bar chart (rose bars, last bar petrol).
Row 4 (2 cards): "PEDIDOS RECENTES" table (Pedido, Cliente, Mesa, Itens, Status pill, Há, Total) with the 5 latest orders; "MAIS VENDIDOS — Esta semana" ranked list (rank circle, #1 filled terracotta) with thin progress bars: Caramel Macchiato 142 pedidos R$ 923,00; Matcha Latte 118 R$ 684,40; Cold Brew 97 R$ 436,50; Espresso Tonic 74 R$ 362,60; Vanilla Frappé 61 R$ 378,20; footer mini stats "Preparo médio 4,2 min" and "Satisfação 96%".
```

### 10. PDV

```
Design the POINT OF SALE page of the "Imaji Coffee" store dashboard (desktop 1440x900, Brazilian Portuguese UI), same Imaji design system and the same floating petrol sidebar (active item: PDV; user "Caixa").

Layout: product area on the left, sticky ticket card on the right (~380px).
LEFT:
1. Search pill "Buscar produto" and category chips TODOS (active, solid petrol), QUENTES, GELADOS, COMIDAS, DOCES.
2. Grid of product cards (4 columns, white 20px cards): blush photo tile, name, price: Caramel Macchiato R$ 6,50, Flat White R$ 5,00, Matcha Latte R$ 5,80, Cappuccino R$ 4,80, Cold Brew R$ 4,50, Vanilla Frappé R$ 6,20, Espresso Tonic R$ 4,90 (DISABLED: faded with a small "Esgotado" pill), Iced Matcha R$ 5,50, Croissant R$ 3,80, Avocado Toast R$ 8,50 (Esgotado), Banana Bread R$ 4,20, Choco Lava Cake R$ 6,00. Cards already in the ticket get a petrol border and a quantity badge.
RIGHT — TICKET card:
1. Header: label "VENDA #4822" (number in petrol), muted "Operador: Caixa", trash icon.
2. Segmented mode: "Balcão" | "Mesa" (active) | "Viagem".
3. Input "Nome do cliente (opcional)" and a table select "Mesa 05".
4. Lines with mini stepper: "2× Cappuccino R$ 9,60", "1× Croissant R$ 3,80".
5. Summary: Subtotal R$ 13,40; "Taxa de mesa R$ 1,00"; bold Total R$ 14,40.
6. Payment grid (selectable tiles with icons): Pix, Crédito, Débito, Dinheiro (selected).
7. Cash row: "Recebido" input "20,00" and bold "Troco R$ 5,60" in success green. Error variant: "Faltam R$ 4,40" in #C2475A and the finish button disabled.
8. Solid petrol pill "FINALIZAR VENDA" with check.
Also show the success modal over a dim blurred scrim: petrol check circle, "Venda *#4822*" (serif), text "Enviada para a fila · Mesa 05 · Dinheiro", solid petrol pill "PRÓXIMA VENDA +".
```

### 11. Pedidos

```
Design the ORDERS page of the "Imaji Coffee" store dashboard (desktop 1440x900, Brazilian Portuguese UI), same Imaji design system and floating petrol sidebar (active item: Pedidos with terracotta count "3").

1. Page head: headline "Pedidos *de hoje*" (30px) and filter chips: Todos (active, solid petrol), Recebido, Em preparo, Concluído, Cancelado.
2. One white card with a table (uppercase letter-spaced column labels, hairline row dividers, hover row #FDF8F6): Pedido, Cliente, Mesa, Itens, Status, Há, Total, and an unlabeled action column.
Rows:
#4821 · Mariana Costa · 07 · Caramel Macchiato · Recebido · 2 min · R$ 6,50 · action (chevron, tooltip "Iniciar preparo")
#4820 · Lucas Ferreira · 03 · Cold Brew + Croissant · Em preparo · 5 min · R$ 8,30 · action (check, tooltip "Concluir")
#4819 · Sofia Almeida · 12 · Matcha Latte · Em preparo · 9 min · R$ 5,80 · action (check, "Concluir")
#4818 · Rafael Souza · 05 · Espresso Tonic · Concluído · 18 min · R$ 4,90
#4817 · Ana Lima · 09 · Vanilla Frappé · Cancelado · 25 min · R$ 6,20
#4816 · Pedro Nunes · 02 · Cold Brew · Concluído · 31 min · R$ 4,50
#4815 · Juliana Melo · 07 · Caramel Macchiato · Concluído · 40 min · R$ 6,50
#4814 · Carlos Rocha · 11 · Espresso Tonic ×2 · Concluído · 48 min · R$ 9,80
Action buttons are small 32px round icon buttons in petrol (chevron = start preparing, check = done); finished and cancelled rows have none. Status pills: Recebido petrol on #FBE7E0, Em preparo #B9792A on #FBF0DF, Concluído #2E8B6A on #E3F2EC, Cancelado #C2475A on #FBE8EB.
Empty filter state inside the card: "Nenhum pedido encontrado".
```

### 12. Cardápio e clientes

```
Design two pages of the "Imaji Coffee" store dashboard (desktop 1440x900, Brazilian Portuguese UI), same Imaji design system and floating petrol sidebar. Show TWO desktop frames.

FRAME A — MENU (sidebar active: Cardápio):
1. Page head: headline "Cardápio", muted "10 de 12 itens disponíveis no app", category chips TODOS (active), QUENTES, GELADOS, COMIDAS, DOCES.
2. Grid of menu cards (auto-fill, ~200px min): blush photo tile, name, line "Quentes · Disponível" (category · availability), price and an availability toggle. Items: Caramel Macchiato R$ 6,50, Flat White R$ 5,00, Matcha Latte R$ 5,80, Cappuccino R$ 4,80, Cold Brew R$ 4,50, Vanilla Frappé R$ 6,20, Espresso Tonic R$ 4,90 (OFF: card faded, line "Gelados · Esgotado", toggle off), Iced Matcha R$ 5,50, Croissant R$ 3,80, Avocado Toast R$ 8,50 (OFF, "Comidas · Esgotado"), Banana Bread R$ 4,20, Choco Lava Cake R$ 6,00.

FRAME B — CUSTOMERS (sidebar active: Clientes):
1. Page head: headline "Clientes *fiéis*".
2. Grid of horizontal customer cards (~300px min): circular avatar with initials, name with a small terracotta "VIP" pill for 20+ visits, muted line "31 visitas · último pedido há 9 min", and on the right the amount "R$ 180,40" over a tiny label "GASTO TOTAL". Customers: Sofia Almeida 31 visitas R$ 180,40 9 min (VIP); Pedro Nunes 27 R$ 121,50 31 min (VIP); Mariana Costa 24 R$ 156,00 2 min (VIP); Lucas Ferreira 18 R$ 220,50 5 min; Juliana Melo 15 R$ 97,50 40 min; Rafael Souza 12 R$ 58,80 18 min; Ana Lima 9 R$ 55,80 25 min.
```

### 13. Análises e ajustes

```
Design two pages of the "Imaji Coffee" store dashboard (desktop 1440x900, Brazilian Portuguese UI), same Imaji design system (off-white #FAF6F3, white 18px cards, petrol #0F4C55, blush #F8DFD6, terracotta #B9694F, DM Serif Display, Inter) and floating petrol sidebar. Show TWO desktop frames.

FRAME A — ANALYTICS (sidebar active: Análises):
1. Headline "Análises".
2. Row: "TENDÊNCIA DE FATURAMENTO — Últimos 7 dias" line chart (petrol line, soft fill, white points); "VENDAS POR CATEGORIA — Pedidos desta semana" donut with "590 PEDIDOS" in the center and legend Quentes 260 (#0F4C55), Gelados 232 (#3E7F86), Comidas 60 (#C98A73), Doces 38 (#F1C7B9).
3. Row: "FATURAMENTO MENSAL — Primeiro semestre" bar chart Jan-Jun (rose bars, June in petrol); quote card "LEMBRETE DO DIA" with a large terracotta open-quote mark and serif text "O cliente não lembra do pedido. Lembra de como foi atendido."
Tooltips: dark pill with tan title.

FRAME B — SETTINGS (sidebar active: Ajustes):
1. Headline "Ajustes". Three cards in a row:
- "PERFIL": avatar "JD", "João Dias", "joao@imajicoffee.com", small pill "GERENTE", outline pill "EDITAR PERFIL".
- "PREFERÊNCIAS": toggle rows with title and muted subtitle: "Tema escuro — Também segue o sistema na primeira visita" (off), "Notificações push — Novos pedidos e alertas" (on), "Som de novo pedido — Toca um aviso na barra" (off), "Imprimir comanda — Ao receber cada pedido" (on).
- "LOJA": "Imaji Coffee Co.", "Rua das Flores, 123 · São Paulo", ghost button "Sair da conta" in #C2475A.
```

---

## Painel da loja — mobile

No celular o painel tem o mesmo conteúdo, reorganizado: a barra lateral vira gaveta, a saudação, a busca e o botão "Nova venda" somem do topo, e aparece a barra inferior.

### 14. Entrar e menu (gaveta)

```
Design the "Imaji Coffee" store dashboard on MOBILE (375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 18px cards, petrol #0F4C55, blush #F8DFD6, terracotta #B9694F, DM Serif Display sentence-case headlines with terracotta italic highlight, Inter, uppercase labels, solid petrol pill buttons). Show TWO phone frames.

FRAME A — LOGIN (single column, 12px outer padding):
1. Petrol art card on top (26px radius, ~250px tall): small tag "IMAJI · CAFÉ DE ESPECIALIDADE" at the top-left, theme toggle at the top-right, faint white wavy hills, a 180px thin white ring with a 76px terracotta-outline bean mark on a pedestal, and the quote "Toda grande manhã começa no *balcão.*" in 26px serif white with "— IMAJI COFFEE CO." below.
2. Form below (no brand block): label "PAINEL DA LOJA", headline "Bom te ver *de novo.*", secondary "Entre para acompanhar a fila, vender no balcão e ver os números do dia.", role segmented "Gerente" (active) | "Caixa", fields "E-mail" (placeholder "voce@imajicoffee.com") and "Senha" (placeholder "Mínimo de 6 caracteres", eye toggle), row "Lembrar de mim" / "Esqueci a senha", full-width solid petrol pill "ENTRAR", muted footer "Rua das Flores, 123 · São Paulo".

FRAME B — DRAWER OPEN over the Painel page:
1. Behind: the Painel page dimmed by a dark scrim (rgba(28,31,51,.28)) with a light blur.
2. Drawer sliding in from the left (~280px wide, petrol #0F4C55, 22px radius, floating with a 14px margin, full height): brand (blush bean mark, "IMAJI" serif white, "COFFEE CO."), label "MENU PRINCIPAL", items with icon, label and chevron — Painel (active: blush fill, petrol text, blush bar on its left), PDV, Pedidos (terracotta badge "3"), Cardápio, Clientes, Análises, Ajustes; at the bottom the "META DO DIA" mini card "R$ 936 de R$ 1.200" with a 78% blush bar, and the user row "JD · João Dias · Gerente da loja" with a logout icon.
```

### 15. Visão do dia (mobile)

```
Design the DASHBOARD HOME of the "Imaji Coffee" store dashboard on MOBILE (375x812, scrolling page shown full length, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 18px cards with soft shadows, petrol #0F4C55, blush #F8DFD6, terracotta #B9694F, DM Serif Display, Inter, uppercase labels). 14px side padding, 110px bottom padding for the nav.

1. Top bar: menu icon button (opens the drawer) on the left, centered title "PAINEL" (Inter uppercase letter-spaced), theme and bell icon buttons on the right. No greeting, no search, no "Nova venda" button.
2. Card "META DO DIA" with link "Detalhes": 130px progress ring "78% ATINGIDO" on the left and the legend on the right ("Faturamento R$ 936,40", "Meta R$ 1.200", "Faltam R$ 263,60").
3. Card "FILA AGORA" with link "Ver tudo": 3 rows with a round checkbox, bold item name, muted line and time on the right: "Caramel Macchiato — #4821 · Mariana Costa · Mesa 07 — 2 min"; "Cold Brew + Croissant — #4820 · Lucas Ferreira · Mesa 03 — 5 min"; "Matcha Latte — #4819 · Sofia Almeida · Mesa 12 — 9 min".
4. Card "SEQUÊNCIA" (full width, ~180px, faint wavy hills): "24" in terracotta serif 54px, "DIAS NA META", "Recorde da loja: 31 dias.", bean mark on the right.
5. 2x2 grid of compact stat cards (16px padding, values 21px): Faturamento "R$ 936,40" "▲ 12,4%"; Pedidos "72" "▲ 8"; Ticket médio "R$ 13,00" "▲ 1,2%"; Cancelados "4" "▼ 2" (green).
6. Stacked full-width chart cards: "FATURAMENTO" line chart with segmented "Dia | Semana | Mês"; "PEDIDOS POR SEMANA" bars (rose, last petrol).
7. Card "PEDIDOS RECENTES": table inside a horizontally scrollable area (columns Pedido, Cliente, Mesa, Itens, Status... cut off at the right edge with a thin scrollbar).
8. Card "MAIS VENDIDOS" ranked list with progress bars and the mini stats "Preparo médio 4,2 min" / "Satisfação 96%".
9. Floating bottom nav (translucent white, 24px radius, 66px tall, 14px from the edges): Pedidos (receipt), Cardápio (cup), raised 64px solid petrol circle with the bean mark in the center (Painel, active), PDV (terminal), Análises (chart).
```

### 16. PDV (mobile)

```
Design the POINT OF SALE page of the "Imaji Coffee" store dashboard on MOBILE (375x812, scrolling page shown full length, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white cards, petrol #0F4C55, blush, terracotta #B9694F, DM Serif Display, Inter, uppercase labels, solid petrol pill buttons). The ticket is NOT a side panel here: it stacks below the products.

1. Top bar: menu icon, centered "PDV", theme and bell icons.
2. Search pill "Buscar produto" and a horizontally scrolling chip row: TODOS (active, solid petrol), QUENTES, GELADOS, COMIDAS, DOCES.
3. 2-column grid of product cards (white, 20px radius, blush photo tile, name, price): Caramel Macchiato R$ 6,50, Flat White R$ 5,00, Matcha Latte R$ 5,80, Cappuccino R$ 4,80 (selected: petrol border, quantity badge "2"), Cold Brew R$ 4,50, Vanilla Frappé R$ 6,20, Espresso Tonic R$ 4,90 (faded, "Esgotado"), Iced Matcha R$ 5,50, Croissant R$ 3,80 (badge "1").
4. Ticket card, full width below the grid: label "VENDA #4822", muted "Operador: Caixa", trash icon; segmented "Balcão | Mesa (active) | Viagem"; input "Nome do cliente (opcional)" and select "Mesa 05"; lines "2× Cappuccino R$ 9,60" and "1× Croissant R$ 3,80" with mini steppers; Subtotal R$ 13,40, "Taxa de mesa R$ 1,00", bold Total R$ 14,40; payment tiles in a 2x2 grid: Pix, Crédito, Débito, Dinheiro (selected); cash row "Recebido 20,00" with "Troco R$ 5,60" in green; full-width solid petrol pill "FINALIZAR VENDA".
5. Floating bottom nav with PDV active (the center petrol button stays filled).
Optional second frame: the success modal centered over a blurred scrim — petrol check circle, "Venda *#4822*", "Enviada para a fila · Mesa 05 · Dinheiro", pill "PRÓXIMA VENDA +".
```

### 17. Pedidos (mobile)

```
Design the ORDERS page of the "Imaji Coffee" store dashboard on MOBILE (375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 18px cards, petrol #0F4C55, blush, terracotta #B9694F, DM Serif Display, Inter, status pills).

1. Top bar: menu icon, centered "PEDIDOS", theme and bell icons.
2. Headline "Pedidos *de hoje*" (30px), then a horizontally scrolling chip row: Todos (active, solid petrol), Recebido, Em preparo, Concluído, Cancelado.
3. One white card holding the orders table inside a horizontally scrollable area: the visible columns are Pedido, Cliente, Mesa and Itens, with Status, Há, Total and the action column continuing off the right edge (show a thin scrollbar and a soft fade at the right edge to hint at scrolling). Rows: #4821 Mariana Costa 07 Caramel Macchiato; #4820 Lucas Ferreira 03 Cold Brew + Croissant; #4819 Sofia Almeida 12 Matcha Latte; #4818 Rafael Souza 05 Espresso Tonic; #4817 Ana Lima 09 Vanilla Frappé; #4816 Pedro Nunes 02 Cold Brew; #4815 Juliana Melo 07 Caramel Macchiato; #4814 Carlos Rocha 11 Espresso Tonic ×2.
4. Floating bottom nav with Pedidos active.
Optional second frame: the same table scrolled to the right, showing Status pills (Recebido, Em preparo, Em preparo, Concluído, Cancelado, Concluído, Concluído, Concluído), Há (2 min ... 48 min), Total (R$ 6,50, R$ 8,30, R$ 5,80, R$ 4,90, R$ 6,20, R$ 4,50, R$ 6,50, R$ 9,80) and the round petrol action buttons (chevron "Iniciar preparo" on #4821, check "Concluir" on #4820 and #4819).
```

### 18. Cardápio e clientes (mobile)

```
Design two pages of the "Imaji Coffee" store dashboard on MOBILE (375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 18px cards, petrol #0F4C55, blush #F8DFD6, terracotta #B9694F, DM Serif Display, Inter). Show TWO phone frames, each with the top bar (menu icon, centered page title, theme and bell icons) and the floating bottom nav.

FRAME A — CARDÁPIO (bottom nav: Cardápio active):
1. Headline "Cardápio", muted "10 de 12 itens disponíveis no app", horizontally scrolling chips TODOS (active), QUENTES, GELADOS, COMIDAS, DOCES.
2. 2-column grid (12px gap) of menu cards: blush photo tile, name, line "Quentes · Disponível", price and an availability toggle. Show Caramel Macchiato R$ 6,50, Flat White R$ 5,00, Matcha Latte R$ 5,80, Cappuccino R$ 4,80, Cold Brew R$ 4,50, Vanilla Frappé R$ 6,20, Espresso Tonic R$ 4,90 (faded, "Gelados · Esgotado", toggle off), Iced Matcha R$ 5,50.

FRAME B — CLIENTES (title "CLIENTES"; Clientes is reached from the drawer, so no bottom-nav item is active):
1. Headline "Clientes *fiéis*".
2. Single column of horizontal customer cards: avatar with initials, name with a terracotta "VIP" pill for 20+ visits, muted "31 visitas · último pedido há 9 min", amount on the right with tiny "GASTO TOTAL". Sofia Almeida 31 · 9 min · R$ 180,40 (VIP); Pedro Nunes 27 · 31 min · R$ 121,50 (VIP); Mariana Costa 24 · 2 min · R$ 156,00 (VIP); Lucas Ferreira 18 · 5 min · R$ 220,50; Juliana Melo 15 · 40 min · R$ 97,50; Rafael Souza 12 · 18 min · R$ 58,80; Ana Lima 9 · 25 min · R$ 55,80.
```

### 19. Análises e ajustes (mobile, tema escuro)

```
Design two pages of the "Imaji Coffee" store dashboard on MOBILE (375x812, Brazilian Portuguese UI) in the DARK THEME of the Imaji design system: background #0A2A2F, cards #103840, borders #1D4A51, text #F6ECE7, secondary #C6D6D4, accent blush #F2C3B3 with dark text #0A2A2F on it, clay #E9A28A for the italic highlight, DM Serif Display + Inter. Show TWO phone frames with the top bar (menu icon, centered title, sun icon for the theme, bell) and the floating bottom nav (dark translucent, center button filled blush).

FRAME A — ANÁLISES (bottom nav: Análises active):
1. Headline "Análises".
2. Stacked full-width cards: "TENDÊNCIA DE FATURAMENTO — Últimos 7 dias" line chart (blush line, soft fill); "VENDAS POR CATEGORIA — Pedidos desta semana" with the donut centered on top ("590 PEDIDOS" in the middle) and the legend stacked below it: Quentes 260, Gelados 232, Comidas 60, Doces 38; "FATURAMENTO MENSAL — Primeiro semestre" bars Jan-Jun (last bar blush); quote card "LEMBRETE DO DIA" with a clay open-quote mark and serif text "O cliente não lembra do pedido. Lembra de como foi atendido."

FRAME B — AJUSTES (reached from the drawer; no bottom-nav item active):
1. Headline "Ajustes". Cards stacked in one column:
- "PERFIL": avatar "JD", "João Dias", "joao@imajicoffee.com", pill "GERENTE", outline pill "EDITAR PERFIL".
- "PREFERÊNCIAS": "Tema escuro — Também segue o sistema na primeira visita" (ON), "Notificações push — Novos pedidos e alertas" (on), "Som de novo pedido — Toca um aviso na barra" (off), "Imprimir comanda — Ao receber cada pedido" (on).
- "LOJA": "Imaji Coffee Co.", "Rua das Flores, 123 · São Paulo", ghost button "Sair da conta" in #F08A9A.
```
