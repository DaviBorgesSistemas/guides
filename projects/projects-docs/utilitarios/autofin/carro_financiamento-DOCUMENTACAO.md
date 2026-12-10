# Financiamento de carro sem susto (carro_financiamento_facil.html)

Simulador de página única, com a marca "AutoFin", que mostra quanto um carro financiado vai custar de verdade e se a proposta do vendedor é justa. Compara vários carros, calcula IOF e CET, suporta Price e SAC e explica tudo em português simples. Funciona 100% offline, sem dependências externas, e salva o estado no navegador.

## 1. Visão geral e objetivo

O arquivo `carro_financiamento_facil.html` é voltado a quem vai financiar um carro e não domina os termos financeiros. O herói da página resume a proposta: "Vai financiar um carro? Descubra quanto ele realmente vai custar."

O usuário responde quatro perguntas (carro, entrada, prazo, taxa) e a página mostra, para cada carro: parcela, total pago, quanto paga a mais que o preço e o CET. Em seguida, dá um veredito geral (verde/amarelo/vermelho), lista pontos de atenção e permite conferir a parcela informada pelo vendedor. Complementam a página uma lista de perguntas para levar à loja, pegadinhas comuns, direitos do consumidor e um glossário.

Este arquivo substituiu a versão anterior, `carro_financiamento.html` (removida em out/2026). O motor de cálculo é o mesmo; a versão atual acrescenta a camada de orientação ao consumidor.

## 2. Conteúdo

Arquivo único, com HTML, CSS e JavaScript embutidos (1.086 linhas).

| Parte | Linhas | Para que serve |
|---|---|---|
| `<script>` no `<head>` | 8-15 | Aplica o tema salvo (ou o do sistema) antes de pintar a página, evitando piscar |
| `<style>` | 16-327 | Tokens de cor claro/escuro, layout, passos, cards, alertas, tabelas, gráfico, modal, responsivo |
| Corpo HTML | 329-522 | Topo, herói, 4 passos + extra, resumo ao vivo, seções de conteúdo, rodapé, barra inferior, modal de ajuda |
| `<script>` principal | 524-1084 | Estado, textos de ajuda, matemática, controles, gráfico, teste do vendedor, alertas, renderização |

## 3. Funcionalidades e fluxos

### 3.1 Topo
Barra fixa com a marca, uma navegação por âncoras (Simular, Resultado, Conferir vendedor, Perguntas, Seus direitos, Glossário) e um botão de tema claro/escuro.

### 3.2 Passos de simulação
1. **Carro**: uma linha por carro, com cor (usada em gráficos e tabelas), nome e preço. O botão "+ Comparar com outro carro" adiciona um novo e o "×" remove (aparece só quando há mais de um).
2. **Entrada**: slider de 0 a 80% do carro mais barato, sincronizado com campo em reais (arredondado a R$ 100). Atalhos: Sem entrada, 10%, 20%, 30% e 40%. Um texto explicativo comenta entradas pequenas (< 10%) ou grandes (≥ 30%).
3. **Prazo**: botões de 12x a 72x. Cada botão mostra a menor parcela e o menor total entre os carros naquele prazo. A partir de 60x aparece um aviso amarelo.
4. **Taxa de juros**: slider de 0,50% a 4,00% a.m., sincronizado com campo (até 20%). Atalhos: 0,99% (promoção), 1,30%, 1,69%, 1,97% (média), 2,20% e 2,50%. Abaixo, mostra o equivalente anual e uma etiqueta comparando com a taxa média do mercado: até 5% acima é "na média", até 25% acima é "acima", além disso é "bem acima".
5. **Extra (opcional)**: renda mensal, usada para o alerta de comprometimento. Em "Opções avançadas" ficam: incluir IOF, financiar IOF/tarifas/seguro, tarifas (R$), seguro prestamista (% do financiado), taxa média de mercado usada nas comparações (padrão 1,97%) e tipo de parcela (Price ou SAC).

### 3.3 Resumo ao vivo
Painel lateral fixo (telas ≥ 1000px) com o carro mais barato no total: parcela, total pago, preço e quanto paga a mais. Em telas menores vira uma barra fixa no rodapé.

