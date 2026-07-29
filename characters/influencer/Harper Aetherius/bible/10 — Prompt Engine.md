# HARPER AI STUDIO — PROMPT ENGINE

**Document ID:** DOC-010
**Codename:** The Assembly Line
**Status:** EVOLVING (living system — new slot values appended as new assets are catalogued)
**Depends on:** DOC-002 (Project Rules — 1990-char limit, English requirement), DOC-004 (Visual DNA — Fixed Appearance Block), DOC-006 (Fashion Bible — Wxxx), DOC-007 (Asset Library — Pxxx/Exxx/HPxxx/Cxxx/LNxxx/LTxxx/WXxxx/Lxxx), DOC-008 (Photography Bible — genre rules), DOC-009 (Social Media Bible — Platform slot)
**Governs:** All future image-generation prompt production; DOC-013 (HCPL) is the compact notation layer built on top of this engine; DOC-014 (Content Calendar) logs the dated, finalized output of this engine once a prompt is approved for a post; DOC-015 (Prompt History) logs every prompt this engine produces, approved or not; DOC-016 (Style Variants) logs non-default-Style re-renderings of DOC-015 entries.

---

## 0. Purpose of This Document

This document defines the **Harper Prompt Engine**: a modular system that accepts a fixed set of typed inputs (Character, Outfit, Pose, Expression, Hair, Makeup, Location, Camera, Lighting, Weather, Mood, Action, Style, Platform, Negative Prompt) and automatically assembles a complete, generation-ready prompt — instead of every prompt being hand-written from scratch. It also defines target-specific output adapters for eight generation platforms: Flux, SDXL, Leonardo, SeaArt, PixAI, Krea, Midjourney, and Stable Diffusion.

---

## 1. Engine Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         INPUT LAYER (Slots)                     │
│  Character │ Outfit │ Pose │ Expression │ Hair │ Makeup          │
│  Location │ Camera │ Lighting │ Weather │ Mood │ Action          │
│  Style │ Platform │ Negative Prompt                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    RESOLUTION LAYER (ID Lookup)                 │
│  Each slot value resolves to a catalogued ID + description:     │
│  DOC-004 (Character/Hair fixed traits)                          │
│  DOC-006 (Outfit Wxxx)                                          │
│  DOC-007 (Pose Pxxx, Expression Exxx, Hand Pose HPxxx,          │
│           Camera Cxxx, Lens LNxxx, Lighting LTxxx,               │
│           Weather WXxxx, Location Lxxx/INxxx/EXxxx)              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  VALIDATION LAYER (Rule Checks)                 │
│  - Plausibility check (DOC-007 Section 14 cross-reference)      │
│  - Forbidden Changes check (DOC-002 Section 8)                  │
│  - Character length budget check (DOC-002 Rule PR-003, 1990ch)  │
│  - Genre rule check (DOC-008, based on Platform/Mood)            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   ASSEMBLY LAYER (Block Builder)                │
│  Fixed Block (DOC-004 §37) + Wardrobe Block (Wxxx) +             │
│  Scene Block (Pose+Expression+Hand Pose+Action+Mood) +           │
│  Setting Block (Location+Weather+Camera+Lens+Lighting) +         │
│  Style Block (Style tag + quality boilerplate)                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              ADAPTER LAYER (Platform-Specific Output)           │
│  Flux │ SDXL │ Leonardo │ SeaArt │ PixAI │ Krea │ Midjourney │ SD│
│  Each adapter reformats the assembled blocks into that           │
│  platform's syntax (weighting, negative prompt handling,         │
│  aspect ratio flags, parameter suffixes).                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Input Slots — Full Specification

| Slot | Required? | Source Document | Accepted Values | Default If Omitted |
| --- | --- | --- | --- | --- |
| **Character** | Yes | DOC-004 §37 | Always Harper Aetherius — this slot is effectively constant, but remains a formal slot to support future multi-character scenes (e.g., + Halia). | DOC-004 §37 Fixed Appearance Block |
| **Outfit** | Yes | DOC-006 | Any Wxxx ID (W001–W141) or accessory ID (AC/J/SH/BG/HA-xxx) | W001 (Everyday Turquoise Vest Set) |
| **Pose** | Yes | DOC-007 §1 | Any Pxxx + modifier suffix (e.g., P012-b) | P001-a (Relaxed Open Stand, straight-on) |
| **Expression** | Yes | DOC-007 §2 | Any Exxx + intensity suffix (e.g., E002-3) | E001-2 (Easy Resting Smile, moderate) |
| **Hair** | No | DOC-004 §27–30 | Default loose/half-tied per canon, or a named variant (e.g., "tied back," "high ponytail" — must still respect DOC-004 hair color/texture) | Canon default (loose wavy) |
| **Makeup** | No | `[DRAFT — Mxxx catalog pending expansion, see Section 8]` | Natural/everyday default, or "Event Glam," "Sun-Kissed," etc. | Natural everyday makeup |
| **Location** | Yes | DOC-007 §8–10 | Any Lxxx / INxxx / EXxxx | L001 (Sunlit Beach Boardwalk) |
| **Camera** | Yes | DOC-007 §4 | Any Cxxx | C001 (Portrait Standard) |
| **Lighting** | Yes | DOC-007 §6 | Any LTxxx | LT001 (Golden Hour Backlight) |
| **Weather** | No | DOC-007 §7 | Any WXxxx | WX001 (Clear Sunny) |
| **Mood** | No | DOC-003, DOC-008 | Free-text emotional descriptor, must be consistent with Character Core (DOC-003 §3) | Warm, approachable |
| **Action** | No | DOC-007 §1/§3 | Free-text or Pose-implied action | Implied by Pose slot |
| **Style** | Yes | DOC-008 | photorealistic (default) / illustrated / anime — per DOC-002 Rule PC-004, must be explicit if non-default | Photorealistic |
| **Platform** | Yes | Section 4 (this document) | flux / sdxl / leonardo / seaart / pixai / krea / midjourney / stablediffusion | sdxl |
| **Negative Prompt** | No | Section 3 (this document) | Free-text additions to the standard negative baseline | Standard baseline (Section 3) |

