# DOC-011 — Optimization Guides

**Document ID:** DOC-011
**Codename:** The Adapters
**Status:** EVOLVING — additive only, new model guides appended as new models are supported (DOC-002 AE-004)
**Depends on:** DOC-002 (Project Rules), DOC-004 (Visual DNA), DOC-010 (Prompt Engine)
**Governs:** Nothing downstream directly — this is the Stage 4 (Model Adapter Layer) specification referenced by DOC-010 §6

---

## Preamble

This document specifies, per AI model, exactly how the DOC-010 canonical prompt output (Fixed Appearance Block + Variable Scene Block + Style Tag) should be reformatted for that model's native syntax and strengths — while guaranteeing the nine Identity-Critical Traits (DOC-002 §10) never drift. Drift is treated as a studio-wide risk, not just a Maris-specific one: if her rendering identity becomes inconsistent across models, she becomes harder to distinguish from other characters in this studio, undermining the entire multi-character system's visual grammar.

**The five traits under heaviest guard across every adapter below** (per this prompt's explicit emphasis): vivid emerald green eyes; chestnut-brown wavy hair with golden highlights; luminous fair Mediterranean skin; 1.68m naturally proportioned graceful build; signature emerald-turquoise-terracotta-gold palette. Every model-specific technique below is checked against these five before being adopted.

---

## 1. Flux

**Strengths:** Excellent natural-language comprehension, strong photorealism, good prompt adherence at long prompt lengths.

**Adaptation approach:** Use the DOC-010 canonical output nearly verbatim — Flux handles full-paragraph natural language extremely well and does not require tag-style compression. Keep the Fixed Appearance Block essentially untouched; Flux's strong adherence means the more complete the identity description, the more reliably it locks in.

**Identity-trait guidance:**
- State eye color, hair color/texture, and skin tone as early as possible in the prompt — Flux weights earlier tokens slightly more heavily in ambiguous cases.
- Avoid over-stacking adjectives on non-identity elements (outfit, background) at the expense of identity description length — keep the Fixed Appearance Block's proportion of the total prompt high.
- Flux responds well to explicit palette callouts (`emerald green eyes`, `Mediterranean turquoise accents`) — keep these as literal color-name strings rather than abstracted ("sea-colored") to avoid hue drift.

**Negative prompt handling:** Flux has limited/inconsistent negative prompt support depending on implementation — rely primarily on positive, explicit identity description rather than negatives to lock identity.

## 2. Flux Kontext

**Strengths:** Context-aware editing and consistency across a reference image or prior generation — ideal for maintaining Maris's identity across a *sequence* of generations (e.g., a multi-shot content set from one photoshoot concept).

**Adaptation approach:** When a reference image of Maris is available (an approved prior generation), use Flux Kontext's image-conditioning capability to lock identity structurally rather than relying on text description alone — this is the strongest available drift-prevention mechanism in the entire studio's toolkit. The text prompt still carries the full DOC-010 canonical Fixed Appearance Block as a safeguard even when conditioning on a reference image, since Kontext blends both signals.

**Identity-trait guidance:**
- Always condition on a prior generation that has already passed DOC-004 §32 (Unique Identifiers) validation — never chain-condition on an already-drifted image, or drift compounds generation over generation.
- When changing only the Variable Scene Block (new outfit/location) while keeping Maris's face/body constant, Kontext's editing mode is preferred over full regeneration.
- Cross-reference DOC-002 VC-004: if a Kontext-edited image still shows drift despite reference conditioning, it is discarded exactly as any other failed generation would be — conditioning does not exempt an image from validation.

## 3. SDXL

**Strengths:** Highly controllable via LoRA/fine-tuning, strong community tooling, responds well to a hybrid natural-language + tag-weighting syntax.

**Adaptation approach:** Retain the DOC-010 canonical paragraph structure but layer light parenthetical weighting on the five heavily-guarded identity traits, e.g. `(vivid emerald green eyes:1.2)`, `(chestnut-brown wavy hair with golden highlights:1.15)`. This nudges SDXL's attention mechanism to prioritize identity fidelity over competing scene detail.

**Identity-trait guidance:**
- If a character LoRA has been trained for Maris (a natural future step for this studio), the LoRA trigger token replaces heavy manual re-description of identity traits in the prompt — but the Fixed Appearance Block text is still included as a fallback/reinforcement, never dropped entirely, per DOC-002 VC-001.
- SDXL is prone to palette drift under strong stylistic modifiers (e.g., a "vintage film" style tag can desaturate the signature palette) — always pair such style modifiers with an explicit palette reinforcement clause.
- Keep body-proportion language (1.68m, naturally proportioned) present even though SDXL cannot literally render metric height — the descriptive proportion language ("naturally proportioned, graceful, balanced silhouette") is what actually constrains output, not the number itself.

## 4. Leonardo

**Strengths:** Strong photorealistic presets, built-in consistency tools (character reference/Elements), good for iterative refinement.

**Adaptation approach:** Use the DOC-010 canonical natural-language prompt directly into Leonardo's prompt field; leverage Leonardo's native "character consistency"/reference-image features (where available) using a validated prior Maris generation as the reference, similar in spirit to the Flux Kontext approach in §2.

**Identity-trait guidance:**
- Leonardo's photoreal presets sometimes push toward generically "idealized" beauty defaults that can subtly erode the Hellenic/Venetian-specific facial proportions in DOC-004 §33 — counteract by explicitly retaining "balanced cheekbones, softly sculpted jawline, delicately proportioned nose" rather than dropping them for brevity.
- If using Leonardo's Elements/style-reference system, ensure any style Element applied doesn't override the Signature Palette — test-generate and check against DOC-002 §11 hex references before adopting a given Element as a repeatable studio tool.

## 5. SeaArt

**Strengths:** Tag-weighted syntax common in anime-adjacent communities, but supports strong photorealistic models too; large community model/LoRA ecosystem.

**Adaptation approach:** Convert the DOC-010 canonical prompt into a hybrid form: retain natural-language sentences for the Fixed Appearance Block (most SeaArt-hosted photoreal checkpoints still parse full sentences well) but add trailing weighted tags for the five heavily-guarded traits: `emerald green eyes:1.3, chestnut brown wavy hair:1.2, fair luminous skin:1.2`.

**Identity-trait guidance:**
- Because SeaArt's model ecosystem spans both photoreal and stylized checkpoints, always explicitly pin `photorealistic` / `realistic photography` at prompt-start when using this platform for Maris, since checkpoint defaults vary widely and an anime-leaning checkpoint would violate DOC-002 PC-004 by default.
- Verify the specific checkpoint/model selected doesn't have a strong built-in "house style" palette bias (common in community models) that would compete with the Signature Palette — test before adopting a checkpoint as a repeatable studio tool.

## 6. PixAI

**Strengths:** Popular for anime/stylized generation but has photoreal-capable models; tag-weighted syntax, strong LoRA support.

**Adaptation approach:** Similar hybrid structure to SeaArt (§5). Because PixAI's ecosystem skews more heavily stylized/anime than SeaArt's, extra explicit reinforcement of photorealism is required: lead the prompt with strong photoreal-pinning tags before the Fixed Appearance Block.

**Identity-trait guidance:**
- PixAI's anime-trained checkpoints can distort facial proportions (larger eyes, smaller nose/jaw) even when "photorealistic" is requested — if the studio uses PixAI for a deliberate Style Variant (DOC-016) rather than default photoreal output, that is fine and expected, but such output must never be logged as a DOC-015 canonical entry, only as a DOC-016 style variant, per DOC-002 PC-004.
- When default photoreal output is the goal, select a photoreal-specific model/checkpoint within PixAI explicitly rather than relying on prompt text alone to fight the platform's stylistic gravity.
- Palette fidelity should be spot-checked against DOC-002 §11 hex values after generation, as tag-weighted stylized platforms can shift color temperature more than natural-language photoreal platforms.

## 7. Krea

**Strengths:** Fast iteration, strong natural-language photoreal handling, good for real-time/rapid concept testing.

**Adaptation approach:** Use the DOC-010 canonical natural-language prompt directly — Krea's strength is speed and photoreal fidelity from full-sentence prompts, closely mirroring the Flux approach (§1).

**Identity-trait guidance:**
- Because Krea is often used for rapid iteration/testing (multiple quick variations), it is especially important to validate each accepted output against DOC-004 §32 (Unique Identifiers checklist) before it moves from "test" to "approved" — rapid iteration workflows are exactly where drift can slip through unnoticed if validation discipline lapses.
- Krea's speed advantage should be used to generate multiple candidates per prompt and select the best identity-match, rather than accepting the first output by default.

## 8. Midjourney

**Strengths:** Best-in-class aesthetic/artistic rendering, strong stylization, parameter-based control (`--ar`, `--stylize`, `--style`), but historically weaker at literal prompt adherence than Flux/SDXL for fine identity detail.

**Adaptation approach:** Convert the DOC-010 canonical prompt into Midjourney's comma-separated descriptive-phrase style rather than full flowing sentences, and append parameters. Because Midjourney's `--stylize` parameter can push results toward its own "house aesthetic" at higher values, keep stylize values moderate-low for Maris content to protect identity fidelity over painterly interpretation.

Example structure: `[Fixed Appearance Block, condensed to key descriptive phrases], [Variable Scene Block, condensed], photorealistic photography, natural Mediterranean color grading --ar 4:5 --stylize 150 --style raw`

**Identity-trait guidance:**
- Use `--style raw` (or equivalent literal-adherence mode) as the default for Maris generations — Midjourney's default aesthetic mode is more prone to identity drift toward its trained "generic beautiful woman" attractor, which is precisely the failure mode DOC-002 VC-004 exists to catch.
- Keep `--stylize` low (roughly 50–150 rather than default/high) when identity fidelity matters more than artistic reinterpretation; higher stylize values are acceptable only for a deliberately-tagged DOC-016 Style Variant.
- Because Midjourney compresses well but adheres more loosely, always explicitly restate the five heavily-guarded identity traits as their own short phrases near the start of the prompt, even if this means condensing other Fixed Appearance Block detail more aggressively than for Flux/SDXL.
- Midjourney has no native negative-prompt field in the same sense as SD-family tools; use `--no` parameter sparingly for identity protection (e.g., `--no cold lighting, blue undertones` to protect skin-tone warmth) rather than for general quality control.

---

## Cross-Model Comparison Table

| Model | Syntax Style | Identity-Lock Mechanism | Key Risk |
|---|---|---|---|
| Flux | Natural language | Full-paragraph adherence | Diluting identity proportion vs. scene detail |
| Flux Kontext | Natural language + image conditioning | Reference-image conditioning | Compounding drift if conditioning on already-drifted images |
| SDXL | Hybrid + light weighting | Parenthetical weighting / LoRA | Style-modifier palette desaturation |
| Leonardo | Natural language + reference tools | Character consistency features | Idealized-beauty preset erosion of specific facial proportions |
| SeaArt | Hybrid tag + natural language | Trailing weighted tags | Checkpoint house-style palette bias |
| PixAI | Tag-weighted | Explicit photoreal-pinning | Anime-checkpoint facial distortion |
| Krea | Natural language | Full-paragraph adherence, rapid iteration | Validation lapses during fast iteration |
| Midjourney | Comma-phrase + parameters | `--style raw`, low `--stylize` | Default aesthetic-mode identity drift |

---

## Cross-Reference Index

| Section | Governs / Feeds Into |
|---|---|
| §1–§8 (per-model guides) | DOC-010 §6 (Stage 4 Model Adapter Layer specification) |
| Cross-Model Comparison Table | DOC-013 (MACPL) model-target resolution |

---

*End of DOC-011 — Optimization Guides. Every adaptation technique in this document is subordinate to preserving the Identity-Critical Traits defined in DOC-002 §10 — no model-specific optimization may be adopted if it causes measurable drift against DOC-004 §32.*