### 3.4 Resultado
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
- **Quer ver todos os números?**: três blocos expansíveis: comparativo entre carros, parcela e total por prazo (gráfico de barras + tabela) e tabela de amortização mês a mês por carro.
- **Glossário**: 17 termos, a mesma fonte de texto do modal de ajuda.

### 3.8 Rodapé
Nota dinâmica com a taxa, o sistema e a situação do IOF, mais as fontes e o aviso de ferramenta educativa.

## 4. Arquitetura e tecnologias

- **Stack**: HTML, CSS e JavaScript puros (`"use strict"`, ES5), sem bibliotecas, CDN ou fontes externas. O gráfico é feito com `div`s e CSS, os ícones são SVG inline e a fonte é a do sistema.
- **Renderização**: `render()` recalcula tudo e redesenha via `innerHTML` (cards, resumo, veredito, alertas, tabelas, gráfico, teste do vendedor) a cada mudança. Os botões de ajuda usam delegação de evento no `document`.
- **Persistência**: `localStorage`, com a chave `carro_fin_v3` para estado, carros e próximo id, e a chave `carro_theme` para o tema. Todo acesso fica protegido por `try/catch`.

### Estado (`S`)
| Campo | Significado |
|---|---|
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

`cars` guarda a lista de `{id, name, brand, price, color}`. Os valores iniciais são Onix Plus Premier 1.0 Turbo (R$ 111.007), City LX (R$ 111.015) e Versa Advance (R$ 110.269), pela FIPE set/2026.

### Funções principais
| Função | Papel |
|---|---|
| `pmt(pv, i, n)` | Parcela Price; se `i = 0`, retorna `pv/n` |
| `schedule(P, i, n, sac)` | Tabela de amortização (Price ou SAC) |
| `iofFactor(i, n, sac)` | Fator de IOF por unidade de principal: 0,38% + 0,0082% × Σ(amortização × min(30k, 365)) |
| `irr(net, parcs)` | CET mensal por bisseção (TIR do fluxo líquido) |
| `solveRate(pv, pmtv, n)` | Taxa implícita de uma parcela Price por bisseção; `null` se parcela < pv/n |
| `calc(car, n)` | Resultado completo de um carro em um prazo |
| `sellerTest()` | Teste da proposta do vendedor |
| `buildAlerts(valid, best)` | Gera os alertas e devolve o pior nível |
| `render()`, `syncControls()` | Recalculam e redesenham a página |
| `barChart(el, groups)` | Gráfico de barras agrupadas |
| `buildCarRows()`, `buildChecklist()`, `buildSchedSel()`, `renderSched()` | Partes da interface |
| `openHelp(k)`, `closeHelp()`, `setTheme(t)` | Modal de ajuda e tema |

### Fórmulas
- Parcela Price: `PMT = PV · i · (1+i)^n / ((1+i)^n − 1)`; SAC: amortização constante `PV/n` + juros sobre o saldo.
- Valor contratado: se encargos são financiados, `(financiado + tarifas + seguro) / (1 − fator IOF)`; caso contrário, `financiado + seguro` (IOF e tarifas são pagos à vista).
- Seguro: `% × (financiado + tarifas financiadas)`.
- Custo do crédito: `Σ parcelas + pago à vista − financiado`; total pago: `entrada + Σ parcelas + pago à vista`.
- CET: taxa `r` tal que `financiado − pago à vista = Σ parcela_k / (1+r)^k`.
- Taxa anual: `(1 + i)^12 − 1`.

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
- **Estado da versão anterior não migra**: a chave mudou de `carro_fin_v2` para `carro_fin_v3`, então simulações salvas na versão anterior não são carregadas.

## 9. Fontes

- `projects/projects-docs/utilitarios/autofin/carro_financiamento_facil.html` (leitura integral).
- Referências citadas na página: Decreto 6.306/2007 (IOF PF: 0,38% + 0,0082% ao dia, base de até 365 dias); Banco Central (crédito para aquisição de veículos PF, 26,4% a.a. em jun/2026 ≈ 1,97% a.m.); Tabela FIPE set/2026 (preços de exemplo); Código de Defesa do Consumidor, arts. 39, I, e 52, § 2º.
