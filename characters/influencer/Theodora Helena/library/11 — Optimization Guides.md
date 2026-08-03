# DOC-011 — Optimization Guides

**Document ID:** DOC-011
**Codename:** *The Tuning Manual*
**Status:** EVOLVING — per-model guidance expands as new model versions/checkpoints are tested, under DOC-002 AE-09; Identity-Critical enforcement rules are LOCKED
**Depends on:** DOC-002 (Project Rules — §3 Identity-Critical Traits, VC-05), DOC-004 (Visual DNA), DOC-010 (Prompt Engine — §6 Model Adapters, which this document elaborates in depth)
**Governs:** DOC-014 (Content Calendar, model selection per post), DOC-015 (Prompt History), DOC-016 (Style Variants)

---

## 0. Purpose

This document is the model-by-model tuning manual for generating Theodora Helena Kraus-Papadakis. Where DOC-010 §6 defines *what* each Model Adapter does structurally (prose vs. tags, weighting syntax, negative-prompt handling), this document explains *why*, documents each model's specific known tendencies and failure modes, and gives concrete, testable technique for keeping her Identity-Critical Traits stable across all eight platforms.

### 0.1 The Non-Negotiable Core

Every guide in this document exists in service of one constraint, restated here because it is the reason this document exists at all:

**The following traits must never drift, regardless of which model or technique is used:**

| Trait | Locked Specification |
| --- | --- |
| Eyes | Hazel — layered green, amber, and dark brown |
| Hair | Dark brown, nearly black, natural waves |
| Skin | Light to medium-light, neutral undertone |
| Build | 1.75 m, athletic yet distinctly feminine |
| Palette | Signature cold dark-academia palette — night blue, slate gray, parchment cream, cold silver, muted burgundy |
| Signature accessory | Twin daggers "Sophistes" |

Per DOC-002 BC-04 and this studio's multi-character structure, drift on any of these traits does not just make a "slightly different Theodora" — it risks producing an image that could be visually confused with another character in this studio (most notably characters with a warmer, more open default register such as Harper Aetherius, whose vibrant turquoise-and-gold palette and open smiling expression are the deliberate opposite of Theodora's composed, dark-academia identity), which is a harder failure than an off-model image of Theodora alone. Every technique below is evaluated first against this risk, not just against general output quality.

### 0.2 How to Use This Document

Each model section follows the same structure: **Model Tendencies** (what the base model naturally does that helps or hurts Theodora's consistency), **Prompt Adaptation** (concrete technique), **Identity-Critical Trait Preservation** (the specific countermeasures for that model's specific failure modes), and **Known Pitfalls** (a short list of what has gone wrong or is likely to go wrong if this guide is ignored).

---

## 1. Flux

### 1.1 Model Tendencies

Flux models respond strongly to natural-language prose and generally produce high anatomical accuracy and strong prompt adherence without heavy weighting syntax. Flux tends to slightly warm and brighten overall color grading by default in many checkpoints, which is *unfavorable* for Theodora's cold, dense dark-academia palette and requires active countermeasures to keep her hazel eyes, obsidian-dark hair, and neutral skin from being pulled toward an overly warm or golden cast.

### 1.2 Prompt Adaptation

- Use full prose sentences, exactly as assembled by DOC-010's engine — avoid breaking the Fixed Block into comma-separated tags, which measurably reduces Flux's coherence.
- Quality-boilerplate terms (`masterpiece, best quality, official art`) can be trimmed or de-emphasized per DOC-010 §6.1 — Flux does not need them to reach high fidelity and they can occasionally introduce stylistic noise (a slight illustration-adjacent quality) if over-weighted.
- Keep the Fixed Block's anatomical language (§0 of DOC-004) intact and early in the prompt — Flux weights early tokens more heavily in practice, so identity-critical description should never be pushed to the end of a long Variable Block.
- Explicitly reinforce the dual cool/warm lighting doctrine (cool window light blended with warm candlelight, per DOC-002 PC-02) throughout the Variable Block, since Flux's warm-lean bias can otherwise flatten the intended dual-temperature contrast into a uniformly warm image.

### 1.3 Identity-Critical Trait Preservation