---

## 3. Negative Prompt Baseline

A standard negative prompt baseline is applied to every generation unless explicitly overridden:

```
deformed hands, extra fingers, missing fingers, fused fingers, mutated hands,
asymmetrical eyes (unnatural), cross-eyed, blurry face, distorted proportions,
plastic skin, over-smoothed skin, cold/pale skin tone, incorrect eye color,
flat lighting, low detail, extra limbs, disfigured, watermark, text artifact,
bad anatomy, unnatural symmetry, oversaturated, washed out colors
```

**Rule NP-001:** "Incorrect eye color" and "cold/pale skin tone" are always retained in the negative prompt, never removed, because they directly protect the identity-critical traits defined in DOC-004 (Rule VC-001/VC-003 in DOC-002).

**Rule NP-002:** Additional negative terms may be appended per-prompt (e.g., "no crowd" for isolated portraits) but the baseline above is never fully replaced.

---

## 4. Assembly Logic — Step by Step

1. **Resolve Character slot** → pull DOC-004 §37 Fixed Appearance Block verbatim.
2. **Resolve Outfit slot** → pull the Wxxx description from DOC-006, append to the Fixed Block.
3. **Resolve Pose + Expression + Hand Pose (if specified)** → combine into a single Scene Action sentence; run the DOC-007 §14 plausibility check (e.g., don't pair a martial Pose with a Sleepwear Outfit unless deliberate).
4. **Resolve Location + Weather** → build the Setting sentence; check DOC-008 genre rules for realistic Lighting/Weather pairing.
5. **Resolve Camera + Lens (Lens inferred from Camera unless separately specified) + Lighting** → build the Technical sentence (composition, depth of field per DOC-008 §6, lighting per DOC-008 §8).
6. **Insert Mood/Action free text**, if provided, into the Scene Action sentence.
7. **Append Style tag** (photorealistic + quality boilerplate, per DOC-008 §2 lens/style conventions) unless a non-default Style was specified.
8. **Check total character count** against the 1990-character limit (DOC-002 Rule PR-003). If over budget, trim in this priority order: (a) secondary Setting detail, (b) Mood free text, (c) redundant quality boilerplate — never trim the Fixed Appearance Block's identity-critical terms (eyes, hair, skin, height, build).
9. **Run Negative Prompt baseline** (Section 3) plus any per-prompt additions.
10. **Pass the assembled blocks to the selected Platform Adapter** (Section 5) for final formatting.

---

## 5. Platform Adapters

Each adapter takes the same assembled blocks (Fixed + Wardrobe + Scene + Setting + Style) and reformats them into the target platform's expected syntax.

### 5.1 Flux

- Prefers natural-language, descriptive full sentences over comma-tag-soup.
- No explicit negative prompt field in most Flux workflows — negative concepts should be rephrased as positive constraints (e.g., instead of "no cold lighting," write "warm golden lighting").
- Quality boilerplate tags are less impactful in Flux than descriptive prose — favor the Fixed Block's natural-language phrasing as-is.
- No strict weighting syntax; emphasis is achieved through sentence order (earlier = higher priority).

### 5.2 SDXL

- Comma-separated tag-and-phrase hybrid format works well.
- Supports `(term:1.2)` style weighting — apply to identity-critical terms (turquoise eyes, golden highlights) at 1.1–1.3 weight.
- Negative prompt is a separate, fully supported field — pass Section 3 baseline directly.
- Standard quality boilerplate ("masterpiece, best quality, official art, highly detailed") performs well and should be appended.

### 5.3 Leonardo

- Similar to SDXL tag-hybrid format; supports platform-side style presets (e.g., "Leonardo Style: Photoreal") — set to the photorealistic preset matching the Style slot.
- Negative prompt field supported directly.
- Element/LoRA-style modifiers (if a custom Harper model exists) should be referenced by the platform's own syntax, layered on top of, not replacing, the assembled text prompt.

### 5.4 SeaArt

- Tag-hybrid format, similar to SDXL; supports negative prompt field.
- Favor slightly shorter phrase chunks (comma-separated) over long flowing sentences for best adherence.
- Quality boilerplate tags perform well here.

### 5.5 PixAI

- Anime/stylized-leaning platform by default — if Style slot is "photorealistic," explicitly reinforce with "photorealistic, realistic skin texture, realistic proportions" to counteract platform bias.
- Tag-hybrid format; negative prompt field supported.
- Character-consistency features (if available) should be paired with, not substituted for, the Fixed Appearance Block text.

### 5.6 Krea

- Supports both natural-language and tag-hybrid input; natural-language sentences (Flux-style) generally perform better for photorealistic output.
- Real-time iterative workflow — prompts should be structured so the Fixed Block appears first and remains stable across iterative re-generations, with Scene/Setting blocks as the varying tail end.
- Negative prompt supported as a separate field.

### 5.7 Midjourney

- Natural-language sentence format, followed by parameter flags.
- No traditional negative prompt field — use `--no` flag with comma-separated short terms drawn from the Section 3 baseline (e.g., `--no deformed hands, extra fingers, cold lighting`).
- Aspect ratio, stylization, and version flags appended at the end: e.g., `--ar 4:5 --stylize 250 --v 6`.
- Emphasis achieved through phrase order and `::weight` double-colon syntax on key terms if needed (e.g., `turquoise eyes::1.3`).

### 5.8 Stable Diffusion (base / A1111-style)

- Classic tag-and-phrase comma format; supports `(term:1.2)` weighting syntax identical to SDXL.
- Negative prompt is a fully separate, standard field — pass Section 3 baseline directly, extended with any per-prompt additions.
- Quality boilerplate tags are standard practice and should be appended.
- Sampler/step/CFG parameters are outside this engine's scope (infrastructure-level, not prompt-content-level) and are not defined here.

---

## 6. Worked Example

**Inputs:**
`Outfit: W067 (Signature Turquoise Bikini) │ Pose: P028-a (Beach Wave Kneel, straight-on) │ Expression: E014-2 (Sun-Kissed Squint Smile, moderate) │ Location: L001 (Sunlit Beach Boardwalk) │ Camera: C002 (Full-Body Editorial) │ Lighting: LT001 (Golden Hour Backlight) │ Weather: WX001 (Clear Sunny) │ Style: Photorealistic │ Platform: SDXL`

**Assembled prompt (SDXL adapter):**

> Photorealistic portrait of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful build with softer shoulders, narrow waist, long toned legs. Peach-golden pearlescent skin, soft radiant face, rounded cheeks, gentle jawline, full lips with a natural upward curve. (vivid turquoise almond-shaped eyes:1.2), (wavy light brown hair with golden highlights:1.2), loose, moving naturally. Wearing a vibrant turquoise bikini with thin gold hardware at the hip ties. Kneeling at the shoreline, hands lightly touching the water, looking up toward camera, soft natural squint against warm sunlight, gentle warm smile. Standing on a sunlit beach boardwalk, ocean blurred behind her, clear sunny sky, golden hour backlight, warm rim-light through hair. Full-body editorial framing, shallow-moderate depth of field. (masterpiece, best quality, official art, highly detailed, beautiful and aesthetic:1.2)
>
> **Negative prompt:** deformed hands, extra fingers, missing fingers, fused fingers, mutated hands, cross-eyed, blurry face, distorted proportions, plastic skin, over-smoothed skin, cold/pale skin tone, incorrect eye color, flat lighting, low detail, extra limbs, disfigured, watermark, text artifact, bad anatomy, unnatural symmetry, oversaturated, washed out colors

*(Character count: within the 1990-character budget per DOC-002 Rule PR-003.)*

---

## 7. Validation Checklist (Run Before Every Output)

- [ ] Fixed Appearance Block present and unmodified (DOC-004 §37).
- [ ] Outfit ID resolved from DOC-006, not invented ad hoc.
- [ ] Pose + Expression + Hand Pose combination passes plausibility check (DOC-007 §14).
- [ ] Lighting + Weather combination is realistic (DOC-008 rules).
- [ ] Total length ≤ 1990 characters (DOC-002 Rule PR-003).
- [ ] Negative prompt baseline included (Section 3), adapted to platform syntax (Section 5).
- [ ] No Forbidden Change violated (DOC-002 Section 8).
- [ ] Platform adapter correctly applied (Section 5).

---

## 8. Open Items for Future Expansion

`[DRAFT — pending expansion]`

1. A formal Makeup Library (Mxxx) has not yet been generated — the Makeup slot currently defaults to free-text "natural everyday makeup." A dedicated Makeup Bible/section should be added as a future document or DOC-007 addendum.
2. A Hair Style ID sub-catalog (Hxxx, beyond the base description in DOC-004) is referenced in DOC-002's example ID list but not yet formally catalogued — current Hair slot values remain free-text constrained by DOC-004 canon.

---

## 9. Amendment Log

_No amendments have been made to this document. This is the original, ratified version._

---

**This is the modular prompt assembly engine of Harper AI Studio. Every generated prompt should be producible by running the Input Slots (Section 2) through this engine rather than being hand-written from scratch.**
