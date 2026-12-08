# Utilitários — contas e decisões rápidas, num site só

![Utilitários: contas e decisões rápidas](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | prototipo |
| Atualizado em | 2026-12-08 |
| Plataforma | Web (celular e computador) |
| Stack | HTML, CSS e JavaScript puros, sem build e sem backend; `node calc.test.js` nos cálculos |
| Código | nesta pasta; ainda não tem repositório próprio nem está publicado |

> **Fonte:** o código desta pasta e as duas documentações das ferramentas que já existiam, o [AutoFin](../../fila/utilitarios/autofin/carro_financiamento-DOCUMENTACAO.md) e o [Santo, novela, literatura](../../fila/utilitarios/santo-novela/DOCUMENTACAO.md). Foi lido o `index.html`, o `calc.js`, o `calc.test.js`, o `tema.js` e o `base.css`; das três ferramentas novas, li o código de cálculo, não a página inteira. "Utilitários" é um nome de trabalho. A triagem da seção 2 é **proposta**.

## 1. Visão

**Em uma frase:** um site com ferramentas pequenas para contas do dia a dia, que calculam no próprio navegador, sem cadastro.

**Problema e público:** quem precisa decidir uma coisa prática (financiar um carro, abastecer, parcelar, rachar a conta, escolher um nome de bebê) e não quer planilha nem cadastro. As ferramentas explicam o resultado em português simples.

**Princípios**

1. **Sem cadastro e sem servidor:** os cálculos rodam no navegador e nada sai do aparelho.
2. **Uma página, uma decisão.** Cada ferramenta responde a uma pergunta só.
3. **Cálculo testável:** a matemática fica em `calc.js`, sem DOM, e é conferida por `calc.test.js`.
4. **Mesmo tema** em todas as páginas (claro e escuro, na mesma chave do AutoFin).

## 2. Escopo

| Ferramenta | O que faz | Estado | Triagem |
|---|---|---|---|
| AutoFin | Price e SAC, IOF, CET e comparação de carros, com veredito e glossário | funciona (página própria, 1.086 linhas) | essencial |
| Álcool ou gasolina | Compara pelo consumo do carro ou, sem ele, pela regra dos 70% | protótipo | essencial |
| À vista ou parcelado | Juro embutido e valor presente das parcelas | protótipo | essencial |
| Rachar a conta | Divisão por item, com 10% de serviço opcional | protótipo | essencial |
| Santo, novela, literatura | Nomes de bebê pelo dia e mês de nascimento (366 datas) | funciona (página própria, ~172 KB) | essencial |
| Financiamento de imóvel, juros compostos, custo de viagem, conversor de unidades, dias entre datas, sorteador e amigo secreto, material de obra | ideias para depois | não começado | depois |
| Salário, férias e rescisão | exigem atualizar tabelas todo ano | não começado | cortar do MVP |

**MVP:** as cinco ferramentas no ar, no celular, com o visual unificado. **Pronto quando** o site está publicado e as cinco páginas abrem e calculam no celular.

## 3. Telas e fluxos

| Tela | O que se faz nela |
|---|---|
| Início (`index.html`) | Escolher uma das cinco ferramentas num cartão; trocar o tema |
| AutoFin | Responder carro, entrada, prazo e taxa; ver parcela, total, CET e veredito; conferir a parcela do vendedor |
| Álcool ou gasolina | Informar os dois preços e, opcionalmente, o consumo de cada um; ver qual abastecer |
| À vista ou parcelado | Informar o preço à vista, parcelas, valor da parcela, quando começa e quanto o dinheiro rende; ver qual compensa |
| Rachar a conta | Adicionar pessoas e itens, marcar quem dividiu cada item e ver quanto cada um paga |
| Santo, novela, literatura | Escolher dia e mês e ver o santo do dia e nomes de menino e menina por fonte |

```mermaid
flowchart LR
    A["Início"] --> B["Escolhe a ferramenta"] --> C["Preenche os campos"] --> D["Resultado na hora, sem enviar nada"]
    D -.-> A
```

Cada ferramenta nova tem um link "← Utilitários" no topo e o botão de tema.

## 4. Regras de negócio

As regras estão em [calc.js](../../fila/utilitarios/calc.js) e testadas em [calc.test.js](../../fila/utilitarios/calc.test.js).

1. **Números** aceitam o formato brasileiro: `1.234,56` vale 1234,56; sem vírgula, o ponto é milhar só quando faz sentido (`1.200` vale 1200).
2. **Combustível:** o etanol compensa quando a razão preço do etanol ÷ preço da gasolina fica abaixo do limite. O limite é a razão entre os consumos (km/l etanol ÷ km/l gasolina) ou **0,7** (regra dos 70%) quando o consumo não é informado.
3. **Rachar a conta:** o valor de cada item é dividido só entre quem o dividiu, em centavos inteiros e sem perder nem criar centavo (o resto vai para quem tem a maior parte fracionária). O serviço de 10% é opcional e é rateado em proporção ao consumo de cada um.
4. **À vista ou parcelado:** compara o preço à vista com o **valor presente** das parcelas à taxa de rendimento informada. Parcelas no ato ou 30 dias depois mudam o desconto. O limite é de 420 parcelas.
5. **Juro embutido:** é a taxa mensal que iguala o valor presente das parcelas ao preço à vista, achada por bisseção (100 passos, até 1.000% ao mês). Retorna 0 se o total das parcelas não passa do preço à vista, e "não calculável" se a taxa não existe.
6. **Imposto sobre o rendimento** do dinheiro não entra no cálculo (o resultado avisa).

## 5. Dados e arquitetura

Sem backend nem banco. As páginas importam `calc.js` (funções puras, também exportadas para o Node), `tema.js` e `base.css`. A única persistência é o tema, em `localStorage` (chave `carro_theme`, compartilhada com o AutoFin). O AutoFin e o Santo, novela, literatura são arquivos autocontidos, com o próprio CSS, e ainda não usam o `base.css`.

```
utilitarios/
  index.html           # início com os cinco cartões
  base.css  tema.js    # visual e tema comuns às três ferramentas novas
  calc.js  calc.test.js
  combustivel/  parcelar/  rachar/        # uma página cada
  autofin/  santo-novela/                  # arquivos autocontidos e suas documentações
```

## 6. Identidade visual

**Estilo:** limpo, em verde, com um cartão por ferramenta e uma cor de destaque para cada uma. Tema claro e escuro, ambos em `base.css`.

![O logo do Utilitários](assets/logo.svg)

**Logo:** cinco blocos arredondados arrumados como uma caixa de ferramentas (três em cima, dois embaixo) sobre o verde da página. Cada bloco é uma ferramenta; na versão colorida ([mark.svg](assets/mark.svg)) cada um usa a cor do seu cartão. Arquivos: [logo.svg](assets/logo.svg), [mark.svg](assets/mark.svg) e [banner.svg](assets/banner.svg).

| Papel | Valor |
|---|---|
| Destaque da página inicial | `#0f7a5a` (`#0f9d54` e `#35d585` no tema escuro) |
| Fundo / cartão (claro) | `#eaf0ee` / `#ffffff` |
| Fundo / cartão (escuro) | `#1f2a2f` / `#2c3a41` |
| Texto | `#1b2a2e` / `#5d6e73` (claro) |
| AutoFin / Combustível / Parcelar / Rachar / Santo-novela | `#0f9d54` / `#d97706` / `#2563eb` / `#c2415b` / `#7c5cd6` |

Tipografia do sistema; ícones em emoji (🚗 ⛽ 💳 🍕 👶) nos cartões.

## 7. Como rodar ou visualizar

Abrir [index.html](../../fila/utilitarios/index.html) no navegador, sem servidor. Os cálculos se conferem com `node calc.test.js`, que imprime `ok`.

## 8. Roteiro

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 1. Testar no celular | As cinco páginas no celular | Sem quebra de layout |
| 2. Corrigir as documentações | Lacunas do AutoFin e do Santo/Novela | Seção de lacunas das duas fechada |
| 3. Unificar o visual | AutoFin e Santo/Novela usando `base.css` e `tema.js` | Mesmo cabeçalho e tema nas cinco |
| 4. Publicar | Site estático (GitHub Pages, Netlify ou similar) | Endereço público no ar |

A [ORDEM-PROJETOS.md](../../ORDEM-PROJETOS.md) recomenda publicar o AutoFin primeiro.

## 9. Pontos em aberto

- [ ] Revisar a triagem da seção 2.
- [ ] Testar no celular e publicar.
- [ ] Unificar o visual do AutoFin e do Santo/Novela com as outras três.
- [ ] Corrigir as inconsistências listadas nas documentações do [AutoFin](../../fila/utilitarios/autofin/carro_financiamento-DOCUMENTACAO.md) e do [Santo, novela, literatura](../../fila/utilitarios/santo-novela/DOCUMENTACAO.md); não as reli aqui.
- [ ] Nome do site e domínio; "Utilitários" é provisório.
- [ ] Aprovar o logo proposto.
- [ ] A pasta mistura a página inicial com as ferramentas; ao publicar, decidir se o `calc.js` vira pasta `lib/`.
- [ ] Páginas sem `CHANGELOG` nem versão: decidir como marcar a revisão dos cálculos.
- [ ] **Duas cópias:** a original fica em `fila/utilitarios/` (ao lado do código) e `projects-docs/utilitarios/` é uma cópia só da documentação para o índice dos projetos. Atualizar as duas juntas.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [index.html](../../fila/utilitarios/index.html) | Página inicial com os cinco cartões |
| [calc.js](../../fila/utilitarios/calc.js) e [calc.test.js](../../fila/utilitarios/calc.test.js) | Cálculos puros e os testes (`node calc.test.js`) |
| [base.css](../../fila/utilitarios/base.css) e [tema.js](../../fila/utilitarios/tema.js) | Visual e tema compartilhados |
| [combustivel/](../../fila/utilitarios/combustivel/), [parcelar/](../../fila/utilitarios/parcelar/), [rachar/](../../fila/utilitarios/rachar/) | As três ferramentas novas |
| [autofin/](../../fila/utilitarios/autofin/) | Simulador de financiamento e a [documentação dele](../../fila/utilitarios/autofin/carro_financiamento-DOCUMENTACAO.md) |
| [santo-novela/](../../fila/utilitarios/santo-novela/) | Sugestor de nomes e a [documentação dele](../../fila/utilitarios/santo-novela/DOCUMENTACAO.md) |
| [assets/](assets/) | Logo, símbolo e banner |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