| Trait | Flux-Specific Technique |
| --- | --- |
| Eyes | State "hazel eyes, layered green, amber, and dark brown" plainly, and reinforce "sharp, watchful" alongside it — Flux's tendency to simplify complex iris descriptions can otherwise flatten the layered hazel into a single solid brown |
| Hair | Explicitly state "nearly black" alongside "dark brown" — Flux can under-render the depth if only "dark brown, wavy" is given, producing a lighter, more medium-brown tone |
| Skin | Since Flux trends warm, reinforce "neutral undertone" explicitly rather than relying on "light to medium-light" alone, which Flux can render with an unintended warm-golden cast without the neutrality anchor |
| Build | State the exact height (1.75m) and "athletic, feminine" together — Flux responds well to explicit numeric height cues, more so than most models |
| Palette | Actively counter Flux's warm-lean bias by explicitly naming cold palette terms (night blue, slate gray, cold silver) rather than relying on Flux's natural tendency, which — unlike a warm-palette character — works against Theodora's identity by default |
| Signature accessory | Describe the twin daggers "Sophistes" explicitly by name and placement (e.g., "at her hips, slender parrying daggers") — Flux can otherwise render a generic single blade or omit small hilt/sheath details at typical resolution |

### 1.4 Known Pitfalls

- Flux's default warm-lean color grading is the single biggest risk for Theodora specifically (the opposite of its effect on a warm-palette character) — always cross-check output against DOC-008 §7.1's cold dark-academia palette before approval.
- Flux occasionally renders her hair as a lighter medium brown rather than nearly black — always include the explicit "nearly black" qualifier per §1.3.

---

## 2. Flux Kontext

### 2.1 Model Tendencies

Flux Kontext is an image-editing/context-aware variant of Flux, used for modifying an existing reference image (e.g., changing an outfit while preserving the face, or placing an existing Theodora render into a new location) rather than generating fully from text alone. Its core tendency is strong preservation of unedited regions, but only when the edit instruction is precise about what should and should not change.

### 2.2 Prompt Adaptation

- Structure edit instructions as explicit "change X, preserve Y" pairs rather than a full re-description of the scene — Kontext performs best with targeted instructions layered onto a reference image, not a from-scratch Fixed Block.
- When the reference image is an already-validated Theodora render (i.e., one that has passed DOC-010 §7 Validation Layer), Kontext should be instructed to preserve **face, eyes, hair color, and skin tone explicitly by name** even when the edit is unrelated (e.g., "change the coat to W021's structured wool coat, keep her face, hazel eyes, dark-brown-nearly-black hair, and neutral skin tone exactly as shown").
- For outfit swaps specifically, reference the target Outfit ID's full DOC-006 descriptor as the "change to" instruction, rather than a vague description — Kontext's edit fidelity is proportional to instruction specificity, same as base Flux.

### 2.3 Identity-Critical Trait Preservation

| Trait | Kontext-Specific Technique |
| --- | --- |
| Eyes | Always include "preserve hazel, layered green-amber-brown eyes exactly" in the instruction even for edits that seem unrelated to the face — Kontext can subtly re-render facial features during unrelated edits (e.g., a pose change) if not explicitly locked |
| Hair | Same explicit-preservation instruction as Eyes — hair color and near-black depth is the second most common unintended drift in edit-based workflows |
| Skin | Include "preserve light-to-medium-light neutral undertone skin" in the instruction whenever the edit changes lighting or location, since new lighting conditions are the most common trigger for skin-tone drift in edit models |
| Build | Least at-risk trait in Kontext workflows since body proportion is rarely the target of an edit instruction, but should still be named if the edit involves a full-body pose change |
| Palette | When editing an outfit, explicitly state the new outfit's cold palette values from DOC-006 rather than assuming Kontext will infer "stay on-brand" |
| Signature accessory | If the edit changes or adds an outfit that should carry the twin daggers "Sophistes," explicitly re-state the requirement — it is easy for an edit instruction focused elsewhere to silently drop it |

### 2.4 Known Pitfalls

