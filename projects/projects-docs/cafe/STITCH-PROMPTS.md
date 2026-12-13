# Imaji Coffee — Prompts Stitch

Prompts em inglês para o Google Stitch, gerados a partir dos protótipos v3 [imaji-customer-app.html](prototipo/imaji-customer-app.html) e [imaji-dashboard.html](prototipo/imaji-dashboard.html) (cores, fontes, componentes, telas e dados reais). A cafeteria "Imaji Coffee Co." é fictícia.

**Como usar:** cole primeiro o **Design System** (abaixo) em um projeto novo do Stitch; depois gere uma tela por vez colando o prompt da tela. Os prompts 1 a 7 são do app do cliente (mobile); os 8 a 13, do painel da loja (desktop, com versão mobile no 13). Cada prompt de tela repete o essencial do estilo para funcionar isolado.

---

## Design System (colar primeiro)

```
Create a design system for "Imaji Coffee", a specialty coffee shop product with two surfaces:
1) a mobile web app for the customer at the table: they scan the table QR code, browse the menu, send as many orders as they want straight to the coffee bar, call the waiter, follow each order and close the tab from the phone (no login required; logging in only collects loyalty points);
2) a responsive web dashboard for the store manager and cashier: live order queue, point of sale, menu availability, customers, analytics and settings.
Customer app: portrait 375x812, content column max 430px. Dashboard: desktop 1440x900 with a left sidebar; below 900px the sidebar becomes a drawer and a bottom nav appears.

LOOK & FEEL: calm, editorial and warm, like a natural-products e-commerce or a boutique café menu. Deep petrol green, blush rose and terracotta, with an elegant serif for headlines. Light, airy cards with soft layered shadows, generous whitespace, product photos on soft rose backdrops, small uppercase letter-spaced labels. Decorative motif: soft wavy "hill" lines in rose tones at the bottom of hero areas and image tiles, and a thin circular ring (with a dashed inner ring) behind hero icons. Springy, gentle motion. Has a light theme (default) and a dark theme. No neon, no glassmorphism, no harsh outlines.

COLORS — LIGHT
- Background #FAF6F3 (warm off-white) with a subtle radial white glow at the top; cards #FFFFFF; hairline borders #EFE5E0 / #E2D3CC.
- Text (ink) #0F3F45; secondary text #46666A; muted #86999A; faint/placeholder #BACACA.
- Primary accent: petrol #0F4C55 (buttons, active chips, prices, progress), lighter petrol #1F6670 for gradients and outlines. Primary buttons use a 135deg gradient #1F6670 -> #0F4C55 with white text.
- Hero surfaces (splash art, dashboard login art, sidebar): #0F4C55.
- Blush #F8DFD6 (promo strip, active sidebar item, image tile backdrops); soft accent #FBE7E0 (active chip bg, pressed states); rose #F1C7B9; product tile gradient #F8DFD6 -> #FBEAE4 -> #F6D6CB.
- Terracotta / clay #B9694F (stars, favorite hearts, italic highlight word in headlines, badges); warm tan #C98A73.
- Semantic: success #2E8B6A on #E3F2EC; warning / in progress #B9792A on #FBF0DF; error / cancelled #C2475A on #FBE8EB.
COLORS — DARK
- Background #0A2A2F; cards #103840; borders #1D4A51; ink #F6ECE7; secondary #C6D6D4; muted #8FAAAA.
- Accent becomes blush #F2C3B3 with dark text #0A2A2F on it; hero #0D343A; blush surfaces #16454C; clay #E9A28A; success #5CCB9E, warning #E9B467, error #F08A9A.

TYPOGRAPHY
- Headlines: DM Serif Display, UPPERCASE, line-height 1.14, slight letter-spacing; the last word or two is highlighted in the accent color or in terracotta italic (e.g. "O QUE VAMOS TOMAR HOJE?" with "HOJE?" highlighted). Sizes: splash 34px, screen headlines 26-30px, card titles 18-20px.
- UI: Inter. Body 14px; meta 12px. Labels: 10.5px, weight 600, uppercase, letter-spacing 0.16em, secondary color. Top bar titles: 12.5px uppercase, letter-spacing 0.2em, with the table number in accent ("MESA 07").
- Numbers and prices: Inter semibold with tabular figures. Currency "R$ 6,50" (Brazilian format, comma decimals).
- Decorative open-quote mark (") in Georgia 30px, light petrol, above quotes.

SHAPE & ELEVATION
- Radii: cards 22px (dashboard cards 18px), image tiles 16px, inputs 14px, icon buttons 14px, chips 17px (full pill), primary buttons full pill 30px.
- Shadow: soft and layered — 0 14px 30px -16px rgba(15,63,69,.28) plus 0 2px 6px rgba(15,63,69,.05). Primary buttons get a petrol glow 0 12px 28px -8px rgba(15,76,85,.25).
- Spacing: 20px side margins on mobile, 12-16px between cards, 26px above section labels.

COMPONENTS
- Pill button (56px tall): uppercase letter-spaced label on the left and a 40px round icon circle on the right (arrow/chevron). Filled variant: petrol gradient, white text, translucent white icon circle. Outline variant: 1.5px #1F6670 border, petrol text, translucent white fill, petrol icon circle with white icon.
- Round add button: 32px petrol circle with a white "+".
- Category chips: uppercase 10.5px, letter-spaced, 34px tall pills; inactive transparent with secondary text, active filled #FBE7E0 with petrol text.
- Product card: rose gradient tile with the product photo (square, 16px radius), a white 32px circular heart button in terracotta at the top-right, name below and price in petrol; quantity badge (small petrol pill) when the item is in the order.
- Segmented selectors (size P/M/G, sugar level): equal cells with a thin border; active cell filled petrol with white text.
- Stepper: "−  1  +" in a rounded pill with thin border.
- Status badges (small rounded pills): Recebido (petrol on #FBE7E0), Em preparo (#B9792A on #FBF0DF), Concluído/Entregue (#2E8B6A on #E3F2EC), Cancelado (#C2475A on #FBE8EB).
- Progress ring: thin rose track with a petrol arc and the percentage in the center.
- Toggles: pill switch, petrol when on.
- Toast: dark petrol pill at the bottom with a check icon and white text.
- Icons: outline, 1.6px stroke, round caps and joins, 20px (cup, iced drink, croissant, cake, bag, receipt, heart, star, clock, flame, bell, user, home, search).
- Customer bottom nav: white floating bar with 5 items (Início, Favoritos, a raised 64px white circular bag button in the center with a petrol glow and a count badge, Comanda, Perfil); active item in petrol.
- Dashboard sidebar: petrol #0F4C55 panel with 22px radius, brand at top, uppercase "MENU PRINCIPAL" label, items with icon + label + chevron; active item filled blush #F8DFD6 with petrol text and a small blush bar on the left edge.
- Charts: line in petrol with a soft fill, bars in rose #F1C7B9 with the last bar petrol, donut in #0F4C55 / #3E7F86 / #C98A73 / #F1C7B9; dark tooltip with tan title.

LOGO / BRAND MARK: rounded-square app icon (22% radius) filled petrol #0F4C55 with a soft aqua wave (#16626C) across the bottom fifth; centered, a blush rose (#F2C3B3) coffee bean tilted ~28 degrees with a petrol curved slit. Wordmark: "IMAJI" in DM Serif Display uppercase with "COFFEE CO." in small letter-spaced Inter below. In the customer app the brand line reads "Imaji Coffee" with "Coffee" in the accent.

Language: all UI text in Brazilian Portuguese. Currency in BRL (R$ 6,50).

Tone: serene, welcoming and premium-but-simple — "each cup is a small daily ritual", never loud or salesy.
```

