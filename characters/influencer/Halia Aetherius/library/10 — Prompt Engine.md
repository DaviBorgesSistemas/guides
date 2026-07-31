# DOC-010 — Prompt Engine

**Document ID:** DOC-010
**Codename:** *The Assembler*
**Status:** LOCKED — architecture fixed; model-specific adapters may expand under DOC-002 AE-09
**Depends on:** DOC-002 (Project Rules — PRC-01 through PRC-07), DOC-004 (Visual DNA — Fixed Appearance Block, §37 condensed form), DOC-006 (Fashion Bible — Outfit slot source), DOC-007 (Asset Library — Pose/Expression/Hair/Location/Camera/Lighting/Weather slot sources), DOC-008 (Photography Bible — genre/lighting doctrine feeding the Style and Mood slots)
**Governs:** DOC-011 (Optimization Guides, per-model tuning), DOC-013 (HACPL, compact-notation front-end to this engine), DOC-014 (Content Calendar, output consumer), DOC-015 (Prompt History, output consumer)

---

## 0. Purpose

This document defines the architecture of the Halia Aetherius Prompt Engine — a modular system that assembles a complete, generation-ready prompt from discrete, independently-selectable slots, rather than requiring a prompt to be hand-written from scratch each time. Every slot draws from an already-catalogued library (DOC-004, DOC-006, DOC-007, DOC-008) wherever a matching asset exists, per DOC-002 PRC-04.

The engine is model-agnostic at its core (§2–§4) and produces model-specific output through a thin adapter layer (§6), so that the same underlying scene description reproduces consistently across Flux, SDXL, Leonardo, SeaArt, PixAI, Krea, Midjourney, and Stable Diffusion.

---

## 1. Engine Architecture Overview

```
                    ┌─────────────────────────────┐
                    │   INPUT: 15 Slots            │
                    │   (Character → Negative)     │
                    └──────────────┬────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │   STAGE 1: Slot Resolution    │
                    │   (ID → full descriptor text) │
                    └──────────────┬────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │   STAGE 2: Block Assembly     │
                    │   Fixed + Variable + Style    │
                    └──────────────┬────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │   STAGE 3: Validation Layer   │
                    │   (character budget, IC-trait │
                    │    presence, coherence check)  │
                    └──────────────┬────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │   STAGE 4: Model Adapter       │
                    │   (per-platform formatting)    │
                    └──────────────┬────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │   OUTPUT: Final Prompt         │
                    │   (+ Negative Prompt, if used) │
                    └─────────────────────────────┘
```

---

## 2. The 15 Input Slots

| # | Slot | Required? | Source Library | Default If Unspecified |
| --- | --- | --- | --- | --- |
| 1 | Character | Always | DOC-004 (Fixed Appearance Block) | Full Fixed Appearance Block (§3.1) |
| 2 | Outfit | Recommended | DOC-006 (`Wxxx` + accessory IDs) | W001 (Everyday Signature) |
| 3 | Pose | Recommended | DOC-007 (`Pxxx`) | P100 (signature one-hand-in-pocket rooftop stance) |
| 4 | Expression | Recommended | DOC-007 (`Exxx`) | E050 (canonical composed default) |
| 5 | Hair | Optional | DOC-004 §24 / DOC-007 (`HAxxx`) | Tight high ponytail (IC-04 default) |
| 6 | Makeup | Optional | DOC-006 (future Makeup sub-catalog, `Mxxx`) | Natural, understated — consistent with DOC-004 §7 default lip/skin finish |
| 7 | Location | Recommended | DOC-007 (`Lxxx` / `INTxxx` / `EXTxxx`) | L001 (signature urban rooftop) |
| 8 | Camera | Optional | DOC-007 (`Cxxx`) + DOC-008 §2 | C060 (signature rooftop three-quarter medium shot) |
| 9 | Lighting | Optional | DOC-007 (`LTxxx`) + DOC-008 §8 | LT014 (golden-hour signature rooftop rim-light) |
| 10 | Weather | Optional | DOC-007 (`WXxxx`) | WX040 (signature calm golden-hour weather) |
| 11 | Mood | Optional | Free text, informed by DOC-003 §3/§7 | Composed, controlled confidence |
| 12 | Action | Optional | Free text or DOC-007 Pose/Hand Pose combination | Standing still (matches default Pose) |
| 13 | Style | Optional | DOC-008 §7 (Style Tag) + DOC-002 PC-01 (photorealistic default) | Photorealistic (§3.3 Style Tag) |
| 14 | Platform | Always (for output formatting) | §6 (Model Adapter list) | — no silent default; must be explicit |
| 15 | Negative Prompt | Optional (model-dependent) | §5 (Negative Prompt Library) | NEG-01 (baseline identity-protection negative set) |

