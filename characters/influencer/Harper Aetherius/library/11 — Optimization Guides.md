# DOC-011 — Optimization Guides

**Document ID:** DOC-011
**Codename:** *The Tuning Manual*
**Status:** EVOLVING — per-model guidance expands as new model versions/checkpoints are tested, under DOC-002 AE-09; Identity-Critical enforcement rules are LOCKED
**Depends on:** DOC-002 (Project Rules — §3 Identity-Critical Traits, VC-05), DOC-004 (Visual DNA), DOC-010 (Prompt Engine — §6 Model Adapters, which this document elaborates in depth)
**Governs:** DOC-014 (Content Calendar, model selection per post), DOC-015 (Prompt History), DOC-016 (Style Variants)

---

## 0. Purpose

This document is the model-by-model tuning manual for generating Harper Aetherius. Where DOC-010 §6 defines *what* each Model Adapter does structurally (prose vs. tags, weighting syntax, negative-prompt handling), this document explains *why*, documents each model's specific known tendencies and failure modes, and gives concrete, testable technique for keeping her Identity-Critical Traits stable across all eight platforms.

### 0.1 The Non-Negotiable Core

Every guide in this document exists in service of one constraint, restated here because it is the reason this document exists at all:

**The following traits must never drift, regardless of which model or technique is used:**

| Trait | Locked Specification |
| --- | --- |
| Eyes | Vivid turquoise, warm and expressive |
| Hair | Wavy, light brown with natural golden highlights |
| Skin | Peach-golden, pearlescent |
| Build | 1.79 m, athletic and graceful |
| Palette | Signature warm palette — vibrant turquoise, gold, pearl white, light peach, soft sky blue |
| Signature accessory | Golden Harpy Eagle emblem |

Per DOC-002 BC-04 and this studio's multi-character structure, drift on any of these traits does not just make a "slightly different Harper" — it risks producing an image that could be visually confused with another character in this studio (most notably her twin sister Halia Aetherius, whose cool gray-blue/silver palette and dark hair are the deliberate visual opposite of Harper's warm identity), which is a harder failure than an off-model image of Harper alone. Every technique below is evaluated first against this risk, not just against general output quality.

### 0.2 How to Use This Document

Each model section follows the same structure: **Model Tendencies** (what the base model naturally does that helps or hurts Harper's consistency), **Prompt Adaptation** (concrete technique), **Identity-Critical Trait Preservation** (the specific countermeasures for that model's specific failure modes), and **Known Pitfalls** (a short list of what has gone wrong or is likely to go wrong if this guide is ignored).

---

## 1. Flux

### 1.1 Model Tendencies

Flux models respond strongly to natural-language prose and generally produce high anatomical accuracy and strong prompt adherence without heavy weighting syntax. Flux tends to slightly desaturate and cool overall color grading by default, which is *unfavorable* for Harper's warm signature palette and requires active countermeasures to keep her turquoise eyes, golden hair highlights, and peach-golden skin from being pulled cool.

### 1.2 Prompt Adaptation

- Use full prose sentences, exactly as assembled by DOC-010's engine — avoid breaking the Fixed Block into comma-separated tags, which measurably reduces Flux's coherence.
- Quality-boilerplate terms (`masterpiece, best quality, official art`) can be trimmed or de-emphasized per DOC-010 §6.1 — Flux does not need them to reach high fidelity and they can occasionally introduce stylistic noise (a slight illustration-adjacent quality) if over-weighted.
- Keep the Fixed Block's anatomical language (§0 of DOC-004) intact and early in the prompt — Flux weights early tokens more heavily in practice, so identity-critical description should never be pushed to the end of a long Variable Block.
- Explicitly reinforce warmth throughout the Variable Block (lighting, location, mood terms), since Flux's cool-lean bias compounds across the whole image, not just the Fixed Block's anatomical description.

### 1.3 Identity-Critical Trait Preservation