---

## 1. Abertura e entrar (app do cliente)

```
Design the WELCOME and LOGIN screens of "Imaji Coffee", the customer table-ordering app (mobile 375x812, Brazilian Portuguese UI), following the Imaji design system: warm off-white #FAF6F3, petrol #0F4C55 accent, blush #F8DFD6 and terracotta #B9694F, DM Serif Display uppercase headlines with the last word highlighted, Inter UI, uppercase letter-spaced labels, pill buttons with a round icon circle on the right, soft layered shadows. Show TWO phone frames side by side.

FRAME A — WELCOME: no bottom nav.
1. Top 46% is an illustration area: soft rose wavy "hill" layers rising from the bottom (#EFC9BC and #E8BBAA), a thin 230px circular ring with a dashed inner ring, and a large outline coffee cup icon (petrol, thin 1.1px stroke, soft drop shadow) floating in the center of the ring. A small round theme-toggle icon button (moon) at the top-right. The art fades into the background at the bottom.
2. Below, left-aligned with 26px margins: a petrol Georgia open-quote mark, then the headline "CADA XÍCARA É UM PEQUENO RITUAL DIÁRIO." (DM Serif Display 34px, 3 lines, "DIÁRIO." in petrol accent).
3. Signature line, small uppercase muted letter-spaced: "— MESA 07 · IMAJI COFFEE CO."
4. Pinned at the bottom: outline pill button "VER CARDÁPIO" with a petrol circle and chevron.

FRAME B — LOGIN (optional, step 1 of 2):
1. Top bar: back chevron, centered "ENTRAR" (uppercase, letter-spaced).
2. A rose gradient tile (16px radius, ~180px tall) with the wavy hills, the thin ring and the coffee-bean brand mark in petrol.
3. Headline "ENTRE E JUNTE PONTOS." ("JUNTE PONTOS." highlighted) and a secondary line "A cada 10 cafés, um é por nossa conta. Seus favoritos e pedidos ficam salvos."
4. Label "CELULAR"; input with a bold "+55" prefix and value "(11) 98765-4321"; hint below "Enviaremos um código por SMS."
5. Filled pill button "RECEBER CÓDIGO" with arrow circle.
6. Centered small "OU" divider, then outline pill "CONTINUAR SEM CONTA".
7. Tiny muted footer "Ao entrar, você concorda com os Termos de uso e a Política de privacidade."
Optionally show the code step as an inset: headline "DIGITE O CÓDIGO.", "Enviamos 4 dígitos para +55 (11) 98765-4321.", four large square OTP boxes, a muted "Reenviar em 0:28" link and the filled pill "ENTRAR".
```

