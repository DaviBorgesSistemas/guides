# Imaji Coffee — Protótipos de pedido e dashboard

> Dois protótipos HTML estáticos, de arquivo único, para uma cafeteria fictícia chamada "Imaji Coffee Co.": um app de pedido para o cliente na mesa (`imaji-customer-app.html`) e um painel administrativo (`imaji-dashboard.html`). Estado: **protótipo visual / front-end sem backend**; dados são fixos no JavaScript e os dois arquivos não se comunicam.

---

## 1. Visão geral e objetivo

- **Problema/proposta (inferido a partir das telas):** o cliente faz o pedido pelo celular, na mesa (a tela mostra "Mesa 07"), acompanha o andamento, e a gerência acompanha vendas, pedidos, cardápio e clientes num dashboard.
- **Público:** clientes da cafeteria (app) e gerente da loja (dashboard; o usuário exibido é "João Dias, Store Manager").
- Não há texto de requisitos nem README: tudo abaixo foi extraído do código dos dois HTMLs.

## 2. Conteúdo da pasta

| Arquivo | Tipo | Para que serve |
|---|---|---|
| `imaji-customer-app.html` | HTML + CSS + JS inline (~34 KB, 638 linhas) | App mobile do cliente: splash, cardápio, detalhe do item, carrinho e confirmação com progresso do pedido. |
| `imaji-dashboard.html` | HTML + CSS + JS inline (~44 KB, 800 linhas) | Dashboard responsivo da gerência: visão geral, pedidos, cardápio, clientes, analytics e configurações. |

Não há README, imagens nem arquivos separados de CSS/JS.

## 3. Funcionalidades, telas e fluxos

### 3.1 App do cliente (`imaji-customer-app.html`)

Tela única com várias "telas" alternadas por classe CSS `.screen.active` (função `show(id)`).

| Tela | Comportamento |
|---|---|
| Splash | Logo de café, título "Imaji" e subtítulo "Coffee Co."; barra de carregamento animada (+4% a cada 40 ms) e, ao completar, vai para a Home. |
| Home | Saudação "Bom dia!" e "O que vamos tomar hoje?"; botão de carrinho com badge de quantidade; pílula "Mesa 07" (fixa no código); carrossel "Mais Pedidos" (itens com `popular:true`); filtros de categoria (All, Hot, Cold, Food, Sweets); grade de 2 colunas do cardápio. Cada card mostra emoji, nome, descrição truncada em 46 caracteres, preço e botão "+" de adição rápida; um badge mostra a quantidade já no carrinho. |
| Carrinho flutuante | Botão fixo "Ver Carrinho" com contagem e total, visível quando há itens. |
| Detalhe do item | Bottom sheet: emoji, nome, preço, tags (tempo de preparo, kcal, "Popular"), descrição, campo "Observações", controle de quantidade e botão "Adicionar · R$ ...". |
| Carrinho ("Meu Pedido") | Lista de itens com controles de quantidade, campo "Nota Geral", subtotal, taxa de serviço fixa de R$ 1,00, total e "Confirmar Pedido". Estado vazio com botão "Ver Cardápio". |
| Confirmação | Simula o envio com três passos: "Recebido", "Preparando", "Pronto". Em 1,0 s avança ao passo 1 ("Pedido Recebido!") e em 2,8 s ao passo 2 ("Preparando…"); então o botão "Fazer Novo Pedido" é habilitado, o que limpa o carrinho e volta à Home. Número do pedido aleatório de 4 dígitos (1000–9999) gerado ao carregar a página. Resumo mostra até 3 itens e "+N itens…". |

Fluxo principal: Splash -> Home -> (detalhe opcional) -> Carrinho -> Confirmação -> Home.

### 3.2 Dashboard (`imaji-dashboard.html`)

Navegação por 6 páginas (`navTo(idx)`): sidebar fixa de 220 px no desktop; no mobile (até 767 px) vira bottom nav de 5 itens (sem Settings).