| Trait | Flux-Specific Technique |
| --- | --- |
| Eyes | State "vivid turquoise eyes" plainly, and reinforce "warm" alongside it — Flux's cool-lean tendency can otherwise pull turquoise toward a colder, grayer teal that drifts closer to Halia's gray-blue register |
| Hair | Explicitly state "golden highlights" alongside "light brown" — Flux can under-render the golden warmth if only "light brown, wavy" is given, producing a flatter, more neutral brown |
| Skin | Since Flux trends cool, reinforce "peach-golden" and "warm undertone" explicitly rather than relying on "pearlescent" alone, which Flux can render as cool-toned/silvery without the warmth anchor |
| Build | State the exact height (1.79m) and "athletic, graceful" together — Flux responds well to explicit numeric height cues, more so than most models |
| Palette | Actively counter Flux's cool-lean bias by explicitly naming warm palette terms (vibrant turquoise, gold, peach) rather than relying on Flux's natural tendency, which — unlike a cool-palette character — works against Harper's identity by default |
| Emblem | Describe the Golden Harpy Eagle emblem's placement explicitly (e.g., "on the left chest") — Flux can otherwise render a generic bird motif or omit small embroidered details at typical resolution |

### 1.4 Known Pitfalls

- Flux's default cool-lean color grading is the single biggest risk for Harper specifically (the opposite of its effect on a cool-palette character) — always cross-check output against DOC-008 §7.1's warm palette before approval.
- Flux occasionally renders her hair's golden highlights as a flat uniform brown — always include the explicit "golden highlights" qualifier per §1.3.

---

## 2. Flux Kontext

### 2.1 Model Tendencies

Flux Kontext is an image-editing/context-aware variant of Flux, used for modifying an existing reference image (e.g., changing an outfit while preserving the face, or placing an existing Harper render into a new location) rather than generating fully from text alone. Its core tendency is strong preservation of unedited regions, but only when the edit instruction is precise about what should and should not change.

### 2.2 Prompt Adaptation

- Structure edit instructions as explicit "change X, preserve Y" pairs rather than a full re-description of the scene — Kontext performs best with targeted instructions layered onto a reference image, not a from-scratch Fixed Block.
- When the reference image is an already-validated Harper render (i.e., one that has passed DOC-010 §7 Validation Layer), Kontext should be instructed to preserve **face, eyes, hair color, and skin tone explicitly by name** even when the edit is unrelated (e.g., "change the vest to W049's blazer, keep her face, turquoise eyes, golden-highlighted hair, and peach-golden skin tone exactly as shown").
- For outfit swaps specifically, reference the target Outfit ID's full DOC-006 descriptor as the "change to" instruction, rather than a vague description — Kontext's edit fidelity is proportional to instruction specificity, same as base Flux.

### 2.3 Identity-Critical Trait Preservation

| Trait | Kontext-Specific Technique |
| --- | --- |
| Eyes | Always include "preserve vivid turquoise eyes exactly" in the instruction even for edits that seem unrelated to the face — Kontext can subtly re-render facial features during unrelated edits (e.g., a pose change) if not explicitly locked |
| Hair | Same explicit-preservation instruction as Eyes — hair color and golden-highlight detail is the second most common unintended drift in edit-based workflows |
| Skin | Include "preserve peach-golden pearlescent skin tone" in the instruction whenever the edit changes lighting or location, since new lighting conditions are the most common trigger for skin-tone drift in edit models |
| Build | Least at-risk trait in Kontext workflows since body proportion is rarely the target of an edit instruction, but should still be named if the edit involves a full-body pose change |
| Palette | When editing an outfit, explicitly state the new outfit's warm palette values from DOC-006 rather than assuming Kontext will infer "stay on-brand" |
| Emblem | If the edit changes or adds an outfit, explicitly re-state the Golden Harpy Eagle emblem requirement — it is easy for an edit instruction focused elsewhere to silently drop it |

### 2.4 Known Pitfalls

- Treating Kontext exactly like base Flux (full re-generation prompt instead of a targeted edit instruction) produces worse identity preservation than a well-scoped edit — this is the most common misuse.
- Chained edits (editing an already-edited image repeatedly) compound drift risk — every 2–3 edit generations, validate the result against DOC-004 §3.1 directly rather than trusting cumulative preservation.

---

## 3. SDXL

### 3.1 Model Tendencies

SDXL (and its checkpoint ecosystem) is the most weighting-syntax-responsive of the supported models and benefits significantly from explicit `(term:1.2)`-style emphasis. Base SDXL has a known tendency toward slightly generic/idealized faces unless facial structure is described with real specificity, and can be inconsistent on exact eye color without reinforcement.

