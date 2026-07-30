# DOC-010 — Prompt Engine

**Document ID:** DOC-010
**Codename:** The Assembler
**Status:** EVOLVING — additive only (new input slot values, new model adapters); core architecture is LOCKED per DOC-002 §14 unless formally amended
**Depends on:** DOC-002 (Project Rules), DOC-004 (Visual DNA), DOC-006 (Fashion Bible), DOC-007 (Asset Library), DOC-008 (Photography Bible)
**Governs:** DOC-011 (Optimization Guides), DOC-013 (MACPL), DOC-014 (Content Calendar), DOC-015 (Prompt History), DOC-016 (Style Variants)

---

## Preamble

This document defines the architecture of the Maris Adriana Velaris Prompt Engine — a modular system that assembles complete, model-ready AI image prompts from a fixed set of input slots, rather than requiring prompts to be hand-written from scratch each time. The engine's job is to guarantee that every generated prompt is simultaneously (a) identity-consistent per DOC-004, (b) asset-traceable per DOC-002 PR-003, (c) within the 1990-character budget per DOC-002 PR-002, and (d) correctly formatted for whichever AI model will render it.

---

## 1. Engine Architecture Overview

```
INPUT SLOTS (15)
   │
   ▼
┌─────────────────────────────────────────┐
│  STAGE 1 — RESOLUTION LAYER              │
│  Each slot value (ID or free text) is    │
│  resolved against its governing document │
│  (DOC-004/006/007/008) into full prose.  │
└─────────────────────────────────────────┘
   │
   ▼
┌─────────────────────────────────────────┐
│  STAGE 2 — ASSEMBLY LAYER                │
│  Resolved fragments are composed into    │
│  the two-block architecture:             │
│  FIXED APPEARANCE BLOCK + VARIABLE SCENE │
│  BLOCK, per DOC-002 PR-001.              │
└─────────────────────────────────────────┘
   │
   ▼
┌─────────────────────────────────────────┐
│  STAGE 3 — VALIDATION LAYER              │
│  Character budget check (≤1990),         │
│  Identity-Critical Trait check (DOC-002  │
│  §10), Forbidden Change check (§8).      │
└─────────────────────────────────────────┘
   │
   ▼
┌─────────────────────────────────────────┐
│  STAGE 4 — MODEL ADAPTER LAYER           │
│  Fixed+Variable+Style output is reformat-│
│  ted per target model's syntax (DOC-011).│
└─────────────────────────────────────────┘
   │
   ▼
FINAL PROMPT (+ Negative Prompt where supported)
```

## 2. Input Slots

| Slot | Accepts | Resolves Against |
|---|---|---|
| Character | Always `CHAR:Maris` (only character in this studio) | DOC-004 Fixed Appearance Block |
| Outfit | Wxxx / ACxxx / Jxxx / SHxxx / Bxxx | DOC-006 Fashion Bible |
| Pose | Pxxx (+ optional modifier code) | DOC-007 Pose Library |
| Expression | Exxx (+ optional modifier code) | DOC-007 Expression Library |
| Hair | Hxxx *(styling variant; base hair is fixed per DOC-004 §24)* | DOC-007 Hair Library (styling assets only) |
| Makeup | Mxxx *(naturalistic register only, per DOC-002 AE-006)* | DOC-007 Makeup Library |
| Location | Lxxx / INxxx / EXxxx | DOC-007 Location/Interior/Exterior Libraries |
| Camera | Cxxx | DOC-007 Camera Library |
| Lighting | LTxxx | DOC-007 Lighting Library |
| Weather | WXxxx | DOC-007 Weather Library |
| Mood | Free text, constrained to DOC-003 personality range | DOC-003 Character Core |
| Action | Free text or HPxxx (Hand Pose) | DOC-007 Hand Pose Library |
| Style | Default `photorealistic`; non-default requires explicit declaration | DOC-002 PC-004 |
| Platform | Instagram / TikTok / YouTube / Threads / X / Pinterest | DOC-009 Social Media Bible |
| Negative Prompt | Free text, model-dependent | DOC-011 per-model guidance |

## 3. Stage 1 — Resolution Layer

