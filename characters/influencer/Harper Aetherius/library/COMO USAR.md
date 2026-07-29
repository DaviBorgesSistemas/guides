# HARPER AI STUDIO — COMO USAR (Guia Rápido)

Este arquivo não é um documento oficial da library (não tem DOC-ID) — é só um atalho de consulta pra você não precisar perguntar toda vez. Os documentos reais estão listados em `12 — Master Index.md`.

---

## O fluxo básico

Você só precisa **descrever o que quer**, em português, com o máximo de detalhe que fizer sentido. Eu resolvo isso para os catálogos da library (roupa, pose, expressão, câmera, luz, local) e monto o prompt final, já formatado pra plataforma de geração que você escolher (Flux, SDXL, Leonardo, SeaArt, PixAI, Krea, Midjourney, Stable Diffusion).

Quanto mais você especificar, mais fiel fica; o que não for especificado, eu preencho seguindo o cânone (aparência fixa da Harper, valores default de cada slot).

---

## Exemplos de pedidos que você pode fazer

**Simples, em português natural:**
> "Harper numa cafeteria, look casual, sorriso leve, luz da manhã, pra Instagram"

**Com plataforma específica:**
> "Me dá um prompt pra Midjourney: Harper de vestido de festa, em pé numa varanda à noite, cidade ao fundo"

**Editorial/moda:**
> "Foto editorial de corpo inteiro, Harper com o biquíni turquesa (W067), ajoelhada na praia, golden hour, estilo fotorrealista, pra SDXL"

**Só descrevendo a vibe, sem saber os IDs:**
> "Quero algo tipo 'dia de spa', Harper relaxada, roupão, expressão tranquila, luz suave de interior"

**Pedindo pra eu escolher tudo:**
> "Cria um prompt aleatório de rotina matinal da Harper, estilo lifestyle, pra Flux"

**Comparando plataformas:**
> "Monta esse mesmo prompt em 3 versões: Flux, SDXL e Midjourney"

**Pedindo a foto do dia:**
> "Gera a foto de hoje da Harper"

Nesse caso eu monto o prompt (pilar, roupa, pose, cenário etc.), já com **legenda em português** e **comentário fixado do Instagram** (per `09 — Social Media Bible.md`, Section 9A), e registro tudo como uma entrada nova em `14 — Content Calendar.md` na data de hoje.

**Usando o catálogo direto (se já souber os IDs):**
> "W012 + P045-b + E003-1 + L009 + C001 + LT004, estilo Krea"

---

## O que entra no pedido (os "slots")

Nenhum é obrigatório saber de cor — só ajuda se você já tiver preferência:

| Slot | O que é | Onde está catalogado |
| --- | --- | --- |
| Outfit | Roupa/acessório | `06 — Fashion Bible.md` (W001–W141) |
| Pose | Postura corporal | `07 — Asset Library.md` |
| Expression | Expressão facial | `07 — Asset Library.md` |
| Hair / Makeup | Cabelo / maquiagem | `04 — Visual DNA.md` (texto livre também vale) |
| Location | Cenário | `07 — Asset Library.md` |
| Camera / Lighting / Weather | Câmera, luz, clima | `07 — Asset Library.md` |
| Mood / Action | Humor / ação da cena | Texto livre |
| Style | Gênero fotográfico (Instagram, Editorial, Fashion, Lifestyle, Travel, Commercial) | `08 — Photography Bible.md` |
| Platform | Plataforma de geração de imagem | Flux, SDXL, Leonardo, SeaArt, PixAI, Krea, Midjourney, Stable Diffusion |

A aparência física da Harper (`04 — Visual DNA.md`) é fixa e nunca muda entre os prompts — isso é automático, você não precisa pedir.

---

## Atalho avançado: HCPL

Se um dia você quiser escrever ou guardar prompts de forma compacta, existe uma notação curta baseada em IDs (`13 — Harper Canonical Prompt Language.md`), tipo:

```
CHAR:Harper
OUTFIT:W028
POSE:P012-b
FACE:E042-2
CAM:C002
LIGHT:LT001
LOC:L001
STYLE:Instagram
MODEL:Flux
```

Isso é opcional — só uma forma compacta de fazer o mesmo pedido acima em texto livre.

---

## Histórico de prompts

Todo prompt gerado (aprovado, teste, ou descartado) fica registrado em `15 — Prompt History.md`, com data e uma breve descrição de uma linha. Se um prompt virar post de fato, ele também entra em `14 — Content Calendar.md` com pilar, legenda, comentário fixado do Instagram e status de publicação.

---

## Resumo

Não precisa decorar nada disso. Só chegue e peça, em português, do jeito que vier à cabeça — cena, roupa, vibe, plataforma — e eu cuido do resto seguindo as regras da library.