---

## 3. Stage 2: Block Assembly

The engine assembles every prompt from exactly three ordered blocks, per DOC-002 PRC-01.

### 3.1 Fixed Block (Slot 1: Character)

Sourced verbatim from DOC-004. Two authorized versions exist:

**Full Fixed Appearance Block** (DOC-004 §0, ~1,260 characters):
> "Photorealistic portrait of Halia Aetherius, a striking and composed young woman with the presence of a strategist who has never needed to raise her voice to be obeyed. Her heritage reads as a blend of Scandinavian and Mediterranean ancestry — the cool, pale intensity of the north combined with the warm, golden depth of the south. Her face is sharp and elegant, with high, defined cheekbones and a strong, symmetrical jawline. Her skin has a faint golden-tan, almost pearlescent glow, smooth and even, catching the light with a subtle natural shimmer. Her eyes are a striking gray-blue, calculating and intense, framed by naturally arched, well-groomed dark brows. Her nose is straight and refined, her lips full but held in a composed, serious line, softened only by the faintest hint of a smile. Her hair is long, sleek, and dark brown — nearly black — usually worn in a tight high ponytail or a neat side braid, with a few loose strands framing her face. She is tall, 1.81 m, with an athletic, statuesque silhouette: broad shoulders, a full 98D bust, a narrow 63 cm waist, and a 99 cm hip curve forming a dramatic hourglass taper, with long, toned legs. Her posture is impeccable, upright and controlled, radiating quiet authority even standing still."