---

## 2. Início / cardápio

```
Design the HOME / MENU screen of "Imaji Coffee" customer app (mobile 375x812, Brazilian Portuguese UI), Imaji design system: off-white #FAF6F3 with a soft white glow at the top, white 22px cards with soft layered shadows, petrol #0F4C55 accent, blush and terracotta, DM Serif Display uppercase headlines with a highlighted last word, Inter UI, uppercase letter-spaced labels, outline icons 1.6px.

Top to bottom:
1. Promo strip (38px, blush #F8DFD6, uppercase 10px letter-spaced): "ATENDIMENTO NA MESA 07" and a small outlined pill button "Chamar atendente".
2. Top bar: menu icon button (left), centered "MESA 07" with "07" in petrol, bag icon button (right) with a small petrol count badge "2".
3. Greeting label "BOA TARDE ✦ MESA 07" (muted), then headline "O QUE VAMOS TOMAR HOJE?" ("HOJE?" in petrol), 2 lines.
4. Search field (white, 14px radius, search icon): placeholder "Buscar no cardápio".
5. Horizontal category chips: TODOS (active, #FBE7E0 bg, petrol text), QUENTES, GELADOS, COMIDAS, DOCES.
6. Featured card "DESTAQUE DO DIA": white card with a square photo tile of a caramel macchiato on a rose backdrop on the left; on the right the label, product name "CARAMEL MACCHIATO" in DM Serif Display, meta row with icons "★ 4.9 · 3 min · 210 kcal", price "R$ 6,50" in petrol and a round petrol "+" button.
7. Section row: label "MAIS PEDIDOS" and muted "ESTA SEMANA"; horizontal rail of compact cards (photo tile, name, "3 min ★ 4.9", price, round "+"): Caramel Macchiato R$ 6,50, Matcha Latte R$ 5,80, Cold Brew R$ 4,50, Espresso Tonic R$ 4,90, Croissant R$ 3,80, Choco Lava Cake R$ 6,00.
8. Section row: label "CARDÁPIO" and muted "12 ITENS"; 2-column grid of product cards (square photo tile on rose backdrop, white circular terracotta heart at top-right, name and price below): Caramel Macchiato R$ 6,50 (favorited), Flat White R$ 5,00, Matcha Latte R$ 5,80 (favorited), Cappuccino R$ 4,80, Cold Brew R$ 4,50, Vanilla Frappé R$ 6,20. One card shows a small petrol quantity badge "1".
9. Floating "view order" bar above the nav: dark petrol pill with a count "2", "Ver pedido · Mesa 07", total "R$ 11,30" and an arrow circle.
10. Bottom nav: Início (active, petrol), Favoritos, raised white circular bag button in the center with badge "2", Comanda (receipt), Perfil.
Empty search state inline: "Nada encontrado para “mocha”."
```

---

## 3. Detalhe do item

