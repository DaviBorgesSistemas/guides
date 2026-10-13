# Simulador de Financiamento de Veículos (carro_financiamento.html)

Protótipo de página única que compara parcelas e custo total de financiamento de vários veículos usando a Tabela Price, com entrada, taxa e prazo ajustáveis. Funciona 100% offline, sem dependências externas; é um protótipo funcional, sem persistência de dados.

## 1. Visão geral e objetivo

O arquivo `carro_financiamento.html` é um simulador para quem está escolhendo um carro e quer comparar lado a lado quanto pagará em cada opção. O subtítulo da página declara: "Compare parcelas e custos de vários veículos — Tabela Price — 100% offline".

O usuário define uma entrada (R$), uma taxa mensal (% a.m.) e um prazo (12 a 60 parcelas). A página recalcula, para cada veículo, parcela, total pago, juros totais e percentual de juros, destacando a opção de menor custo total. Também permite o caminho inverso: digitar uma parcela oferecida e descobrir a taxa implícita.

## 2. Conteúdo

Arquivo único, com HTML, CSS e JavaScript embutidos.

| Parte | Tipo | Para que serve |
|---|---|---|
| `<style>` (linhas 7-226) | CSS | Tokens de cor (claro/escuro), layout, cards, tabela, editores |
| Corpo HTML (linhas 229-289) | HTML | Painel de controles, chips de taxa, abas de prazo, grade de cards, tabela resumo, nota, editores de veículos |
| `<script>` (linhas 291-753) | JavaScript | Estado, matemática financeira, sincronização de controles, renderização, parcela editável, editores de veículos |

## 3. Funcionalidades e fluxos

### 3.1 Painel de controles
- **Entrada (R$)**: slider de 0 a 80 (percentual do menor preço entre os veículos) sincronizado com campo numérico em reais (passo 500, valor inicial 26000). Um rótulo mostra "X% do menor preço".
- **Taxa mensal (%)**: slider de 0,50 a 3,50 (valores internos 50 a 350, em centésimos de ponto percentual) sincronizado com campo numérico (0,01 a 20; inicial 1,75). Um rótulo mostra o equivalente anual (a.a.).

### 3.2 Chips de taxa
Atalhos que definem a taxa: 0,99%; 1,30% (ótimo score); 1,75% (média 2026, selecionado por padrão); 1,99% (convencional); 2,20% (score baixo); 2,50%. Mover o slider ou digitar uma taxa desmarca os chips.

### 3.3 Abas de prazo
12x, 24x, 36x, 48x (padrão) e 60x.

### 3.4 Cards por veículo
Cada card mostra: nome e descrição, preço, entrada (com percentual do preço do veículo), valor financiado, parcela editável, total pago (com entrada), juros totais, percentual de juros sobre o financiado, barra proporcional de juros e "A mais vs. preço" (total pago menos preço). O card de menor custo total recebe borda verde e o selo "Menor custo total". Se a entrada for maior ou igual ao preço, o card exibe "Entrada maior que o preço" e um aviso geral aparece acima da grade.

### 3.5 Parcela editável (taxa implícita)
O campo de parcela de cada card é editável. Ao digitar:
- o card marca a edição (borda roxa), recalcula total, juros, % e "a mais vs. preço" ao vivo;
- calcula a taxa mensal implícita por bisseção e exibe taxa a.m., a.a., juros e total;
- se a parcela for menor que capital dividido pelo prazo, mostra "Parcela impossível";
- o botão "Aplicar X% a.m. a todos" aplica essa taxa ao simulador inteiro;
- o botão "Restaurar parcela original" desfaz a edição.

### 3.6 Comparativo resumido
Tabela com Veículo, Preço, Financiado, Parcela, Total pago, Juros totais e % juros. Menor parcela e menor custo total aparecem em verde; veículos com entrada inválida mostram "Entrada inválida".

### 3.7 Nota
Texto de rodapé dinâmico: simulação de referência pela Tabela Price, taxa a.m. e a.a., e ressalva de que não inclui IOF (0,38% fixo sobre o financiado), tarifa de cadastro nem seguro prestamista, com CET real "0,2-0,5 p.p./mês maior".

### 3.8 Editor de veículos
Seção "Veículos na comparação": para cada carro, seletor de cor, nome, marca/descrição e preço; botão de remover (visível apenas se houver mais de um) e botão tracejado "Adicionar veículo" (novo carro: "Novo veículo", "Marca · Ano", R$ 100.000, próxima cor livre da paleta).

## 4. Arquitetura e tecnologias

- **Stack**: HTML, CSS e JavaScript puros ("use strict"), sem bibliotecas, CDN ou fontes externas. Fonte de sistema (`-apple-system`, Segoe UI, system-ui).
- **Renderização**: `render()` reconstrói por `innerHTML` os cards e a tabela a cada mudança, e religa os eventos via `attachCardEvents()`.

