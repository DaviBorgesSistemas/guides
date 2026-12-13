# Imaji Coffee — pedido na mesa e painel da cafeteria

![Imaji Coffee: pedido na mesa e painel da cafeteria](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | prototipo |
| Atualizado em | 2026-12-10 |
| Plataforma | Web mobile (app do cliente) e web responsiva (painel) |
| Stack | HTML, CSS e JavaScript puros, um arquivo por tela; Chart.js 4.4.1 no painel. Sem backend |
| Código | ainda não há (só os protótipos desta pasta) |

> **Fonte:** os dois protótipos HTML (`prototipo/imaji-customer-app.html`, `prototipo/imaji-dashboard.html`) e a versão 1 em `prototipo/v1/`. A cafeteria "Imaji Coffee Co." é **fictícia**. A triagem da seção 2 é **proposta**.

## 1. Visão

**Em uma frase:** o cliente lê o QR da mesa, faz quantos pedidos quiser, chama o atendente e fecha a conta pelo celular; a gerência acompanha fila, vendas, cardápio e clientes num painel.

**Problema e público:** numa cafeteria com atendimento na mesa, cada pedido vira ida ao balcão ou espera pelo atendente, e fechar a conta é lento. O público é o cliente na mesa (app) e o gerente ou caixa da loja (painel; usuário exibido: "João Dias, Gerente da loja").

**Princípios**

1. **Sem fricção.** O cliente entra no cardápio direto, sem login; entrar serve só para juntar pontos.
2. **Uma comanda por mesa.** Cada pedido vai direto para a barra e soma na comanda; o pagamento só acontece no fim.
3. **O balcão vê tudo.** O que o cliente pede aparece na fila da gerência (hoje não aparece: ver seção 9).

## 2. Escopo

Triagem **proposta**, a revisar antes de implementar.

| Funcionalidade | Triagem | Observação |
|---|---|---|
| Cardápio com foto, tamanho, leite, açúcar e observação | essencial | 12 itens nos protótipos |
| Pedido na mesa (`?mesa=12`) enviado para a barra | essencial | Núcleo do produto |
| Comanda da mesa com andamento do pedido | essencial | Recebido, Preparando, Finalizando, Pronto/Entregue |
| Chamar atendente | essencial | Bloqueia novo chamado por 20 s |
| Fila de pedidos no painel, com avanço de status | essencial | Hoje independente do app |
| Fechar conta, taxa de 10% opcional e dividir por pessoa | essencial | Pix, cartão ou caixa |
| Backend e tempo real (app → painel) | essencial | Sem isso o demo não fecha o ciclo |
| PDV (balcão, mesa e viagem, com troco) | depois | Já prototipado |
| Painel: cardápio com disponibilidade, clientes, análises e ajustes | depois | Prototipado; a disponibilidade não chega ao app |
| Fidelidade (selos, pontos, nível) | depois | Estático nos protótipos |
| Pagamento Pix e cartão reais | depois | Código Pix é simulado |

**MVP:** o cliente pede da mesa, o pedido aparece na fila do painel em tempo real, a gerência avança o status e o cliente fecha a conta. **Pronto quando** um pedido feito no app muda de status no painel e o cliente vê o andamento.

## 3. Telas e fluxos

### 3.1 App do cliente

Coluna centralizada de até 430 px. Sem parâmetro `?mesa`, a mesa é `07`.

| Tela | O que se faz nela |
|---|---|
| Abertura | Ver a marca, trocar o tema e entrar no cardápio |
| Entrar (opcional) | Celular com máscara e código de 4 dígitos (qualquer código serve no protótipo) |
| Início | Chamar atendente, buscar, filtrar por categoria, ver destaque, "Mais pedidos" e o cardápio |
| Detalhe | Escolher tamanho P/M/G (−R$ 1,00 / padrão / +R$ 1,50), leite (Aveia +R$ 1,50), açúcar, observação e quantidade; favoritar. Comidas e doces não têm opções |
| Novo pedido | Revisar itens e enviar para a barra, sem pagamento |
| Comanda | Ver o andamento do último pedido, todos os pedidos da mesa, consumo, taxa de serviço e total; "Pedir mais" ou "Fechar conta" |
| Fechar conta | Escolher a forma de pagamento (Pix, cartão com maquininha, caixa), pedir a conta e encerrar a mesa |
| Favoritos | Ver os itens favoritados |
| Perfil | Ver nível, visitas, pontos e cartão fidelidade (7 de 10 selos) |

Navegação inferior: Início, Favoritos, sacola central (novo pedido, com contador), Comanda e Perfil.

### 3.2 Painel

Login com perfil Gerente (cai no Painel) ou Caixa (cai no PDV), com validação de e-mail e senha de 6+ caracteres.

| Página | O que se faz nela |
|---|---|
| Painel | Ver a meta do dia (78% de R$ 1.200), a fila agora (checkbox conclui o pedido), indicadores, faturamento, pedidos por semana e mais vendidos |
| PDV | Vender no balcão, na mesa (taxa de R$ 1,00) ou para viagem; Pix, crédito, débito ou dinheiro com troco; finalizar cria o pedido na fila (#4822 em diante) |
| Pedidos | Filtrar por status (Todos, Recebido, Em preparo, Concluído, Cancelado), buscar e avançar o status |
| Cardápio | Ligar e desligar a disponibilidade dos 12 itens |
| Clientes | Ver 7 clientes, com selo VIP a partir de 20 visitas |
| Análises | Tendência de 7 dias, rosca por categoria (590 pedidos) e faturamento mensal |
| Ajustes | Perfil, preferências (notificações, som, imprimir comanda) e loja |

Até 900 px a sidebar vira gaveta e aparece a navegação inferior.

**Fluxo principal**

```mermaid
flowchart LR
    A["Cliente lê o QR da mesa"] --> B["Escolhe e envia o pedido"] --> C["Barra recebe e prepara"] --> D["Comanda da mesa"] --> E["Fecha a conta"]
    B -. "hoje não chega" .-> F["Fila do painel"]
    C -.-> F
```

## 4. Regras de negócio

1. Cada pedido da mesa entra na **comanda**; o pagamento só ocorre em "Fechar conta".
2. A taxa de serviço é de **10%**, opcional (chave na comanda). No PDV, a mesa soma R$ 1,00.
3. "Dividir por N pessoas" divide o total da comanda pelo número informado.
4. Tamanho: P −R$ 1,00, M padrão, G +R$ 1,50. Leite de aveia soma R$ 1,50.
5. Chamar atendente bloqueia um novo chamado por 20 s.
6. No PDV, pagar em dinheiro calcula o troco e bloqueia a venda se faltar valor; itens esgotados ficam desabilitados.
7. Cliente VIP: a partir de 20 visitas.
8. Receita dos "mais vendidos" = pedidos × preço do cardápio.

## 5. Dados e arquitetura

Tudo fica em memória nos protótipos: `cart`, `favs` e `order` no app; constantes JavaScript no painel. A única persistência é o tema, em `localStorage` (`imaji-theme`, compartilhada entre os dois arquivos). Ícones em sprite SVG inline (`<symbol>` + `<use>`, traço 1,6). Idioma pt-BR e moeda R$.

Modelo do cardápio no app: `id, name, cat, price, cal, rating, milk, desc, popular, time`. O painel usa os mesmos nomes, categorias e preços.

Falta a `ARQUITETURA.md`: backend, pedido em tempo real entre app e painel, e autenticação. A [ORDEM-PROJETOS.md](../../ORDEM-PROJETOS.md) aponta o backend como a razão de o projeto ser "médio".

## 6. Identidade visual

**Estilo v3:** verde-petróleo, rosé e terracota, com serifa, inspirado em e-commerce de produtos naturais. Cartões com fio de 1px e sombras em camadas, números tabulares e movimento com mola (transições entre telas, entrada em cascata, contadores, gráficos que crescem); o app do cliente aparece em moldura de celular com painel de atalhos em telas largas. Tem tema claro e escuro; a v2 (lavanda) foi substituída e a v1 (escuro, café) está em `v1/`.

![O logo do Imaji](assets/logo.svg)

**Logo:** um grão de café rosé com a fenda petróleo, sobre fundo petróleo com uma onda verde-água na base. O grão é a marca que os protótipos já usavam (símbolo `i-gem`), e a onda repete o padrão de linhas onduladas dos heróis. Arquivos: [logo.svg](assets/logo.svg) (ícone do app), [mark.svg](assets/mark.svg) (só o grão) e [banner.svg](assets/banner.svg).

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--bg` | `#FAF6F3` | `#0A2A2F` | Fundo |
| `--card` | `#FFFFFF` | `#103840` | Cards |
| `--ink` / `--ink2` | `#0F3F45` / `#46666A` | `#F6ECE7` / `#C6D6D4` | Texto |
| `--acc` | `#0F4C55` | `#F2C3B3` | Botões e chips ativos |
| `--hero` | `#0F4C55` | `#0D343A` | Abertura, login e sidebar |
| `--blush` | `#F8DFD6` | `#16454C` | Faixa promocional |
| `--clay` | `#B9694F` | `#E9A28A` | Estrelas, destaque nos títulos, badges |

- **Tipografia:** títulos em DM Serif Display (a palavra de destaque em itálico terracota), interface em Inter, rótulos em caixa alta.
- **Componentes:** botões em pílula, cards com foto sobre fundo rosé e coração no canto, sidebar petróleo com item ativo rosé.
- **Gráficos:** linha petróleo, barras rosé com a última em petróleo, rosca em petróleo, verde-água, terracota e rosé.

## 7. Como rodar ou visualizar

Abrir cada arquivo no navegador; precisa de internet para as fontes e, no painel, para o Chart.js. Para o app, usar o modo dispositivo do DevTools; `?mesa=12` muda a mesa.

## 8. Roteiro

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 1. Arquitetura | `ARQUITETURA.md` com backend e tempo real | Decisão de stack escrita |
| 2. Pedido ponta a ponta | Pedido do app aparece na fila do painel | Status do painel chega ao cliente |
| 3. Cardápio vivo | Disponibilidade e preços editáveis no painel | Item esgotado some do app |
| 4. Pagamento | Pix e cartão reais | Conta fechada e conciliada |

## 9. Pontos em aberto

- [ ] Revisar a triagem da seção 2.
- [ ] Integração app → painel: o pedido do app não aparece na fila e a disponibilidade do painel não chega ao app.
- [ ] Indicadores do painel (faturamento, pedidos, ticket, meta) são fixos e não reagem à fila.
- [ ] Login sem autenticação real (qualquer e-mail ou senha válidos entram).
- [ ] Botões sem função: notificações, "Editar perfil", Pagamentos, Cupons e Configurações.
- [ ] Pontos, selos e nível do perfil são estáticos.
- [ ] Nome: a pasta se chama `cafe`, mas o produto é Imaji; decidir se a pasta é renomeada. Conferir disponibilidade da marca **(não verificado)**.
- [ ] Fotos do Unsplash em `prototipo/img/`: manter os créditos em [CREDITOS.md](prototipo/img/CREDITOS.md).

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [prototipo/imaji-customer-app.html](prototipo/imaji-customer-app.html) | App mobile do cliente (v3) |
| [prototipo/imaji-dashboard.html](prototipo/imaji-dashboard.html) | Painel responsivo da gerência (v3) |
| [prototipo/img/](prototipo/img/) | 12 fotos de produto (Unsplash, 640×640); créditos em [CREDITOS.md](prototipo/img/CREDITOS.md) |
| [prototipo/v1/](prototipo/v1/) | Versão 1, tema escuro, mantida como referência |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Prompts do Google Stitch (design system e 19 telas: app do cliente no mobile, painel no desktop e no mobile), gerados dos protótipos v3 |
| [assets/](assets/) | Logo, símbolo e banner |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