```
Design the PRODUCT DETAIL screen of "Imaji Coffee" customer app (mobile 375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, petrol #0F4C55, blush, terracotta #B9694F, DM Serif Display uppercase headlines, Inter, pill buttons, soft shadows).

1. Top bar: back chevron, centered "DETALHES", heart icon button (filled terracotta when favorited).
2. Hero tile (full width minus margins, 16px radius, ~300px): rose gradient backdrop with wavy hills and a soft oval pedestal, product photo of a caramel macchiato; small pill at the top-left "★ POPULAR".
3. Header row: name "CARAMEL MACCHIATO" (DM Serif Display 28px) and price "R$ 6,50" in petrol on the right.
4. Tags row (small pills with icons): "3 min", "210 kcal", "4.9".
5. Description: "Espresso, leite vaporizado e calda de caramelo" (secondary text).
6. Option "TAMANHO": 3 segmented cells — P "240 ml" "− R$ 1,00"; M "350 ml" "padrão" (active, petrol fill, white text); G "470 ml" "+ R$ 1,50".
7. Option "LEITE": chips Integral (active), Desnatado, Aveia "+ R$ 1,50", Sem leite.
8. Option "AÇÚCAR": 4 segmented cells each with 0-3 small dots above the label: Sem, Pouco, Normal (active), Extra.
9. Label "OBSERVAÇÕES" and a textarea with placeholder "Ex.: sem canela, bem quente…".
10. Sticky bottom action bar (white with soft top shadow): stepper "−  1  +" on the left and a filled pill "ADICIONAR · R$ 6,50" with a bag icon circle on the right.
Note: food and sweets (e.g. Croissant) show no size/milk/sugar options, only observations and quantity.
```

---

## 4. Novo pedido

```
Design the NEW ORDER (cart) screen of "Imaji Coffee" customer app (mobile 375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 22px cards with soft layered shadows, petrol #0F4C55, blush, terracotta, DM Serif Display, Inter, uppercase labels, pill buttons). The order is sent straight to the coffee bar and added to the table tab; payment only happens when closing the tab.

1. Top bar: back chevron, centered "NOVO PEDIDO", trash icon button "Limpar pedido".
2. Section row: label "ITENS" and muted "MESA 07".
3. Line cards (white card, small square photo tile on the left, info in the middle, small stepper on the right):
   - "Caramel Macchiato", options line "M · 350 ml · Integral · Açúcar normal", note in italic quotes "“bem quente”", price "R$ 6,50", qty 1.
   - "Cold Brew", "G · 470 ml · Sem açúcar", price "R$ 6,00", qty 1.
   - "Croissant", price "R$ 7,60", qty 2.
4. Label "OBSERVAÇÃO GERAL" and a textarea "Algo que a barra precisa saber?".
5. Summary card: "Este pedido · 4 itens  R$ 20,10"; "Já na comanda  R$ 11,30"; bold total row "Comanda da mesa  R$ 31,40"; hint with a receipt icon "Vai direto para a barra e entra na comanda da Mesa 07. Você paga só ao fechar a conta."
6. Sticky bottom: filled pill "ENVIAR PARA A BARRA · R$ 20,10" with an arrow circle.
Also show a small second frame with the EMPTY state: centered bag icon in a rose circle, title "Pedido vazio", text "Escolha algo do cardápio. A gente prepara e leva até a mesa." and an outline pill "VER CARDÁPIO".
```

---

## 5. Comanda da mesa

```
Design the TABLE TAB / ORDER TRACKING screen of "Imaji Coffee" customer app (mobile 375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 22px cards, petrol #0F4C55, blush, terracotta, DM Serif Display uppercase with highlighted words, Inter, uppercase labels, pill buttons, status badges).

1. Top bar: centered "COMANDA · MESA 07" ("07" petrol), bell icon on the right.
2. Top card: on the left a 124px progress ring (rose track, petrol arc at 50%) with "50%" and tiny "CONCLUÍDO" inside; on the right a 4-row legend with small petrol dots of decreasing opacity: "Pedido #4827", "Previsão ~4 min", "Itens 4", "Enviado 15:42".
3. Headline "PREPARANDO SEU CAFÉ" ("SEU CAFÉ" highlighted) and secondary line "O barista está trabalhando nele agora."
4. Step track card: 4 steps connected by a line partially filled in petrol — 1 Recebido (done, check), 2 Preparando (current, petrol ring), 3 Finalizando, 4 Pronto.
5. Section row: label "PEDIDOS DA MESA" and muted "2 PEDIDOS". Card listing rounds, newest first:
   - "Pedido #4827 · 15:42", small line "1× Caramel Macchiato (M · 350 ml · Integral · Açúcar normal) · 1× Cold Brew (G · 470 ml · Sem açúcar) · 2× Croissant", right side "R$ 20,10" and badge "Preparando" (warning colors).
   - "Pedido #3519 · 15:10", "1× Matcha Latte · 1× Iced Matcha", "R$ 11,30" and badge "Entregue" (success colors).
6. Summary card: "Consumo · 2 pedidos  R$ 31,40"; row "Taxa de serviço (10%)" with muted "Opcional" and an ON toggle; "Serviço  R$ 3,14"; bold "Total da mesa  R$ 34,54"; row "Dividir por" with a stepper "2" and bold "R$ 17,27 cada".
7. Two pill buttons side by side: outline "PEDIR MAIS" (+ icon) and filled "FECHAR CONTA" (receipt icon).
8. Bottom nav with "Comanda" active and a small petrol dot on its icon.
Toast example at the bottom: "Pedido #4827 a caminho da mesa".
```

