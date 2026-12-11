# Utilitários — contas e decisões rápidas, num site só

![Utilitários: contas e decisões rápidas](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | prototipo |
| Atualizado em | 2026-12-11 |
| Plataforma | Web (celular e computador) |
| Stack | HTML, CSS e JavaScript puros, sem build e sem backend; `node calc.test.js` nos cálculos |
| Código | nesta pasta; ainda não tem repositório próprio nem está publicado |

> **Fonte:** o código desta pasta e as duas documentações das ferramentas que já existiam, o [AutoFin](autofin/carro_financiamento-DOCUMENTACAO.md) e o [Santo, novela, literatura](santo-novela/DOCUMENTACAO.md). Foram lidos o `index.html`, as três ferramentas novas, o `calc.js`, o `calc.test.js` e a pasta `shared/`; o AutoFin e o Santo, novela, literatura foram relidos só no CSS, no cabeçalho e nos pontos que o redesenho tocou. "Utilitários" é um nome de trabalho. A triagem da seção 2 é **proposta**.

## 1. Visão

**Em uma frase:** um site com ferramentas pequenas para contas do dia a dia, que calculam no próprio navegador, sem cadastro.

**Problema e público:** quem precisa decidir uma coisa prática (financiar um carro, um imóvel ou outro bem, abastecer, parcelar, rachar a conta, escolher um nome de bebê) e não quer planilha nem cadastro. As ferramentas explicam o resultado em português simples.

**Princípios**

1. **Sem cadastro e sem servidor:** os cálculos rodam no navegador e nada sai do aparelho.
2. **Uma página, uma decisão.** Cada ferramenta responde a uma pergunta só.
3. **Cálculo testável:** a matemática fica em `calc.js`, sem DOM, e é conferida por `calc.test.js`.
4. **Mesmo tema** em todas as páginas (claro e escuro, na mesma chave do AutoFin).

## 2. Escopo

| Ferramenta | O que faz | Estado | Triagem |
|---|---|---|---|
| AutoFin | Financiamento de **carro** (Price e SAC, IOF, CET, comparação de carros, conferência do vendedor), de **imóvel** (taxa ao ano, TR, seguros MIP e DFI, renda mínima) e de **outro bem**, com tabela de amortização e glossário | funciona (página própria, 1.408 linhas) | essencial |
| Álcool ou gasolina | Compara pelo consumo do carro ou, sem ele, pela regra dos 70% | protótipo | essencial |
| À vista ou parcelado | Juro embutido e valor presente das parcelas | protótipo | essencial |
| Rachar a conta | Divisão por item, com 10% de serviço opcional | protótipo | essencial |
| Santo, novela, literatura | Nomes de bebê pelo dia e mês de nascimento (366 datas) | funciona (página própria, ~172 KB) | essencial |
| Juros compostos, custo de viagem, conversor de unidades, dias entre datas, sorteador e amigo secreto, material de obra | ideias para depois | não começado | depois |
| Salário, férias e rescisão | exigem atualizar tabelas todo ano | não começado | cortar do MVP |

**MVP:** as cinco ferramentas no ar, no celular, com o visual unificado. **Pronto quando** o site está publicado e as cinco páginas abrem e calculam no celular.

## 3. Telas e fluxos

| Tela | O que se faz nela |
|---|---|
| Início (`index.html`) | Escolher uma das cinco ferramentas numa grade de cartões (3 colunas no computador, AutoFin em destaque); trocar o tema |
| AutoFin | Escolher o que financiar (carro, imóvel ou outro bem); responder valor, entrada, prazo e taxa; ver parcela, total, CET e veredito; ver e copiar a tabela de amortização; no carro, conferir a parcela do vendedor; no imóvel, ver a renda mínima necessária |
| Álcool ou gasolina | Informar os dois preços e, opcionalmente, o consumo de cada um; ver qual abastecer |
| À vista ou parcelado | Informar o preço à vista, parcelas, valor da parcela, quando começa e quanto o dinheiro rende; ver qual compensa |
| Rachar a conta | Adicionar pessoas e itens, marcar quem dividiu cada item e ver quanto cada um paga |
| Santo, novela, literatura | Escolher dia e mês e ver o santo do dia e nomes de menino e menina por fonte |

```mermaid
flowchart LR
    A["Início"] --> B["Escolhe a ferramenta"] --> C["Preenche os campos"] --> D["Resultado na hora, sem enviar nada"]
    D -.-> A
```

As seis páginas têm o mesmo cabeçalho fixo: marca e "Utilitários" (voltam ao início), o nome da ferramenta e o botão redondo de tema. As ferramentas pequenas e o Santo, novela, literatura usam **duas colunas no computador** (formulário à esquerda, resultado fixo à direita, com número grande, veredito, comparação visual e explicação curta) e coluna única no celular, com o resultado logo abaixo do formulário. Cada resultado tem estado vazio (caixa tracejada com ícone) e de erro (campo com borda e mensagem, e caixa de erro no resultado).

## 4. Regras de negócio

As regras estão em [calc.js](calc.js) e testadas em [calc.test.js](calc.test.js).

1. **Números** aceitam o formato brasileiro: `1.234,56` vale 1234,56; sem vírgula, o ponto é milhar só quando faz sentido (`1.200` vale 1200).
2. **Combustível:** o etanol compensa quando a razão preço do etanol ÷ preço da gasolina fica abaixo do limite. O limite é a razão entre os consumos (km/l etanol ÷ km/l gasolina) ou **0,7** (regra dos 70%) quando o consumo não é informado.
3. **Rachar a conta:** o valor de cada item é dividido só entre quem o dividiu, em centavos inteiros e sem perder nem criar centavo (o resto vai para quem tem a maior parte fracionária). O serviço de 10% é opcional e é rateado em proporção ao consumo de cada um.
4. **À vista ou parcelado:** compara o preço à vista com o **valor presente** das parcelas à taxa de rendimento informada. Parcelas no ato ou 30 dias depois mudam o desconto. O limite é de 420 parcelas.
5. **Juro embutido:** é a taxa mensal que iguala o valor presente das parcelas ao preço à vista, achada por bisseção (100 passos, até 1.000% ao mês). Retorna 0 se o total das parcelas não passa do preço à vista, e "não calculável" se a taxa não existe.
6. **Imposto sobre o rendimento** do dinheiro não entra no cálculo (o resultado avisa).
7. **Financiamento (AutoFin):** taxa anual vira mensal por `(1 + anual)^(1/12) − 1`; a parcela Price é `PV·i·(1+i)^n / ((1+i)^n − 1)` e o SAC amortiza `saldo ÷ meses que faltam`. A **TR** (campo editável, padrão 0) corrige o saldo antes dos juros. A tabela de amortização (nº, prestação, juros, amortização, saldo devedor) soma, nas amortizações, o valor financiado mais a correção da TR.
8. **Imóvel:** o seguro mensal é `MIP × saldo + DFI × valor do imóvel + taxa de administração`; MIP, DFI, taxa, TR, cota (80% no SAC e 70% na Price), teto do SFH (R$ 2,25 milhões), prazo máximo (35 anos) e limite de 30% da renda são **valores de referência editáveis, nunca regra fixa**, mostrados com a data de conferência e o aviso de que a simulação oficial do banco é a que vale. **Renda mínima** = 1ª parcela com seguros ÷ 0,30. Não inclui FGTS nem linhas subsidiadas.
9. **Outro bem:** mesmo motor, sem IOF nem seguros; tarifas opcionais pagas na contratação (entram no CET e no total).

## 5. Dados e arquitetura

Sem backend nem banco. As páginas (inclusive o AutoFin, para taxas, Price, SAC, TR, seguros, CET e renda mínima) importam `calc.js` (funções puras, também exportadas para o Node), `shared/tema.js`, `shared/icones.js` e o CSS comum. A única persistência é o tema, em `localStorage` (chave `carro_theme`, compartilhada com o AutoFin); o AutoFin também guarda a simulação (chave `carro_fin_v3`: tipo, campos, carros e perguntas marcadas). O Santo, novela, literatura usa `shared/ui.css` inteiro (só o CSS do que é só dele fica na página). O AutoFin continua com o próprio CSS de componentes, mas já usa `shared/base.css` (tokens, cabeçalho, hero e ícones), então tem o mesmo visual e o mesmo tema. Os ícones são um sprite SVG em `shared/icones.js` (e não um `.svg`, porque `<use href="arquivo.svg#id">` não funciona abrindo a página do disco).

```
utilitarios/
  index.html           # início com os cinco cartões
  shared/base.css            # tokens (espaço, tipografia, raios, cores), cabeçalho, hero; usado por todas
  shared/ui.css              # componentes (cartão, campo, resultado, grade de ferramentas); importa base.css
  shared/icones.js  tema.js  # sprite de ícones SVG e tema
  shared/motion.css  motion.js  # movimento comum às cinco páginas
  calc.js  calc.test.js
  combustivel/  parcelar/  rachar/        # uma página cada
  autofin/  santo-novela/                  # páginas únicas e suas documentações
```

## 6. Identidade visual

**Estilo:** limpo, em verde, com cartões de fio de 1px e sombras em camadas, controles ativos e botão principal em tinta escura, rótulos pequenos em caixa-alta e números tabulares. Uma cor de destaque por ferramenta, usada só no ícone, no rótulo, no foco e no número do resultado. **Sistema:** espaço em escala de 4 em 4 (4, 8, 12, 16, 24, 32, 48, 64), tipografia de 12 a 48 px, raios de 10/14/18/24 px, alvos de toque de 44 px, foco visível de 2 px, contraste AA nos dois temas. **Ícones:** SVG de traço de 1,75 px (sem emoji). **Movimento:** entrada em cascata, revelação ao rolar, números que contam até o valor, barras que crescem, tudo desligado em `prefers-reduced-motion`. Tema claro e escuro nas seis páginas, inclusive no Santo, novela, literatura, que deixou o visual roxo e dourado escuro.

![O logo do Utilitários](assets/logo.svg)

**Logo:** cinco blocos arredondados arrumados como uma caixa de ferramentas (três em cima, dois embaixo) sobre o verde da página. Cada bloco é uma ferramenta; na versão colorida ([mark.svg](assets/mark.svg)) cada um usa a cor do seu cartão. Arquivos: [logo.svg](assets/logo.svg), [mark.svg](assets/mark.svg) e [banner.svg](assets/banner.svg).

| Papel | Valor |
|---|---|
| Destaque da página inicial | `#0f7a5a` (`#0f9d54` e `#35d585` no tema escuro) |
| Fundo / cartão (claro) | `#eaf0ee` / `#ffffff` |
| Fundo / cartão (escuro) | `#1f2a2f` / `#2c3a41` |
| Texto | `#1b2a2e` / `#5d6e73` (claro) |
| AutoFin / Combustível / Parcelar / Rachar / Santo-novela | `#0f9d54` / `#d97706` / `#2563eb` / `#c2415b` / `#7c5cd6` (nas páginas, o combustível usa `#b45309` para o texto passar no contraste) |
| Sucesso / atenção / erro | `#09723d` / `#a34a07` / `#b83550` (`#35d585` / `#f5b44a` / `#ff8fa5` no escuro) |

Tipografia do sistema (sem fonte externa); ícones SVG: carro, casa, caixa, bomba de combustível, cartão, recibo e livro aberto. Os prompts para o Google Stitch estão em [STITCH-PROMPTS.md](STITCH-PROMPTS.md).

## 7. Como rodar ou visualizar

Abrir [index.html](index.html) no navegador, sem servidor. Os cálculos se conferem com `node calc.test.js`, que imprime `ok`.

## 8. Roteiro

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 1. Testar no celular | As cinco páginas no celular | Sem quebra de layout |
| 2. Corrigir as documentações | Lacunas do AutoFin e do Santo/Novela | Seção de lacunas das duas fechada |
| 3. Unificar o visual (feito) | AutoFin e Santo/Novela com `shared/base.css`, cabeçalho e tema comuns | Mesmo cabeçalho e tema nas cinco |
| 4. Publicar | Site estático (GitHub Pages, Netlify ou similar) | Endereço público no ar |

A [ORDEM-PROJETOS.md](../../ORDEM-PROJETOS.md) recomenda publicar o AutoFin primeiro.

## 9. Pontos em aberto

- [ ] Revisar a triagem da seção 2.
- [ ] AutoFin v2: conferir os valores de referência do imóvel com uma fonte oficial (o DFI de 0,007% ao mês é estimativa nossa; os demais vêm de blogs e simuladores que divergem) e atualizar `REF.data` quando reconferir. Decidir se FGTS e linhas subsidiadas entram.
- [ ] Testar no celular e publicar.
- [x] Unificar o visual do AutoFin e do Santo/Novela com as outras três (cabeçalho, tokens, tema e ícones; o AutoFin ainda tem CSS de componentes próprio).
- [ ] Gerar as telas no Stitch com o [STITCH-PROMPTS.md](STITCH-PROMPTS.md) e comparar com o código.
- [ ] Conferir o visual em celular e leitor de tela de verdade; só foi visto no navegador de testes (375 e 1280 px).
- [ ] Corrigir as inconsistências listadas nas documentações do [AutoFin](autofin/carro_financiamento-DOCUMENTACAO.md) e do [Santo, novela, literatura](santo-novela/DOCUMENTACAO.md); não as reli aqui.
- [ ] Nome do site e domínio; "Utilitários" é provisório.
- [ ] Aprovar o logo proposto.
- [ ] A pasta mistura a página inicial com as ferramentas; ao publicar, decidir se o `calc.js` vira pasta `lib/`.
- [ ] Páginas sem `CHANGELOG` nem versão: decidir como marcar a revisão dos cálculos.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [index.html](index.html) | Página inicial: hero, grade com os cinco cartões e três provas de valor |
| [calc.js](calc.js) e [calc.test.js](calc.test.js) | Cálculos puros (inclui os do financiamento) e os testes (`node calc.test.js`) |
| [shared/](shared/) | `base.css` e `ui.css` (visual), `icones.js` (ícones SVG), `tema.js` (tema) e `motion.css` e `motion.js` (movimento) compartilhados |
| [combustivel/](combustivel/), [parcelar/](parcelar/), [rachar/](rachar/) | As três ferramentas novas |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Prompts em inglês para gerar as telas no Google Stitch |
| [autofin/](autofin/) | Simulador de financiamento (carro, imóvel e outro bem) e a [documentação dele](autofin/carro_financiamento-DOCUMENTACAO.md) |
| [santo-novela/](santo-novela/) | Sugestor de nomes e a [documentação dele](santo-novela/DOCUMENTACAO.md) |
| [assets/](assets/) | Logo, símbolo e banner |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
