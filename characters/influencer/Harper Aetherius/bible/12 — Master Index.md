# HARPER AI STUDIO — MASTER INDEX

**Document ID:** DOC-012
**Codename:** The Operating Manual
**Status:** STABLE
**Depends on:** Every document in the studio (DOC-001–DOC-011, DOC-013–DOC-016)
**Governs:** Nothing directly generates from this document, but it is the required entry point for understanding how every other document fits together.

---

## 0. Purpose of This Document

This is the operating manual of the entire Harper AI Studio. It lists every document produced so far, explains each one's purpose, shows dependencies, shows the document hierarchy, shows the correct update order, states which documents must never change, states which documents are reusable living catalogs, and defines how future documents should be added. Anyone — human or AI — picking up this project cold should start here.

---

## 1. Complete Document List

| Doc ID | Filename | Purpose |
| --- | --- | --- |
| DOC-001 | `01 — Master Architect` | Establishes the Creative Director persona and the overall mission of the Harper AI Studio. The root instruction everything else descends from. |
| DOC-002 | `02 — Project Rules` | The constitution — immutable rules governing visual, character, story, photography, prompt, brand, and social media consistency; naming/ID/version conventions. |
| DOC-003 | `03 — Character Core` | Single source of truth for who Harper is: biography, identity, personality, psychology, values, speech, body language, goals, fears, routine, relationships. |
| DOC-004 | `04 — Visual DNA` | Anatomical-level appearance specification — every visible physical trait, described precisely enough for consistent AI image generation. |
| DOC-005 | `05 — Story Bible` | Expanded, living timeline: childhood, education, family, career, travel, future plans, emotional milestones, relationship history — all image-generation-ready. |
| DOC-006 | `06 — Fashion Bible` | Complete wardrobe catalog — 141 outfits (W001–W141) across 11 categories, plus 44 accessory/jewelry/shoe/bag/hair-accessory assets. |
| DOC-007 | `07 — Asset Library` | Reusable production asset catalog: Pose (520 addressable), Expression (300 addressable), Hand Pose, Camera, Lens, Lighting, Weather, Location, Interior, Exterior, Vehicle, Food, Furniture. |
| DOC-008 | `08 — Photography Bible` | Composition, lens selection, camera angle/height, perspective, depth of field, color grading, and lighting rules across 6 photography genres. |
| DOC-009 | `09 — Social Media Bible` | Brand voice, posting cadence, content pillars, storytelling, audience psychology, growth/engagement strategy, caption style, and hashtag strategy across 6 platforms. |
| DOC-010 | `10 — Prompt Engine` | Modular prompt-assembly system: 15 input slots, resolution/validation/assembly logic, and adapters for 8 generation platforms. |
| DOC-011 | `11 — Optimization Guides` | Per-model deep-dive tuning guidance for 8 generation platforms, extending DOC-010's adapters with model-specific quirks and consistency safeguards. |
| DOC-012 | `12 — Master Index` | This document — the operating manual tying the entire studio together. |
| DOC-013 | `13 — Harper Canonical Prompt Language (HCPL)` | Compact notation layer for expressing a full prompt as a short, ID-based string built on top of DOC-010. |
| DOC-014 | `14 — Content Calendar` | Chronological, dated log of every post/photo actually generated — Fixed Part + Variable Part prompt, caption, pillar, and status — answers "what's the photo for date X?" |
| DOC-015 | `15 — Prompt History` | Append-only, informal log of every prompt actually generated (tests, drafts, discards, finals) with a one-line description — a superset of DOC-014 that never requires a Content Pillar or publication status. |
| DOC-016 | `16 — Style Variants` | Append-only log of non-default-Style (DOC-002 Rule PC-004) re-renderings of prompts already logged in DOC-015 — e.g. anime/illustrated/artist-referenced versions — always tracing back to a DOC-015 source entry. |

---

## 2. Document Dependencies

```
DOC-001  (no dependencies — root)
DOC-002  → DOC-001
DOC-003  → DOC-001, DOC-002
DOC-004  → DOC-001, DOC-002, DOC-003
DOC-005  → DOC-001, DOC-002, DOC-003
DOC-006  → DOC-001, DOC-002, DOC-003 (Style), DOC-004 (body constants)
DOC-007  → DOC-001–DOC-006 (poses/expressions must fit Character Core mood, Visual DNA build, Fashion Bible outfits)
DOC-008  → DOC-002, DOC-004, DOC-006, DOC-007
DOC-009  → DOC-002, DOC-003, DOC-005, DOC-006, DOC-008
DOC-010  → DOC-002, DOC-004, DOC-006, DOC-007, DOC-008, DOC-009
DOC-011  → DOC-002, DOC-004, DOC-010
DOC-012  → all of the above (index only, no content dependency)
DOC-013  → DOC-002, DOC-004, DOC-006, DOC-007, DOC-010
DOC-014  → DOC-002, DOC-004, DOC-006, DOC-008, DOC-009, DOC-010
DOC-015  → DOC-002, DOC-004, DOC-010
DOC-016  → DOC-002, DOC-004, DOC-015
```

