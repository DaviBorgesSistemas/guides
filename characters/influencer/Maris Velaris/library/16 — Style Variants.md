# DOC-016 — Style Variants

**Document ID:** DOC-016
**Codename:** The Alternate Canvas
**Status:** EVOLVING — living catalog, append-only
**Depends on:** DOC-002 (Project Rules — PC-004 non-default Style declaration rule), DOC-004 (Visual DNA — Fixed Appearance Block, Identity-Critical Traits), DOC-015 (Prompt History — source prompts being adapted)
**Governs:** Nothing downstream — this is a terminal, append-only record of style re-renderings

---

## Preamble

This is an append-only log of re-renderings of prompts already logged in the Prompt History (DOC-015), whenever such a re-rendering swaps the Style slot (DOC-010 Prompt Engine) away from the project's photorealistic default, per DOC-002 PC-004 (non-default styles — illustrated, anime, artist-referenced, etc. — must be explicitly declared, never silently substituted). This keeps DOC-015 restricted to the photorealistic baseline and avoids duplicating the same scene in two places for two different purposes: DOC-015 holds the canonical photoreal prompt, DOC-016 holds any stylized reinterpretation of it.

**No entry in this document originates a scene from scratch** — every entry must cite a real, already-logged DOC-015 source entry it derives from. Because DOC-015 (Prompt History) currently has no entries (see DOC-015 §4), there is nothing yet for this document to derive from. As of this document's creation, **the log below contains no entries** — only the format specification and rules that will govern every future entry, seeded the moment a logged DOC-015 prompt is first re-rendered in a non-default style.

---

## 1. Entry Format

Every entry must follow this exact structure:

```
### YYYY-MM-DD — [one-line description] (revision: [style name], Style slot per DOC-002 PC-004)
*(Revision of the YYYY-MM-DD — "[original description]" entry, per DOC-015 PH-003 append-only rule.)*
**Prompt:** full prompt text, exactly as generated
**Negative prompt:** ...
```

## 2. Rules

| Rule ID | Rule |
|---|---|
| SV-001 | Every entry here must explicitly cite the DOC-015 source entry (date + description) it derives from — no entry in this document originates a scene from scratch. |
| SV-002 | Swapping the Style slot must never violate the project's Forbidden Changes (DOC-002 §8) — Identity-Critical Traits (eyes, hair, skin tone, height/proportions, signature palette, per DOC-002 §10 / DOC-004 §32) remain constant regardless of render style. A stylized rendering of Maris is still recognizably Maris. |
| SV-003 | Never edit or delete a logged entry — only append, exactly like DOC-015's PH-003 rule. A further revision of a style variant is logged as a new entry, citing the variant entry it revises. |
| SV-004 | Continuity notes (age/canon conflicts, "ad hoc" warnings) already flagged on the original DOC-015 entry remain valid here and should be cited, not restated in full — link back to the source entry rather than duplicating its caveats. |
| SV-005 | The declared style name in each entry's heading must match a style formally usable per DOC-002 PC-004 — if the desired style is genuinely new to the studio, it should be named consistently across all future entries using it (e.g., always "Watercolor Illustration," never alternating with "Watercolor Style" for the same concept), so style names remain a reliable filter/search key within this log. |
| SV-006 | Prompts logged here must still respect the project's 1990-character budget (DOC-002 PR-002). |

## 3. Relationship to Other Documents

| Document | Relationship |
|---|---|
| DOC-015 (Prompt History) | Source of truth for every entry here — DOC-016 entries are derivative re-renderings, never originals. An entry cannot exist in DOC-016 without a corresponding DOC-015 source. |
| DOC-002 (Project Rules) | PC-004 is the rule that requires non-default styles to be explicit; §8 Forbidden Changes is what SV-002 enforces. |
| DOC-004 (Visual DNA) | The Identity-Critical Traits (§10-equivalent, §32 Unique Identifiers) that must survive any style swap. |
| DOC-011 (Optimization Guides) | Per-model notes on stylized-checkpoint risk (e.g., PixAI/SeaArt anime-checkpoint facial distortion) are directly relevant when producing a DOC-016 entry on those platforms — consult DOC-011 §6/§5 before logging a stylized variant from those models. |

---

## 4. Log

*(No entries yet. The first entry will be added here, in the format specified in §1, the first time a prompt already logged in DOC-015 is re-rendered in a non-default Style per DOC-002 PC-004.)*

---

## Cross-Reference Index

| Section | Governs / Feeds Into |
|---|---|
| §1 Entry Format | DOC-015 (source citation format) |
| §2 Rules | DOC-002 §8 (Forbidden Changes enforcement), DOC-002 PC-004 |
| §4 Log | Nothing downstream — terminal record |

---

*End of DOC-016 — Style Variants. This document is append-only and exists solely to hold non-default-style reinterpretations of prompts already canonically logged in DOC-015.*