- Treating Kontext exactly like base Flux (full re-generation prompt instead of a targeted edit instruction) produces worse identity preservation than a well-scoped edit — this is the most common misuse.
- Chained edits (editing an already-edited image repeatedly) compound drift risk — every 2–3 edit generations, validate the result against DOC-004 §3.1 directly rather than trusting cumulative preservation.

---

## 3. SDXL

### 3.1 Model Tendencies

SDXL (and its checkpoint ecosystem) is the most weighting-syntax-responsive of the supported models and benefits significantly from explicit `(term:1.2)`-style emphasis. Base SDXL has a known tendency toward slightly generic/idealized faces unless facial structure is described with real specificity, and can be inconsistent on exact eye color without reinforcement.

### 3.2 Prompt Adaptation

- Retain full DOC-010 §3.3 Style Tag weighting exactly as assembled — SDXL is the primary intended target for that weighted-parenthetical syntax.
- Use weight emphasis specifically on Identity-Critical terms: `(hazel eyes, layered green amber brown:1.3), (dark brown hair nearly black:1.2), (light to medium-light neutral skin:1.2)` — SDXL responds well to this and it is the single most effective technique for this model.
- If using a custom or community checkpoint rather than base SDXL, test and document that checkpoint's specific color/tone bias in this section (append a new subsection per checkpoint, following the pattern in §3.4) before using it for production content.

### 3.3 Identity-Critical Trait Preservation

| Trait | SDXL-Specific Technique |
| --- | --- |
| Eyes | Weight explicitly, `(hazel eyes, layered green amber brown:1.3)` — base SDXL has a documented tendency to regress toward a single solid brown (the most statistically common eye color in most training data) without reinforcement |
| Hair | Weight `(dark brown hair nearly black:1.2)`; avoid the bare term "brown hair" alone in any tag, which SDXL can render as a lighter, flatter medium brown rather than the intended near-black depth |
| Skin | Weight `(light to medium-light neutral undertone skin:1.2)`; SDXL benefits from an explicit undertone word ("neutral, not warm or cool") since it otherwise defaults to whichever undertone is statistically dominant in its training data |
| Build | Include explicit height and "athletic, feminine build" as its own weighted clause — SDXL can under-render height cues compared to Flux, making this the model most in need of an explicit numeric anchor |
| Palette | Reinforce the palette with explicit color-name terms in the Variable Block (e.g., "night blue," not just "dark blue") — SDXL's default color vocabulary is broad and benefits from precision |
| Signature accessory | Weight the twin daggers description if small in frame: `(twin daggers Sophistes at hips:1.1)` — SDXL can lose fine hilt/sheath detail at standard resolution without a slight weight boost |

### 3.4 Checkpoint-Specific Notes

*(Reserved for future documentation as specific community checkpoints are tested and validated for production use — per DOC-010 §6.8, checkpoint-specific trigger words and biases should be logged here before a checkpoint is adopted for Content Calendar production.)*

### 3.5 Known Pitfalls

- Unweighted Identity-Critical terms are the single most common cause of SDXL output drifting eye color toward a flat solid brown — this is the highest-priority check on any SDXL output before approval.
- Over-weighting (values above ~1.4) can introduce visible artifacting around the weighted feature — stay within the 1.1–1.3 range documented above.

---

## 4. Leonardo

### 4.1 Model Tendencies

Leonardo's platform includes multiple selectable underlying models and presets (including a "PhotoReal" mode), which means tendencies vary more by preset selection than by a single fixed model behavior. Generally, Leonardo responds well to both prose and weighted tags, and its PhotoReal preset produces strong skin/lighting realism but can slightly over-smooth fine facial structure if not counteracted — a particular risk for Theodora, whose defining facial read depends on visible, precise structure rather than softness.

### 4.2 Prompt Adaptation

- When using PhotoReal or an equivalent realism preset, explicitly reinforce facial *structure* terms (high cheekbones, softly defined jawline) since over-smoothing presets can flatten the sharp, architectural read that is core to DOC-004 §2 — over-smoothing risks making her face generically pretty rather than specifically Theodora.
- Retain full DOC-010 assembled prompt with weighting intact, same as SDXL — Leonardo's weighting syntax is compatible.
- Use Leonardo's negative-prompt field consistently (NEG-05 default from DOC-010 §5) — Leonardo's realism presets can otherwise introduce a "beauty filter" tendency that conflicts with the intended natural, visible-pore texture quality of DOC-004 §23 and softens the composed, watchful default into an inappropriately warm smile.

