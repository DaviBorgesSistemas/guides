# AutoFin: financiamento sem susto (carro_financiamento_facil.html)

Simulador de página única, com a marca "AutoFin", que mostra quanto um financiamento vai custar de verdade. Tem um seletor **"O que você vai financiar?"** com três tipos: **Carro** (compara vários carros, calcula IOF e CET e confere a proposta do vendedor), **Imóvel** (taxa ao ano, TR, seguros MIP e DFI, renda mínima) e **Outro bem** (genérico). Os três usam o mesmo motor de Price e SAC e mostram a tabela de amortização completa, que se copia como CSV. Explica tudo em português simples. Funciona 100% offline, sem dependências externas, e salva o estado no navegador.

## 1. Visão geral e objetivo

O arquivo `carro_financiamento_facil.html` é voltado a quem vai financiar um carro e não domina os termos financeiros. O herói da página resume a proposta: "Vai financiar? Descubra quanto vai realmente custar."

No tipo Carro, o usuário responde quatro perguntas (carro, entrada, prazo, taxa) e a página mostra, para cada carro: parcela, total pago, quanto paga a mais que o preço e o CET. Em seguida, dá um veredito geral (verde/amarelo/vermelho), lista pontos de atenção e permite conferir a parcela informada pelo vendedor. Complementam a página uma lista de perguntas para levar à loja, pegadinhas comuns, direitos do consumidor e um glossário.

Este arquivo substituiu a versão anterior, `carro_financiamento.html` (removida em out/2026). O motor de cálculo é o mesmo; a versão atual acrescenta a camada de orientação ao consumidor.

## 2. Conteúdo

Arquivo único, com HTML, CSS e JavaScript embutidos (1.408 linhas). A matemática de taxas, Price, SAC, TR, seguros, CET e renda mínima mora em [`../calc.js`](../calc.js) (testada em `calc.test.js`) e a página a importa.

| Parte | Linhas | Para que serve |
|---|---|---|
| `<script>` no `<head>` | 8-15 | Aplica o tema salvo (ou o do sistema) antes de pintar a página, evitando piscar |
| `<style>` | 18-359 | Tokens de cor claro/escuro, layout, passos, cards, alertas, tabelas, gráfico, modal, responsivo |
| Corpo HTML | 361-624 | Topo, herói, seletor de tipo, passos do carro e do imóvel/outro bem, resumo ao vivo, seções de conteúdo, rodapé, barra inferior, modal de ajuda |
| `<script>` principal | 625-1396 | Estado, textos de ajuda, matemática, controles, gráfico, teste do vendedor, alertas, renderização |

## 3. Funcionalidades e fluxos

### 3.1 Topo
Barra fixa com a marca, uma navegação por âncoras (Simular, Resultado, Conferir vendedor, Perguntas, Seus direitos, Glossário) e um botão de tema claro/escuro. "Conferir vendedor" e "Perguntas" só aparecem no tipo Carro.

### 3.1b Seletor de tipo
O primeiro cartão pergunta **"O que você vai financiar?"** com três botões (Carro, Imóvel, Outro bem; ícones car, home e box). Cada elemento da página que vale só para alguns tipos leva o atributo `data-t="carro"`, `"imovel"`, `"outro"` (ou vários separados por espaço) e `applyTipo()` o esconde com `hidden`. Os campos de cada tipo são guardados em separado (`B.imovel`, `B.outro`), então trocar de tipo não perde o que foi digitado. O tipo escolhido e os campos ficam no `localStorage`.

