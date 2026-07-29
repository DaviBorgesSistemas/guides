# HARPER AI STUDIO — CONTENT CALENDAR

**Document ID:** DOC-014
**Codename:** The Daily Log
**Status:** EVOLVING — living catalog
**Depends on:** DOC-002 (Project Rules — 1990-char limit, caption language), DOC-004 (Visual DNA — Fixed Appearance Block), DOC-006 (Fashion Bible — Wxxx, when an entry references an outfit), DOC-008 (Photography Bible — genre rules), DOC-009 (Social Media Bible — Content Pillars, caption style, Section 9A pinned comment style), DOC-010 (Prompt Engine — assembly)
**Governs:** Nothing downstream. This is the terminal, dated record of what the Prompt Engine (DOC-010) has actually produced for publication.

---

## 0. Purpose of This Document

Registro cronológico dos posts/fotos gerados para Harper Aetherius, um por entrada, para permitir consultas do tipo "qual a foto de hoje?" ou "o que foi postado em [data]?". Cada entrada trava a data, o Content Pillar (DOC-009 Section 3), o prompt final assemblado (per DOC-010), a legenda (per DOC-009 Section 9) e o comentário fixado do Instagram (per DOC-009 Section 9A).

**Rule CAL-001:** Uma entrada só é adicionada quando um post/foto é de fato rascunhado ou gerado — nunca de forma retroativa/inventada. Ausência de entrada para uma data significa que nenhuma foto foi gerada naquele dia.

**Rule CAL-002:** Este documento não é populado automaticamente. Uma entrada é registrada manualmente pelo Project Owner, ou pelo assistente no momento em que monta o prompt final de um post, a pedido do usuário.

**Rule CAL-003:** Todo prompt registrado aqui deve já ter passado pela Validation Layer do Prompt Engine (DOC-010 Section 7) — Fixed Appearance Block intacto, dentro do limite de 1990 caracteres (DOC-002 Rule PR-003), sem violar nenhuma Forbidden Change (DOC-002 Section 8).

**Rule CAL-004:** Toda entrada deve mapear para pelo menos um Content Pillar (DOC-009 Section 3 / Rule CS-001).

---

## 1. Formato de Cada Entrada

```
### AAAA-MM-DD — [Pilar (DOC-009 §3)]
- **Asset IDs:** Wxxx + Pxxx + Exxx + Cxxx + LTxxx + Lxxx (per DOC-002 Rule PR-005, when known)
- **Prompt (EN):** ...
- **Legenda (PT):** ...
- **Comentário (PT/IG):** ... (per DOC-009 Section 9A — comentário fixado da própria Harper)
- **Status:** rascunho | gerado | publicado
```

---

## 2. Log

### 2026-07-28 — Perfil / Beauty

- **Asset IDs:** _(não catalogado formalmente — prompt ad hoc, ver Nota de Reconciliação abaixo)_
- **Prompt (EN):** Photorealistic close-up portrait of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful build with softer shoulders. Peach-golden pearlescent skin with fine realistic texture, soft radiant face, rounded cheeks, gentle jawline, small delicate nose, full lips with a natural upward curve, easy genuine smile showing teeth. Vivid turquoise almond-shaped eyes with catch-lights, warm and expressive, direct eye contact with camera, soft natural brows. Long, wavy light brown hair with natural golden highlights, loose, soft volume framing her face. Square 1:1 Instagram profile picture crop, head-and-shoulders framing, shot on 85mm portrait lens, shallow depth of field with softly blurred sunlit background, golden hour backlight rim-lighting through her hair, warm signature golden color grade, eyes in sharp crisp focus. (realistic style, turquoise eyes, wavy light brown hair with golden highlights, peach-golden pearlescent skin) (masterpiece, best quality, official art, highly detailed, beautiful and aesthetic:1.2)
- **Legenda (PT):** _(pendente)_
- **Comentário (PT/IG):** _(pendente)_
- **Status:** rascunho

---

## 3. Cross-Reference Notes

- Todo prompt aqui logado deve ser reproduzível a partir dos Input Slots do Prompt Engine (DOC-010 Section 2) — se um prompt não puder ser decomposto de volta em Asset IDs, ele deve ser marcado como "ad hoc" até ser formalmente catalogado.
- Legendas devem seguir a estrutura da DOC-009 Section 9 (gancho → anedota curta → convite caloroso), com emojis do conjunto assinatura (☀️💛🦅💫).
- Comentários (PT/IG) devem seguir a DOC-009 Section 9A (curto, não repete a legenda, tom de bastidor/espontâneo), com o mesmo conjunto de emojis assinatura.
- Se uma entrada referenciar um outfit, pose, expressão, câmera, iluminação ou localização ainda não catalogados em DOC-006/DOC-007, esses assets devem ser formalmente catalogados lá antes ou junto com o registro aqui, per DOC-002 Rule PC-003.

---

## 4. Amendment Log

_2026-07-28: Documento criado como conteúdo solto em `content_calendar.md`; promovido a DOC-014 e movido para a library._
_2026-07-29: Formato de entrada (Section 1) e Cross-Reference Notes (Section 3) atualizados para incluir o campo Comentário (PT/IG), per DOC-009 Section 9A._