---

## 6. Fechar conta

```
Design the CLOSE THE TAB screens of "Imaji Coffee" customer app (mobile 375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 22px cards, petrol #0F4C55, blush, terracotta, DM Serif Display, Inter, uppercase labels, pill buttons). Show TWO phone frames.

FRAME A — CHOOSE PAYMENT:
1. Top bar: back chevron, centered "FECHAR CONTA".
2. Headline "SUA CONTA, MESA 07." ("MESA 07." highlighted); secondary "Confira o consumo, divida se quiser e escolha como pagar."
3. Item card: rows with quantity, name, options in small muted text and price on the right: "1× Caramel Macchiato (M · 350 ml · Integral) R$ 6,50", "1× Cold Brew (G · 470 ml) R$ 6,00", "2× Croissant R$ 7,60", "1× Matcha Latte R$ 5,80", "1× Iced Matcha R$ 5,50".
4. Summary card: "Consumo · 2 pedidos R$ 31,40", "Taxa de serviço (10%) · Opcional" toggle ON, "Serviço R$ 3,14", bold "Total da mesa R$ 34,54", "Dividir por" stepper 1 with "1 pessoa".
5. Warning hint (clock icon, warning color): "1 pedido ainda está em preparo. Você pode pedir a conta mesmo assim."
6. Label "COMO VAI PAGAR?" and three selectable cards (icon tile, title, subtitle, round radio on the right): "Pix — Código gerado aqui no app" (selected, petrol border and check), "Cartão na mesa — O atendente leva a maquininha", "Pagar no caixa — Dinheiro ou cartão, na saída".
7. Filled pill "PEDIR A CONTA · R$ 34,54".

FRAME B — TAB REQUESTED (Pix):
1. Centered card: petrol circle with a white check, headline "CONTA PEDIDA." ("PEDIDA." highlighted), text "Use o código abaixo no app do seu banco. O atendente confirma na mesa."
2. Amount block: muted "Total da mesa" and big "R$ 34,54".
3. Pix box: a monospace copy-paste code truncated with ellipsis on a soft rose background and a small petrol button "Copiar código".
4. Same summary card below.
5. Buttons stacked: outline "TROCAR PAGAMENTO" (chevron-left) and filled "PAGAMENTO FEITO · ENCERRAR" (check).
```

---

## 7. Favoritos e perfil

```
Design the FAVORITES and PROFILE screens of "Imaji Coffee" customer app (mobile 375x812, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 22px cards, petrol #0F4C55, blush #F8DFD6, terracotta #B9694F, DM Serif Display uppercase, Inter, uppercase labels). Show TWO phone frames.

FRAME A — FAVORITES:
1. Top bar: back chevron, centered "FAVORITOS".
2. Section row: label "SEUS PREFERIDOS" and muted "2 ITENS".
3. 2-column grid of product cards with filled terracotta hearts: Caramel Macchiato R$ 6,50, Matcha Latte R$ 5,80.
4. Floating "Ver pedido" bar and bottom nav with "Favoritos" active.
Include a small empty state inset: heart icon in a rose circle, "Nada salvo ainda", "Toque no coração de um item para guardá-lo aqui.", outline pill "EXPLORAR CARDÁPIO".

FRAME B — PROFILE:
1. Top bar: back chevron, centered "MEU PERFIL", bell with a small petrol dot.
2. Centered: large circular avatar (petrol gradient ring, initials "MC"), name "Mariana" (DM Serif Display), tagline "CAFÉ • CALMA • CONSTÂNCIA." (uppercase letter-spaced muted), small petrol pill "NÍVEL 12".
3. Three stat columns: "Visitas 24", "Pedidos 58", "Pontos 1.240" (labels small muted, numbers large tabular).
4. Loyalty card "CARTÃO FIDELIDADE": a row of 10 round stamps, 7 filled petrol with a coffee cup, 3 empty dashed; text "Faltam 3 cafés para o próximo por nossa conta."
5. Menu list card (rows with outline icon, label, chevron, hairline dividers): Cardápio (active, petrol), Comanda da mesa, Favoritos, Pagamentos, Cupons, Configurações, "Tema escuro" with a toggle, "Sair da conta".
6. Bottom nav with "Perfil" active.
```

---

## 8. Painel — entrar