### 3.2 Passos de simulação (tipo Carro)
1. **Carro**: uma linha por carro, com cor (usada em gráficos e tabelas), nome e preço. O botão "+ Comparar com outro carro" adiciona um novo e o "×" remove (aparece só quando há mais de um).
2. **Entrada**: slider de 0 a 80% do carro mais barato, sincronizado com campo em reais (arredondado a R$ 100). Atalhos: Sem entrada, 10%, 20%, 30% e 40%. Um texto explicativo comenta entradas pequenas (< 10%) ou grandes (≥ 30%).
3. **Prazo**: botões de 12x a 72x. Cada botão mostra a menor parcela e o menor total entre os carros naquele prazo. A partir de 60x aparece um aviso amarelo.
4. **Taxa de juros**: slider de 0,50% a 4,00% a.m., sincronizado com campo (até 20%). Atalhos: 0,99% (promoção), 1,30%, 1,69%, 1,97% (média), 2,20% e 2,50%. Abaixo, mostra o equivalente anual e uma etiqueta comparando com a taxa média do mercado: até 5% acima é "na média", até 25% acima é "acima", além disso é "bem acima".
5. **Extra (opcional)**: renda mensal, usada para o alerta de comprometimento. Em "Opções avançadas" ficam: incluir IOF, financiar IOF/tarifas/seguro, tarifas (R$), seguro prestamista (% do financiado), taxa média de mercado usada nas comparações (padrão 1,97%) e tipo de parcela (Price ou SAC).

### 3.2b Passos de simulação (Imóvel e Outro bem)
Os dois tipos compartilham quatro passos (`data-t="imovel outro"`); os títulos e os campos específicos mudam com o tipo.

| Passo | Imóvel | Outro bem |
|---|---|---|
| 1 Valor e entrada | Valor do imóvel (padrão R$ 400.000) e entrada (R$ 80.000). Atalhos 10, 20, 30 e 40% do imóvel. Mostra a cota de referência: no SAC o banco financia até 80% (entrada mínima 20%), na Price até 70% (entrada mínima 30%) | Valor do bem (R$ 20.000) e entrada (R$ 2.000). Atalhos Sem entrada, 10, 20, 30 e 40% do bem |
| 2 Prazo | Em **anos**, até 35 (padrão 30); atalhos 10, 15, 20, 30 e 35 anos. Acima de 35 a conta usa 35 e avisa | Em **meses**, de 1 a 360 (padrão 24); atalhos 6, 12, 24, 36, 48 e 60 |
| 3 Taxa | Em **% ao ano** (padrão 11,5); atalhos 10, 11,5 e 12. Mostra a taxa mensal equivalente | Em **% ao mês** (padrão 2); atalhos 1, 1,5, 2, 3 e 5. Mostra a taxa anual equivalente |
| 4 Extras | Idade (padrão 30), renda bruta mensal (opcional), tipo de parcela (**SAC** é o padrão) e, em "Seguros, taxa e correção (valores de referência, editáveis)": MIP, DFI, taxa de administração e TR | Tarifas pagas na contratação (opcional) e tipo de parcela (Price é o padrão) |

Os valores de referência do imóvel (taxa de 11,5% ao ano, MIP pela idade, DFI, administração de R$ 25 por mês, TR 0, cota de 80% e 70%, teto de R$ 2,25 milhões, prazo de 35 anos, limite de 30% da renda) ficam no objeto `REF` do script e **nunca são regra fixa**: MIP e DFI vazios usam a referência, e qualquer valor digitado a substitui. A página mostra a data de conferência (`REF.data`, hoje "dez/2026") e o aviso "A simulação oficial do banco é a que vale" no passo 1, no resultado, nos alertas e no rodapé, com as fontes. Sem IOF nos dois tipos.


Painel lateral fixo (telas ≥ 1000px) com o carro mais barato no total: parcela, total pago, preço e quanto paga a mais. Em telas menores vira uma barra fixa no rodapé.

### 3.3b Resultado de Imóvel e Outro bem
Um único cartão (`renderBem`): parcela em destaque (1ª e última quando a parcela muda, ou seja, em SAC, com seguros ou com TR), barra empilhada (entrada, financiado, juros e encargos), total pago e quanto paga a mais, e o detalhamento (valor, entrada, financiado, juros, TR somada, MIP, DFI e administração em total, tarifas, CET, 1ª e última parcela, total). No **Imóvel** há ainda o veredito (verde, amarelo ou vermelho), a **renda mínima necessária** (1ª parcela ÷ 0,30) e o botão "Ver a tabela de amortização". No Outro bem não há veredito, só um aviso informativo sobre o CET.

Alertas do **Imóvel**:

| Alerta | Regra |
|---|---|
| Cota | Amarelo se financiar mais de 80% (SAC) ou 70% (Price) do valor; senão verde |
| Teto do SFH | Amarelo se o imóvel passar de R$ 2.250.000 |
| Prazo | Amarelo se passar de 35 anos (a conta usa 35) |
| Renda | 1ª parcela com seguros ≤ 30% da renda bruta verde, até 35% amarelo, acima vermelho; sem renda, aviso informativo com a renda mínima |
| Juros e encargos | Amarelo se somarem 100% ou mais do financiado |
| TR | Informativo quando a TR é maior que 0 |
| CET e banco | Informativos: comparar pelo CET e a simulação oficial do banco é a que vale |

### 3.4 Resultado (Carro)
- **Veredito**: caixa verde, amarela ou vermelha conforme o pior alerta. Informa o carro mais barato no total e quanto se paga a mais que o preço.
- **Cards por carro**: parcela em destaque (no SAC, 1ª e última), barra empilhada (entrada / financiado / juros e encargos), frase-resumo ("A cada R$ 100 financiados, você devolve R$ X") e um bloco expansível com o detalhamento (preço, entrada, financiado, IOF, tarifas, seguro, contratado, juros, CET, total e peso na renda). Com mais de um carro, o mais barato recebe o selo "Mais barato no total".
- Termos sublinhados com "?" abrem um modal com a explicação do glossário. O modal fecha com Esc, com o botão × ou clicando fora, e devolve o foco ao elemento de origem.

### 3.5 Conferir a proposta do vendedor
O usuário escolhe o carro e digita a parcela que o vendedor falou. Opcionalmente, informa o número de parcelas (vazio = prazo escolhido) e o valor financiado (vazio = preço − entrada). A página então:
- calcula a taxa implícita por bisseção (`solveRate`);
- compara com a parcela esperada na taxa média do mercado com IOF;
- classifica a diferença: até ±2% "Parece justa"; abaixo de −2% "Abaixo da média — bom sinal"; de 2% a 8% acima "Um pouco acima"; mais de 8% acima "Atenção";
- mostra a taxa embutida, a taxa esperada, as duas parcelas e a diferença no total;
- se a parcela vezes o prazo for menor que o financiado, mostra "Os números não fecham".

O resultado também entra na lista de alertas.

### 3.6 Pontos de atenção
Lista ordenada (vermelho, amarelo, informativo, verde) gerada por `buildAlerts`, cobrindo:

| Alerta | Regra |
|---|---|
| Taxa vs. mercado | ≤ 1,00% a.m. avisa para conferir o preço; até 5% acima da média é ok; até 25% acima é amarelo; acima disso é vermelho |
| Juros e encargos | Custo do crédito sobre o financiado: < 50% ok, 50-80% amarelo, ≥ 80% vermelho |
| CET vs. taxa | Amarelo se o CET anual passar a taxa anual em mais de 3 p.p. |
| Renda | Parcela ≤ 30% da renda ok, 30-35% amarelo, > 35% vermelho |
| Prazo | 60x amarelo, 72x vermelho |
| Entrada | < 10% vermelho, 10-20% amarelo, ≥ 20% ok |
| Seguro/tarifas | Informativo, quando algum dos dois é informado |
| Vendedor | Resultado do teste da seção 3.5 |

### 3.7 Conteúdo de apoio
- **Pergunte isto ao vendedor**: 9 perguntas com explicação, marcáveis (o estado é salvo) e com botão para copiar a lista em texto para o WhatsApp. Usa a Clipboard API e cai para `execCommand("copy")` se ela não estiver disponível.
- **Pegadinhas mais comuns**: 8 itens expansíveis (prazo longo, juros zero, seguro obrigatório, comissão embutida, valor financiado inflado, assinar sem ler, pagamento por fora, avaliação do usado).
- **Seus direitos**: custo total antes de assinar, redução de juros na quitação antecipada (CDC art. 52 § 2º), seguro não obrigatório (CDC art. 39, I), tarifas, cópia do contrato, Procon e consumidor.gov.br.
- **Quer ver todos os números?**: três blocos expansíveis: comparativo entre carros e parcela e total por prazo (gráfico de barras + tabela), só no Carro, e a **tabela de amortização**, comum aos três tipos (seção 3.7b).
- **Glossário**: 23 termos (os de imóvel: TR, MIP, DFI, taxa de administração, cota de financiamento, SAC e Price no imóvel e renda mínima), a mesma fonte de texto do modal de ajuda.