**Condensed Fixed Appearance Block** (DOC-004 §37, ~660 characters — the canonical worked example's register):
> "Photorealistic portrait of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque, with a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass figure. Golden-tan pearlescent skin, sharp elegant face with high cheekbones, strong jawline. Long, sleek dark brown hair nearly black, usually in a tight high ponytail or side braid. Striking gray-blue eyes, calculating and intense, serious composed expression."

**Selection rule (ENG-01):** the engine defaults to the Condensed block. It upgrades to the Full block only when the assembled Variable Block plus Style Tag leaves enough character budget (§7) to spare — never the reverse. This matches the canonical worked example exactly, which uses the condensed register.

### 3.2 Variable Block (Slots 2–12: Outfit, Pose, Expression, Hair, Makeup, Location, Camera, Lighting, Weather, Mood, Action)

Assembled by concatenating each resolved slot's descriptor text in the following fixed order, producing natural, readable prose rather than a raw tag dump:

```
[Outfit] + [Action/Pose combined into a natural clause] + [Location] +
[Weather, if distinct from Location's implied condition] + [Lighting] +
[Camera/depth-of-field phrasing] + [Expression, if not already implied
by Pose] + [Mood, if adding tone beyond what's already stated] +
[Hair, if a non-default variant] + [Makeup, if a non-default variant]
```

**Canonical worked example, reconstructed through this order:**

> "Wearing an oversized deep grayish-blue windbreaker jacket over a black cropped top, wide-leg cargo pants with a silver side stripe, chunky white sneakers. Standing on an urban rooftop at golden hour, city skyline blurred behind her, confident relaxed pose, one hand in pocket, wind moving her hair slightly. Soft cinematic lighting, shallow depth of field."

Slot mapping for this example (for engine-reproduction verification, §8):

| Slot | Resolved Value |
| --- | --- |
| Outfit | W025 (Rooftop Signature) |
| Pose | P100 (signature one-hand-in-pocket rooftop stance) |
| Action | Standing, wind moving hair (P026/P080 flavor folded into the clause) |
| Location | L001 (signature urban rooftop, golden hour) |
| Weather | WX040 (implied by "golden hour," not restated separately) |
| Lighting | LT014 (soft cinematic + golden-hour backlight, cross-ref DOC-008 §8.1) |
| Camera | C060 (implied via "shallow depth of field" phrasing, not spelled out as equipment) |
| Expression | Not restated — Fixed Block's "serious composed expression" already covers it |
| Mood | Confident, relaxed — stated directly |
| Hair | Not restated — default (Fixed Block already covers ponytail/braid) |
| Makeup | Not restated — default |

This demonstrates ENG-02: **slots whose value equals the current default, or is already implied by the Fixed Block, are omitted from the Variable Block rather than redundantly restated** — this is precisely how the canonical example stays compact.

### 3.3 Style Tag (Slot 13: Style)

Default photorealistic Style Tag, sourced from DOC-002 PC-01 and matching the canonical worked example exactly:

> "(realistic style, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, official art, highly detailed, beautiful and aesthetic:1.2)"

Non-default Style selections (illustrated, anime, artist-referenced) replace the first parenthetical only, per DOC-002 PC-01/PC-04 — the quality-boilerplate second parenthetical is retained across all Style variants, and any non-default selection is logged in DOC-016 (Style Variants) rather than DOC-015.

---

## 4. Slot Resolution Logic (Stage 1)

| ID | Rule |
| --- | --- |
| RES-01 | Any slot supplied as a catalogue ID (e.g., `W025`, `P100`, `LT014`) resolves to that asset's exact descriptor text from its source document — no paraphrasing, no reinterpretation |
| RES-02 | Any slot supplied as free text (permitted for Mood, Action, and — as a fallback — Outfit/Pose/Expression/Location/Camera/Lighting/Weather when no catalogued asset fits) is used verbatim, and per DOC-002 PRC-04, the asset should subsequently be catalogued if it will be reused |
| RES-03 | Any slot left unspecified resolves to its Default value (§2 table) — the engine never leaves a required visual dimension (Outfit, Pose, Location at minimum) silently blank |
| RES-04 | If two resolved slots would create a visual contradiction (e.g., Outfit = W197 Turtle School Gi + Location = L009 Executive Office), the engine flags the combination for manual review rather than silently assembling an incoherent prompt — cross-ref DOC-007 §15 XR-03 for the specific era-lock case |
| RES-05 | Era-locked assets (DOC-006 W197–W202, DOC-007 P451–P480) automatically inject the required SC-05 era/age label into the assembled prompt's accompanying metadata (for Content Calendar/Prompt History logging), even though the label itself does not appear inside the image-generation prompt text |
| RES-06 | Hand Pose slot values (DOC-007 `HPxxx`) are treated as a sub-component of Pose/Action, layered in per DOC-007 §15 XR-04, not as a fifteenth independent top-level slot — they resolve into the Action clause |

---

## 5. Negative Prompt Library

For models that support negative prompting (SDXL, Stable Diffusion, Leonardo, SeaArt, PixAI, Krea — not Midjourney, which uses `--no` syntax instead, see §6.6).

| ID | Negative Prompt Set | Use Case |
| --- | --- | --- |
| NEG-01 | `deformed hands, extra fingers, blurry face, asymmetrical eyes, wrong eye color, blonde hair, red hair, green eyes, brown eyes, short stature, petite build, heavy makeup, cartoon, anime (unless Style=illustrated), low quality, watermark, text, signature` | Baseline identity-protection negative set — default for all realistic-style generations, directly enforcing DOC-002 §11 Forbidden Changes at the generation layer |
| NEG-02 | `oversaturated colors, warm-dominant grade, orange skin, pastel palette` | Color-grading protection, enforcing DOC-008 §7 CG-03/CG-07 |
| NEG-03 | `slouching, hunched posture, casual sloppy stance` | Posture protection, enforcing DOC-004 IC-13 |
| NEG-04 | `wide open grin, exaggerated smile, theatrical expression` | Expression-consistency protection, enforcing DOC-002 CC-02 and DOC-004 §9 |
| NEG-05 (combined default) | NEG-01 + NEG-03 + NEG-04 concatenated | Recommended default negative prompt for standard photorealistic generation across supporting models |

---

## 6. Model Adapters (Stage 4)

Each adapter takes the assembled Fixed + Variable + Style output from Stages 2–3 and reformats it to match a specific platform's syntax conventions. The underlying content is identical across all adapters — only formatting, weighting syntax, and parameter placement differ.

### 6.1 Flux

| Parameter | Adapter Behavior |
| --- | --- |
| Prompt structure | Natural-language paragraph, as assembled — Flux responds best to prose over tag-lists |
| Weighting syntax | Minimal — Flux generally does not require `(term:1.2)` weighting; the engine strips explicit weight values and relies on descriptive emphasis/word order instead |
| Negative prompt | Supported via a separate negative field where the interface allows it; otherwise negatives are omitted (Flux is less negative-prompt-dependent than SDXL-family models) |
| Style tag handling | Quality-boilerplate terms (`masterpiece, best quality`) are de-emphasized or removed — Flux tends to already produce high fidelity and can treat these as noise |

### 6.2 SDXL

| Parameter | Adapter Behavior |
| --- | --- |
| Prompt structure | Full assembled prompt as-is, including weighted parenthetical Style Tag exactly as written in §3.3 |
| Weighting syntax | Full `(term:1.2)` weighting supported and retained |
| Negative prompt | Fully supported — NEG-05 default applied |
| Style tag handling | Retained in full, both parentheticals |

### 6.3 Leonardo

| Parameter | Adapter Behavior |
| --- | --- |
| Prompt structure | Full assembled prompt, prose-forward |
| Weighting syntax | Supported similarly to SDXL; retained |
| Negative prompt | Supported via dedicated field — NEG-05 default applied |
| Style tag handling | Retained; Leonardo's platform-level "PhotoReal" preset (where selected) is noted as complementary to, not a replacement for, the Style Tag |

### 6.4 SeaArt

| Parameter | Adapter Behavior |
| --- | --- |
| Prompt structure | Full assembled prompt; SeaArt handles both prose and tag-style input, so no restructuring needed |
| Weighting syntax | Supported; retained |
| Negative prompt | Supported via dedicated field — NEG-05 default applied |
| Style tag handling | Retained in full |

### 6.5 PixAI

| Parameter | Adapter Behavior |
| --- | --- |
| Prompt structure | Full assembled prompt; PixAI is anime/illustration-leaning by platform default, so the adapter explicitly injects `photorealistic` emphasis at the start of the Fixed Block and flags the output per DOC-002 PC-01 if the user has not deliberately selected an illustrated Style |
| Weighting syntax | Supported; retained |
| Negative prompt | Supported — NEG-05 default applied, with `anime style` added only if Style=photorealistic (i.e., excluded specifically because PixAI's default tendency needs counterweighting) |
| Style tag handling | Retained, with the platform-counterweighting note above |

### 6.6 Krea

| Parameter | Adapter Behavior |
| --- | --- |
| Prompt structure | Full assembled prompt, prose-forward, similar to Flux |
| Weighting syntax | Minimal, similar to Flux — Krea favors natural descriptive language |
| Negative prompt | Supported where the underlying model (often Flux-based) allows; otherwise omitted |
| Style tag handling | Simplified — retains the descriptive first parenthetical, may drop redundant quality-boilerplate |

### 6.7 Midjourney

| Parameter | Adapter Behavior |
| --- | --- |
| Prompt structure | Full assembled prompt, condensed to prose, with Midjourney parameter flags appended at the end rather than a separate negative-prompt field |
| Weighting syntax | Midjourney's own `::weight` syntax substituted for `(term:1.2)` where emphasis is needed |
| Negative prompt | Converted to `--no` flag syntax, e.g., `--no cartoon, blonde hair, deformed hands` |
| Style tag handling | Quality-boilerplate largely replaced by Midjourney parameters: `--style raw --stylize 250 --ar 4:5` (aspect ratio matched to DOC-008 §10 IG-01 Instagram-friendly framing) as the adapter's default parameter set |

### 6.8 Stable Diffusion (base/local)

| Parameter | Adapter Behavior |
| --- | --- |
| Prompt structure | Full assembled prompt; supports both prose and comma-separated tag reformatting depending on the specific checkpoint in use |
| Weighting syntax | Full `(term:1.2)` and `[term]` weighting supported; this is the most weighting-flexible adapter |
| Negative prompt | Fully supported, most granular control — NEG-05 default applied, with per-checkpoint additions permitted (documented per-checkpoint in DOC-011) |
| Style tag handling | Retained in full; checkpoint-specific trigger words (if using a custom-trained model) are appended by the adapter, documented in DOC-011 |

### 6.9 Adapter Selection Summary

| Model | Prose vs. Tags | Weighting | Negative Prompt Field |
| --- | --- | --- | --- |
| Flux | Prose | Minimal | Optional/limited |
| SDXL | Prose + weights | Full | Full |
| Leonardo | Prose + weights | Full | Full |
| SeaArt | Prose + weights | Full | Full |
| PixAI | Prose + weights, photoreal-counterweighted | Full | Full |
| Krea | Prose | Minimal | Limited |
| Midjourney | Prose + `--no`/params | Midjourney `::` syntax | Via `--no` flag |
| Stable Diffusion | Prose or tags | Full, most flexible | Full, most granular |

---

## 7. Stage 3: Validation Layer

Every assembled prompt passes through these checks before being considered final/usable, per DOC-002 PRC-06.

| ID | Check | Failure Action |
| --- | --- | --- |
| VAL-01 | Total character count (Fixed + Variable + Style, pre-adapter) ≤ 1990, per DOC-002 PRC-02 | If exceeded: trim Variable Block first (least detail-critical clauses removed first — Mood, then Action redundant-with-Pose text); Fixed Block is only ever compressed via the pre-authorized Condensed form (§3.1), never freehand-edited |
| VAL-02 | All 16 Identity-Critical Traits (DOC-002 §3.1) remain represented, directly or via the Fixed Block | If any trait is contradicted by a Variable Block element (e.g., an Outfit slot conflicting with hair color): reject and flag, per FC rules |
| VAL-03 | No Forbidden Change (DOC-002 §11) is present in the assembled output | Reject and flag |
| VAL-04 | Era-locked assets (RES-05) carry their required label in accompanying metadata | If missing: block from Content Calendar logging until label is added |
| VAL-05 | Outfit/Location/Pose coherence (RES-04) | If contradictory: flag for manual review before finalizing |
| VAL-06 | Every slot resolved via catalogue ID is traceable back to its source document for Prompt History logging (DOC-002 PRC-07) | If a slot used freeform text with no ID: note as uncatalogued in the Prompt History entry |

---

## 8. Worked Example — Full Engine Trace

Demonstrates the engine reproducing the canonical example exactly, per the generation brief's requirement.

**Input slots:**

| Slot | Input |
| --- | --- |
| Character | Halia (default → Condensed Fixed Block) |
| Outfit | W025 |
| Pose | P100 |
| Expression | (unspecified → default, omitted from Variable Block per ENG-02) |
| Hair | (unspecified → default, omitted) |
| Makeup | (unspecified → default, omitted) |
| Location | L001 |
| Camera | C060 (implied, not spelled out as equipment per §3.2) |
| Lighting | LT014 |
| Weather | WX040 (implied by golden hour, not restated) |
| Mood | "confident, relaxed" |
| Action | "wind moving her hair slightly" |
| Style | Default photorealistic |
| Platform | SDXL |
| Negative Prompt | NEG-05 |

**Stage 2 output (pre-adapter):**

> "Photorealistic portrait of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque, with a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass figure. Golden-tan pearlescent skin, sharp elegant face with high cheekbones, strong jawline. Long, sleek dark brown hair nearly black, usually in a tight high ponytail or side braid. Striking gray-blue eyes, calculating and intense, serious composed expression. Wearing an oversized deep grayish-blue windbreaker jacket over a black cropped top, wide-leg cargo pants with a silver side stripe, chunky white sneakers. Standing on an urban rooftop at golden hour, city skyline blurred behind her, confident relaxed pose, one hand in pocket, wind moving her hair slightly. Soft cinematic lighting, shallow depth of field. (realistic style, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, official art, highly detailed, beautiful and aesthetic:1.2)"

This reproduces the canonical worked example with the DOC-004 §37 body-measurement clause folded into the Fixed Block, confirming ENG-01 and ENG-02 correctly assemble it.

**Stage 3 validation:** Character count ≈ 1,280 (well under the 1,990 ceiling — VAL-01 pass). All Identity-Critical Traits present via Fixed Block (VAL-02 pass). No Forbidden Changes (VAL-03 pass). Not era-locked, N/A (VAL-04). Outfit/Location/Pose coherent — rooftop streetwear on a rooftop location (VAL-05 pass). All slots ID-traceable (VAL-06 pass).

**Stage 4 (SDXL adapter):** Output unchanged from Stage 2, with `NEG-05` attached as the negative prompt field:

> `deformed hands, extra fingers, blurry face, asymmetrical eyes, wrong eye color, blonde hair, red hair, green eyes, brown eyes, short stature, petite build, heavy makeup, cartoon, anime, low quality, watermark, text, signature, slouching, hunched posture, casual sloppy stance, wide open grin, exaggerated smile, theatrical expression`

---

## 9. Cross-Reference: Engine Inputs to Source Libraries

| Slot | Primary Source |
| --- | --- |
| Character | DOC-004 §0, §37 |
| Outfit | DOC-006 §2–§18 (W/A/J/S/B/HA series) |
| Pose | DOC-007 §2 (P001–P520) |
| Expression | DOC-007 §3 (E001–E310) |
| Hair | DOC-004 §24, DOC-007 §18 (HA series) |
| Makeup | DOC-006 (future `Mxxx` sub-catalog — not yet populated; free-text fallback per RES-02 until formalized) |
| Location | DOC-007 §9–§11 (L/INT/EXT series) |
| Camera | DOC-007 §5 (C001–C060), DOC-008 §2–§6 |
| Lighting | DOC-007 §7 (LT001–LT070), DOC-008 §8 |
| Weather | DOC-007 §8 (WX001–WX040) |
| Mood | DOC-003 §3, §7 (Personality, Body Language) |
| Action | DOC-007 §2, §4 (Pose + Hand Pose combinations) |
| Style | DOC-008 §7 (Color Grading), DOC-002 PC-01 |
| Platform | DOC-009 §12–§17 (platform-specific output use) |
| Negative Prompt | §5 of this document (NEG-01 through NEG-05) |

---

## 10. Compliance Statement

This document has been checked against DOC-002 (Project Rules) in full:

- The engine accepts all 15 specified input slots (Character through Negative Prompt) per the generation brief.
- All eight specified models (Flux, SDXL, Leonardo, SeaArt, PixAI, Krea, Midjourney, Stable Diffusion) have dedicated adapters in §6.
- The canonical worked example is reproduced exactly by the engine's default assembly logic, demonstrated via full trace in §8.
- The 1990-character budget (DOC-002 PRC-02) is enforced as Stage 3 Validation Layer rule VAL-01, with a defined trim order that protects the Fixed Block's Identity-Critical content first.
- Every slot resolution prioritizes existing catalogued assets (DOC-002 PRC-04) over freeform text, with freeform text permitted only as an explicit fallback (RES-02).
- The Validation Layer (§7) directly enforces DOC-002 §11 Forbidden Changes at the prompt-assembly stage, before any image is generated.

**End of DOC-010 — Prompt Engine v1.0**