### 4.3 Identity-Critical Trait Preservation

| Trait | Leonardo-Specific Technique |
| --- | --- |
| Eyes | Standard weighted reinforcement as in SDXL (§3.3) — Leonardo shares much of the SDXL-family tendency toward eye-color regression |
| Hair | Same as SDXL — explicit "nearly black" qualifier, avoid bare "brown hair" |
| Skin | Counter the PhotoReal over-smoothing tendency by pairing "light to medium-light neutral" with "natural skin texture, visible pores, subtle subsurface scattering" (cross-ref DOC-004 §28) rather than letting the preset fully flatten texture |
| Build | Standard explicit height/build reinforcement |
| Palette | Standard reinforcement; Leonardo's realism presets can sometimes brighten and warm the overall grade — check against NEG-02 (DOC-010 §5) if the output drifts toward an oversaturated, warm cast |
| Signature accessory | Standard weighted small-detail reinforcement, same technique as SDXL |

### 4.4 Known Pitfalls

- PhotoReal-style presets can soften the high-cheekbone/defined-jaw structure that is core to Theodora's identity read, and can also soften her default composed expression toward an unintended smile — always cross-check output against DOC-004 §2 and DOC-004 §9 before approving, not just against the eye/hair/skin checklist alone.
- Preset selection is easy to forget between sessions — document which Leonardo preset was used in the Prompt History (DOC-015) entry for reproducibility.

---

## 5. SeaArt

### 5.1 Model Tendencies

SeaArt supports a wide range of community models spanning both photorealistic and stylized/anime-leaning checkpoints, meaning — similar to Leonardo — the base model selection matters more than a single documented "SeaArt tendency." When a photorealistic checkpoint is selected, SeaArt generally handles both prose and tag-style prompts well.

### 5.2 Prompt Adaptation

- Always explicitly confirm and document the specific checkpoint/model selected within SeaArt before generating production content — per DOC-002 QS-05, no document (including a Prompt History entry) should leave this ambiguous.
- Use the full assembled DOC-010 prompt with weighting intact.
- Since SeaArt's model library skews toward stylized/anime content by community volume, always explicitly state "photorealistic" at the start of the prompt even when using a photorealistic-labeled checkpoint, as a redundant safeguard.

### 5.3 Identity-Critical Trait Preservation

| Trait | SeaArt-Specific Technique |
| --- | --- |
| Eyes | Standard weighted reinforcement; on anime-leaning checkpoints (if deliberately used per a logged Style Variant, DOC-016), the layered hazel must still be explicitly stated since stylized checkpoints have their own strong default eye-color tendencies and can otherwise render an unintended solid green or amber |
| Hair | Standard reinforcement; verify checkpoint doesn't default to a stylized hair color palette that could shift "dark brown nearly black" toward a flatter or unnaturally blue-black stylized alternative |
| Skin | Standard reinforcement; on photorealistic checkpoints, follow the same technique as SDXL (§3.3) |
| Build | Standard reinforcement |
| Palette | Standard reinforcement; verify the selected checkpoint's default color grading complements rather than washes out the cold dark-academia palette — some community checkpoints have a strong warm/bright default look that would work against Theodora specifically |
| Signature accessory | Standard weighted small-detail reinforcement |

### 5.4 Known Pitfalls

- The single largest risk on SeaArt is unintentional checkpoint mismatch (a stylized checkpoint used when photorealistic was intended, or vice versa without a logged DOC-016 entry) — this is a workflow risk as much as a prompting risk, and should be checked first when output looks off-model.

---

## 6. PixAI

### 6.1 Model Tendencies

PixAI is platform-default anime/illustration-leaning, per DOC-010 §6.5. This is the model requiring the most active counterweighting to produce photorealistic output at all, let alone photorealistic output that hits Theodora's specific Identity-Critical Traits.