Each populated slot is resolved to its full descriptive prose via ID lookup:

- `CHAR:Maris` → always resolves to the DOC-004 Fixed Appearance Block (verbatim or canonical-compressed form per DOC-011).
- `OUTFIT:W028` → resolves to the full outfit description from DOC-006 §6–§16 table entry W028.
- `POSE:P014-A2-H3-I2` → resolves to Base Pose P014's description, modified per the Angle/Hand/Intensity codes defined in DOC-007 §1.2.
- `LOC:L018` → resolves to the full location description from DOC-007 Location Library.
- Unresolvable or unknown IDs halt assembly and raise a Validation error (Stage 3) rather than silently guessing.

## 4. Stage 2 — Assembly Layer: Two-Block Architecture

Per DOC-002 PR-001, every prompt is assembled from exactly two blocks plus a trailing style tag:

### 4.1 Fixed Appearance Block

Always sourced verbatim (or in canonical-compressed form, DOC-011) from DOC-004. This block is **never** touched by input slots other than `Character` and `Style` (which may select a compression tier, not alter content). This is the mechanism that guarantees DOC-002 VC-001/VC-002 compliance automatically — the engine cannot produce an identity-inconsistent prompt through normal use.

### 4.2 Variable Scene Block

Assembled by concatenating the resolved prose from: Outfit → Hair (styling) → Makeup → Jewelry/Accessories (if included in Outfit slot) → Action/Pose → Expression → Location → Lighting → Weather → Camera/Lens technical string (per DOC-008) → quality/rendering tags (8K, RAW, hyperrealistic, etc., per DOC-008 PPR-002). Mood informs word choice within this block (e.g., "calm golden light" vs. "playful bright light") rather than being appended as a separate literal sentence.

### 4.3 Style Tag

Appended after the Variable Scene Block: `(realistic style, [identity-critical trait shorthand]) (masterpiece, best quality, official art, highly detailed, beautiful and aesthetic:1.2)` for the photorealistic default, or a formally-declared alternate per DOC-002 PC-004 (logged to DOC-016 if used).

## 5. Stage 3 — Validation Layer

| Check | Rule Source | Failure Behavior |
|---|---|---|
| Character budget ≤ 1990 chars | DOC-002 PR-002 | If exceeded, engine trims Variable Scene Block detail (least-identity-relevant descriptors first: e.g., stitching detail before core garment description) until compliant, never trims the Fixed Appearance Block |
| Identity-Critical Traits present/uncontradicted | DOC-002 §10 | Halt and flag — this should be structurally impossible given §4.1, but is checked explicitly as a safety net |
| No Forbidden Change triggered | DOC-002 §8 | Halt and flag |
| Negative Prompt doesn't contradict Identity-Critical Traits | DOC-002 PR-004 | Halt and flag |
| All cited Asset IDs exist and are correctly resolved | DOC-002 PR-003 | Halt and flag |

## 6. Stage 4 — Model Adapter Layer

The assembled Fixed+Variable+Style output is the model-agnostic canonical form. Each supported model has an adapter (fully specified in DOC-011) that reformats this canonical form into that model's preferred syntax — natural-language paragraph form (Flux, SDXL, Krea, Leonardo), weighted-tag form (Midjourney, SeaArt, PixAI), or hybrid form (Stable Diffusion). The adapter layer never changes content, only syntax/formatting/weighting notation.

| Supported Model | Adapter Format Family |
|---|---|
| Flux | Natural-language paragraph |
| SDXL | Natural-language + light tag-weighting |
| Leonardo | Natural-language paragraph |
| SeaArt | Tag-weighted |
| PixAI | Tag-weighted, anime-adjacent syntax tolerance |
| Krea | Natural-language paragraph |
| Midjourney | Tag/parameter form (`--ar`, `--style`, etc.) |
| Stable Diffusion | Hybrid natural-language + `(weight:1.x)` syntax |

---

## 7. Canonical Worked Example

This is the reference example the engine must be able to reproduce exactly, demonstrating Stages 1–4 collapsed into final output.