```
Design the LOGIN page of the "Imaji Coffee" store dashboard (desktop 1440x900, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, petrol #0F4C55 hero, blush #F8DFD6, terracotta, DM Serif Display uppercase headlines with highlighted last word, Inter, uppercase letter-spaced labels, pill buttons, soft shadows).

Two-column layout:
LEFT (about 55%, petrol #0F4C55 panel with 26px radius and 16px outer margin): small uppercase tag at the top-left "IMAJI · CAFÉ DE ESPECIALIDADE" in blush; a theme toggle icon top-right; layered rose wavy hills rising from the bottom; a thin circular ring with a dashed inner ring; a large blush coffee-bean "crystal" mark floating in the ring. Bottom-left quote: open-quote mark, "TODA GRANDE MANHÃ COMEÇA NO BALCÃO." (white, "BALCÃO." in blush) and "— IMAJI COFFEE CO." small.
RIGHT (form, max 400px, vertically centered):
1. Brand: petrol rounded-square with the bean mark, "IMAJI" in serif and "COFFEE CO." small letter-spaced.
2. Label "PAINEL DA LOJA"; headline "BOM TE VER DE NOVO." ("DE NOVO." highlighted); secondary "Entre para acompanhar a fila, vender no balcão e ver os números do dia."
3. Role segmented control with icons: "Gerente" (active) | "Caixa".
4. Field "E-mail" (mail icon) placeholder "voce@imajicoffee.com"; field "Senha" (lock icon, eye toggle) placeholder "Mínimo de 6 caracteres". Show an inline error state below the password in #C2475A: "A senha precisa ter pelo menos 6 caracteres."
5. Row: checkbox "Lembrar de mim" (checked) and link "Esqueci a senha".
6. Filled pill "ENTRAR" full width.
7. Muted footer: "Rua das Flores, 123 · São Paulo".
```

---

## 9. Painel — visão do dia

```
Design the DASHBOARD HOME of the "Imaji Coffee" store dashboard (desktop 1440x900, Brazilian Portuguese UI), Imaji design system (off-white #FAF6F3, white 18px cards with soft layered shadows, petrol #0F4C55, blush #F8DFD6, terracotta, DM Serif Display uppercase, Inter with tabular numbers, uppercase letter-spaced labels, status badges).

SIDEBAR (260px, petrol #0F4C55 panel, 22px radius, floating with margin): brand "IMAJI / COFFEE CO." with the bean mark; label "MENU PRINCIPAL"; items with icon and chevron: Painel (active: blush fill, petrol text, blush bar on the left), PDV, Pedidos (count badge "3"), Cardápio, Clientes, Análises, Ajustes. At the bottom: "META DO DIA" mini card "R$ 936 de R$ 1.200" with a 78% bar, and the user row: avatar "JD", "João Dias", "Gerente da loja", logout icon.

TOP BAR: headline "BOA TARDE, JOÃO." ("JOÃO." highlighted) with muted date "Domingo, 13 de dezembro"; search "Buscar pedido ou cliente"; theme and bell icon buttons; filled pill "NOVA VENDA +".

CONTENT:
Row 1 (3 cards):
- "META DO DIA" with link "Detalhes": progress ring 78% "ATINGIDO" and a legend "Faturamento R$ 936,40", "Meta R$ 1.200", "Faltam R$ 263,60".
- "FILA AGORA" with link "Ver tudo": 3 queue rows, each with a round checkbox, "#4821 · Mesa 07", "Caramel Macchiato", customer "Mariana Costa", "2 min" and badge Recebido; "#4820 · Mesa 03 · Cold Brew + Croissant · Lucas Ferreira · 5 min" Em preparo; "#4819 · Mesa 12 · Matcha Latte · Sofia Almeida · 9 min" Em preparo.
- "SEQUÊNCIA" card with rose wavy hills: big serif "24", "DIAS NA META", "Recorde da loja: 31 dias." and the bean mark.
Row 2 (4 stat cards, label + small icon tile + big value + delta): Faturamento "R$ 936,40" "▲ 12,4% vs ontem"; Pedidos "72" "▲ 8 vs ontem"; Ticket médio "R$ 13,00" "▲ 1,2% vs ontem"; Cancelados "4" "▼ 2 vs ontem" (green, since fewer is better).
Row 3 (2 cards): "FATURAMENTO" line chart (petrol line with soft fill, white points) with segmented "Dia | Semana | Mês"; "PEDIDOS POR SEMANA — Últimas 4 semanas" bar chart (rose bars, last bar petrol).
Row 4 (2 cards): "PEDIDOS RECENTES" table (Pedido, Cliente, Mesa, Item, Status badge, Total) with the 5 latest orders; "MAIS VENDIDOS — Esta semana" ranked list with thin progress bars: Caramel Macchiato 142 pedidos R$ 923,00; Matcha Latte 118 R$ 684,40; Cold Brew 97 R$ 436,50; Espresso Tonic 74 R$ 362,60; Vanilla Frappé 61 R$ 378,20; footer mini stats "Preparo médio 4,2 min" and "Satisfação 96%".
```