**Reading rule:** No document may be fully understood in isolation from what it depends on above it. When in doubt about a rule's origin, trace upward through this chain.

---

## 3. Document Hierarchy

*(Identical to DOC-002 Section 13, repeated here for operating-manual completeness.)*

```
DOC-001  Master Architect (mission & persona)              [ROOT — IMMUTABLE]
   └── DOC-002  Project Rules                                [IMMUTABLE]
         └── DOC-003  Character Core                         [STABLE]
               └── DOC-004  Visual DNA                       [STABLE]
                     ├── DOC-005  Story Bible                 [EVOLVING]
                     ├── DOC-006  Fashion Bible                [EVOLVING]
                     ├── DOC-007  Asset Library                [EVOLVING — living catalog]
                     ├── DOC-008  Photography Bible            [EVOLVING]
                     ├── DOC-009  Social Media Bible            [EVOLVING]
                     ├── DOC-010  Prompt Engine                 [EVOLVING — living catalog]
                     └── DOC-011  Optimization Guides            [EVOLVING]
   └── DOC-012  Master Index                                 [STABLE]
   └── DOC-013  Harper Canonical Prompt Language (HCPL)      [STABLE]
   └── DOC-014  Content Calendar                             [EVOLVING — living catalog]
   └── DOC-015  Prompt History                               [EVOLVING — living catalog]
   └── DOC-016  Style Variants                                [EVOLVING — living catalog]
```

Conflicts always resolve upward toward the root.

---

## 4. Correct Update Order

When the studio needs to revise or extend its documentation, changes must propagate in this order to avoid inconsistency:

1. **DOC-002 (Project Rules)** — if a foundational rule changes, it must change here first, with a logged amendment (DOC-002 Section 16).
2. **DOC-003 (Character Core)** — personality/psychology updates next, since Visual DNA, Story Bible, and Fashion Bible all draw mood/tone from here.
3. **DOC-004 (Visual DNA)** — appearance updates next (including the mandatory reconciliation triggered by a new reference image, per DOC-002 Rule VC-007).
4. **DOC-005, DOC-006** — Story Bible and Fashion Bible update in parallel once Character Core and Visual DNA are stable, since both draw from those two documents but not from each other.
5. **DOC-007** — Asset Library updates after Fashion Bible, since new poses/expressions are often motivated by new outfits or story beats.
6. **DOC-008, DOC-009** — Photography Bible and Social Media Bible update once the Asset Library reflects any new assets they need to reference.
7. **DOC-010, DOC-011** — Prompt Engine and Optimization Guides update last among the working documents, since they consume everything above them.
8. **DOC-012 (this document)** — updated immediately whenever any document is added, renamed, or has its dependency list change.
9. **DOC-013 (HCPL)** — updated whenever DOC-010's slot structure changes, since HCPL's notation is a direct compression of DOC-010's architecture.
10. **DOC-014 (Content Calendar)** — updated after a post's prompt has been finalized and validated by DOC-010 — this document only records what has already been assembled, never drives upstream decisions.
11. **DOC-015 (Prompt History)** — updated immediately whenever ANY prompt is generated by DOC-010, regardless of whether it also becomes a DOC-014 entry.
12. **DOC-016 (Style Variants)** — updated last, whenever an already-logged DOC-015 entry is re-rendered under a non-default Style (DOC-002 Rule PC-004) — never edits the DOC-015 source, only appends a new, cross-referenced entry here.

**Rule UO-001:** Never update a downstream document (e.g., DOC-010) to work around an inconsistency in an upstream document (e.g., DOC-004) — fix the upstream document first, per DOC-002's Document Hierarchy.

---

## 5. Documents That Must Never Change (Without Formal Amendment)

| Doc ID | Status | Change Process Required |
| --- | --- | --- |
| DOC-001 | IMMUTABLE | Only a full studio reboot authorized by the Project Owner. |
| DOC-002 | IMMUTABLE | Logged, dated amendment under DOC-002 Section 16 — Project Owner decision required. |

