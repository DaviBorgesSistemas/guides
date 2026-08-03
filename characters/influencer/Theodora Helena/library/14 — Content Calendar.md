# DOC-014 — Content Calendar

**Document ID:** DOC-014
**Codename:** *The Daily Log*
**Status:** EVOLVING — living catalog; append new dated entries only when a post/photo is actually drafted or generated
**Depends on:** DOC-002 (Project Rules — character budget PRC-02, caption language SM-02), DOC-004 (Visual DNA — appearance/Fixed Appearance Block), DOC-006 (Fashion Bible — outfit IDs, when referenced), DOC-008 (Photography Bible — genre/technical rules), DOC-009 (Social Media Bible — pillars/captions/pinned comment style), DOC-010 (Prompt Engine — assembly)
**Governs:** Nothing downstream — this is the terminal, dated record of what the Prompt Engine has actually produced for publication

---

## 0. Purpose

This document is the chronological, queryable log of every Theodora Helena Kraus-Papadakis post that has actually been drafted or generated for publication. It answers exactly one question, reliably: **"what's the photo for date X?"** — and returns the exact prompt, caption, and pinned comment used.

This is not a planning document and not a content-idea backlog. It is a record of what was actually produced. Per its own governing rule (§2), it is never pre-populated with hypothetical future posts, and no historical entry is ever fabricated to fill a gap. An empty or missing date in this log means, definitively, that no photo exists for that day — not that one is merely undocumented.

---

## 1. Entry Format

Every entry in this document follows this exact structure, per the generation brief:

```
### YYYY-MM-DD — [Content Pillar]
- **Asset IDs:** Wxxx + Pxxx + Exxx + Cxxx + LTxxx + Lxxx (when known)
- **Prompt (EN):** full assembled prompt (Fixed Appearance Block + variable scene block)
- **Legenda (PT):** caption text
- **Comentário (PT/IG):** pinned comment text
- **Status:** rascunho | gerado | publicado
```

### 1.1 Field Definitions

| Field | Definition |
| --- | --- |
| Date | The calendar date the post is associated with — either the intended publication date or the generation date, consistently applied |
| Content Pillar | Exactly one of the four pillars registered in DOC-009 §3 (CP-01 Practical Epistemology & Critical Thinking, CP-02 History, Archives & Collective Memory, CP-03 Preservation Culture & Curatorship, CP-04 Dark Academia Aesthetic & Discipline as Identity) — per DOC-002 SM-04, no entry is pillar-less |
| Asset IDs | The DOC-006/DOC-007 catalogue IDs actually used to assemble the prompt, listed in the standard order (Outfit + Pose + Expression + Camera + Lighting + Location), per DOC-002 PRC-04 traceability — IDs are included when known; freeform/uncatalogued elements are noted as such rather than assigned a fabricated ID |
| Prompt (EN) | The complete, final assembled prompt exactly as generated, in English, per DOC-002 PRC-03, produced via the DOC-010 Prompt Engine |
| Legenda (PT) | The caption text, in Portuguese, per DOC-002 SM-02 and DOC-009 §9 Caption Style |
| Comentário (PT/IG) | The pinned comment text, in Portuguese, per DOC-009 §10 Pinned Comment Style — shorter than the caption, never repeating it |
| Status | One of `rascunho` (draft — prompt/caption drafted but not yet generated as an image), `gerado` (generated — image produced but not yet published), or `publicado` (published — live on the platform) |

---

## 2. Governing Rules