### 3.2 Prompt Adaptation

- Retain full DOC-010 §3.3 Style Tag weighting exactly as assembled — SDXL is the primary intended target for that weighted-parenthetical syntax.
- Use weight emphasis specifically on Identity-Critical terms: `(vivid turquoise eyes:1.3), (light brown hair with golden highlights:1.2), (peach-golden pearlescent skin:1.2)` — SDXL responds well to this and it is the single most effective technique for this model.
- If using a custom or community checkpoint rather than base SDXL, test and document that checkpoint's specific color/tone bias in this section (append a new subsection per checkpoint, following the pattern in §3.4) before using it for production content.

### 3.3 Identity-Critical Trait Preservation

| Trait | SDXL-Specific Technique |
| --- | --- |
| Eyes | Weight explicitly, `(vivid turquoise eyes:1.3)` — base SDXL has a documented tendency to regress toward brown eyes (the most statistically common eye color in most training data) without reinforcement |
| Hair | Weight `(light brown hair with golden highlights:1.2)`; avoid the bare term "brown hair" alone in any tag, which SDXL can render as a flat, un-highlighted brown rather than the intended warm, sun-touched tone |
| Skin | Weight `(peach-golden pearlescent skin:1.2)`; SDXL benefits from an explicit undertone word ("warm peach undertone") since it otherwise defaults to a more neutral tone |
| Build | Include explicit height and "athletic, graceful build" as its own weighted clause — SDXL can under-render height cues compared to Flux, making this the model most in need of an explicit numeric anchor |
| Palette | Reinforce the palette with explicit color-name terms in the Variable Block (e.g., "vibrant turquoise," not just "blue-green") — SDXL's default color vocabulary is broad and benefits from precision |
| Emblem | Weight the emblem description if it is small in frame: `(golden Harpy Eagle emblem:1.1)` — SDXL can lose fine embroidered/small accessory detail at standard resolution without a slight weight boost |

### 3.4 Checkpoint-Specific Notes

*(Reserved for future documentation as specific community checkpoints are tested and validated for production use — per DOC-010 §6.8, checkpoint-specific trigger words and biases should be logged here before a checkpoint is adopted for Content Calendar production.)*

### 3.5 Known Pitfalls

- Unweighted Identity-Critical terms are the single most common cause of SDXL output drifting eye color toward brown — this is the highest-priority check on any SDXL output before approval.
- Over-weighting (values above ~1.4) can introduce visible artifacting around the weighted feature — stay within the 1.1–1.3 range documented above.

---

## 4. Leonardo

### 4.1 Model Tendencies

Leonardo's platform includes multiple selectable underlying models and presets (including a "PhotoReal" mode), which means tendencies vary more by preset selection than by a single fixed model behavior. Generally, Leonardo responds well to both prose and weighted tags, and its PhotoReal preset produces strong skin/lighting realism but can slightly over-smooth fine facial structure if not counteracted.

### 4.2 Prompt Adaptation

- When using PhotoReal or an equivalent realism preset, explicitly reinforce facial *structure* terms (rounded cheeks, gentle jawline) since over-smoothing presets can flatten the soft, radiant read that is core to DOC-004 §2 — over-smoothing risks making her face generically pretty rather than specifically Harper.
- Retain full DOC-010 assembled prompt with weighting intact, same as SDXL — Leonardo's weighting syntax is compatible.
- Use Leonardo's negative-prompt field consistently (NEG-05 default from DOC-010 §5) — Leonardo's realism presets can otherwise introduce a "beauty filter" tendency that conflicts with the intended natural, sun-catching glow quality of DOC-004 §23.

### 4.3 Identity-Critical Trait Preservation

| Trait | Leonardo-Specific Technique |
| --- | --- |
| Eyes | Standard weighted reinforcement as in SDXL (§3.3) — Leonardo shares much of the SDXL-family tendency toward eye-color regression |
| Hair | Same as SDXL — explicit "golden highlights" qualifier, avoid bare "brown hair" |
| Skin | Counter the PhotoReal over-smoothing tendency by pairing "peach-golden pearlescent" with "natural skin texture, subtle shimmer" (cross-ref DOC-004 §28) rather than letting the preset fully flatten texture |
| Build | Standard explicit height/build reinforcement |
| Palette | Standard reinforcement; Leonardo's realism presets generally complement Harper's warm palette well, but should still be checked against NEG-02 (DOC-010 §5) if the grade drifts toward oversaturation |
| Emblem | Standard weighted small-detail reinforcement, same technique as SDXL |

