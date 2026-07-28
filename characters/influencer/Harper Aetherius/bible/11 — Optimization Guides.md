# HARPER AI STUDIO — OPTIMIZATION GUIDES

**Document ID:** DOC-011
**Codename:** The Model-Specific Playbook
**Status:** EVOLVING (new model guides appended as new generation platforms are adopted)
**Depends on:** DOC-002 (Project Rules — 1990-char limit, Forbidden Changes), DOC-004 (Visual DNA — identity-critical traits), DOC-010 (Prompt Engine — base architecture and adapters this document optimizes further)
**Governs:** Practical prompt-writing decisions per model; extends DOC-010 Section 5 (Platform Adapters) with deeper per-model tuning guidance.

---

## 0. Purpose of This Document

DOC-010 (Prompt Engine) defines *how* a prompt is assembled and gives a baseline adapter per platform. This document goes one level deeper: for each of the eight generation models below, it explains the model's specific behavioral quirks, and exactly how to adapt Harper's prompt while guaranteeing the identity-critical traits from DOC-004 (turquoise eyes, golden-highlighted wavy light brown hair, peach-golden pearlescent skin, 1.79m athletic-graceful build) survive the adaptation unchanged, per DOC-002 Section 8 (Forbidden Changes).

**Universal rule across every model in this document:** Regardless of model-specific syntax, the same five identity anchors must appear in every prompt in some form: (1) turquoise eyes, (2) wavy light brown hair with golden highlights, (3) peach-golden pearlescent skin, (4) 1.79m athletic-graceful build, (5) easy/warm smile tendency. Losing any of these to a token budget cut is never acceptable — cut Setting/Style detail first, per DOC-010 Section 4 Step 8.

---

## 1. Flux

**Model behavior:** Flux is trained to respond strongly to natural-language, descriptive prose rather than comma-separated tags. It has strong prompt adherence and good anatomical coherence, but can over-literalize awkward phrasing.

**Adaptation guidance:**
- Write the Fixed Appearance Block (DOC-004 §37) as flowing sentences, not tag lists — Flux rewards grammatical, descriptive language.
- Avoid tag-soup and excessive parenthetical weighting — Flux mostly ignores `(term:1.2)` syntax; instead, place identity-critical descriptors early in the sentence, since Flux weights earlier tokens more heavily in practice.
- Convert negative concepts into positive rephrasing (e.g., not "no cold lighting" but "warm golden lighting") since Flux does not use a traditional negative prompt field in most consumer workflows.
- Quality boilerplate ("masterpiece, best quality") has limited effect in Flux — spend that token budget on more specific descriptive detail instead (fabric texture, specific lighting behavior from DOC-004 §35).

**Consistency safeguard:** Because Flux has strong prompt adherence, precise wording of the identity anchors (Section 0) matters more here than in looser models — use the exact phrasing from DOC-004 §37 rather than paraphrasing loosely.

---

## 2. Flux Kontext

**Model behavior:** Flux Kontext is an image-conditioned/editing variant of Flux — it takes a reference image plus a text instruction and edits or extends it, rather than generating purely from text. This makes it uniquely suited to *maintaining* Harper's consistency across a shoot rather than generating her from scratch each time.

**Adaptation guidance:**
- Always supply a prior approved Harper image (ideally a clean DOC-004-compliant portrait) as the conditioning reference — this is the single strongest consistency tool available across the entire model roster, since it anchors identity visually rather than only through text.
- Keep the text instruction short and change-focused: describe only what should change (outfit, pose, background, lighting) rather than re-describing Harper's fixed appearance — Kontext preserves unedited traits from the reference image by design.
- Explicitly state what must NOT change when the edit is aggressive (e.g., "keep her face, eye color, and hair identical; change only the outfit to..."), since edit-strength settings can occasionally drift facial identity on strong edits.
- Use this model specifically for wardrobe/pose variation series (e.g., generating all outfits in DOC-006 Section 1 "Casual" against the same reference face) rather than one-off unrelated scenes.

**Consistency safeguard:** This is the model most resistant to identity drift, provided a good reference image is used — always prefer Kontext over pure text-to-image Flux when the goal is strict continuity across a multi-image set.

---

## 3. SDXL