### 6.2 Prompt Adaptation

- Always lead the prompt with strong, repeated photorealism signaling: "photorealistic, realistic photography, DSLR photo" at the very start of the Fixed Block, not relied upon as a single Style Tag mention alone.
- Use the negative prompt aggressively here specifically: add `anime, illustration, cel shading, 2d, cartoon, stylized` to the NEG-05 base set (DOC-010 §5) as a PixAI-specific extension, since this is the one model where these terms are a genuine default risk rather than a generic safeguard.
- Expect to iterate more on PixAI than other models to reach an acceptable photorealistic baseline before even evaluating Identity-Critical Trait accuracy — budget for this in production timelines.

### 6.3 Identity-Critical Trait Preservation

| Trait | PixAI-Specific Technique |
| --- | --- |
| Eyes | PixAI's anime-leaning defaults often produce stylized, oversized, or unnaturally saturated single-tone eyes — weight "realistic proportioned hazel eyes, layered green amber brown" and consider adding "natural human eye proportions" to the prompt explicitly |
| Hair | PixAI can render "wavy" hair with an anime-style glossy/cel-shaded highlight pattern rather than a photorealistic specular highlight, and can flatten the near-black depth into a single flat dark tone — pair with "photorealistic hair texture, deeply pigmented obsidian-dark hair" explicitly |
| Skin | Anime-leaning checkpoints often render skin with flat, poreless, illustrated shading — explicitly counter with "photorealistic skin texture, natural pores, subtle subsurface scattering" (cross-ref DOC-004 §28) |
| Build | PixAI's default anatomy proportions on anime-leaning checkpoints often skew toward stylized (larger eyes, smaller nose, different body proportion norms) — explicit realistic-proportion language is required throughout, not just at the identity-trait level |
| Palette | Anime-leaning checkpoints often favor artificially bright or high-saturation color schemes rather than Theodora's dense, muted dark-academia palette — pair with an explicit "natural, muted, dense color grading, not neon or artificial" instruction |
| Signature accessory | Once photorealism is achieved, standard weighted small-detail reinforcement applies same as other models; note that PixAI's anime-leaning default may render the twin daggers "Sophistes" as oversized or fantastical weapons — explicitly state "slender, realistic parrying daggers" to counter this |

### 6.4 Known Pitfalls

- This is the highest-risk model in the entire supported set for Identity-Critical Trait drift, specifically because the platform's base tendency actively works against photorealism rather than being a neutral starting point.
- Any PixAI output must be validated more strictly than other models' output before approval — treat every PixAI generation as a first draft requiring explicit visual QA against DOC-004 §3.1, not just a final Content Calendar candidate.
- If PixAI cannot reliably hit the photorealistic baseline after reasonable prompt iteration, per DOC-002 VC-05, document the limitation here (this becomes a permanent note for future sessions) rather than accepting drifted output as canon.

---

## 7. Krea

### 7.1 Model Tendencies

Krea (frequently Flux-based under the hood, depending on the specific mode selected) shares much of base Flux's behavior: strong prose responsiveness, good anatomical accuracy, minimal need for weighting syntax. Krea's real-time/iterative generation mode also allows for fast visual feedback, which is useful for catching Identity-Critical drift early in a session rather than after a long generation queue.

### 7.2 Prompt Adaptation

- Follow Flux's prompt adaptation guidance (§1.2) as the baseline, since the underlying model behavior is closely related.
- Take advantage of Krea's fast iterative/real-time preview mode specifically to check Identity-Critical Traits (eye color, hair depth, skin tone) early and adjust prompt wording before committing to a final high-resolution generation — this is a workflow advantage unique to Krea among the eight supported models.
- Keep quality-boilerplate minimal, same rationale as Flux.

### 7.3 Identity-Critical Trait Preservation

| Trait | Krea-Specific Technique |
| --- | --- |
| Eyes | Same as Flux (§1.3) — plain, clear statement of "hazel eyes, layered green, amber, dark brown" without letting simplification flatten it to a single tone |
| Hair | Same as Flux — explicit "nearly black" qualifier |
| Skin | Same as Flux — explicit neutral-undertone reinforcement to counteract any warm-lean bias |
| Build | Same as Flux — explicit numeric height cue |
| Palette | Same as Flux — actively counter the warm-lean bias with explicit cold palette terms, since this works against Theodora specifically |
| Signature accessory | Same as Flux — explicit placement and naming for small details |