### 3.7b Tabela de amortização
Bloco expansível `#amortBox`, para os três tipos (no Carro há um seletor do carro). Colunas: **Nº, Prestação, Juros, Amortização, Saldo devedor**; com TR acima de zero entra a coluna **TR** (antes do saldo) e no Imóvel entram **Seguros e taxa** e **Total do mês**. A "Prestação" é juros mais amortização; os seguros ficam à parte. A tabela rola dentro de uma caixa de 360 px (vertical e horizontal, com cabeçalho e primeira coluna fixos, e foco por teclado), então a página não ganha rolagem lateral no celular. O botão **"Copiar tabela (CSV)"** copia o texto com `;` como separador e vírgula decimal, para colar no Excel ou no Planilhas. No Imóvel e no Outro bem, o botão "Ver a tabela de amortização" do resultado abre o bloco.

### 3.8 Rodapé
Nota dinâmica com a taxa, o sistema e a situação do IOF, mais as fontes e o aviso de ferramenta educativa.

## 4. Arquitetura e tecnologias

- **Stack**: HTML, CSS e JavaScript puros (`"use strict"`, ES5), sem bibliotecas, CDN ou fontes externas. O gráfico é feito com `div`s e CSS, os ícones são SVG inline e a fonte é a do sistema.
- **Renderização**: `render()` recalcula tudo e redesenha via `innerHTML` (cards, resumo, veredito, alertas, tabelas, gráfico, teste do vendedor) a cada mudança. Os botões de ajuda usam delegação de evento no `document`.
- **Persistência**: `localStorage`, com a chave `carro_fin_v3` para estado, carros e próximo id, e a chave `carro_theme` para o tema. Todo acesso fica protegido por `try/catch`.

### Estado (`S`)
| Campo | Significado |
|---|---|
| `tipo` | `"carro"`, `"imovel"` ou `"outro"` |
| `entrada` | Entrada em reais (padrão 26.000) |
| `rate` | Taxa em centésimos de % (197 = 1,97% a.m.) |
| `prazo` | Meses (padrão 48) |
| `sac` | `true` = SAC, `false` = Price |
| `iof`, `finEnc` | Incluir IOF; financiar IOF, tarifas e seguro |
| `tarifas`, `seguro`, `renda` | R$, % do financiado, R$ |
| `mkt` | Taxa média de mercado em centésimos de % (padrão 197) |
| `stCar`, `stParc`, `stN`, `stBase` | Entradas do teste do vendedor |
| `sched` | Carro exibido na tabela de amortização |
| `chk` | Perguntas marcadas na lista |

`B` guarda os campos de Imóvel e Outro bem: `B.imovel = { valor, entrada, prazo (anos), taxa (% ao ano), tr, idade, renda, mip, dfi, adm, sac }` (`mip` e `dfi` nulos = referência) e `B.outro = { valor, entrada, prazo (meses), taxa (% ao mês), tarifas, sac }`.

`cars` guarda a lista de `{id, name, brand, price, color}`. Os valores iniciais são Onix Plus Premier 1.0 Turbo (R$ 111.007), City LX (R$ 111.015) e Versa Advance (R$ 110.269), pela FIPE set/2026.

### Funções principais
| Função | Papel |
|---|---|
| `pmt(pv, i, n)`, `schedule(P, i, n, sac)` | Apelidos de `Calc.pmt` e `Calc.cronograma` (em `calc.js`): parcela Price e tabela de amortização (Price ou SAC, com TR opcional) |
| `iofFactor(i, n, sac)` | Fator de IOF por unidade de principal: 0,38% + 0,0082% × Σ(amortização × min(30k, 365)) |
| `Calc.taxaInterna(net, parcs)` | CET mensal por bisseção (TIR do fluxo líquido) |
| `solveRate(pv, pmtv, n)` | Taxa implícita de uma parcela Price por bisseção; `null` se parcela < pv/n |
| `calc(car, n)` | Resultado completo de um carro em um prazo |
| `sellerTest()` | Teste da proposta do vendedor |
| `buildAlerts(valid, best)` | Gera os alertas e devolve o pior nível |
| `render()`, `syncControls()` | Recalculam e redesenham a página |
| `barChart(el, groups)` | Gráfico de barras agrupadas |
| `buildCarRows()`, `buildChecklist()`, `buildSchedSel()`, `renderSched()` | Partes da interface |
| `openHelp(k)`, `closeHelp()`, `setTheme(t)` | Modal de ajuda e tema |
| `applyTipo()`, `setBInputs()` | Mostram só o que vale para o tipo escolhido; preenchem os campos de Imóvel e Outro bem ao trocar de tipo |
| `calcBem()`, `renderBem()`, `syncBem()`, `buildAlertsBem()` | Cálculo, tela, textos de apoio e alertas do Imóvel e do Outro bem |
| `paintAlerts(L)` | Ordena e desenha a lista de alertas (comum aos três tipos) |
| `renderSched()`, `copiar(txt, btn, msg)` | Tabela de amortização e cópia para a área de transferência |

