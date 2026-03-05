# Cláusulas de Guarda e Premature Return – Guia de Referência

Contexto: contratos empresariais e de investimento — Term Sheet, Acordo de Sócios, Mútuo Conversível, SAFE, M&A.

## Índice

- [1. Cláusulas de Guarda](#1-cláusulas-de-guarda)
  - [1.1 O que são](#11-o-que-são)
  - [1.2 Objetivo central](#12-objetivo-central)
  - [1.3 Onde aparecem](#13-onde-aparecem)
  - [1.4 Tipos mais comuns](#14-tipos-mais-comuns)
- [2. Premature Return (Retorno Prematuro)](#2-premature-return-retorno-prematuro)
  - [2.1 O que é](#21-o-que-é)
  - [2.2 Onde aparece](#22-onde-aparece)
  - [2.3 Diferença entre Premature Return e exit](#23-diferença-entre-premature-return-e-exit)
  - [2.4 Por que existe](#24-por-que-existe)
  - [2.5 Formas clássicas](#25-formas-clássicas)
  - [2.6 Riscos para o fundador](#26-riscos-para-o-fundador)
  - [2.7 Quando é razoável](#27-quando-é-razoável)
  - [2.8 Conexão com Cláusulas de Guarda](#28-conexão-com-cláusulas-de-guarda)
  - [2.9 Exemplos práticos](#29-exemplos-práticos)
  - [2.10 Como negociar](#210-como-negociar)
  - [2.11 Premature Return vs. Cláusula Penal](#211-premature-return-vs-cláusula-penal)

---

## 1. Cláusulas de Guarda

### 1.1 O que são

"Cláusulas de guarda" não é um termo técnico padronizado no direito brasileiro. Na prática, quando o termo aparece em contratos empresariais, refere-se a:

- Cláusulas que **protegem** uma parte contra riscos específicos
- Cláusulas que **preservam direitos** e evitam abuso
- Cláusulas que "guardam" o **investimento**, o **controle** ou o **valor** do negócio
- Cláusulas típicas de **proteção do investidor** em startups e M&A

> Cláusulas de guarda = cláusulas de proteção, blindagem e preservação.

### 1.2 Objetivo central

> Se algo der errado, ou se o outro lado fizer algo prejudicial, o contrato tem mecanismos para proteger a parte exposta ao risco.

Essas cláusulas servem para:

- Evitar dano e reduzir risco
- Impedir decisões prejudiciais unilaterais
- Garantir regras de governança
- Evitar que uma parte seja prejudicada sem recurso contratual

### 1.3 Onde aparecem

- **Term Sheet**
- **Acordo de Sócios / Shareholders Agreement**
- Contratos de investimento: mútuo conversível, SAFE, equity
- Contratos de aquisição (M&A)
- Contratos de parceria estratégica e licenciamento

### 1.4 Tipos mais comuns

#### A) Cláusulas de governança (guardam o controle)

Impedem o fundador ou sócio majoritário de tomar decisões que prejudiquem o investidor ou os minoritários.

- **Matérias reservadas** (reserved matters): lista de decisões que exigem aprovação do investidor
- **Direito de veto**
- **Quóruns qualificados** para decisões críticas

Decisões que tipicamente entram nessa lista:
- Vender a empresa ou ativos relevantes
- Mudar o objeto social
- Aumentar pró-labore dos sócios
- Contrair dívidas acima de determinado valor
- Emitir novas quotas ou ações
- Distribuir lucros
- Contratar parentes ou terceiros relacionados
- Criar nova classe de ações ou alterar regras de vesting

#### B) Cláusulas econômicas (guardam o valor do investimento)

Protegem o investidor contra diluição ou perda econômica.

| Cláusula | Proteção |
|---|---|
| **Anti-diluição** (full ratchet / weighted average) | Ajusta o preço de conversão em down rounds |
| **Preferência de liquidação** (liquidation preference) | Investidor recebe primeiro em eventos de saída |
| **Tag along** | Investidor pode vender nas mesmas condições que o fundador |
| **Drag along** | Investidor pode forçar a venda da empresa |
| **Direito de preferência** | Investidor pode participar de novas rodadas |

**Exemplo:** se o investidor entrou a R$ 10M de valuation e a empresa faz uma rodada subsequente a R$ 5M (down round), a cláusula de anti-diluição pode ajustar a participação do investidor para compensar a redução de valor.

#### C) Cláusulas de integridade e transparência (guardam a informação)

- Obrigação de enviar relatórios mensais e demonstrações financeiras
- Direito de auditoria
- Obrigação de notificar eventos relevantes (processos judiciais, mudanças de controle, perda de clientes chave)
- Obrigação de manter contabilidade formal

Sem transparência, o investidor perde capacidade de avaliar o risco do investimento.

#### D) Cláusulas de permanência e alinhamento (guardam o time)

O investidor investe no time tanto quanto no produto.

| Cláusula | Objetivo |
|---|---|
| **Vesting** com cliff | Fundador "ganha" participação ao longo do tempo |
| **Lock-up** | Proibição de vender quotas por determinado período |
| **Non-compete** | Fundador não pode criar empresa concorrente |
| **Non-solicitation** | Fundador não pode aliciar equipe ou clientes |
| **Dedicação exclusiva** | Fundador não pode ter outros vínculos sem aprovação |

#### E) Cláusulas de penalidade (guardam o cumprimento)

> "Se você fizer isso, acontece aquilo."

- Multa contratual
- Indenização por perdas e danos
- Perda de direitos (ex.: perda de voto)
- Reversão de quotas (no contexto de vesting)
- Recompra de participação a valor reduzido

#### F) Cláusulas de saída (guardam a saída)

- **Drag along:** investidor pode forçar venda da empresa se os demais sócios não concordarem
- **Tag along:** sócio minoritário acompanha a venda nas mesmas condições
- **Put option:** investidor pode vender a participação de volta à empresa ou aos sócios
- **Call option:** empresa ou sócio pode recomprar a participação do investidor
- **Liquidação preferencial:** investidor recebe antes dos demais em qualquer evento de saída

---

## 2. Premature Return (Retorno Prematuro)

### 2.1 O que é

> O investidor recupera o dinheiro **antes do esperado**, em condições especiais, porque um evento contratualmente previsto ocorreu.

Isso acontece quando o investimento foi estruturado para um horizonte de 3–5 anos (crescimento, novas rodadas, venda ou IPO), mas o contrato prevê mecanismos que permitem ao investidor:

- Pedir o dinheiro de volta antecipadamente
- Receber uma compensação ou prêmio
- Receber liquidação preferencial em venda precoce
- Acionar um gatilho de resgate

### 2.2 Onde aparece

- Mútuo conversível
- SAFE com cláusulas híbridas de resgate
- Debêntures conversíveis
- Acordos com cláusula de resgate (redemption right)
- Investimentos com put option
- Investimentos com retorno mínimo garantido

### 2.3 Diferença entre Premature Return e exit

| | Exit normal | Premature Return |
|---|---|---|
| **O que é** | Venda da empresa, IPO, investidor vende participação | Investidor exige retorno antecipado |
| **Quando ocorre** | No plano natural de crescimento | Antes do plano natural |
| **Quem inicia** | Negociação bilateral | Investidor aciona gatilho contratual |
| **Resultado para a empresa** | Continuidade ou fusão | Pressão financeira imediata |

### 2.4 Por que existe

Porque investidores sabem que uma startup pode:

- Travar sem conseguir crescer (zumbi)
- Ficar sem runway e não conseguir nova rodada
- Perder os fundadores-chave
- Mudar de rumo sem resultados
- Nunca atingir escala suficiente para uma saída expressiva

O Premature Return é o mecanismo que impede o investidor de ficar preso indefinidamente num investimento estagnado.

### 2.5 Formas clássicas

#### 1. Resgate do investimento (redemption right)

O investidor ganha o direito de exigir o dinheiro de volta após um prazo.

> "Se em 36 meses não houver evento de liquidez qualificado, o investidor pode exigir resgate do aporte acrescido de X% ao ano."

Mais comum em investimentos de perfil private equity do que em VC tradicional.

#### 2. Put option (opção de venda)

O investidor pode obrigar a empresa ou os sócios a comprar sua participação.

> "Se não houver rodada qualificada até 24 meses, o investidor pode exercer put option sobre sua participação."

#### 3. Gatilho por descumprimento (default)

Se a empresa descumpre obrigações contratuais, o investidor pode acelerar o retorno:

- Acceleração da dívida (vencimento antecipado)
- Exigência de devolução do aporte
- Aplicação de multa contratual
- Conversão com desconto maior
- Execução de garantias (quando existirem)

Exemplos de eventos de default:
- Fraude contábil ou desvio de recursos
- Não envio de relatórios obrigatórios
- Mudança de controle sem aprovação
- Pedido de falência ou recuperação judicial
- Venda de ativos relevantes sem aprovação

#### 4. Preferência de liquidação em venda precoce

O investidor não exige devolução em dinheiro, mas tem prioridade no recebimento em caso de venda antecipada.

**Exemplo:**
- Empresa vendida por R$ 3M
- Investidor aportou R$ 1M com preferência 1x
- Resultado: investidor recebe R$ 1M primeiro; o restante (R$ 2M) é distribuído entre os demais sócios proporcionalmente

#### 5. Conversão forçada com vantagem (mútuo/SAFE)

> "Se houver venda da empresa antes da conversão, o investidor recebe o maior entre:
> (a) devolução do aporte com prêmio; ou
> (b) conversão com desconto favorável."

Isso garante que o investidor nunca perde em uma saída antecipada.

### 2.6 Riscos para o fundador

Um Premature Return mal negociado pode comprometer a empresa:

- A startup geralmente não tem caixa para devolver o aporte imediatamente
- Pode forçar uma venda a qualquer preço (fire sale)
- Cria risco de judicialização e bloqueio de ativos
- Afasta novos investidores (cap table comprometido)
- Pode levar à insolvência

> Premature Return mal negociado pode matar a empresa mesmo que o negócio seja viável.

### 2.7 Quando é razoável

Depende do perfil do investidor:

| Perfil | Postura sobre Premature Return |
|---|---|
| **VC clássico** | Geralmente não exige resgate. Prefere preferência de liquidação e direitos em eventos de venda. |
| **Investidor anjo com perfil financeiro** | Pode exigir resgate, retorno mínimo ou put option. |
| **Corporate / investidor estratégico** | Pode incluir gatilhos vinculados à performance da parceria. |

### 2.8 Conexão com Cláusulas de Guarda

Premature Return é uma forma específica de cláusula de guarda: a **guarda do capital investido**. É o mecanismo de saída do investidor quando o cenário principal não se realiza.

### 2.9 Exemplos práticos

**Exemplo 1 — startup travou**

- Investidor aportou R$ 200k; empresa não cresceu, não fez rodada, não foi vendida em 36 meses
- Cláusula: resgate + 8% ao ano após 36 meses
- Resultado: empresa pode ser forçada a vender ativos, parcelar o pagamento ou encerrar as atividades

**Exemplo 2 — venda precoce**

- Investidor aportou R$ 500k; empresa foi vendida por R$ 1,2M em 18 meses
- Sem cláusula: investidor pode receber proporcionalmente à participação, com retorno baixo
- Com preferência 1x: investidor recebe R$ 500k primeiro, depois divide o restante com os fundadores

**Exemplo 3 — violação contratual (default)**

- Fundador usa recursos do aporte para despesas pessoais ou manipula dados financeiros
- Cláusula de default é acionada: investidor exige devolução imediata + multa
- Isso é Premature Return por violação, não por tempo ou performance

### 2.10 Como negociar

Para o fundador, os pontos críticos são:

**Evitar obrigação de devolução em dinheiro**

Startup raramente tem caixa disponível. Se houver cláusula de Premature Return, prefira:

| Alternativa favorável ao fundador | Em vez de |
|---|---|
| Conversão com desconto | Resgate obrigatório em dinheiro |
| Preferência de liquidação | Put option com pagamento imediato |
| Direitos em evento de venda | Multa financeira por não atingir metas |

**Se houver resgate, condicionar e limitar**

- Resgate só se houver caixa disponível acima de determinado nível
- Pagamento parcelado (ex.: 12–24 meses)
- Resgate condicionado a evento específico (ex.: nova rodada, venda)
- Teto de juros e prazo máximo

**Evitar gatilhos subjetivos**

Gatilhos vagos geram litígios. Evite:
- "Se a performance for insatisfatória"
- "Se o investidor perder confiança na equipe"
- "Se a empresa não evoluir adequadamente"

Prefira gatilhos objetivos: prazo determinado, valor de receita, número de clientes, evento específico.

### 2.11 Premature Return vs. Cláusula Penal

| | Cláusula Penal | Premature Return |
|---|---|---|
| **Natureza** | Punição por descumprimento de obrigação | Retorno antecipado por evento contratual |
| **Gatilho** | Inadimplemento de uma obrigação | Passagem de prazo, evento ou descumprimento grave |
| **Resultado** | Pagamento de multa | Devolução do capital + eventual prêmio |
| **Sobreposição** | Pode ocorrer em casos de default | Default pode acionar ambos simultaneamente |

As duas podem coexistir: um default grave pode acionar tanto a cláusula penal (multa) quanto o Premature Return (vencimento antecipado e devolução do aporte).