### 4.4 Known Pitfalls

- PhotoReal-style presets can soften the rounded-cheek/gentle-jaw structure that is core to Harper's identity read — always cross-check output against DOC-004 §2 before approving, not just against the eye/hair/skin checklist alone.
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
| Eyes | Standard weighted reinforcement; on anime-leaning checkpoints (if deliberately used per a logged Style Variant, DOC-016), turquoise must still be explicitly stated since stylized checkpoints have their own strong default eye-color tendencies and can otherwise render an unintended blue or green |
| Hair | Standard reinforcement; verify checkpoint doesn't default to a stylized hair color palette that could shift "light brown with golden highlights" toward a flatter or more saturated stylized alternative |
| Skin | Standard reinforcement; on photorealistic checkpoints, follow the same technique as SDXL (§3.3) |
| Build | Standard reinforcement |
| Palette | Standard reinforcement; verify the selected checkpoint's default color grading complements rather than washes out the warm signature palette — some community checkpoints have a strong cool/desaturated default look that would work against Harper specifically |
| Emblem | Standard weighted small-detail reinforcement |

### 5.4 Known Pitfalls

- The single largest risk on SeaArt is unintentional checkpoint mismatch (a stylized checkpoint used when photorealistic was intended, or vice versa without a logged DOC-016 entry) — this is a workflow risk as much as a prompting risk, and should be checked first when output looks off-model.

---

## 6. PixAI

### 6.1 Model Tendencies

PixAI is platform-default anime/illustration-leaning, per DOC-010 §6.5. This is the model requiring the most active counterweighting to produce photorealistic output at all, let alone photorealistic output that hits Harper's specific Identity-Critical Traits.

### 6.2 Prompt Adaptation

- Always lead the prompt with strong, repeated photorealism signaling: "photorealistic, realistic photography, DSLR photo" at the very start of the Fixed Block, not relied upon as a single Style Tag mention alone.
- Use the negative prompt aggressively here specifically: add `anime, illustration, cel shading, 2d, cartoon, stylized` to the NEG-05 base set (DOC-010 §5) as a PixAI-specific extension, since this is the one model where these terms are a genuine default risk rather than a generic safeguard.
- Expect to iterate more on PixAI than other models to reach an acceptable photorealistic baseline before even evaluating Identity-Critical Trait accuracy — budget for this in production timelines.

### 6.3 Identity-Critical Trait Preservation

| Trait | PixAI-Specific Technique |
| --- | --- |
| Eyes | PixAI's anime-leaning defaults often produce stylized, oversized, or unnaturally saturated eyes — weight "realistic proportioned vivid turquoise eyes" and consider adding "natural human eye proportions" to the prompt explicitly |
| Hair | PixAI can render "wavy" hair with an anime-style glossy/cel-shaded highlight pattern rather than a photorealistic specular highlight, and can flatten the golden highlights into a single anime-style streak — pair with "photorealistic hair texture, natural golden highlights" explicitly |
| Skin | Anime-leaning checkpoints often render skin with flat, poreless, illustrated shading — explicitly counter with "photorealistic skin texture, natural pores, realistic sunlit shimmer" (cross-ref DOC-004 §28) |
| Build | PixAI's default anatomy proportions on anime-leaning checkpoints often skew toward stylized (larger eyes, smaller nose, different body proportion norms) — explicit realistic-proportion language is required throughout, not just at the identity-trait level |
| Palette | Anime-leaning checkpoints often favor artificially neon-bright turquoise/teal rather than Harper's natural, sun-warmed vibrant turquoise — pair with an explicit "natural, warm-toned color grading, not neon or artificial" instruction |
| Emblem | Once photorealism is achieved, standard weighted small-detail reinforcement applies same as other models |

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
- Take advantage of Krea's fast iterative/real-time preview mode specifically to check Identity-Critical Traits (eye color, hair color/highlights, skin tone) early and adjust prompt wording before committing to a final high-resolution generation — this is a workflow advantage unique to Krea among the eight supported models.
- Keep quality-boilerplate minimal, same rationale as Flux.

