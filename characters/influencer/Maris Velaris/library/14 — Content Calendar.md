# DOC-014 — Content Calendar

**Document ID:** DOC-014
**Codename:** The Daily Log
**Status:** EVOLVING — living catalog, entries appended only when a post/photo is actually drafted or generated
**Depends on:** DOC-002 (Project Rules — character budget, caption language), DOC-004 (Visual DNA — appearance), DOC-006 (Fashion Bible — outfit IDs, when referenced), DOC-008 (Photography Bible — genre/technical rules), DOC-009 (Social Media Bible — pillars/captions/pinned comment style), DOC-010 (Prompt Engine — assembly)
**Governs:** Nothing downstream — this is the terminal, dated record of what the Prompt Engine has actually produced for publication

---

## Preamble

This is the chronological log of every post/photo actually drafted or generated for Maris Adriana Velaris — one dated entry per post, letting anyone query "what's the photo for date X?" and get back the exact prompt, caption, and pinned comment used. This document is the terminal record: nothing downstream depends on it, and it depends on nearly every other document in the studio (DOC-002, DOC-004, DOC-006, DOC-008, DOC-009, DOC-010) to actually produce a loggable entry.

**This document is NOT auto-populated.** An entry is added only when a post/photo is actually drafted or generated, whether by the user or by the assistant on request. No entry may be invented or backfilled — an empty or missing date simply means no photo exists for that day. As of this document's creation, **no posts have yet been drafted or generated**, so the log below contains no dated entries — only the format specification and rules that will govern every future entry.

---

## 1. Entry Format

Every entry must follow this exact structure:

```
### YYYY-MM-DD — [Content Pillar]
- **Asset IDs:** Wxxx + Pxxx + Exxx + Cxxx + LTxxx + Lxxx (when known, per DOC-010 PR-003 ID-traceability rule)
- **Prompt (EN):** full assembled prompt (Fixed Appearance Block + Variable Scene Block, per DOC-010 Prompt Engine)
- **Legenda (PT):** caption text, per DOC-009 §10 caption style
- **Comentário (PT/IG):** pinned author's-own comment text, per DOC-009 §11 pinned comment style — shorter than the caption, never repeats it
- **Status:** rascunho | gerado | publicado
```

## 2. Rules

| Rule ID | Rule |
|---|---|
| CAL-001 | Every entry must map to one of the four Content Pillars defined in DOC-009 §4 (Mediterranean Aesthetics & Sensory Living; Art, Photography & Visual Curation; Gastronomy as Memory & Affection; Identity, Roots & Belonging). |
| CAL-002 | Every entry must include both the **Legenda** and the **Comentário** field — a daily post is never logged with only a caption, per DOC-009 §11's mandatory pairing rule. |
| CAL-003 | Prompts logged here must stay within the project's 1990-character budget, per DOC-002 PR-002. |
| CAL-004 | This document is NOT auto-populated — an entry is added only when a post/photo is actually drafted or generated, whether by the user or by the assistant on request. |
| CAL-005 | No past entry may be invented or backfilled. An empty or missing date means no photo exists for that day — never fill a gap retroactively to make the calendar look more complete than reality. |
| CAL-006 | Asset IDs are cited wherever known, per DOC-010 PR-003 — using either explicit `Wxxx`/`Pxxx`/etc. notation or a full DOC-013 (MACPL) block. |
| CAL-007 | Entries are chronological and, once published (`Status: publicado`), function as historical record — corrections to a published entry's prompt/caption text should be handled as a new dated entry or an explicit noted correction, not a silent retroactive edit, to preserve the integrity of "what was actually posted." |

## 3. Status Values

| Status | Meaning |
|---|---|
| `rascunho` | Draft — concept and/or prompt exists, not yet generated as an image |
| `gerado` | Generated — image has been produced, not yet published |
| `publicado` | Published — live on the platform |

## 4. Query Usage

This document exists to answer "what's the photo for date X?" — to look up a specific date, search for its `### YYYY-MM-DD` heading. Because the document is chronological and append-only in practice (new dates added as they occur, per CAL-004/CAL-005), it will grow over time into the studio's complete publication record.

---

## 5. Log

*(No entries yet. The first entry will be added here, in the format specified in §1, the first time a post/photo is actually drafted or generated for Maris Adriana Velaris.)*

---

## Cross-Reference Index

| Section | Governs / Feeds Into |
|---|---|
| §1 Entry Format | DOC-013 (MACPL — Asset ID citation format) |
| §2 Rules | DOC-009 §11 (mandatory Legenda + Comentário pairing enforcement) |
| §5 Log | Nothing downstream — terminal record |

---

*End of DOC-014 — Content Calendar. This document governs nothing downstream and is updated only when real content is actually produced, never speculatively.*