| Página | Conteúdo |
|---|---|
| Dashboard | Meta diária ("$1,200", 78% atingido, $936) na sidebar e em banner mobile; 4 cards de métricas (Today's Revenue $936.40 +12.4%, Total Orders 72, Avg Order Value $13.00, Cancelled 4); gráfico "Revenue Overview" (área) com botões Daily/Weekly/Monthly; gráfico de barras "Weekly Sales"; tabela "Recent Orders" (5 últimos); "Top Products" com barras; mini-métricas "Avg Prep Time 4.2m" e "Satisfaction 96%". |
| Orders | Tabela de 8 pedidos com filtro por status (All, Completed, In Progress, Cancelled). |
| Menu | Grade de 10 itens com filtros Hot/Cold/Food; cada item mostra preço e status "Active"/"Off" (itens indisponíveis ficam com opacidade reduzida). |
| Customers | 7 clientes com iniciais, visitas, último pedido e total gasto. |
| Analytics | Gráficos "Revenue Trend" (7 dias), "Sales by Category" (rosca Hot 260 / Cold 232 / Food 60) e "Monthly Sales" (barras de 4 semanas). Criados sob demanda na primeira visita. |
| Settings | Perfil (João Dias, joao@imajicoffee.com), toggles (Push Notifications, Order Sound, Dark Mode), dados da loja ("Rua das Flores, 123 · São Paulo") e "Sign Out". |

## 4. Arquitetura e tecnologias

| Item | App do cliente | Dashboard |
|---|---|---|
| Stack | HTML/CSS/JS puro (vanilla), arquivo único | Idem, mais **Chart.js 4.4.1** via CDN (cdnjs) |
| Fontes | Google Fonts: DM Sans (400–700) e Playfair Display (700) | Idem |
| Estado | Array `cart` em memória; perde-se ao recarregar | Constantes JS (`SALES_DATA`, `ALL_ORDERS`, `MENU_ITEMS`, `CUSTOMERS`, `TOP_PRODUCTS`, `PERIOD_DATA`) |
| Persistência / API | Nenhuma | Nenhuma |
| Moeda / idioma | R$ (formatador `fmt`), interface em português | $ (dólar), interface em inglês (alguns textos de clientes em português: "visitas", "Último", "total gasto") |
| Responsividade | Layout de celular (viewport sem zoom) | Breakpoints 900 px, 767 px e 480 px |

Modelo de dados do cardápio no app (`MENU`): `id, name, cat (Hot/Cold/Food/Sweets), price, cal, emoji, desc, popular, time`. 12 itens. O dashboard tem um modelo próprio (`MENU_ITEMS`: `name, cat, price (string), emoji, available`), com 10 itens.

Não há integração entre os dois arquivos (o pedido confirmado no app não aparece no dashboard).

## 5. Design / identidade visual

Tema escuro "café": fundo marrom quase preto, acentos âmbar, texto creme.

| Token | App do cliente | Dashboard |
|---|---|---|
| `--bg` | `#0C0804` | `#0E0A08` |
| `--surface` | `#160F09` | `#130F0B` |
| `--card` | `#1E1410` | `#1A1208` |
| `--border` | `#2E1E12` | `#2A1E14` |
| `--amber` | `#D4884A` | `#C8854A` |
| `--amberL` | `#F0A86A` | `#E8A070` |
| `--amberD` | `#8B4E1A` | `#8B4513` |
| `--cream` | `#F5E6D3` | `#F5E6D3` |
| `--muted` | `#8B6A4E` | `#8B6A4E` |
| `--faint` | `#4A3020` | `#5C4030` |
| `--green` | `#4ADE80` | `#4ADE80` |

- **Tipografia:** DM Sans para interface; Playfair Display (serifada, bold) para títulos.
- **Componentes:** cards com raio 16–18 px, botões com gradiente âmbar (`--amber` -> `--amberD`), pills de filtro, bottom sheet com cantos de 24 px, badges de status (verde Completed, amarelo In Progress, vermelho Cancelled), toggles, gráficos com tooltips escuros. Ícones são emojis. Animações: pulso, logo de entrada, sheet deslizante, anéis na confirmação.
- Paleta secundária dos gráficos do dashboard: `#7AAD6E`, `#4A7FC8`, `#C84A7F`, `#C8B84A`.

## 6. Como visualizar ou executar

Não há build. Abra cada arquivo diretamente no navegador (duplo clique ou `file://`). É necessária conexão com a internet para as fontes do Google Fonts e, no dashboard, para o Chart.js via CDN (sem ele, os gráficos não renderizam e o script falha — inferido). Para visualizar o app como celular, use o modo dispositivo do DevTools.

## 7. Roadmap, pendências e próximos passos

Os arquivos não contêm roadmap, TODOs nem comentários de pendência. Itens que o código sugere como não implementados (inferido): backend e persistência, integração app -> dashboard, edição real de perfil/cardápio, busca e criação de pedido no dashboard.

## 8. Lacunas e inconsistências

- **Idioma e moeda divergentes:** app em português com R$; dashboard em inglês com $ (meta "$1,200").
- **Cardápios diferentes entre os arquivos:** o app tem Flat White, Banana Bread e Choco Lava Cake, ausentes no dashboard; o dashboard tem Espresso ($3.20), ausente no app. Cappuccino custa R$ 4,80 no app e $5.00 no dashboard. O app tem a categoria "Sweets"; o dashboard (filtro de Menu e gráfico de categorias) não.
- **Dados do dashboard internamente incoerentes:** em "Top Products", receita = pedidos x 4 para todos os itens (ex.: Caramel Macchiato, 142 pedidos, $568), embora o preço seja $6.50. A rosca soma 552 pedidos, valor que não bate com os outros números. O gráfico "Weekly Sales" tem subtítulo "Orders per week", mas os valores (3200–5200) parecem receita (inferido). O gráfico "Revenue Overview" tem subtítulo "This week's performance" mesmo com "Weekly" ativo exibindo W1–W4 e o botão "Daily" mostrando dados diários.
- **Data fixa:** "Saturday, June 7" e saudação "Good morning" são texto estático; o app mostra "Bom dia!" sempre.
- **Elementos sem função:** botão "+ New Order", caixa "Search...", sino de notificações, "Edit Profile", "Sign Out", rótulo "This week" de "Top Products", toggles de Settings (apenas alternam o visual; "Dark Mode" não troca o tema) e linhas de pedidos (cursor de clique, sem handler). A classe `.hamburger` e o `#sidebar.open` existem, mas não há botão hambúrguer no HTML; no mobile a sidebar (e, portanto, Settings) fica inacessível.
- **Observações do pedido são descartadas:** os campos "Observações" (detalhe) e "Nota Geral" (carrinho) não são salvos no estado nem exibidos na confirmação.
- **Confirmação:** o passo 3 "Pronto" nunca é atingido; após 2,8 s o título fica "Preparando…" e o botão de novo pedido é liberado. O número do pedido muda só ao recarregar a página.
- **Mesa fixa:** "Mesa 07" está hardcoded; não há leitura de QR/parâmetro.
- **Descrição truncada:** o app corta a descrição em 46 caracteres e sempre adiciona "…", mesmo quando o texto é curto.
- **Responsividade do app:** `user-scalable=no` impede zoom (ponto de acessibilidade).
- Não existem requisitos, regras de negócio (taxa de serviço, meta diária, formas de pagamento) ou definição de quem altera o status do pedido.

## 9. Fontes

- `C:\Projetos\mine\guides\projects\fila\cafe\imaji-customer-app.html` (lido integralmente)
- `C:\Projetos\mine\guides\projects\fila\cafe\imaji-dashboard.html` (lido integralmente)
