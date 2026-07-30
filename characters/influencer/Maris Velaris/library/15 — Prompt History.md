# DOC-015 — Prompt History

**Document ID:** DOC-015
**Codename:** The Session Log
**Status:** EVOLVING — living catalog, append-only
**Depends on:** DOC-002 (Project Rules — character budget), DOC-004 (Visual DNA — Fixed Appearance Block), DOC-010 (Prompt Engine — assembly)
**Governs:** Nothing downstream — this is a terminal, append-only record, independent of publication status

---

## Preamble

This is an append-only, informal log of **every** prompt actually generated for Maris Adriana Velaris — tests, variations, discards, and finals alike, not only the ones that become an official post. It is a superset of the Content Calendar (DOC-014): every prompt generated gets an entry here, but only prompts approved for publication also get a DOC-014 entry. Where DOC-014 is the curated, publication-facing record, this document is the complete, unfiltered working history.

As of this document's creation, **no prompts have yet been generated** for Maris Adriana Velaris in an actual working session, so the log below contains no entries — only the format specification and rules that will govern every future entry. Per §2 CAL-005-equivalent logic (never invent a past entry), this document is seeded empty rather than backfilled with fabricated session history.

---

## 1. Entry Format

Every entry must follow this exact structure:

```
### YYYY-MM-DD — [one-line free-text description]
**Prompt:** full prompt text, exactly as generated
```

Optional trailing line, used only when applicable:
```
*(See DOC-014: YYYY-MM-DD)* — if this prompt was later formalized as a published Content Calendar post
*(Revises: YYYY-MM-DD — "[prior description]")* — if this prompt is a revision of an earlier logged entry
```

## 2. Rules

| Rule ID | Rule |
|---|---|
| PH-001 | An entry is added every time a complete prompt is assembled and delivered, regardless of whether it is ever approved, discarded, or only a test variation. |
| PH-002 | If an entry is later formalized as a Content Calendar post, cross-reference the DOC-014 date (e.g., "See DOC-014: YYYY-MM-DD"). |
| PH-003 | Never edit or delete a logged entry — only append. A revised prompt is logged as a new entry referencing the one it revises (e.g., "Revises: YYYY-MM-DD — [prior description]"). |
| PH-004 | Entries here are NOT required to map to a Content Pillar or to cite formal Asset IDs — that rigor is DOC-014's job, not this document's. A one-line free-text description is sufficient. |
| PH-005 | Prompts logged here must still respect the project's 1990-character budget (DOC-002 PR-002) and must have passed the Prompt Engine's Validation Layer (DOC-010 §5) — this document logs valid, deliverable prompts, not raw unvalidated drafts. |
| PH-006 | Multiple entries may share the same date (a single working session commonly produces several test variations) — the one-line description is what distinguishes them, not the date. |

## 3. Relationship to Other Documents

| Document | Relationship |
|---|---|
| DOC-014 (Content Calendar) | This document is a superset — every DOC-014 entry has a corresponding DOC-015 entry, but not vice versa. Cross-referenced via PH-002. |
| DOC-016 (Style Variants) | When a logged DOC-015 prompt is later re-rendered in a non-default Style (DOC-002 PC-004), that re-rendering is logged in DOC-016, not as a new DOC-015 entry — DOC-016 cites its DOC-015 source entry instead. |
| DOC-010 (Prompt Engine) | Every entry here is expected to be a direct output of the Prompt Engine's assembly pipeline, having passed Stage 3 Validation. |

---

## 4. Log

*(No entries yet. The first entry will be added here, in the format specified in §1, the first time a complete prompt is actually assembled and delivered for Maris Adriana Velaris.)*

---

## Cross-Reference Index

| Section | Governs / Feeds Into |
|---|---|
| §1 Entry Format | DOC-014 (cross-reference format), DOC-016 (revision/source citation format) |
| §3 Relationship to Other Documents | DOC-014, DOC-016 |
| §4 Log | Nothing downstream — terminal record |

---

*End of DOC-015 — Prompt History. This document is append-only and independent of publication status — it records everything generated, not only what was approved.*
