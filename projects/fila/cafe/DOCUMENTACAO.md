# Imaji Coffee — Protótipos de pedido e dashboard

> Dois protótipos HTML estáticos, de arquivo único, para uma cafeteria fictícia chamada "Imaji Coffee Co.": um app de pedido para o cliente na mesa (`imaji-customer-app.html`) e um painel da gerência (`imaji-dashboard.html`). Estado: **protótipo visual / front-end sem backend**; dados são fixos no JavaScript e os dois arquivos não se comunicam.
>
> **v3:** estilo petróleo/rosé com serifa (seção 5), temas claro e escuro. A v2 (lavanda) foi substituída; cards brancos flutuantes, títulos condensados em caixa alta, acento violeta e ícones de traço fino. A versão 1 (tema escuro café) está preservada em `v1/`.

---

## 1. Visão geral e objetivo

- **Proposta:** atendimento na mesa. O cliente lê o QR da mesa, faz quantos pedidos quiser (cada um vai direto para a barra e entra na **comanda da mesa**), chama o atendente e, no fim, **fecha a conta** pelo app; a gerência acompanha a fila, as vendas, o cardápio e os clientes no painel.
- **Público:** clientes da cafeteria (app) e gerente da loja (painel; usuário exibido: "João Dias, Gerente da loja").

## 2. Conteúdo da pasta

| Arquivo | Para que serve |
|---|---|
| `imaji-customer-app.html` | App mobile do cliente (v2). |
| `imaji-dashboard.html` | Painel responsivo da gerência (v2). |
| `img/` | 12 fotos de produto (Unsplash, 640×640), nomeadas pelo produto (`caramel-macchiato.jpg`…). Créditos em `img/CREDITOS.md`. |
| `v1/imaji-customer-app-v1.html`, `v1/imaji-dashboard-v1.html` | Versão 1, tema escuro, mantida como referência. |

## 3. Funcionalidades, telas e fluxos

### 3.1 App do cliente

Telas alternadas por `.screen.active` (`show(id)` / `go(id)`). Coluna centralizada de no máximo 430 px. A mesa vem da URL (`?mesa=12`); sem parâmetro, usa `07`.

| Tela | Comportamento |
|---|---|
| Abertura | Ilustração, botão de tema, frase de marca e "Ver cardápio" (entra direto, sem login). |
| Entrar (opcional) | Acessível pelo Perfil ("Entrar e juntar pontos"): celular com máscara → código de 4 dígitos (qualquer código serve no protótipo). |
| Início | Faixa "Atendimento na mesa 07 · **Chamar atendente**" (avisa e bloqueia novo chamado por 20 s), saudação, busca, categorias, destaque do dia, "Mais pedidos" e cardápio (foto, coração, nome, preço, estrelas, "Adicionar"). |
| Detalhe | Tela cheia: hero com pedestal, preço que atualiza ao vivo, tags (tempo, kcal, nota), **tamanho** P/M/G (−R$ 1,00 / padrão / +R$ 1,50), **leite** (Integral, Desnatado, Aveia +R$ 1,50, Sem leite; só em bebidas com leite), **açúcar** (Sem/Pouco/Normal/Extra), observação, quantidade e "Adicionar". Comidas e doces não mostram opções. Coração para favoritar. |
| Novo pedido | Itens com opções e observação, observação geral, quanto já há na comanda e "Enviar para a barra". **Sem pagamento aqui.** |
| Comanda | Andamento do último pedido (anel + etapas Recebido → Preparando → Finalizando → Pronto/Entregue), lista de todos os pedidos da mesa com status, consumo, taxa de serviço de 10% (opcional, chave), total e "Dividir por N pessoas". Botões "Pedir mais" e "Fechar conta". |
| Fechar conta | Itens consumidos, resumo, aviso se ainda há pedido em preparo, forma de pagamento (Pix gerado no app / cartão — atendente leva a maquininha / pagar no caixa) e "Pedir a conta". Depois mostra valor por pessoa, código Pix (se escolhido) e "Pagamento feito · encerrar", que zera a mesa e volta à abertura. |
| Favoritos | Grade dos itens favoritados (Caramel Macchiato e Matcha Latte vêm marcados). |
| Perfil | Avatar com anel de progresso, nível, visitas/pedidos/pontos, cartão fidelidade (7 de 10 selos) e menu. |

Cabeçalho da Início fixo, com a sacola e o contador sempre visíveis. Navegação inferior: Início, Favoritos, **botão central de sacola (novo pedido, com contador)**, Comanda (ponto enquanto houver pedido em preparo) e Perfil. O carrinho também abre pela sacola no topo da Início e pela barra flutuante "Ver pedido" (quantidade, mesa e total), que aparece na Início e em Favoritos quando há itens.

### 3.2 Painel

**Login** em tela cheia (ilustração + formulário): perfil Gerente ou Caixa, e-mail, senha com mostrar/ocultar, "Lembrar de mim", "Esqueci a senha" e validação (e-mail válido, senha com 6+ caracteres). Gerente cai no Painel; Caixa (Bia Ramos) cai no PDV. "Sair" na sidebar e em Ajustes volta ao login.

Sete páginas (`navTo(idx)`, `page-0`…`page-6`): Painel, PDV, Pedidos, Cardápio, Clientes, Análises e Ajustes. Desktop: sidebar flutuante de 252 px. Até 900 px: a sidebar vira gaveta (botão de menu + fundo escurecido) e aparece a navegação inferior com botão central em gema (Painel).

