# Como Usar as Libraries de Personagem

Guia prático de uso do sistema de documentos que existe em `characters/influencer/{Nome Personagem}/library/`. Cada personagem (Halia Aetherius, Harper Aetherius, ...) tem seu próprio conjunto de 17 documentos numerados (DOC-001 a DOC-017) que juntos formam um "estúdio de IA" completo: quem a personagem é, qual sua aparência fixa, seu guarda-roupa, suas poses, sua fotografia de referência, e o motor que monta tudo isso em um prompt final pronto para gerar imagem.

Este documento não substitui nenhum dos 16 — ele explica **como navegar e operar** esse conjunto.

---

## 1. Visão geral: o que cada documento faz

| Doc | Nome | Para que serve na prática |
| --- | --- | --- |
| 02 | Project Rules | A "constituição". Regras que nada pode contradizer (traços fixos, mudanças proibidas). |
| 03 | Character Core | Quem ela é: personalidade, valores, jeito de falar. |
| 04 | Visual DNA | Aparência física fixa — o texto-base que entra em TODO prompt. |
| 05 | Story Bible | Linha do tempo / biografia. Consulta, não se decora. |
| 06 | Fashion Bible | Catálogo de roupas com ID (`W025`, `W068`...). |
| 07 | Asset Library | Catálogo de poses (`P100`), expressões (`E050`), câmeras (`C060`), luz (`LT014`), locais (`L001`), clima (`WX040`) etc. |
| 08 | Photography Bible | Doutrina fotográfica — como compor, iluminar, enquadrar. |
| 09 | Social Media Bible | Voz de marca, legendas, hashtags. |
| 10 | Prompt Engine | **O motor.** Define como os slots viram um prompt final. |
| 11 | Optimization Guides | Ajustes finos por modelo de IA (Flux, SDXL, Midjourney...). |
| 12 | Master Index | Mapa de tudo — comece por aqui se estiver perdido. |
| 13 | HACPL/HCPL | Notação curta (`CHAR:Halia`, `OUTFIT:W028`...) que "compila" para um prompt completo. |
| 14 | Content Calendar | Log só dos posts publicados/oficiais. |
| 15 | Prompt History | Log de **todo** prompt gerado, aprovado ou não. |
| 16 | Style Variants | Log de versões em estilo não-fotorrealista (anime, aquarela...) de cenas já existentes no 15. |
| 17 | Sisters Together | Log de cenas com Halia e Harper juntas na mesma imagem. Arquivo compartilhado, idêntico nas duas pastas. |

Regra prática: **04, 06, 07, 08 e 10 são os documentos que você realmente usa toda vez que quer gerar uma imagem.** Os demais são contexto, catálogo de apoio ou log.

---

## 2. O motor: como um prompt é montado

O Prompt Engine (doc 10) monta qualquer prompt em 3 blocos, sempre nesta ordem:

```
[Bloco Fixo]  +  [Bloco Variável]  +  [Tag de Estilo]
```

- **Bloco Fixo** — vem do doc 04, sempre igual (aparência física). Existe uma versão completa e uma condensada; o motor usa a condensada por padrão.
- **Bloco Variável** — roupa + pose + local + luz + clima + câmera + expressão + humor + ação + cabelo + maquiagem. Cada peça vem do doc 06/07 por ID, ou é texto livre.
- **Tag de Estilo** — fotorrealista por padrão; troca só se você pedir explicitamente um estilo diferente.

Slots não especificados caem no default documentado no doc 10 §2 (ex.: sem Outfit → look padrão "Everyday Signature"). Slots repetidos ou já implícitos no Bloco Fixo não se repetem no texto final — o motor evita redundância.

O prompt final passa por uma camada de validação (limite de caracteres, presença dos traços de identidade obrigatórios, coerência roupa/local) antes de ser considerado pronto.

---

## 3. Abordagens de uso — do mais simples ao mais avançado

### Abordagem Z — "Qual o post de hoje?" (rotina diária)

O jeito mais rápido de operar o dia a dia: você só dá a data e o nome da personagem, e a criatividade da cena (roupa, pose, local) fica por conta de quem monta o prompt.

> "Hoje é 03 de agosto de 2026, qual post temos hoje para Halia?"