| ID | Rule |
| --- | --- |
| CC-RULE-01 | Every entry must map to exactly one Content Pillar defined in DOC-009 §3, per DOC-002 SM-04 — no pillar-less entries |
| CC-RULE-02 | Every entry must include both the **Legenda** AND the **Comentário** field populated — per DOC-002 SM-03 and DOC-009 §10.3, a daily post is never logged with only a caption |
| CC-RULE-03 | Every prompt logged here must stay within the project's 1990-character budget, per DOC-002 PRC-02 — an entry exceeding this limit is not valid and must be trimmed per DOC-010 §7 VAL-01 before logging |
| CC-RULE-04 | This document is **not auto-populated**. An entry is added only when a post/photo is actually drafted or generated, whether by the user or by the assistant on explicit request — never speculatively, never to "fill in" a calendar gap |
| CC-RULE-05 | No past entry is ever invented. An empty or missing date in this log means, definitively, that no photo exists for that day |
| CC-RULE-06 | Entries are appended in chronological order by date; this document is not edited retroactively to reorder or restate existing entries — a correction to an existing entry is made as a direct edit to that entry's fields (this document is a record of truth, not an append-only log like DOC-015/DOC-016) with the change reflected accurately, not as a duplicate new entry |
| CC-RULE-07 | Era-sensitive content (e.g., the Turkey expedition, age 14, per DOC-005 §3) logged here must carry its era/age label directly in the entry, per DOC-002 SC-05 and NC-07, since this document's entries are the canonical publication record |
| CC-RULE-08 | Every entry's Asset IDs must be traceable to DOC-006/DOC-007 catalogue entries where such entries exist, per DOC-002 PRC-04 — freeform/uncatalogued scene elements are explicitly marked `(uncatalogued)` rather than assigned an invented ID |

---

## 3. Log

*No entries currently exist. This document has just been created and no post or photo has yet been drafted or generated for Theodora Helena Kraus-Papadakis within this studio's active session history. Per CC-RULE-04 and CC-RULE-05, this section remains empty until an entry is added following an actual content-generation event.*

*When the first entry is added, it should replace this note and follow the exact format specified in §1.*

---

## 4. Query Reference

Once populated, this document supports the following lookups directly by reading the dated headers in §3:

| Query | How to Answer |
| --- | --- |
| "What's the photo for date X?" | Locate the `### YYYY-MM-DD` header matching X; the Prompt (EN) field is the exact prompt used |
| "What was published on a given day?" | Locate the date; check Status — only `publicado` entries were actually live on that platform date |
| "What Content Pillar was covered on date X?" | Read the header's bracketed pillar name |
| "Which outfit/pose/etc. was used on date X?" | Read the Asset IDs field, then cross-reference DOC-006/DOC-007 for full descriptions |
| "How many posts exist for a given pillar?" | Scan all entries for matching `[Content Pillar]` header values — no automated index is maintained in v1.0; see §5 for future expansion |

---

## 5. Future Expansion Notes

As this log grows, the following structural additions may become useful and can be added without contradicting the existing entry format, per DOC-002 FE-01:

- A summary index table (date, pillar, status) at the top of §3 once entry volume makes linear scanning impractical.
- Per-pillar sub-indices if one pillar's entry count grows significantly larger than the others.
- A cross-reference back to DOC-015 (Prompt History) entries where a published post began as a logged test/draft there before being formalized here, per DOC-015's own "See DOC-014: YYYY-MM-DD" cross-reference convention.

None of these are implemented yet, since no entries currently exist to index.

---

## 6. Compliance Statement

This document has been checked against DOC-002 (Project Rules) and DOC-009 (Social Media Bible) in full:

- Header format matches the Document ID / Codename / Status / Depends on / Governs pattern used by every other document in this studio.
- Entry format matches the exact structure specified in the generation brief, including the mandatory Legenda + Comentário pairing.
- Per DOC-002 SC-07/CC-RULE-04/CC-RULE-05, no historical entry has been fabricated — the Log (§3) is honestly empty because no post has actually been generated yet, and this is stated explicitly rather than silently left blank.
- File is located at `characters/influencer/Theodora Helena/library/14 — Content Calendar.md`, alongside every other numbered studio document, per the brief's explicit file-location instruction.
- Depends On and Governs fields match the brief's explicit specification exactly.

**End of DOC-014 — Content Calendar v1.0**