### 7.4 Known Pitfalls

- Because Krea's real-time mode encourages rapid iteration, there is a temptation to accept a "close enough" result quickly — the same Validation Layer standard (DOC-010 §7) should be applied regardless of how fast the generation was produced.

---

## 8. Midjourney

### 8.1 Model Tendencies

Midjourney has the strongest independent aesthetic bias of any supported model — it tends to impose its own stylistic interpretation (a particular kind of glossy, high-drama, often slightly-stylized "Midjourney look") even on photorealistic-intent prompts, unless explicitly reined in with parameters. It does not support a traditional negative-prompt field, using `--no` and other flags instead (DOC-010 §6.7).

### 8.2 Prompt Adaptation

- Always include `--style raw` — this is the single most important Midjourney-specific parameter for Theodora's content, as it substantially reduces Midjourney's default stylistic embellishment tendency in favor of a more literal, photorealistic interpretation of the prompt.
- Set `--stylize` relatively low (150–200 range, slightly lower than a warmer/softer character's default) for identity-critical content — higher stylize values give Midjourney's own aesthetic bias more influence over the output, which is specifically the risk this document exists to prevent, and Midjourney's bias tends to soften architectural precision into painterly warmth, directly working against Theodora's sharp read.
- Use `--ar 4:5` or `--ar 1:1` by default, matching DOC-008 §10 IG-01 Instagram-friendly framing, unless a specific different aspect ratio is required for the content type.
- Convert the DOC-010 §5 negative prompt set to `--no` flag syntax exactly as shown in DOC-010 §6.7, rather than attempting to describe negatives in the main prompt body (which Midjourney handles poorly, sometimes rendering the negative description instead of excluding it).

### 8.3 Identity-Critical Trait Preservation

| Trait | Midjourney-Specific Technique |
| --- | --- |
| Eyes | State plainly and place early in the prompt; use `--no blue eyes, gray eyes, solid brown eyes` explicitly, since Midjourney's aesthetic bias can otherwise default toward whatever eye color reads as most conventionally striking in its training bias, not necessarily the layered hazel |
| Hair | State "dark brown hair nearly black, natural waves" plainly; Midjourney's high-drama aesthetic bias can otherwise push toward very high-contrast, heavily-streaked, or overly glossy stylized hair — counter with "natural photorealistic hair," not just the color term alone |
| Skin | Midjourney's default aesthetic tends toward either very warm/bronzed or very pale/porcelain skin depending on prompt phrasing — "light to medium-light neutral undertone" must be stated precisely; avoid the word "glowing" alone, which Midjourney can interpret as an artificial glow effect rather than the intended subtle subsurface scattering |
| Build | Midjourney can be inconsistent on exact height/proportion adherence compared to Flux or SDXL with weighting — cross-check output full-body shots specifically against DOC-004 §30 more carefully than with other models |
| Palette | `--style raw` combined with explicit cold-palette language is essential — without it, Midjourney's aesthetic bias tends to either warm and brighten the overall grade or oversaturate individual accent colors in a way that undercuts DOC-008 §7's dense, atmospheric palette |
| Signature accessory | Midjourney handles small hilt/blade/accessory detail inconsistently at default settings — for content where the twin daggers "Sophistes" are a focal point, consider a dedicated close-up generation rather than relying on them surviving in a full-body composition |

### 8.4 Known Pitfalls

- Skipping `--style raw` is the single most common cause of Midjourney output reading as "off-brand" for Theodora — it is not optional for production content, only for deliberate, explicitly-logged Style Variant experiments (DOC-016).
- High `--stylize` values compound every other risk in this section simultaneously — when Midjourney output looks wrong in multiple ways at once, check this parameter first.
- Midjourney's aspect-ratio and parameter flags are easy to omit accidentally when iterating on prompt text — always verify the full parameter string is present before submitting, not just the prose portion.

---

## 9. Cross-Model Comparison Table

Quick-reference summary of relative risk and required technique intensity per Identity-Critical Trait, across all eight models.

| Model | Overall Drift Risk | Highest-Risk Trait | Primary Technique |
| --- | --- | --- | --- |
| Flux | Medium (warm-lean bias works against Theodora) | Palette/skin neutrality (warm-lean bias) | Explicit neutral-undertone and cold-palette reinforcement |
| Flux Kontext | Low–Medium (edit-dependent) | Any trait during unrelated edits | Explicit "preserve X" instructions per edit |
| SDXL | Medium | Eye color (solid-brown-regression tendency) | Weighted `(term:1.2–1.3)` syntax |
| Leonardo | Medium | Facial structure (preset over-smoothing) + default expression softening | Explicit structure + texture + composed-expression reinforcement |
| SeaArt | Medium (checkpoint-dependent) | Checkpoint mismatch | Explicit checkpoint documentation + "photorealistic" anchor |
| PixAI | High | All traits (anime-default platform bias) | Aggressive counterweighting + extended negative prompt |
| Krea | Medium (shares Flux's warm-lean bias) | Palette/skin neutrality | Same as Flux + real-time preview QA |
| Midjourney | Medium–High | Palette/saturation (strong aesthetic bias, can push either warm or artificially bright) | `--style raw`, low `--stylize`, explicit `--no` flags |

---

## 10. General Cross-Model Principles

These apply regardless of which model is in use, synthesized from the model-specific findings above.

| ID | Principle |
| --- | --- |
| GP-01 | Never trust a model's default behavior to preserve Identity-Critical Traits without explicit reinforcement — every model in this document has at least one documented tendency that works against at least one trait |
| GP-02 | Eye color and hair depth are the two most universally at-risk traits across all eight models — when validating any output quickly, check these two first |
| GP-03 | Palette coldness is specifically at risk on Flux-family models (Flux, Flux Kontext, Krea), which have a natural warm-lean bias that works directly against Theodora's cold dark-academia identity — unlike a warm-palette character, this bias must be actively countered rather than allowed to run, while skin texture/realism and default-expression softening are specifically at risk on illustration-leaning or over-smoothing platforms (PixAI, Leonardo PhotoReal) |
| GP-04 | Per DOC-002 VC-05, a documented, persistent model limitation should be recorded in this document (updating the relevant model's Known Pitfalls section) rather than silently accepting drifted output as canon on a recurring basis |
| GP-05 | The Validation Layer (DOC-010 §7) applies identically regardless of which model produced the output — no model's convenience or speed is a reason to skip validation |
| GP-06 | When in doubt about a new or untested model not covered in this document, apply the SDXL guidance (§3) as the safest general-purpose default, then document findings here as a new section once the model has been tested for production use |
| GP-07 | Because other characters in this studio (notably Harper Aetherius) share a structurally similar photoreal template but an opposite warm, open palette and expression default, any drift toward brightness, warmth, or open smiling is a special-case risk for Theodora specifically — cross-check ambiguous output against DOC-002 §9 BC-04's cross-character distinction before approval |

---

## 11. Compliance Statement

This document has been checked against DOC-002 (Project Rules) and DOC-004 (Visual DNA) in full:

- All eight specified models (Flux, Flux Kontext, SDXL, Leonardo, SeaArt, PixAI, Krea, Midjourney) have a dedicated, complete optimization guide.
- Every guide explicitly addresses all six Identity-Critical Trait groups named in the generation brief (eyes, hair, skin, build, palette, twin daggers "Sophistes"), per DOC-002 §3.1.
- Every guide includes concrete, testable technique (§1.3–§8.3 tables) rather than generic advice, per DOC-002 QS-07.
- The cross-character risk stated in the generation brief (drift risking confusion with other studio characters) is addressed directly in §0.1 and §10 GP-07 as the document's governing rationale.
- DOC-002 VC-05 (documenting model limitations rather than accepting drift) is operationalized as a standing principle (GP-04) and reflected in each model's Known Pitfalls subsection.

**End of DOC-011 — Optimization Guides v1.0**
