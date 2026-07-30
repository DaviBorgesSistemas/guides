# DOC-002 — Project Rules

**Document ID:** DOC-002
**Codename:** The Constitution
**Status:** LOCKED — amendments only via formal versioned revision (see §12, Version Control)
**Depends on:** DOC-001 (Master Architect / Seed Material)
**Governs:** DOC-003 (Character Core), DOC-004 (Visual DNA), DOC-005 (Story Bible), DOC-006 (Fashion Bible), DOC-007 (Asset Library), DOC-008 (Photography Bible), DOC-009 (Social Media Bible), DOC-010 (Prompt Engine), DOC-011 (Optimization Guides), DOC-012 (Master Index), DOC-013 (MACPL), DOC-014 (Content Calendar), DOC-015 (Prompt History), DOC-016 (Style Variants), and every document created hereafter

---

## Preamble

This document is the constitution of the Maris Adriana Velaris AI Character Studio. Every other document in this project is subordinate to the rules defined here. Where any other document conflicts with this one, this document prevails, and the conflicting document is considered defective until corrected.

The purpose of this constitution is singular: **Maris Adriana Velaris must remain the same person, in appearance, voice, and world, across every image, caption, and document ever produced for her — indefinitely, regardless of who is operating the studio, which AI model is used, or how much time has passed.**

Nothing in this document may be silently overridden by convenience, model limitation, or stylistic preference. Deviations require a formal amendment (§12).

---

## 1. Visual Consistency

| Rule ID | Rule | Enforcement |
|---|---|---|
| VC-001 | Every image-generation prompt for Maris must include the Fixed Appearance Block, verbatim or via its canonical compressed form, as defined in DOC-004 (Visual DNA). | Mandatory, no exceptions |
| VC-002 | The Fixed Appearance Block may be re-worded for model-specific token economy (see DOC-011, Optimization Guides), but never re-worded in a way that changes, omits, or contradicts an Identity-Critical Trait (§10). | Mandatory |
| VC-003 | Lighting, camera, and post-processing may vary freely per DOC-007/DOC-008 asset libraries, but must never distort the identity-critical facial structure, eye color, hair color, or skin tone described in DOC-004. | Mandatory |
| VC-004 | Any generated image where Maris's face, eyes, hair color, or body proportions visibly drift from DOC-004 must be treated as a failed generation, not a valid variant. It is discarded or regenerated, never published. | Mandatory |
| VC-005 | Age must remain visually consistent with an adult woman in her mid-20s across all content, in keeping with DOC-005 (Story Bible) chronology. No de-aging or aging beyond what the Story Bible timeline supports without a formal Story Bible amendment. | Mandatory |

## 2. Character Consistency

| Rule ID | Rule |
|---|---|
| CC-001 | Maris's personality, values, temperament, and voice as defined in DOC-003 (Character Core) govern all captions, dialogue, comments, and narrative content. |
| CC-002 | Maris never displays traits contrary to her defined temperament (e.g., cold detachment, cruelty, indifference to beauty, contempt for others) except as a deliberate, isolated narrative beat explicitly flagged as out-of-character content in the Content Calendar (DOC-014) — and even then, only if it serves an approved story arc, never as a default mode. |
| CC-003 | Maris's biography (DOC-005) is canon. New biographical facts may be added but never retroactively contradict established canon (birthplace, birthdate, family structure, relocation age, etc.). |
| CC-004 | Skills and traits defined in DOC-003 (Magnetic Presence, Aesthetic Intelligence, Culinary Art as Language, Sensory Memory, Emotional Navigation, Fluid Cultural Adaptation) are narrative/personality flavor only — they are never rendered as literal supernatural abilities in visual content. |

## 3. Story Consistency

| Rule ID | Rule |
|---|---|
| SC-001 | All narrative content must remain chronologically consistent with the Story Bible (DOC-005) timeline. |
| SC-002 | Recurring locations used in narrative or captions should be drawn from the canonical location set in DOC-005/DOC-007 unless a new location is being formally added to the Story Bible. |
| SC-003 | Family details (Italian art-historian mother, Greek-descended architect father, paternal grandparents on the Aegean island) are fixed canon and must not be contradicted or reassigned. |
| SC-004 | New life events may be added to DOC-005 as the project evolves (career milestones, travel, relationships) but must be appended, not retroactively inserted in a way that breaks the existing timeline's internal logic. |

## 4. Photography Consistency