---

## 10. Painel — PDV

```
Design the POINT OF SALE page of the "Imaji Coffee" store dashboard (desktop 1440x900, Brazilian Portuguese UI), same Imaji design system and the same petrol sidebar (active item: PDV; user "Caixa").

Layout: product area on the left, ticket card on the right (~380px).
LEFT:
1. Search "Buscar produto" and category chips TODOS (active), QUENTES, GELADOS, COMIDAS, DOCES.
2. Grid of product tiles (4 columns): rose gradient photo tile, name, price in petrol: Caramel Macchiato R$ 6,50, Flat White R$ 5,00, Matcha Latte R$ 5,80, Cappuccino R$ 4,80, Cold Brew R$ 4,50, Vanilla Frappé R$ 6,20, Espresso Tonic R$ 4,90 (DISABLED: greyed with a small "Esgotado" badge), Iced Matcha R$ 5,50, Croissant R$ 3,80, Avocado Toast R$ 8,50 (Esgotado), Banana Bread R$ 4,20, Choco Lava Cake R$ 6,00. Tiles in the ticket show a petrol quantity badge.
RIGHT — TICKET card:
1. Header: label "VENDA #4822" (number in petrol), muted "Operador: Caixa", trash icon.
2. Segmented mode: "Balcão" | "Mesa" (active) | "Viagem".
3. Input "Nome do cliente (opcional)" and a table select "Mesa 05".
4. Lines with mini stepper: "2× Cappuccino R$ 9,60", "1× Croissant R$ 3,80".
5. Summary: Subtotal R$ 13,40; "Taxa de mesa R$ 1,00"; bold Total R$ 14,40.
6. Payment grid (2x2 selectable tiles with icons): Pix, Crédito, Débito, Dinheiro (selected).
7. Cash row: "Recebido" input "20,00" and bold "Troco R$ 5,60" in success green. Error variant: "Faltam R$ 4,40" in #C2475A and the finish button disabled.
8. Filled pill "FINALIZAR VENDA" with check.
Also show the success modal over a dim scrim: petrol check circle, "VENDA #4822" (serif), text "Enviada para a fila · Mesa 05 · Dinheiro", filled pill "PRÓXIMA VENDA +".
```

---

## 11. Painel — pedidos

```
Design the ORDERS page of the "Imaji Coffee" store dashboard (desktop 1440x900, Brazilian Portuguese UI), same Imaji design system and petrol sidebar (active item: Pedidos with count "3").

1. Page head: headline "PEDIDOS DE HOJE" ("DE HOJE" highlighted) and filter chips with counts: Todos 8 (active), Recebido 1, Em preparo 2, Concluído 4, Cancelado 1.
2. One white card with a table (sticky header, uppercase letter-spaced column labels, hairline row dividers, hover row #FDF8F6): Pedido, Cliente, Mesa, Itens, Status, Há, Total, and an unlabeled action column.
Rows:
#4821 · Mariana Costa · 07 · Caramel Macchiato · Recebido · 2 min · R$ 6,50 · action (chevron, tooltip "Iniciar preparo")
#4820 · Lucas Ferreira · 03 · Cold Brew + Croissant · Em preparo · 5 min · R$ 8,30 · action (check, tooltip "Concluir")
#4819 · Sofia Almeida · 12 · Matcha Latte · Em preparo · 9 min · R$ 5,80 · action (check, "Concluir")
#4818 · Rafael Souza · 05 · Espresso Tonic · Concluído · 18 min · R$ 4,90
#4817 · Ana Lima · 09 · Vanilla Frappé · Cancelado · 25 min · R$ 6,20
#4816 · Pedro Nunes · 02 · Cold Brew · Concluído · 31 min · R$ 4,50
#4815 · Juliana Melo · 07 · Caramel Macchiato · Concluído · 40 min · R$ 6,50
#4814 · Carlos Rocha · 11 · Espresso Tonic ×2 · Concluído · 48 min · R$ 9,80
Action buttons are small 32px round icon buttons in petrol (chevron = start preparing, check = done); finished and cancelled rows have none. Status badges: Recebido petrol on #FBE7E0, Em preparo #B9792A on #FBF0DF, Concluído #2E8B6A on #E3F2EC, Cancelado #C2475A on #FBE8EB.
Empty filter state inside the card: "Nenhum pedido encontrado".
```