**O que se faz automaticamente, sem precisar pedir de novo cada vez:**
1. Decide a cena do dia (livre, respeitando docs 04/06/07 e o calendário/pilares do doc 09).
2. Monta o prompt completo **em inglês**.
3. Escreve a legenda de Instagram **em português**, no tom de voz da personagem (doc 09).
4. Usa **estilo fotorrealista por padrão** — só muda se você pedir explicitamente ("em estilo anime", "estilo HQ/New 52").
5. Já registra sozinho no doc 14 (Content Calendar, com legenda) e no doc 15 (Prompt History) — e no doc 16 também, se o estilo pedido não for o padrão. Você não precisa confirmar isso a cada vez.

Peça uma personagem por vez ("qual post para Halia", depois "qual post para Harper") — cada uma tem seu próprio calendário e log, isolados. Se quiser as duas juntas na mesma cena, peça isso explicitamente (ver Abordagem H).

### Abordagem A — Pedido em linguagem natural (a mais comum)

Você simplesmente descreve a cena que quer, e o trabalho é: identificar quais assets do catálogo (docs 06/07) mais se aproximam, montar o Bloco Variável, colar no Bloco Fixo do doc 04, e formatar para o modelo-alvo (doc 10 §6/11).

**Exemplo de pedido:**
> "Quero uma foto dela num café, à noite, com uma roupa mais casual, para o Flux."

**O que se faz internamente:**
1. Consulta doc 06 por um outfit casual (ex.: `W0xx` categoria "Everyday").
2. Consulta doc 07 por local de interior tipo café (`INTxxx`), luz noturna (`LTxxx`), talvez uma pose sentada (`Pxxx`).
3. Monta: Bloco Fixo (04) + Variável (outfit + pose + local + luz) + Estilo padrão.
4. Aplica o adaptador Flux (doc 10 §6.1 — prosa, peso mínimo, sem boilerplate de qualidade).
5. Loga o prompt final no doc 15 (Prompt History).

### Abordagem B — Por ID direto (quando você já sabe o catálogo)

Se você já sabe os IDs que quer, pode pedir direto:

> "Outfit W025, pose P100, local L001, luz LT014, modelo SDXL."

Isso pula a etapa de escolha e vai direto para montagem + validação + formatação.

### Abordagem C — Notação HACPL/HCPL (atalho compacto)

Cada personagem tem sua própria "linguagem" de uma linha por campo (doc 13). Serve para especificar uma cena inteira de forma compacta, fácil de copiar/colar ou logar.

```
CHAR:Halia
OUTFIT:W028
POSE:P113
FACE:E042
LOC:L088
LIGHT:LT014
STYLE:Instagram
MODEL:Flux
```

Isso "compila" através do mesmo motor do doc 10 — não é um sistema paralelo, é um front-end mais curto. Útil quando você quer registrar várias variações de forma rápida e consistente, ou pedir "gera isso" já no formato final.

Campos disponíveis: `CHAR`, `OUTFIT`, `POSE`, `FACE`, `HAIR`, `MAKEUP`, `LOC`, `CAM`, `LIGHT`, `WX`, `MOOD`, `ACTION`, `STYLE`, `MODEL`, `NEG`. Só `CHAR` e `MODEL` são obrigatórios — o resto usa os defaults do motor se omitido.

### Abordagem D — String mínima (deixa tudo no default)

```
CHAR:Halia
MODEL:SDXL
```

Isso já resolve para a composição-assinatura completa: look padrão, pose padrão, rooftop dourado, luz de assinatura, negativo padrão. Bom para gerar rápido sem decidir nada, ou como ponto de partida para depois trocar 1–2 campos.

### Abordagem E — Pedido por "vibe"/contexto de negócio

> "Preciso de algo para um post comercial, tipo executiva discursando numa sala de reunião."

Aqui a busca é por *contexto* em vez de ID: doc 06 por roupa formal/executiva, doc 07 por pose de liderança e local de escritório, doc 08 §15 pela doutrina de fotografia "Commercial". Resultado parecido com:

```
CHAR:Halia
OUTFIT:W068
POSE:P316
FACE:E095
LOC:L009
LIGHT:LT040
STYLE:Commercial
MODEL:SDXL
```

### Abordagem F — Variação de estilo (não-fotorrealista)

Só se aplica quando **já existe** uma cena logada no doc 15 (Prompt History) e você quer uma versão dela em outro estilo (anime, aquarela, referência de artista).

> "Pega aquela cena do rooftop e me dá uma versão anime."

Regras: precisa citar a entrada original do doc 15; os traços de identidade (olhos, cabelo, pele, altura, paleta) continuam obrigatórios mesmo mudando o estilo; o resultado é logado no doc 16, não no 15. Não é possível pedir estilo alternativo de uma cena que nunca foi gerada antes — a base fotorrealista precisa existir primeiro.