### Estado
| Variável | Significado |
|---|---|
| `cars` | Lista de `{id, name, brand, price, color}`; iniciais: Onix Plus LTZ (Chevrolet 2025, 125.790), City Sedan LX (Honda 2025/26, 118.900), Versa Sense (Nissan 2025/26, 117.990) |
| `prazo` | Meses (padrão 48) |
| `rateNum` | Taxa em centésimos de % (175 = 1,75%) |
| `entradaR` | Entrada em reais (padrão 26000) |
| `_blkE`, `_blkR` | Travas para evitar loop de eventos entre slider e campo |

### Funções principais
| Função | Papel |
|---|---|
| `pmt(pv, i, n)` | Parcela Price; se `i = 0`, retorna `pv/n` |
| `solveRate(pv, pmtv, n)` | Taxa implícita por bisseção (200 iterações, intervalo 0 a 5, tolerância 1e-11); retorna `null` se parcela < pv/n |
| `applyEntrada`, `applyRate` | Atualizam estado e sincronizam slider e campo; arredondam entrada para múltiplos de R$ 100 |
| `ePctToR`, `eRToPct` | Conversão entre percentual do menor preço e reais |
| `setChip`, `setPrazo` | Seleção de taxa pré-definida e prazo |
| `render` | Calcula resultados e redesenha cards, tabela, aviso e nota |
| `handleParcela`, `updateStats` | Parcela editável: recalcula estatísticas e taxa implícita |
| `buildEditors`, `makeEditor`, `addCar` | Editor de veículos |
| `brl`, `pct1`, `pct2`, `parseBRL`, `esc`, `clamp`, `nextColor`, `minPrice` | Utilitários de formatação, parsing em formato brasileiro, escape HTML e cores |

### Fórmulas
- Parcela: `PMT = PV * i * (1+i)^n / ((1+i)^n - 1)`
- Financiado: `preço - entrada`
- Total pago (parcelas): `PMT * n`; custo total: `PMT * n + entrada`
- Juros: `PMT * n - financiado`; % juros: `juros / financiado * 100`
- Taxa anual: `((1 + i)^12 - 1) * 100`
- Largura da barra de juros: `min(% juros * 1,5; 100)`

### Paleta de cores dos veículos
`#EF9F27, #378ADD, #1D9E75, #E24B4A, #7F77DD, #D4537E, #63a832, #0a8fa0, #c46b1a, #888780, #b44ac0, #e07b39`.

## 5. Design e identidade visual

- Tema claro e escuro automáticos via `prefers-color-scheme`. Tokens: `--bg`, `--bg2`, `--bg3`, `--t1`, `--t2`, `--bd`, `--bd2`, verde (`--green`, positivo/melhor), vermelho (`--red`, juros/erro), roxo (`--pur`, parcela editada/taxa implícita).
- Raio 10px (cards) e 7px (controles); bordas finas de 0,5px; sombra leve.
- Componentes: painel de controles, chips, abas, cards com ponto de cor, selos (badge), barra de progresso, tabela resumo, editores e botão tracejado de adicionar.
- Layout: largura máxima de 1040px; grade de cards com rolagem horizontal.

## 6. Como visualizar ou executar

Abrir `projects/proto/carro_financiamento.html` diretamente em qualquer navegador moderno. Não requer servidor, build nem internet.

## 7. Pendências e próximos passos visíveis

Nenhum TODO explícito no arquivo. A própria nota lista o que não é considerado: IOF, tarifa de cadastro, seguro prestamista e CET real.

## 8. Lacunas e inconsistências

- Não há persistência (localStorage ou similar): recarregar a página restaura os três veículos iniciais (inferido do código, não há uso de armazenamento).
- A parcela editada não é preservada ao mudar entrada, taxa, prazo ou editar veículos, pois `render()` recria os cards.
- O slider de taxa cobre apenas 0,50% a 3,50%, enquanto o campo numérico aceita até 20% (o slider é limitado ao seu intervalo).
- O percentual do slider de entrada é relativo ao menor preço, não a cada veículo; o card mostra o percentual real por veículo.
- A nota afirma "média 2026" para 1,75% sem indicar fonte.
- Valores dos veículos (preços de 2025/26) são exemplos embutidos, sem fonte.

## 9. Fontes

- `projects/proto/carro_financiamento.html` (leitura integral, 755 linhas).


## 10. Atualização v2 (out/2026)

- **IOF PF exato**: 0,38% fixo + 0,0082% ao dia sobre cada amortização (1ª parcela em 30 dias, base máx. 365 dias). Calculado em forma fechada (IOF é linear no principal), com opção de financiar ou pagar à vista. O Decreto 12.499/2025 não alterou a alíquota de pessoa física.
- **CET** por TIR do fluxo (IOF, tarifas e seguro), em % a.m. e a.a.
- **SAC** além da Price; prazos até 72x; tabela de amortização por veículo; matriz parcela × prazo.
- **Tarifas, seguro prestamista e renda mensal** (alerta de comprometimento > 30%).
- Taxa padrão 1,97% a.m. (média BC jun/2026: 26,4% a.a.); chips atualizados. Preços de exemplo: FIPE set/2026.
- Estado salvo em localStorage (chave `carro_fin_v2`). Parcela editável (taxa implícita) só no modo Price.
- Fontes: Decreto 6.306/2007; Banco Central (juros de crédito, jun/2026); Tabela FIPE set/2026.