Funções de `calc.js` usadas pelos tipos novos: `taxaMensal`, `taxaAnual`, `pmt`, `cronograma`, `taxaInterna`, `mipReferencia`, `rendaMinima` e `financiar`.

### Fórmulas
- Parcela Price: `PMT = PV · i · (1+i)^n / ((1+i)^n − 1)`; SAC: amortização constante `PV/n` + juros sobre o saldo.
- Valor contratado: se encargos são financiados, `(financiado + tarifas + seguro) / (1 − fator IOF)`; caso contrário, `financiado + seguro` (IOF e tarifas são pagos à vista).
- Seguro: `% × (financiado + tarifas financiadas)`.
- Custo do crédito: `Σ parcelas + pago à vista − financiado`; total pago: `entrada + Σ parcelas + pago à vista`.
- CET: taxa `r` tal que `financiado − pago à vista = Σ parcela_k / (1+r)^k`.
- Taxa anual: `(1 + i)^12 − 1`. Do ano para o mês (Imóvel): `i = (1 + anual)^(1/12) − 1`.
- **TR** (Imóvel): todo mês o saldo é corrigido antes dos juros, `base = saldo × (1 + TR)`, `juros = base × i`. No SAC a amortização é `base ÷ (meses que faltam)`; na Price a parcela é recalculada sobre a base. Com TR = 0 volta às fórmulas comuns. A soma das amortizações é o financiado mais a correção.
- **Seguros do Imóvel**, por mês: `MIP × saldo devedor do início do mês + DFI × valor do imóvel + taxa de administração`. A parcela do mês é a prestação mais esse valor.
- **MIP de referência:** reta entre os dois exemplos pesquisados (R$ 65 por mês aos 30 anos e R$ 190 aos 60, para R$ 360 mil), ou seja, 0,0181% e 0,0528% ao mês do saldo; idade limitada a 18 e 80 anos. **DFI de referência:** 0,007% ao mês do valor do imóvel (aprox. R$ 28 por mês em R$ 400 mil); **é uma estimativa nossa, sem fonte citada**.
- **Imóvel e Outro bem:** `P = valor − entrada`; total pago = entrada + soma das parcelas com seguros + tarifas; CET = taxa `r` tal que `P − tarifas = Σ parcela_k / (1 + r)^k`; **renda mínima** = 1ª parcela ÷ 0,30.

## 5. Design e identidade visual

- **Tema**: claro e escuro, com o atributo `data-theme` no `<html>`. Segue o sistema na primeira visita e a escolha do botão depois. `color-scheme` acompanha o tema escolhido, não o do sistema.
- **Paleta**: verde como cor principal (`--green`, positivo e ações), amarelo (`--yellow`, atenção), vermelho (`--red`, juros e alertas) e azul (`--blue`, entrada e informativos). O herói usa um gradiente verde.
- **Formas**: raio de 18px nos cards e 12px nos controles; chips em pílula; sombras suaves.
- **Checkbox próprio**, legível nos dois temas.
- **Cores dos carros**: `#EF9F27, #378ADD, #1D9E75, #E24B4A, #7F77DD, #D4537E, #63a832, #0a8fa0, #c46b1a, #888780, #b44ac0, #e07b39`.
- **Responsivo**:
  - ≤ 999px: uma coluna e barra de resumo no rodapé.
  - ≤ 720px: linhas de carro em duas linhas, prazos em 3 colunas, grades em uma coluna.
  - ≤ 380px: prazos em 2 colunas.
  - As tabelas rolam na horizontal com a primeira coluna fixa.