### 7.3 Identity-Critical Trait Preservation

| Trait | Krea-Specific Technique |
| --- | --- |
| Eyes | Same as Flux (§1.3) — plain, clear statement of "vivid turquoise eyes, warm" without letting the cool-lean bias pull it toward gray-teal |
| Hair | Same as Flux — explicit "golden highlights" qualifier |
| Skin | Same as Flux — explicit warmth/undertone reinforcement to counteract any cool-lean bias |
| Build | Same as Flux — explicit numeric height cue |
| Palette | Same as Flux — actively counter the cool-lean bias with explicit warm palette terms, since this works against Harper specifically |
| Emblem | Same as Flux — explicit placement description for small details |

### 7.4 Known Pitfalls

- Because Krea's real-time mode encourages rapid iteration, there is a temptation to accept a "close enough" result quickly — the same Validation Layer standard (DOC-010 §7) should be applied regardless of how fast the generation was produced.

---

## 8. Midjourney

### 8.1 Model Tendencies

Midjourney has the strongest independent aesthetic bias of any supported model — it tends to impose its own stylistic interpretation (a particular kind of glossy, high-drama, often slightly-stylized "Midjourney look") even on photorealistic-intent prompts, unless explicitly reined in with parameters. It does not support a traditional negative-prompt field, using `--no` and other flags instead (DOC-010 §6.7).

### 8.2 Prompt Adaptation

- Always include `--style raw` — this is the single most important Midjourney-specific parameter for Harper's content, as it substantially reduces Midjourney's default stylistic embellishment tendency in favor of a more literal, photorealistic interpretation of the prompt.
- Set `--stylize` relatively low (150–250 range) for identity-critical content — higher stylize values give Midjourney's own aesthetic bias more influence over the output, which is specifically the risk this document exists to prevent.
- Use `--ar 4:5` or `--ar 1:1` by default, matching DOC-008 §10 IG-01 Instagram-friendly framing, unless a specific different aspect ratio is required for the content type.
- Convert the DOC-010 §5 negative prompt set to `--no` flag syntax exactly as shown in DOC-010 §6.7, rather than attempting to describe negatives in the main prompt body (which Midjourney handles poorly, sometimes rendering the negative description instead of excluding it).

### 8.3 Identity-Critical Trait Preservation

| Trait | Midjourney-Specific Technique |
| --- | --- |
| Eyes | State plainly and place early in the prompt; use `--no gray eyes, brown eyes, green eyes` explicitly, since Midjourney's aesthetic bias can otherwise default toward whatever eye color reads as most conventionally striking in its training bias, not necessarily vivid turquoise |
| Hair | State "light brown hair with golden highlights, wavy" plainly; Midjourney's high-drama aesthetic bias can otherwise push toward very high-contrast, heavily-streaked, or overly stylized highlight patterns — counter with "natural photorealistic hair," not just the color term alone |
| Skin | Midjourney's default aesthetic tends toward either very pale/porcelain or heavily bronzed skin depending on prompt phrasing — "peach-golden pearlescent" must be stated precisely; avoid the word "glowing" alone, which Midjourney can interpret as an artificial glow effect rather than the intended subtle natural shimmer |
| Build | Midjourney can be inconsistent on exact height/proportion adherence compared to Flux or SDXL with weighting — cross-check output full-body shots specifically against DOC-004 §30 more carefully than with other models |
| Palette | `--style raw` combined with explicit warm-palette language is essential — without it, Midjourney's aesthetic bias tends to either oversaturate the turquoise into an unnatural neon or cool the overall grade in a way that undercuts DOC-008 §7's warm palette |
| Emblem | Midjourney handles small embroidered/accessory detail inconsistently at default settings — for content where the emblem is a focal point, consider a dedicated close-up generation rather than relying on it surviving in a full-body composition |

### 8.4 Known Pitfalls

- Skipping `--style raw` is the single most common cause of Midjourney output reading as "off-brand" for Harper — it is not optional for production content, only for deliberate, explicitly-logged Style Variant experiments (DOC-016).
- High `--stylize` values compound every other risk in this section simultaneously — when Midjourney output looks wrong in multiple ways at once, check this parameter first.
- Midjourney's aspect-ratio and parameter flags are easy to omit accidentally when iterating on prompt text — always verify the full parameter string is present before submitting, not just the prose portion.