---

## 12. Painel — cardápio e clientes

```
Design two pages of the "Imaji Coffee" store dashboard (desktop 1440x900, Brazilian Portuguese UI), same Imaji design system and petrol sidebar. Show TWO desktop frames.

FRAME A — MENU (sidebar active: Cardápio):
1. Page head: headline "CARDÁPIO", muted "10 de 12 itens disponíveis no app", category chips TODOS (active), QUENTES, GELADOS, COMIDAS, DOCES.
2. Grid of menu cards (4 columns): rose photo tile, name, line "Quentes · Disponível" (category · availability), price in petrol and an availability toggle. Items: Caramel Macchiato R$ 6,50, Flat White R$ 5,00, Matcha Latte R$ 5,80, Cappuccino R$ 4,80, Cold Brew R$ 4,50, Vanilla Frappé R$ 6,20, Espresso Tonic R$ 4,90 (OFF: card faded, line "Gelados · Esgotado", toggle off), Iced Matcha R$ 5,50, Croissant R$ 3,80, Avocado Toast R$ 8,50 (OFF), Banana Bread R$ 4,20, Choco Lava Cake R$ 6,00.

FRAME B — CUSTOMERS (sidebar active: Clientes):
1. Page head: headline "CLIENTES FIÉIS" ("FIÉIS" highlighted).
2. Grid of horizontal customer cards: circular avatar with initials, name with a small "VIP" pill for 20+ visits, muted line "31 visitas · último pedido há 9 min", and on the right the amount "R$ 180,40" over a tiny label "GASTO TOTAL". Customers: Sofia Almeida 31 visitas R$ 180,40 9 min (VIP); Pedro Nunes 27 R$ 121,50 31 min (VIP); Mariana Costa 24 R$ 156,00 2 min (VIP); Lucas Ferreira 18 R$ 220,50 5 min; Juliana Melo 15 R$ 97,50 40 min; Rafael Souza 12 R$ 58,80 18 min; Ana Lima 9 R$ 55,80 25 min.
```

---

## 13. Painel — análises, ajustes e versão mobile

```
Design three views of the "Imaji Coffee" store dashboard (Brazilian Portuguese UI), same Imaji design system (off-white #FAF6F3, white 18px cards, petrol #0F4C55, blush #F8DFD6, terracotta, DM Serif Display, Inter).

FRAME A — ANALYTICS (desktop 1440x900, sidebar active: Análises):
1. Headline "ANÁLISES".
2. Row: "TENDÊNCIA DE FATURAMENTO — Últimos 7 dias" line chart (petrol line, soft gradient fill, white points); "VENDAS POR CATEGORIA — Pedidos desta semana" donut with "590 PEDIDOS" in the center and legend Quentes 260 (#0F4C55), Gelados 232 (#3E7F86), Comidas 60 (#C98A73), Doces 38 (#F1C7B9).
3. Row: "FATURAMENTO MENSAL — Primeiro semestre" bar chart Jan-Jun (rose bars, June in petrol); quote card "LEMBRETE DO DIA" with a large open-quote mark and serif text "O cliente não lembra do pedido. Lembra de como foi atendido."
Tooltips: dark pill with tan title.

FRAME B — SETTINGS (desktop, sidebar active: Ajustes):
1. Headline "AJUSTES". Three cards in a row:
- "PERFIL": avatar "JD", "João Dias", "joao@imajicoffee.com", petrol pill "GERENTE", outline pill "EDITAR PERFIL".
- "PREFERÊNCIAS": toggle rows with title and muted subtitle: "Tema escuro — Também segue o sistema na primeira visita" (off), "Notificações push — Novos pedidos e alertas" (on), "Som de novo pedido — Toca um aviso na barra" (off), "Imprimir comanda — Ao receber cada pedido" (on).
- "LOJA": "Imaji Coffee Co.", "Rua das Flores, 123 · São Paulo", ghost button "Sair da conta" in #C2475A.

FRAME C — DASHBOARD ON MOBILE (375x812): no sidebar; top bar with a menu (drawer) icon, centered "PAINEL", bell; stacked cards: Meta do dia ring 78%, Fila agora (3 rows with checkboxes and badges), 2x2 stat cards. Bottom nav with 5 icons: Pedidos, Cardápio, a raised center button with the bean mark (Painel, active), PDV, Análises. Show the dark theme on this frame: background #0A2A2F, cards #103840, text #F6ECE7, accent blush #F2C3B3.
```