| Página | Conteúdo |
|---|---|
| Painel | Anel "Meta do dia" (78% de R$ 1.200) com meta por categoria; **"Fila agora"** com checkboxes que marcam o pedido como concluído; card de sequência (24 dias na meta); 4 indicadores; faturamento (Dia/Semana/Mês, com subtítulo correspondente); pedidos por semana; pedidos recentes; mais vendidos (receita = pedidos × preço do cardápio). |
| PDV | Grade de produtos com busca e categorias (esgotados desabilitados) + comanda: Balcão/Mesa (seletor 01–12, soma taxa de R$ 1,00)/Viagem, nome opcional, quantidades, Pix/Crédito/Débito/Dinheiro (calcula troco e bloqueia se faltar valor). "Finalizar venda" cria o pedido como Recebido na fila (#4822 em diante) e mostra a confirmação. Botão "Nova venda" no topo abre o PDV. |
| Pedidos | Tabela filtrável (Todos, Recebido, Em preparo, Concluído, Cancelado) com coluna de mesa e ação para avançar o status. A busca do topo filtra por número, cliente ou item. |
| Cardápio | Os mesmos 12 itens do app, com chave de disponibilidade que funciona. |
| Clientes | 7 clientes, selo VIP a partir de 20 visitas. |
| Análises | Tendência de 7 dias, rosca por categoria (4 categorias, 590 pedidos, igual à última barra semanal) e faturamento mensal. |
| Ajustes | Perfil, preferências (notificações, som, imprimir comanda) e loja. |

## 4. Arquitetura e tecnologias

| Item | App do cliente | Painel |
|---|---|---|
| Stack | HTML/CSS/JS puro, arquivo único | Idem, mais Chart.js 4.4.1 via cdnjs |
| Fontes | Inter (interface), Oswald (títulos) | Inter, Oswald |
| Tema | Claro/escuro via `data-theme` no `<html>`; na 1ª visita segue o sistema, depois a escolha fica em `localStorage` (`imaji-theme`, compartilhada entre os dois arquivos). Botão na abertura e item "Tema escuro" no Perfil. | Mesmo mecanismo; botão no topo, no login e chave em Ajustes. Gráficos trocam de cor junto (`onTheme`). |
| Ícones | Sprite SVG inline (`<symbol>` + `<use>`), traço 1,6 | Idem |
| Estado | `cart` (linhas com opções), `favs`, `order` em memória | Constantes JS; status de pedidos e disponibilidade mudam em memória |
| Idioma / moeda | pt-BR, R$ | pt-BR, R$ |

Modelo do cardápio no app: `id, name, cat, price, cal, rating, milk, desc, popular, time`. O painel usa os mesmos nomes, categorias e preços.

## 5. Design / identidade visual

**v3 (estilo atual):** verde-petróleo + rosé + terracota, inspirado em e-commerce de produtos naturais. As cores ficam em variáveis no `:root` (claro) e são redefinidas em `:root[data-theme="dark"]` (escuro). Sem caracteres orientais na interface.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--bg` | `#FAF6F3` | `#0A2A2F` | Fundo off-white quente / petróleo profundo |
| `--card` | `#FFFFFF` | `#103840` | Cards |
| `--ink` / `--ink2` | `#0F3F45` / `#46666A` | `#F6ECE7` / `#C6D6D4` | Texto |
| `--acc` | `#0F4C55` | `#F2C3B3` | Botões, chips ativos (no escuro o rosé vira o destaque) |
| `--on-acc` | `#FFFFFF` | `#0A2A2F` | Texto sobre `--acc` |
| `--hero` | `#0F4C55` | `#0D343A` | Abertura, login e sidebar do painel |
| `--blush` / `--tile1` | `#F8DFD6` | `#16454C` / `#1B4D55` | Faixa promocional, fundo das fotos |
| `--clay` | `#B9694F` | `#E9A28A` | Estrelas, palavra destacada nos títulos, badges |

- **Tipografia:** títulos em DM Serif Display (sem caixa alta; a palavra de destaque fica em itálico terracota). Interface em Inter; rótulos e botões em caixa alta com espaçamento.
- **Componentes:** botões em pílula sólida petróleo; cards de produto com foto sobre fundo rosé, coração no canto, nome em serifa + preço, 5 estrelas terracota e botão "Adicionar" de largura total; faixa promocional rosé no topo da Início; padrão de **linhas onduladas** (símbolo `sky`) nos heróis e tiles; grão de café como marca (símbolo `i-gem`); stepper e busca contornados; sidebar do painel em petróleo com item ativo rosé.
- **Gráficos:** linha petróleo, barras rosé com a última em petróleo, rosca em petróleo/verde-água/terracota/rosé.

## 6. Como visualizar

Abra cada arquivo no navegador. Precisa de internet para as fontes e, no painel, para o Chart.js. Para o app, use o modo dispositivo do DevTools (ou janela estreita); `?mesa=12` muda a mesa.

## 7. Pendências

Backend e persistência, integração app → painel (o pedido do app não aparece na fila do painel), login, edição real de perfil e itens do cardápio, e pagamento real.

## 8. Lacunas conhecidas

- Indicadores do painel (faturamento, pedidos, ticket, meta) são fixos e não reagem às mudanças de status da fila.
- Login sem autenticação real (qualquer e-mail/senha válidos ou código entram).
- Botões sem função: notificações, "Editar perfil", itens Pagamentos/Cupons/Configurações do perfil no app.
- Disponibilidade marcada no painel não se reflete no app (arquivos independentes).
- Pontos, selos e nível do perfil são estáticos.