---

## 9. Cross-Model Comparison Table

Quick-reference summary of relative risk and required technique intensity per Identity-Critical Trait, across all eight models.

| Model | Overall Drift Risk | Highest-Risk Trait | Primary Technique |
| --- | --- | --- | --- |
| Flux | Medium (cool-lean bias works against Harper) | Palette/skin warmth (cool-lean bias) | Explicit warm-undertone and warm-palette reinforcement |
| Flux Kontext | Low–Medium (edit-dependent) | Any trait during unrelated edits | Explicit "preserve X" instructions per edit |
| SDXL | Medium | Eye color (brown-regression tendency) | Weighted `(term:1.2–1.3)` syntax |
| Leonardo | Medium | Facial structure (preset over-smoothing) | Explicit structure + texture reinforcement |
| SeaArt | Medium (checkpoint-dependent) | Checkpoint mismatch | Explicit checkpoint documentation + "photorealistic" anchor |
| PixAI | High | All traits (anime-default platform bias) | Aggressive counterweighting + extended negative prompt |
| Krea | Medium (shares Flux's cool-lean bias) | Palette/skin warmth | Same as Flux + real-time preview QA |
| Midjourney | Medium–High | Palette/saturation (strong aesthetic bias, can push either cool or artificially neon) | `--style raw`, low `--stylize`, explicit `--no` flags |

---

## 10. General Cross-Model Principles

These apply regardless of which model is in use, synthesized from the model-specific findings above.

| ID | Principle |
| --- | --- |
| GP-01 | Never trust a model's default behavior to preserve Identity-Critical Traits without explicit reinforcement — every model in this document has at least one documented tendency that works against at least one trait |
| GP-02 | Eye color and hair color/highlights are the two most universally at-risk traits across all eight models — when validating any output quickly, check these two first |
| GP-03 | Palette warmth is specifically at risk on Flux-family models (Flux, Flux Kontext, Krea), which have a natural cool-lean bias that works directly against Harper's warm identity — unlike a cool-palette character, this bias must be actively countered rather than allowed to run, while skin texture/realism is specifically at risk on illustration-leaning or over-smoothing platforms (PixAI, Leonardo PhotoReal) |
| GP-04 | Per DOC-002 VC-05, a documented, persistent model limitation should be recorded in this document (updating the relevant model's Known Pitfalls section) rather than silently accepting drifted output as canon on a recurring basis |
| GP-05 | The Validation Layer (DOC-010 §7) applies identically regardless of which model produced the output — no model's convenience or speed is a reason to skip validation |
| GP-06 | When in doubt about a new or untested model not covered in this document, apply the SDXL guidance (§3) as the safest general-purpose default, then document findings here as a new section once the model has been tested for production use |
| GP-07 | Because Harper's twin sister Halia shares the same studio and a structurally similar visual template (same silhouette family, same emblem, same tournament history) but an opposite cool palette, any drift toward desaturation or cooling is a special-case risk for Harper specifically — cross-check ambiguous output against DOC-002 §9 BC-04's cross-character distinction before approval |

---

## 11. Compliance Statement

This document has been checked against DOC-002 (Project Rules) and DOC-004 (Visual DNA) in full:

- All eight specified models (Flux, Flux Kontext, SDXL, Leonardo, SeaArt, PixAI, Krea, Midjourney) have a dedicated, complete optimization guide.
- Every guide explicitly addresses all six Identity-Critical Trait groups named in the generation brief (eyes, hair, skin, build, palette, emblem), per DOC-002 §3.1.
- Every guide includes concrete, testable technique (§1.3–§8.3 tables) rather than generic advice, per DOC-002 QS-07.
- The cross-character risk stated in the generation brief (drift risking confusion with other studio characters, especially Halia's opposite cool palette) is addressed directly in §0.1 and §10 GP-07 as the document's governing rationale.
- DOC-002 VC-05 (documenting model limitations rather than accepting drift) is operationalized as a standing principle (GP-04) and reflected in each model's Known Pitfalls subsection.

**End of DOC-011 — Optimization Guides v1.0**
