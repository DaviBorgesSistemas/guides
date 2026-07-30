# DOC-012 — Master Index

**Document ID:** DOC-012
**Codename:** The Operating Manual
**Status:** EVOLVING — updated every time a new document is added to the studio
**Depends on:** All documents listed below (this document describes, but is subordinate to, DOC-002)
**Governs:** Nothing content-wise — this is the navigational and procedural map of the entire studio

---

## Preamble

This is the operating manual of the Maris Adriana Velaris AI Studio. It lists every document, explains what it's for, shows how documents depend on one another, and defines the order in which documents should be created, read, and updated. Anyone — human or AI — picking up this project cold should be able to read this document first and understand the whole system.

**Status at time of writing:** All sixteen documents (DOC-001 through DOC-016) have now been generated and registered. DOC-014, DOC-015, and DOC-016 are Active but currently hold empty logs, since no posts/prompts have yet actually been drafted or generated for Maris Adriana Velaris — they will populate as real content work happens, per their own append-only, no-fabrication rules.

---

## 1. Complete Document List

| Doc ID | Codename | Title | Purpose | Status |
|---|---|---|---|---|
| DOC-001 | The Seed | Master Architect / Seed Material | The original studio-activation prompt and authoritative seed material (name, measurements, base appearance, personality archetype, origin, style, niche, platform). Not a library file — lives in the master prompt collection. | Active (source document) |
| DOC-002 | The Constitution | Project Rules | The immutable constitution — visual/character/story/photography/prompt/brand/social consistency rules, forbidden changes, allowed evolution, naming/ID conventions, version control, hierarchy, quality standards. | Active, LOCKED |
| DOC-003 | The Inner Compass | Character Core | Single source of truth for personality, psychology, values, speech, body language, goals, fears, relationships, daily life. | Active |
| DOC-004 | The Ground Truth | Visual DNA | Anatomical ground truth — every visible physical characteristic, at a level of detail sufficient for AI generation. | Active, LOCKED for Identity-Critical Traits |
| DOC-005 | The Chronicle | Story Bible | Full chronological life history — timeline, biography, family, education, career, travel, recurring settings. | Active |
| DOC-006 | The Wardrobe | Fashion Bible | Complete wardrobe catalog — 148 ID-tagged assets across outfits, accessories, jewelry, shoes, bags, hair accessories. | Active |
| DOC-007 | The Vault | Asset Library | Reusable non-wardrobe assets — pose, expression, hand pose, camera, lens, lighting, weather, location, interior, exterior, vehicle, food, furniture libraries. | Active |
| DOC-008 | The Lens | Photography Bible | Technical and genre photography rules — composition, lens/camera selection, lighting, color grading, genre-specific standards. | Active |
| DOC-009 | The Voice | Social Media Bible | Brand voice, platform strategy (6 platforms), content pillars, caption/pinned-comment style, hashtag strategy, bio options, visual brand system. | Active |
| DOC-010 | The Assembler | Prompt Engine | Modular prompt generation architecture — 15 input slots, 4-stage assembly pipeline, canonical worked example. | Active |
| DOC-011 | The Adapters | Optimization Guides | Per-model prompt adaptation guidance for 8 AI models, protecting Identity-Critical Traits across every platform. | Active |
| DOC-012 | The Operating Manual | Master Index | This document. | Active (this document) |
| DOC-013 | The Shorthand | Maris Adriana Velaris Canonical Prompt Language (MACPL) | A compact symbolic notation (`CHAR:Maris OUTFIT:W028 POSE:P113 ...`) that resolves to full prompts via the Prompt Engine. | Active |
| DOC-014 | The Daily Log | Content Calendar | Chronological, dated log of every published post — Asset IDs, full prompt, Legenda, Comentário, status. | Active (log empty — no posts drafted/generated yet) |
| DOC-015 | The Session Log | Prompt History | Append-only superset log of every prompt ever generated (test, discard, or final). | Active (log empty — no prompts generated yet) |
| DOC-016 | The Alternate Canvas | Style Variants | Append-only log of non-default-style re-renderings of existing DOC-015 entries. | Active (log empty — no style variants generated yet) |

## 2. Purpose Summary (Quick Reference)