**Model behavior:** SDXL responds well to a comma-separated tag/phrase hybrid, supports explicit attention-weighting syntax, and has a dedicated, effective negative prompt field.

**Adaptation guidance:**
- Structure the prompt as DOC-010 assembles it: Fixed Block → Wardrobe → Scene → Setting → Style, comma-joined, exactly as shown in DOC-010 Section 6's worked example.
- Apply `(term:1.1–1.3)` weighting specifically to the five identity anchors (Section 0) — this is the model where explicit weighting has the most reliable, measurable effect on output fidelity.
- Always populate the full Negative Prompt baseline from DOC-010 Section 3 — SDXL's negative field meaningfully reduces anatomy errors and identity drift (e.g., wrong eye color) when populated correctly.
- Use community-standard quality boilerplate ("masterpiece, best quality, official art, highly detailed") — it has a real, measurable positive effect in SDXL, unlike in Flux.

**Consistency safeguard:** If a custom-trained Harper LoRA exists for SDXL, always pair it with the full Fixed Appearance Block text rather than relying on the LoRA alone — text redundancy prevents drift when LoRA weight is lowered for stylistic blending.

---

## 4. Leonardo

**Model behavior:** Leonardo AI supports SDXL-style tag-hybrid prompting plus platform-native style presets and, where available, custom-trained "Elements" (Leonardo's LoRA-equivalent).

**Adaptation guidance:**
- Set the platform's built-in style preset to its photorealistic option to match the Style slot (DOC-010 Section 2) before relying on prompt text alone — Leonardo's presets meaningfully shift base rendering style.
- Use the same weighted/negative-prompt structure as SDXL (Section 3 above) since the underlying architecture is closely related.
- If a Harper "Element" exists, reference it per Leonardo's own syntax, but keep the full text description present as a fallback/reinforcement, exactly as recommended for SDXL LoRAs.
- Leonardo's upscaling/enhance features should be applied post-generation, not factored into the base prompt — don't pad the prompt with resolution-related language.

**Consistency safeguard:** Cross-check generated output against DOC-004 Section 34 (Color Palette hex values) — Leonardo's presets can shift color saturation; correct via the platform's color/tone sliders rather than over-correcting in the text prompt.

---

## 5. SeaArt

**Model behavior:** SeaArt uses a comma-separated tag-hybrid format similar to SDXL/Stable Diffusion, with strong community-model (checkpoint) diversity — behavior varies meaningfully depending on which underlying checkpoint is selected.

**Adaptation guidance:**
- Favor shorter, discrete comma-separated phrase chunks over long flowing sentences — SeaArt-hosted checkpoints generally parse short tags more reliably than long natural-language clauses.
- Select a photorealistic-oriented checkpoint explicitly before generating — many SeaArt checkpoints default toward stylized/anime rendering, which would violate the Style slot default (DOC-010 Section 2) if left unchecked.
- Populate the negative prompt field with the DOC-010 Section 3 baseline; SeaArt respects negative prompts similarly to base Stable Diffusion.
- Quality boilerplate tags perform well here, consistent with SDXL guidance.

**Consistency safeguard:** Because checkpoint choice has an outsized effect on this platform, log which checkpoint was used alongside any Harper image generated here — a future re-generation on a different checkpoint may not reproduce the same look even with an identical prompt.

---

## 6. PixAI

**Model behavior:** PixAI's underlying models are heavily anime/stylized-biased by default, which is a meaningful obstacle to Harper's canonical photorealistic style (DOC-008 Section 2).

**Adaptation guidance:**
- Explicitly and redundantly reinforce photorealism: append "photorealistic, realistic skin texture, realistic facial proportions, real photograph, not anime, not illustration" — stronger and more repetitive phrasing than other platforms require, to counteract the platform's default stylization bias.
- Keep the Fixed Appearance Block text intact, but expect to iterate more on negative prompt terms here than on other platforms (add "anime style, cel shading, illustration, 2d, cartoon" to the negative baseline).
- If PixAI's character-consistency/reference-image features are available, use them in combination with, never as a replacement for, the full text description — reference-image features on this platform are typically tuned for anime consistency, not photorealistic identity preservation.

**Consistency safeguard:** Treat PixAI as the platform requiring the most manual quality review before accepting an output as canon-compliant — verify eye color, skin tone, and build against DOC-004 explicitly before approving any PixAI-generated image for official use.

---

## 7. Krea

**Model behavior:** Krea supports both natural-language and tag-hybrid prompting with a strong real-time/iterative generation workflow, well-suited to photorealistic output.

**Adaptation guidance:**
- Favor natural-language sentence structure (similar to Flux) for best photorealistic fidelity — Krea's underlying models generally respond better to descriptive prose than dense tag stacks.
- Structure the prompt with the Fixed Appearance Block first and stable, and treat Scene/Setting details as the "varying tail" of the prompt — Krea's real-time iteration workflow means users will nudge small text changes repeatedly, so keeping identity-critical text at the front protects it from accidental edits during iteration.
- Use the negative prompt field (supported as a separate field) populated with the DOC-010 Section 3 baseline.
- Krea's real-time preview is useful for rapid A/B testing of Pose/Expression combinations from DOC-007 — leverage this for fast plausibility-checking before committing to a final render.

**Consistency safeguard:** Because Krea encourages rapid iterative editing, periodically re-verify the full prompt still contains all five identity anchors (Section 0) after several rounds of manual tweaking — iterative editing is the most common way identity-critical text silently gets trimmed away.

---

## 8. Midjourney

**Model behavior:** Midjourney uses natural-language sentences followed by parameter flags, has no traditional negative-prompt field (uses `--no` instead), and has a strong, distinctive default aesthetic bias that can override literal prompt instructions if not corrected.

**Adaptation guidance:**
- Write the Fixed Appearance Block and Scene/Setting blocks as natural-language sentences, per DOC-010 Section 5.7, followed by parameter flags at the very end (`--ar 4:5 --stylize 250 --v 6`).
- Lower the `--stylize` value (e.g., 100–250 rather than Midjourney's higher defaults) when strict visual consistency to DOC-004 matters more than artistic flourish — high stylize values are the most common cause of identity drift on this platform (e.g., eye color subtly shifting, face becoming more "Midjourney-generic").
- Use `--no` followed by short, comma-separated terms drawn from the DOC-010 Section 3 negative baseline (e.g., `--no deformed hands, extra fingers, cold lighting, anime`).
- Apply `::weight` double-colon emphasis to the identity anchors specifically (e.g., `turquoise eyes::1.3`) when drift is observed across multiple generations.
- Use Midjourney's native `--cref` (character reference) parameter with a prior approved Harper image whenever generating a series, similar in spirit to Flux Kontext's conditioning approach (Section 2) — this is Midjourney's strongest consistency tool.

**Consistency safeguard:** Midjourney's aesthetic bias is the strongest of any model in this roster — always generate in small batches and manually reject outputs that drift from DOC-004 before selecting a final image, rather than assuming the first output is canon-accurate.

---

## 9. Cross-Model Consistency Summary

| Model | Best Consistency Tool | Primary Risk |
| --- | --- | --- |
| Flux | Precise, early-positioned descriptive text | Awkward phrasing over-literalized |
| Flux Kontext | Reference-image conditioning (`--cref`-equivalent) | Identity drift on aggressive edits |
| SDXL | Attention weighting + full negative prompt + optional LoRA | Requires careful tag structuring |
| Leonardo | Photoreal style preset + optional Element | Preset-driven color/saturation shift |
| SeaArt | Checkpoint selection (must be photoreal-biased) | Checkpoint-dependent inconsistency |
| PixAI | Redundant photorealism reinforcement | Default anime/stylized bias |
| Krea | Stable Fixed Block position during iteration | Identity text trimmed during rapid edits |
| Midjourney | `--cref` + lowered `--stylize` | Strong aesthetic bias overriding prompt |

**Universal safeguard (all models):** Every generated image, regardless of platform, should be checked against the DOC-007 Section 14 plausibility rules and the DOC-004 identity anchors (Section 0 of this document) before being accepted into any official Harper AI Studio content — no model in this roster is exempt from manual review.

---

## 10. Amendment Log

_No amendments have been made to this document. This is the original, ratified version._

---

**This is the model-specific optimization playbook of Harper AI Studio. Every platform-adapted prompt must preserve the five identity anchors defined in Section 0, regardless of model-specific syntax.**