**Input slots (illustrative):**
`CHAR:Maris | OUTFIT:[teal cropped jacket + black V-neck top, ad hoc pre-catalog example] | Jewelry: black choker + silver chain + turquoise heart pendant + turquoise drop earrings | LIGHT:LT001 | CAM:C001 | LN001 | STYLE:photorealistic`

**Resolved Fixed Appearance Block:**
> Photorealistic portrait of Maris Adriana Velaris, a young woman of captivating and luminous beauty whose presence feels like sunlight breaking through clear Mediterranean waters — warm, radiant, and impossible to look away from. Born of Italian and Greek ancestry, she carries the ancient soul of the Mediterranean in her features. Her luminous fair skin glows with natural warmth and subtle texture. Her eyes are vivid emerald green — deep, alive, shimmering like sunlit sea glass. Naturally shaped brows frame her gaze with quiet assurance. Balanced cheekbones, softly sculpted jawline, delicately proportioned nose, naturally full soft rose-pink lips. Long chestnut-brown hair with subtle golden highlights flows in natural waves, thick and lustrous. Naturally proportioned and graceful physique — medium bust, slender waist, balanced feminine silhouette.

**Assembled Variable Scene Block:**
> Wearing a teal cropped jacket slightly off-shoulder, made of lightweight fabric with realistic folds and stitching details. Underneath, a fitted black V-neck top with a subtle turquoise accent line. Layered jewelry: a thin black choker, a fine silver chain necklace, and a small turquoise heart-shaped pendant with realistic gemstone reflections. Delicate dangling earrings with turquoise drops. Lighting is natural and cinematic, soft daylight from one side, creating gentle shadows and realistic skin shading. Global illumination, subsurface scattering, physically accurate rendering. Shot with a full-frame DSLR camera, 85mm lens, f/1.8 aperture, shallow depth of field, sharp focus on eyes, creamy background bokeh. 8K resolution, RAW photo quality, hyperrealistic textures, professional fashion photography, natural color grading.

**Style Tag:**
> (realistic style, luminous fair skin, vivid emerald green eyes, chestnut-brown hair with golden highlights, Italian-Greek ancestry, naturally proportioned silhouette, warm Mediterranean beauty) (masterpiece, best quality, official art, highly detailed, beautiful and aesthetic:1.2)

**Validation:** Combined character count confirmed ≤1990 (this example totals well within budget). All Identity-Critical Traits present. No Forbidden Changes triggered.

This worked example is the engine's regression test — any future engine revision must still be able to reproduce this exact output from equivalent inputs.

---

## 8. Negative Prompt Handling

Negative prompts are optional, model-dependent (Midjourney/SeaArt/PixAI/Stable Diffusion support them natively; Flux/Leonardo/Krea handle them differently or not at all — see DOC-011 per-model detail). Default negative prompt baseline for models that support it: `deformed, extra limbs, blurry, low quality, bad anatomy, cartoon, anime, plastic skin, asymmetrical eyes, unrealistic proportions, cold lighting, flat lighting, watermark, text`. Per DOC-002 PR-004, no negative prompt may ever negate an Identity-Critical Trait (e.g., never `green eyes` or `brown hair` in a negative prompt).

## 9. Platform Adaptation

The `Platform` slot does not change the image prompt itself but flags downstream formatting: Instagram (4:5/1:1/9:16 aspect guidance per DOC-008 §10), TikTok/YouTube (9:16 or 16:9 per format), Pinterest (2:3 vertical bias). This slot primarily hands off context to DOC-014 (Content Calendar) for caption/comment pairing rather than altering the visual prompt content.

---

## Cross-Reference Index

| Section | Governs / Feeds Into |
|---|---|
| §1–§6 (Architecture) | DOC-011 (Optimization Guides — Stage 4 adapters) |
| §7 (Worked Example) | DOC-011 regression reference, DOC-015 (Prompt History format) |
| §8 (Negative Prompt) | DOC-002 PR-004 enforcement |

---

*End of DOC-010 — Prompt Engine. The two-block architecture (§4) is the mechanism that structurally enforces DOC-002's visual and prompt consistency rules, and may not be altered without a formal amendment per DOC-002 §14.*