| If you need to... | Go to... |
|---|---|
| Check what can never be changed | DOC-002 §8, §10 |
| Understand how she thinks/feels/talks | DOC-003 |
| Get an exact physical description | DOC-004 |
| Check a biographical fact or timeline | DOC-005 |
| Find or add an outfit | DOC-006 |
| Find a pose, expression, location, or lighting setup | DOC-007 |
| Decide camera/lens/lighting/genre technique | DOC-008 |
| Write a caption or pinned comment | DOC-009 |
| Assemble a complete prompt | DOC-010 |
| Adapt a prompt for a specific AI model | DOC-011 |
| Navigate the whole system | DOC-012 (this document) |
| Use compact shorthand notation | DOC-013 |
| Look up what was posted on a given date | DOC-014 (empty until first post is drafted/generated) |
| Look up any prompt ever generated, published or not | DOC-015 (empty until first prompt is generated) |
| Find a stylized (non-photoreal) re-rendering of a scene | DOC-016 (empty until first style variant is generated) |

## 3. Dependency Chain

```
DOC-001 (Seed)
  → DOC-002 (Project Rules)
      → DOC-003 (Character Core)
      → DOC-004 (Visual DNA)                    [depends on DOC-002]
          → DOC-005 (Story Bible)                [depends on DOC-002, DOC-003]
          → DOC-006 (Fashion Bible)              [depends on DOC-002, DOC-004]
          → DOC-007 (Asset Library)              [depends on DOC-002, DOC-003, DOC-004, DOC-005]
          → DOC-008 (Photography Bible)          [depends on DOC-002, DOC-004, DOC-007]
          → DOC-009 (Social Media Bible)         [depends on DOC-002, DOC-003, DOC-005]
              → DOC-010 (Prompt Engine)          [depends on DOC-002, DOC-004, DOC-006, DOC-007, DOC-008]
                  → DOC-011 (Optimization Guides) [depends on DOC-002, DOC-004, DOC-010]
                  → DOC-013 (MACPL)               [depends on DOC-004, DOC-010]
                  → DOC-014 (Content Calendar)    [depends on DOC-002, DOC-004, DOC-006, DOC-008, DOC-009, DOC-010]
                      → DOC-015 (Prompt History)  [depends on DOC-002, DOC-004, DOC-010]
                          → DOC-016 (Style Variants) [depends on DOC-002, DOC-004, DOC-015]
  → DOC-012 (Master Index) — describes all of the above, updated whenever any node changes
```

## 4. Document Hierarchy Diagram

```
                    DOC-001 Seed
                        │
                    DOC-002 Project Rules  ◄── THE CONSTITUTION (LOCKED)
                        │
        ┌───────────────┼───────────────┐
        │               │               │
   DOC-003          DOC-004          (governs everything below)
 Character Core    Visual DNA ◄── LOCKED for Identity-Critical Traits
        │               │
        └───────┬───────┘
                │
   ┌────────────┼────────────┬─────────────┐
   │            │             │             │
DOC-005      DOC-006       DOC-007       DOC-008
Story Bible  Fashion Bible Asset Library Photography Bible
   │            │             │             │
   └────────────┴──────┬──────┴─────────────┘
                        │
                   DOC-009 Social Media Bible
                        │
                   DOC-010 Prompt Engine ◄── CORE ARCHITECTURE
                        │
        ┌───────────────┼───────────────┬───────────────┐
        │               │               │               │
   DOC-011          DOC-013          DOC-014             │
   Optimization     MACPL            Content Calendar    │
   Guides           (active)         (active, empty)      │
                                          │               │
                                     DOC-015              │
                                     Prompt History        │
                                     (active, empty)       │
                                          │                │
                                     DOC-016 ───────────────┘
                                     Style Variants
                                     (active, empty)

                   DOC-012 Master Index (this document)
                   — sits alongside the tree, describing all nodes
```

## 5. Update Order

The order in which documents should be *created or substantially revised*, respecting dependencies:

1. DOC-001 (Seed) — foundational, effectively frozen once the studio is activated
2. DOC-002 (Project Rules) — must exist before any other document
3. DOC-003 (Character Core) and DOC-004 (Visual DNA) — can be produced in either order, both depend only on DOC-002
4. DOC-005 (Story Bible) — depends on DOC-003
5. DOC-006 (Fashion Bible) — depends on DOC-004
6. DOC-007 (Asset Library) — depends on DOC-003, DOC-004, DOC-005
7. DOC-008 (Photography Bible) — depends on DOC-004, DOC-007
8. DOC-009 (Social Media Bible) — depends on DOC-003, DOC-005
9. DOC-010 (Prompt Engine) — depends on DOC-004, DOC-006, DOC-007, DOC-008 (needs the asset catalogs to exist first)
10. DOC-011 (Optimization Guides) — depends on DOC-010
11. DOC-012 (Master Index) — produced/updated after the above are stable enough to describe (this document)
12. **DOC-013 (MACPL)** — depends on DOC-010 — Active
13. **DOC-014 (Content Calendar)** — depends on DOC-009, DOC-010 — Active, empty log
14. **DOC-015 (Prompt History)** — depends on DOC-010 — Active, empty log
15. **DOC-016 (Style Variants)** — depends on DOC-015 — Active, empty log (last in the chain since it re-renders DOC-015 entries)

This matches the instruction that DOC-014/015/016 fall last in the update order, after the Prompt Engine (DOC-010).

## 6. Documents That Must Never Change (Core Identity Lock)

| Doc ID | What's Locked |
|---|---|
| DOC-002 | §8 (Forbidden Changes) and §10 (Identity-Critical Traits) — LOCKED, formal amendment only (§14 procedure) |
| DOC-004 | All content mapping to DOC-002 §10's nine Identity-Critical Traits — LOCKED, formal amendment only |
| DOC-005 | Fixed biographical canon (birthplace, birthdate, parents, relocation age) — may be appended to, never contradicted (DOC-002 SC-001/SC-003) |
| DOC-015 | Once entries exist, they are append-only — never edited or deleted (DOC-002 FC-009), per DOC-015 PH-003 (currently empty) |
| DOC-014 | Same append/historical-integrity protection once entries exist (currently empty) — per DOC-014 CAL-005/CAL-007 |
| DOC-016 | Same append-only protection once entries exist, per DOC-016 SV-003 (currently empty) |

All other documents are Status EVOLVING — additive, non-contradictory changes are expected and welcome.

## 7. Documents That Are Reusable Asset Libraries

| Doc ID | Reusable Unit |
|---|---|
| DOC-006 | Wxxx / ACxxx / Jxxx / SHxxx / Bxxx / HAxxx — 148 wardrobe assets |
| DOC-007 | Pxxx / Exxx / HPxxx / Cxxx / LNxxx / LTxxx / WXxxx / Lxxx / INxxx / EXxxx / Vxxx / Fxxx / FNxxx — pose, expression, and world-building assets |
| DOC-004 | The Fixed Appearance Block itself, reused verbatim in every prompt |
| DOC-010 | The prompt-assembly architecture itself is a reusable system, not a one-time document |

## 8. How Future Documents Should Be Added

Per DOC-002 §17 (Future Expansion Rules):

1. Assign the next sequential `DOC-0NN` ID — never reuse or renumber (FE-001).
2. Assign a Codename consistent with the existing naming style (a short evocative phrase, e.g. "The Vault," "The Assembler").
3. Add the standard header block: Document ID / Codename / Status / Depends on / Governs (VER-004).
4. Register the new document in this Master Index: add a row to §1, update §3 (Dependency Chain) and §4 (Hierarchy Diagram), and slot it correctly into §5 (Update Order).
5. If the new document introduces a new asset type (beyond the existing W/AC/J/SH/B/HA/P/E/HP/C/LN/LT/WX/L/IN/EX/V/F/FN prefixes), formally add the new prefix to DOC-002 §13 before use (FE-003).
6. If the new document could conflict with DOC-002, it must trigger a formal constitutional amendment proposal first (FE-005) rather than being published in conflict.

**Studio status:** All sixteen planned documents (DOC-001–DOC-016) are now registered and Active. There are no remaining open items from the original studio-build sequence. DOC-014, DOC-015, and DOC-016 hold empty logs by design — they populate only as real content work happens (a post is drafted, a prompt is generated, a style variant is rendered), never speculatively, per each document's own append-only rules. Future expansion beyond DOC-016 follows the standard procedure above (§8 steps 1–6).

---

*End of DOC-012 — Master Index. This document must be updated every time a new document is added to or substantially revised within the Maris Adriana Velaris AI Studio.*