All appearance-critical fields within DOC-004, and all Forbidden Changes listed in DOC-002 Section 8, are protected even though DOC-004 itself is only STABLE (not IMMUTABLE) — meaning DOC-004 can be extended/clarified, but its core identity anchors cannot be casually altered without triggering the DOC-002 Rule VC-007 reconciliation process.

---

## 6. Documents That Are Reusable Living Catalogs

| Doc ID | Catalog Type | Grows By |
| --- | --- | --- |
| DOC-006 | Wardrobe catalog | New Wxxx / AC / J / SH / BG / HA entries appended with next sequential ID. |
| DOC-007 | Asset catalog | New Pxxx / Exxx / HPxxx / Cxxx / LNxxx / LTxxx / WXxxx / Lxxx / INxxx / EXxxx / Vxxx / Fxxx / FNxxx entries appended with next sequential ID. |
| DOC-005 | Story timeline | New SA-xxx (Story Arc) and IM-xxx (Important Moment) entries appended, never inserted out of chronological order. |
| DOC-010 | Prompt engine | New platform adapters or slot value ranges appended as new generation platforms or asset categories are adopted. |
| DOC-014 | Content calendar | New dated entries appended chronologically as posts/photos are drafted or generated, per Rule CAL-001. |
| DOC-015 | Prompt history | New dated entries appended every time a prompt is generated, per Rule PH-001 — the most frequently appended document in the studio. |
| DOC-016 | Style variants | New dated entries appended whenever a DOC-015 entry is re-rendered under a non-default Style, per Rule SV-001. |

These four documents are expected to be the most frequently edited in the studio's ongoing operation. All other documents are comparatively static reference material.

---

## 7. How Future Documents Should Be Added

Per DOC-002 Section 15 (Future Expansion Rules):

1. Assign the next sequential `DOC-NNN` ID — never reuse or renumber.
2. Declare the new document's dependencies at the top, in the same format used by every document in this studio (`**Depends on:**` / `**Governs:**`).
3. Declare its Status (`IMMUTABLE`, `STABLE`, `EVOLVING`, or `DRAFT`).
4. Register it immediately in this Master Index: add a row to Section 1, update the dependency diagram in Section 2, update the hierarchy diagram in Section 3 if it introduces a new branch, and place it correctly in the Update Order (Section 4).
5. If it introduces a new asset category (beyond those already in DOC-006/DOC-007), define the new ID prefix as a formal amendment to DOC-002 Section 10 first.

**Known open item:** DOC-010 Section 8 flags that a formal Makeup Library (Mxxx) has not yet been generated. When it is, it should be added either as a new subsection of DOC-007 (Asset Library) or as its own DOC-014, and this Master Index must be updated accordingly at that time.

---

## 8. Quick Navigation — "I need to..."

| If you need to... | Go to |
| --- | --- |
| Understand a foundational rule | DOC-002 |
| Understand Harper's personality/voice | DOC-003 |
| Get exact physical appearance detail | DOC-004 |
| Find or add a life event/timeline detail | DOC-005 |
| Find or add an outfit | DOC-006 |
| Find or add a pose, expression, camera, lighting, or location | DOC-007 |
| Decide composition/lens/lighting for a shoot | DOC-008 |
| Write a caption or plan a content calendar | DOC-009 |
| Assemble a complete prompt from scratch | DOC-010 |
| Tune a prompt for a specific AI model | DOC-011 |
| Get the big picture / find any document | DOC-012 (this document) |
| Write or read a compact ID-based prompt string | DOC-013 |
| Find what was posted on a specific date, or log a new post | DOC-014 |
| Find any prompt ever generated (post or not), or log a new one | DOC-015 |
| Find or log an anime/illustrated/artist-style re-rendering of an existing prompt | DOC-016 |

---

## 9. Amendment Log

_2026-07-28: Registered DOC-014 (Content Calendar) — added to Section 1 document list, Section 2 dependency chain, Section 3 hierarchy diagram, Section 4 update order (step 10), Section 6 living catalogs, and Section 8 quick navigation._

_2026-07-28: Registered DOC-015 (Prompt History) — added to Section 1 document list, Section 2 dependency chain, Section 3 hierarchy diagram, Section 4 update order (step 11), Section 6 living catalogs, and Section 8 quick navigation._

_2026-07-28: Registered DOC-016 (Style Variants) — added to Section 1 document list, Section 2 dependency chain, Section 3 hierarchy diagram, Section 4 update order (step 12), Section 6 living catalogs, and Section 8 quick navigation._

---

**This is the operating manual of the entire Harper AI Studio. Every new document must be registered here upon creation, per DOC-002 Section 15.**