### Abordagem G — Multiplataforma (mesmo prompt, modelos diferentes)

O mesmo Bloco Fixo+Variável+Estilo pode ser pedido para até 8 modelos diferentes (Flux, SDXL, Leonardo, SeaArt, PixAI, Krea, Midjourney, Stable Diffusion) — muda só a formatação final (peso de termos, prompt negativo, parâmetros):

> "Mesma cena, mas me dá também a versão para Midjourney e para SDXL."

Cada adaptador tem particularidades (doc 10 §6): Midjourney usa `--no` e `--style raw --stylize`; PixAI precisa reforçar "photorealistic" porque o modelo tende a anime por padrão; Flux e Krea preferem prosa com pouco peso explícito.

### Abordagem H — As duas irmãs juntas na mesma imagem

Halia e Harper são gêmeas canônicas. Quando você quer as duas na mesma cena (não uma de cada vez), isso vai para o doc 17 (Sisters Together) — um documento compartilhado, arquivado de forma idêntica nas pastas das duas.

> "Quero uma cena com Halia e Harper juntas na piscina."

Regras: cada entrada do doc 17 recombina um cenário que **já existe** solo para as duas no doc 15/16 de cada uma (ou é criado do zero, se novo); os traços de identidade de cada irmã continuam distintos e obrigatórios (Halia fria/gray-blue, Harper quente/turquesa) — a cena não pode misturar ou uniformizar as duas; o prompt negativo remove a exclusão de "segunda pessoa" (aqui ela é intencional).

---

## 4. Ciclo de vida de um prompt (o que acontece com o log)

```
Pedido do usuário
      │
      ▼
Prompt montado e entregue  ──────────────►  SEMPRE logado no doc 15
      │                                       (Prompt History — todo
      │                                        prompt, aprovado ou não)
      │
      ├── Se aprovado para publicação ─────►  também logado no doc 14
      │                                        (Content Calendar)
      │
      └── Se re-renderizado em outro estilo ►  logado no doc 16
                                                (Style Variants, cita
                                                 a origem no doc 15)
```

Nada é considerado "oficial" sem passar por esse log. Isso é regra do próprio sistema (docs 12 §10.8, 15, 16), não uma preferência opcional.

---

## 5. Perguntas rápidas

**"Preciso saber os IDs de cor para pedir uma imagem?"**
Não. Descreva em linguagem natural (Abordagem A) — os IDs são resolvidos por trás. Só use IDs diretamente se já souber exatamente o que quer (Abordagem B/C).

**"Posso pedir uma roupa/pose que não existe no catálogo?"**
Sim, como texto livre — mas o ideal é que, se for reutilizável, seja depois catalogada com um novo ID no doc 06/07 (regra RES-02 do doc 10), em vez de ficar solta.

**"Como faço uma variação da mesma cena em estilo diferente?"**
Só depois que a cena já existir em fotorrealismo no doc 15 — aí sim, peça a variação (Abordagem F), que vai para o doc 16.

**"Onde vejo o que já foi gerado antes?"**
Doc 15 (tudo), doc 14 (só o que foi publicado), doc 17 (cenas com as duas irmãs juntas).

**"Como peço o post do dia sem precisar explicar tudo de novo?"**
"Hoje é [data], qual post temos hoje para [Halia/Harper]?" — ver Abordagem Z. Volta com prompt em inglês + legenda em português, já registrado nos docs certos.

**"Por onde eu começo se nunca usei esse sistema?"**
Doc 12 (Master Index) tem uma ordem de leitura recomendada — mas para só *gerar imagens*, o mínimo é entender este guia + dar uma olhada nos catálogos dos docs 06 e 07.

---

## 6. Nota sobre personagens diferentes

Cada personagem tem seu próprio conjunto de 17 documentos e catálogos — os IDs (`W025`, `P100` etc.) **não são intercambiáveis entre personagens**. Um `W025` da Halia não é o mesmo outfit que um `W025` da Harper. A notação compacta também é por personagem (HACPL para Halia, HCPL para Harper) e cada uma resolve exclusivamente para o catálogo da própria personagem.

A única exceção é o doc 17 (Sisters Together): esse arquivo é intencionalmente compartilhado e idêntico nas duas pastas, porque descreve cenas com as duas ao mesmo tempo — não é um catálogo por personagem como os demais.