- **Acessibilidade**: foco visível, `aria-label` nos campos, `aria-live` no resumo, modal com `role="dialog"` e campos numéricos com `inputmode` adequado.

## 6. Como visualizar ou executar

Abrir `projects/projects-docs/utilitarios/autofin/carro_financiamento_facil.html` diretamente em qualquer navegador moderno. Não requer servidor, build nem internet.

## 7. Pendências e próximos passos visíveis

Nenhum TODO explícito no arquivo. O próprio rodapé lembra que tarifas e seguro variam por banco e estado, e que o CET real da proposta pode diferir.

## 8. Lacunas e inconsistências

- **Conflito de classe `.mx`**: a tabela "Parcela e total em cada prazo" (`#mxTable`) usa a classe `mx`, que também é a do botão de fechar do modal (`position: absolute; width: 36px; height: 36px; border-radius: 50%`). A tabela herda esse estilo e tende a aparecer deformada.
- **Campo `brand` sem uso**: os carros têm `brand` (marca · ano), mas não há campo para editá-lo e ele não aparece na interface. Carros novos são criados com `brand` vazio.
- **Comparação parcial no teste do vendedor**: a parcela "esperada" inclui só o IOF, não tarifas nem seguro. Propostas com esses encargos tendem a sair como "acima do esperado", o que o próprio texto do resultado sugere investigar.
- **Teste do vendedor só em Price**: o teste supõe parcela fixa mesmo quando a simulação está em SAC (está indicado no texto do resultado).
- **Sem "aplicar a todos"**: a taxa implícita encontrada no teste não pode ser aplicada ao simulador com um clique, como existia na versão anterior.
- **Entrada relativa ao carro mais barato**: o percentual do slider e dos atalhos é sobre o carro mais barato; o percentual real de cada carro aparece no detalhamento do card.
- **Slider de taxa limitado**: o slider vai de 0,50% a 4,00%, mas o campo aceita até 20%; acima de 4%, o slider fica no limite.
- **Alertas fora da navegação**: a seção "Pontos de atenção" não tem link no topo; o acesso é pelo link do veredito.
- **Código morto**: o parâmetro `mult` de `bindNum` nunca é usado.
- **Valores de referência do imóvel** vêm de blogs e simuladores, que divergem; só o MIP (por dois exemplos) e a taxa de administração têm número nas fontes. A data de conferência é fixa no código (`REF.data`) e precisa ser atualizada quando alguém reconferir. FGTS e linhas subsidiadas (Minha Casa, Minha Vida) **não** entram.
- **Outro bem sem IOF nem seguro**, e com tarifas só à vista (não financiadas).
- **Vendedor, perguntas e pegadinhas** valem só para carro e ficam escondidos nos outros tipos.
- **Estado salvo anterior**: a chave `carro_fin_v3` continua a mesma; quem já tinha uma simulação salva a mantém (o tipo vale Carro) e os campos novos entram com os valores padrão.
- **Estado da versão anterior não migra**: a chave mudou de `carro_fin_v2` para `carro_fin_v3`, então simulações salvas na versão anterior não são carregadas.

## 9. Fontes

- `projects/projects-docs/utilitarios/autofin/carro_financiamento_facil.html` (leitura integral).
- Valores de referência do imóvel (cota de 80% e 70%, teto de R$ 2,25 milhões, 35 anos, 10% a 12% ao ano mais TR, MIP, administração de R$ 25, limite de 30% da renda): as cinco fontes listadas no rodapé da página (CNN Brasil, Bora Investir/B3, Calculadora Brasil, Serasa e Valor Final) e no [README](../README.md).
- Referências citadas na página: Decreto 6.306/2007 (IOF PF: 0,38% + 0,0082% ao dia, base de até 365 dias); Banco Central (crédito para aquisição de veículos PF, 26,4% a.a. em jun/2026 ≈ 1,97% a.m.); Tabela FIPE set/2026 (preços de exemplo); Código de Defesa do Consumidor, arts. 39, I, e 52, § 2º.