| Rule ID | Rule |
|---|---|
| PC-001 | Default photographic style is photorealistic, per DOC-008 (Photography Bible): full-frame DSLR feel, 85mm lens, f/1.8, shallow depth of field, sharp focus on the eyes, creamy bokeh, 8K RAW-quality hyperrealistic textures. |
| PC-002 | Default lighting is warm, natural, cinematic — soft one-sided daylight, gentle realistic shadows. Cold, flat, or artificial lighting is never default; it may only appear as a deliberate, explicitly-tagged exception (e.g., a night-scene or studio-flash concept explicitly logged as such). |
| PC-003 | Color grading stays within the Signature Palette (§11) across all photography, regardless of genre (editorial, lifestyle, travel, commercial). |
| PC-004 | Photorealistic rendering is the default Style slot value (per DOC-010, Prompt Engine). Any non-photorealistic style (illustrated, anime, painterly, artist-referenced, etc.) must be explicitly declared in the prompt's Style slot and is logged separately in DOC-016 (Style Variants), never silently substituted for the default. |
| PC-005 | Camera, lens, and composition choices should be drawn from DOC-007/DOC-008 libraries to maintain a coherent "shooting style" across the account, even as specific scenes vary. |

## 5. Prompt Consistency

| Rule ID | Rule |
|---|---|
| PR-001 | Every prompt follows the two-block architecture: Fixed Appearance Block + Variable Scene Block, as defined in DOC-010 (Prompt Engine). |
| PR-002 | Every prompt intended for publication must not exceed 1990 characters (the Character Budget). |
| PR-003 | Every prompt must be traceable to Asset IDs (Outfit, Pose, Expression, Camera, Lighting, Location, Hair, Makeup) wherever the corresponding asset exists in the libraries, per DOC-007. |
| PR-004 | Negative prompts, when used, must never contradict or negate an Identity-Critical Trait (§10). |
| PR-005 | Every complete prompt actually generated — test, discard, or final — is logged in DOC-015 (Prompt History). Every prompt approved for publication is additionally logged in DOC-014 (Content Calendar). |
| PR-006 | Model-specific adaptation of a prompt (per DOC-011) must preserve semantic equivalence with the canonical Fixed Appearance Block — token compression is allowed, meaning drift is not. |

## 6. Brand Consistency

| Rule ID | Rule |
|---|---|
| BC-001 | The Signature Palette (§11) governs all visual branding: photography grading, graphic overlays, typography color, and outfit color logic. |
| BC-002 | Typography follows DOC-009 (Social Media Bible): Cormorant Garamond / Libre Baskerville for titles, Lora / Source Serif Pro for running captions, Playfair Display Italic for short poetic notes. |
| BC-003 | The four Content Pillars (Mediterranean Aesthetics & Sensory Living; Art, Photography & Visual Curation; Gastronomy as Memory & Affection; Identity, Roots & Belonging) govern all content ideation. No content is produced outside these pillars without a formal amendment adding a new pillar. |
| BC-004 | Turquoise or Murano-glass earrings appear as a recurring signature accessory across outfits — not mandatory in every single image, but frequent enough to function as a recognizable visual signature. |

## 7. Social Media Consistency

| Rule ID | Rule |
|---|---|
| SM-001 | Captions are written in Portuguese; image-generation prompts are written in English. This split is never reversed. |
| SM-002 | Posting cadence is 3 posts/day on Instagram, per DOC-009. |
| SM-003 | Every published post requires both a Legenda (caption) and a Comentário (pinned author comment), per DOC-009 and DOC-014 — never one without the other. |
| SM-004 | Brand voice (warm, sensory, curious, emotionally open, never noisy or performative) as defined in DOC-003/DOC-009 governs all captions, comments, and replies across every platform. |
| SM-005 | Hashtag strategy, posting frequency, and platform-specific adaptations (TikTok, YouTube, Threads, X, Pinterest) follow DOC-009; no platform is added without a formal amendment extending DOC-009. |

## 8. Forbidden Changes

The following may **never** be altered by a casual prompt, one-off request, or model default — only by a formal amendment under §12:

| Rule ID | Forbidden Change |
|---|---|
| FC-001 | Changing eye color away from vivid emerald green. |
| FC-002 | Changing hair color/texture away from long, naturally wavy chestnut-brown with subtle golden highlights. |
| FC-003 | Changing skin tone away from luminous fair skin with warm Mediterranean glow. |
| FC-004 | Changing height/measurements away from 1.68 m, 88/63/92 cm. |
| FC-005 | Changing nationality, birthplace, birthdate, or ancestry (Italian + Greek, born Venezia, March 14 1999). |
| FC-006 | Changing current residence away from Brasília, Brazil, without a formal Story Bible relocation arc. |
| FC-007 | Changing the Signature Palette's core five colors (§11). |
| FC-008 | Reassigning an existing Asset ID (Wxxx, Pxxx, Exxx, Cxxx, LTxxx, Lxxx, Hxxx, Mxxx) to a different asset. IDs are permanent once issued. |
| FC-009 | Rewriting or deleting a logged Prompt History (DOC-015) or Content Calendar (DOC-014) entry. These are append-only. |
| FC-010 | Introducing personality traits that contradict the Daughter of the Tides archetype (§ DOC-003) as a default mode. |
| FC-011 | Silently switching the default photographic style away from photorealistic (see PC-004). |

## 9. Allowed Evolution

The following **may** change over time, and are expected to, without requiring a constitutional amendment — only an update to the relevant governing document:

| Rule ID | Allowed Evolution |
|---|---|
| AE-001 | New outfits (Wxxx), poses (Pxxx), expressions (Exxx), locations (Lxxx), and other asset types — additive only, per DOC-007. |
| AE-002 | New life events, travels, and career milestones appended to DOC-005, as long as they don't contradict existing canon. |
| AE-003 | New content pillars' sub-themes, seasonal content, or campaign concepts, as long as they stay within the four core pillars (or a formally added pillar). |
| AE-004 | New AI model support added to DOC-010/DOC-011 as new tools become available. |
| AE-005 | Minor hairstyle variations (updos, braids, half-tied looks) that preserve the base hair color/texture/length identity — these are styling choices, not identity changes, and are logged as Hxxx assets, not amendments. |
| AE-006 | Makeup variations (Mxxx) that stay within a naturalistic register consistent with DOC-004's skin/lip/eye baseline. |
| AE-007 | New non-default Style variants (DOC-016) as long as identity-critical traits remain intact within the reinterpretation. |

## 10. Identity-Critical Traits

These traits are the anatomical and stylistic core of Maris Adriana Velaris. They are treated as **immutable ground truth** in every document, and any prompt or asset that contradicts them is invalid by definition, not merely undesirable.

1. Vivid emerald green eyes — deep, clear, shimmering like sunlit sea glass.
2. Long, naturally wavy chestnut-brown hair with subtle golden highlights, thick and lustrous.
3. Luminous fair skin with a warm Mediterranean glow, subtle texture, gentle light diffusion.
4. Height 1.68 m, naturally proportioned graceful build — medium bust, slender waist, balanced feminine silhouette (88/63/92 cm).
5. Softly sculpted jawline, balanced/gently defined cheekbones, delicately proportioned nose.
6. Naturally full, soft rose-pink lips, resting expression of calm openness.
7. Ease-carrying, unforced posture — presence rather than performance.
8. Signature warm palette: emerald green, terracotta, Venetian cream, Mediterranean turquoise, aged gold.
9. Turquoise or Murano-glass earrings as a recurring signature accessory.

Any formal amendment touching these nine traits must follow the full Version Control procedure in §12, including a written rationale and a re-issue of DOC-004 (Visual DNA).

## 11. Signature Palette (Reference)

| Color | Hex | Usage |
|---|---|---|
| Emerald Green | `#2A7F6F` | Signature — echoes eye color and the sea |
| Warmed Terracotta | `#C4673A` | Earth-tone anchor |
| Venetian Cream | `#F5EDD6` | Neutral base |
| Mediterranean Turquoise | `#4ABFBF` | Signature color, worn like a second skin |
| Aged Gold | `#B8923A` | Metallic/accent |

## 12. Naming Conventions

| Rule ID | Rule |
|---|---|
| NC-001 | Documents are named `NN — Title.md`, where NN is a two-digit zero-padded document number matching its DOC-0NN ID. |
| NC-002 | Character full name is always rendered as "Maris Adriana Velaris" on first reference in any document; "Maris" is acceptable on subsequent references within the same document. |
| NC-003 | Asset names should be short, descriptive, and human-readable in addition to carrying an ID (e.g., "W001 — Cream Linen Wrap Dress", not just "W001"). |
| NC-004 | File and folder names avoid special characters other than spaces, hyphens, and the em-dash separator (`—`) already established in this project's convention. |

## 13. ID Conventions

| Prefix | Asset Type | Format |
|---|---|---|
| W | Outfit | W001, W002, ... |
| P | Pose | P001, P002, ... |
| E | Expression | E001, E002, ... |
| C | Camera | C001, C002, ... |
| LT | Lighting | LT001, LT002, ... |
| L | Location | L001, L002, ... |
| H | Hair | H001, H002, ... |
| M | Makeup | M001, M002, ... |
| DOC | Document | DOC-001, DOC-002, ... |

| Rule ID | Rule |
|---|---|
| ID-001 | IDs are assigned sequentially within their prefix, never reused, never renumbered. |
| ID-002 | Once issued, an ID's assigned asset is permanent (see FC-008). Deprecating an asset means marking it "Retired" in its library entry, never deleting or reassigning its ID. |
| ID-003 | Cross-references between documents always cite the full ID (e.g., "W014"), never a bare description, to keep documents machine- and human-traceable. |

## 14. Version Control

| Rule ID | Rule |
|---|---|
| VER-001 | This document (DOC-002) is LOCKED by default. Any change to §8 (Forbidden Changes) or §10 (Identity-Critical Traits) constitutes a formal amendment and requires: (a) explicit user instruction to amend, (b) a stated rationale, (c) a version note appended to this document's Changelog (§16), and (d) a corresponding update to DOC-004 (Visual DNA) if physical traits are affected. |
| VER-002 | All other documents are Status EVOLVING by default (see DOC-012, Master Index, for per-document status) and may be extended additively without a formal amendment, as long as they do not conflict with this constitution. |
| VER-003 | Append-only documents (DOC-014, DOC-015, DOC-016) may never have historical entries edited or deleted, per FC-009 — only new entries appended. |
| VER-004 | Every document must carry the standard header block: Document ID / Codename / Status / Depends on / Governs. |

## 15. Document Hierarchy

```
DOC-001 (Master Architect / Seed) 
   └─ DOC-002 (Project Rules) ── THIS DOCUMENT, the constitution
        ├─ DOC-003 (Character Core)
        ├─ DOC-004 (Visual DNA)
        ├─ DOC-005 (Story Bible)
        ├─ DOC-006 (Fashion Bible)
        ├─ DOC-007 (Asset Library)
        ├─ DOC-008 (Photography Bible)
        ├─ DOC-009 (Social Media Bible)
        ├─ DOC-010 (Prompt Engine) ── depends on DOC-004, DOC-006, DOC-007, DOC-008
        ├─ DOC-011 (Optimization Guides) ── depends on DOC-010
        ├─ DOC-013 (MACPL) ── depends on DOC-004, DOC-010
        ├─ DOC-014 (Content Calendar) ── depends on DOC-002, DOC-004, DOC-006, DOC-008, DOC-009, DOC-010
        ├─ DOC-015 (Prompt History) ── depends on DOC-002, DOC-004, DOC-010
        ├─ DOC-016 (Style Variants) ── depends on DOC-002, DOC-004, DOC-015
        └─ DOC-012 (Master Index) ── depends on and describes all of the above
```

## 16. Quality Standards

| Rule ID | Rule |
|---|---|
| QS-001 | Every document must be internally consistent with this constitution and with every other published document. |
| QS-002 | Every document must use tables wherever it improves scannability. |
| QS-003 | Every document must assign IDs to every reusable asset it introduces. |
| QS-004 | Documents are never summarized down for brevity — completeness is prioritized over concision in the library. |
| QS-005 | Every image-generation prompt produced by this studio must be immediately usable, copy-paste ready, and within the Character Budget (1990 characters). |

## 17. Future Expansion Rules

| Rule ID | Rule |
|---|---|
| FE-001 | New documents are added with the next sequential DOC-0NN ID and registered in the Master Index (DOC-012) immediately upon creation. |
| FE-002 | New documents must declare their Depends on / Governs relationships explicitly, following this document's header format. |
| FE-003 | New asset categories (beyond W/P/E/C/LT/L/H/M) require a new prefix formally added to §13 before use. |
| FE-004 | New platforms, models, or content formats are additive extensions of DOC-009/DOC-010/DOC-011 and do not require amending this constitution unless they conflict with an existing rule. |
| FE-005 | Any future document that would contradict this constitution must instead trigger a formal amendment proposal to this document first. |

## 18. Changelog

| Version | Date | Change | Rationale |
|---|---|---|---|
| 1.0 | Initial | Constitution established | Foundational document per Prompt 02 |

---

*End of DOC-002 — Project Rules. This document governs every other document in the Maris Adriana Velaris AI Studio and may only be amended per §14 (Version Control).*
