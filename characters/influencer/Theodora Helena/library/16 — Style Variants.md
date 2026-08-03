# DOC-016 — Style Variants

**Document ID:** DOC-016
**Codename:** *The Alternate Canvas*
**Status:** EVOLVING — living catalog; append-only, never edited or deleted
**Depends on:** DOC-002 (Project Rules — PC-01 non-default Style declaration rule), DOC-004 (Visual DNA — Fixed Appearance Block, Identity-Critical Traits), DOC-015 (Prompt History — source prompts being adapted)
**Governs:** Nothing downstream — this is a terminal, append-only record of style re-renderings

---

## 0. Purpose

This is the append-only log of re-renderings of prompts already logged in the Prompt History (DOC-015), whenever such a re-rendering swaps the Style slot (DOC-010 Prompt Engine, Slot 13) away from the project's photorealistic default, per DOC-002 PC-01 ("Default photographic treatment is photorealistic. Any non-photorealistic style... is a non-default Style-slot selection and MUST be explicit in the prompt's Style field — never silently applied").

An anime-style or specific-artist-style version of a scene that already exists in DOC-015 is logged here, not as a new DOC-015 entry. This keeps DOC-015 restricted to the photorealistic baseline and avoids duplicating the same scene in two places for two different purposes.

**No entry in this document originates a scene from scratch.** Every entry here is, by definition, a derivative work — a different Style rendering of a scene whose original photorealistic conception was already logged in DOC-015.

---

## 1. Entry Format

Every entry in this document follows this exact structure, per the generation brief:

```
### YYYY-MM-DD — [one-line description] (revision: [style name], Style slot per Rule PC-004-equivalent)
*(Revision of the YYYY-MM-DD — "[original description]" entry, per DOC-015's append-only rule.)*
**Prompt:** full prompt text, exactly as generated
**Negative prompt:** ...
```

### 1.1 Field Definitions

| Field | Definition |
| --- | --- |
| Date | The date this style re-rendering was actually generated (not the date of the original DOC-015 source entry) |
| One-line description | A short, free-text label for this specific re-rendering |
| Revision annotation | Names the non-default Style used (e.g., "anime," "watercolor illustration," a specific artist reference) — this is what makes the entry a Style Variant rather than a plain Prompt History entry |
| Source citation | The mandatory back-reference to the exact DOC-015 entry (date + original description) this variant derives from |
| Prompt | The complete re-rendered prompt text, exactly as generated |
| Negative prompt | The negative prompt used for this specific re-rendering, if any (cross-ref DOC-010 §5) |

### 1.2 Note on "Rule PC-004-equivalent"

The generation brief refers to "Rule PC-004-equivalent" as the governing non-default-Style-declaration rule. In this studio's actual DOC-002 numbering, the rule matching that description is **PC-01** ("Default photographic treatment is photorealistic... non-default Style... MUST be explicit"), with **PC-04** as its closely related companion rule ("Style-slot non-default selections must never be used to circumvent §11 Forbidden Changes"). Both are cited throughout this document as "PC-01/PC-04" to preserve the brief's explicit "PC-004-equivalent" phrasing while pointing at the correct, actually-existing rule IDs rather than a rule number that does not exist in this studio's DOC-002. Per DOC-002 QS-02 (internal consistency), this document uses the real rule IDs rather than inventing a fictitious PC-004 to match the brief's literal string.

---

## 2. Governing Rules

| ID | Rule |
| --- | --- |
| SV-RULE-01 | Every entry here must explicitly cite the DOC-015 source entry (date + description) it derives from — no entry in this document originates a scene from scratch |
| SV-RULE-02 | Swapping the Style slot must never violate the project's Forbidden Changes (DOC-002 §11) — Identity-Critical Traits (eyes, hair, skin tone, height/proportions, signature palette) remain constant regardless of render style, per DOC-002 PC-04 |
| SV-RULE-03 | Entries are **never edited or deleted** — only appended, exactly like DOC-015's PH-RULE-03 |
| SV-RULE-04 | Continuity notes (age/canon conflicts, "ad hoc" warnings) already flagged on the original DOC-015 source entry remain valid here and should be cited by reference, not restated in full |
| SV-RULE-05 | An entry is added only when a style re-rendering is actually generated — this document is not auto-populated or speculatively pre-filled, mirroring DOC-014/DOC-015's same honesty discipline |
| SV-RULE-06 | If a DOC-015 source entry does not yet exist for a desired scene, the scene must first be logged in DOC-015 in its photorealistic form before a Style Variant of it can be logged here — this document cannot get ahead of its own dependency |
| SV-RULE-07 | Multiple Style Variants may derive from the same DOC-015 source entry (e.g., both an anime version and a watercolor version of the same scene) — each is logged as its own separate entry, each citing the same source |
| SV-RULE-08 | Per DOC-002 QS-06, every entry must include a complete, generation-ready prompt — a Style Variant entry is never logged as merely "same as source, but anime," without the full resulting prompt text |

---

## 3. Log

*No entries currently exist. This document has just been created, and DOC-015 (Prompt History) currently has no source entries to derive a variant from — per SV-RULE-06, a Style Variant cannot exist ahead of its own photorealistic-baseline source. This section remains empty until a DOC-015 entry exists and a non-default-Style re-rendering of it is actually generated.*

*When the first entry is added, it should replace this note and follow the exact format specified in §1.*

---

## 4. Worked Example (Illustrative Only — Not a Real Entry)

To clarify the expected format once real entries exist, here is a fully worked but explicitly hypothetical example, shown for format reference only and **not counted as a logged entry** in §3:

> *This is a format illustration, not an actual logged Style Variant. It assumes a hypothetical prior DOC-015 entry dated 2026-08-10 titled "archive chamber dagger-hilt test" existed — no such entry currently exists in DOC-015.*
>
> ### 2026-08-12 — Archive chamber dagger-hilt scene, anime interpretation (revision: anime, Style slot per Rule PC-01/PC-04)
> *(Revision of the 2026-08-10 — "archive chamber dagger-hilt test" entry, per DOC-015's append-only rule.)*
> **Prompt:** "Anime style portrait of Theodora Helena Kraus-Papadakis, a woman whose presence fills a room with gravity. Born of Greek and Austrian ancestry — Byzantine intellectual tradition meets Central European aristocratic discipline. Light to medium-light neutral skin, natural texture. Hazel eyes — layered green, amber and dark brown — sharp, intelligent, rendered with clean bold linework. Well-groomed expressive brows. Oval face with high cheekbones, softly defined jawline, refined nose, lips in composed repose. Long dark brown hair, nearly black, thick and glossy, tied back, dynamic flowing linework. Tall (1.75m), athletic yet distinctly feminine build. Standing inside a vaulted stone archive chamber with gothic arches, one hand resting on a dagger hilt at her hip, cool ambient light from high windows blending with warm desk-lamp glow rendered in stylized cel-shaded color. (anime style, cel-shaded, clean linework, hazel eyes, dark brown hair nearly black, light to medium-light neutral skin, tall athletic feminine build) (masterpiece, best quality, highly detailed)"
> **Negative prompt:** "photorealistic, 3d render, blue eyes, gray eyes, solid brown eyes, light brown hair, cold pale skin, short stature, deformed hands, low quality"

Note how the hypothetical example above still preserves every Identity-Critical Trait (hazel layered eyes, dark-brown-nearly-black hair, light-to-medium-light neutral skin, 1.75m athletic-yet-feminine build) even though the render style itself has changed — this is SV-RULE-02 in practice.

---

## 5. Relationship to DOC-015 (Prompt History)

| Aspect | DOC-015 (Prompt History) | DOC-016 (this document) |
| --- | --- | --- |
| Scope | Photorealistic-baseline prompts only (the project default per DOC-002 PC-01) | Non-default-Style re-renderings of scenes already in DOC-015 |
| Origin | May originate a new scene from scratch | Never originates a scene — always derives from an existing DOC-015 entry |
| Entry trigger | Any complete prompt assembled and delivered, in the default Style | A re-rendering of an existing DOC-015 scene, in a non-default Style |
| Cross-reference direction | May be cross-referenced FROM DOC-016 (as the source) or TO DOC-014 (if formalized for publication) | Always cross-references back TO its DOC-015 source (SV-RULE-01) |
| Editability | Never edited or deleted — append-only (PH-RULE-03) | Never edited or deleted — append-only (SV-RULE-03) |
| Identity-Critical enforcement | Standard DOC-010 Validation Layer applies | Same Validation Layer applies, with added explicit re-confirmation (SV-RULE-02) since Style changes are the specific trigger most likely to risk drift |

In short: **DOC-016 is a strict derivative layer over DOC-015.** It cannot exist independently, and every one of its entries is traceable, by construction, back to a photorealistic-baseline entry that was logged first.

---

## 6. Identity-Critical Trait Preservation Checklist

Per SV-RULE-02, every entry logged in this document should be checked against this list before being added — this operationalizes DOC-002 §3.1 and DOC-011's per-model guidance specifically for the Style-swap scenario, where drift risk is elevated because the entire rendering approach is changing.

| Trait | Must Still Be Present In The Variant |
| --- | --- |
| Eyes | Hazel — layered green, amber, and dark brown, sharp and watchful — regardless of render style |
| Hair | Long, wavy, dark brown nearly black, thick and glossy, typically tied for work — regardless of render style |
| Skin | Light to medium-light, neutral undertone — regardless of render style (may read differently under a stylized rendering technique, but the underlying tone description must remain) |
| Build | 1.75 m, athletic yet distinctly feminine, defined waist and balanced proportions — regardless of render style |
| Palette | Signature cold dark-academia palette (night blue, slate gray, parchment cream, cold silver, muted burgundy) — regardless of render style, unless the specific scene's outfit/context calls for a different but still-canon palette per DOC-006 |
| Signature accessory | Twin daggers "Sophistes," where the scene's combat/field context calls for it per DOC-002 IC-16 — regardless of render style |

Cross-reference DOC-011 (Optimization Guides) for model-specific technique on preserving these traits when the target model itself has a strong stylistic default (e.g., PixAI's anime-leaning platform bias, DOC-011 §6) — that guidance applies with equal or greater force here, since a deliberate Style Variant is already asking the model to move away from its safest, most identity-preserving rendering mode. Note also DOC-011 §10 GP-07's cross-character caution: a stylized rendering that warms or brightens Theodora's cold, dense palette risks drifting toward a warmer-toned character's visual register specifically (e.g., Harper Aetherius), which is a special-case failure mode worth checking explicitly whenever a Style Variant's grading looks even slightly warmer than the DOC-015 source.

---

## 7. Compliance Statement

This document has been checked against DOC-002 (Project Rules), DOC-004 (Visual DNA), and DOC-015 (Prompt History) in full:

- Header format matches the Document ID / Codename / Status / Depends on / Governs pattern used by every other document in this studio.
- Entry format matches the exact structure specified in the generation brief, including the mandatory source-citation line.
- All four rules from the generation brief (mandatory DOC-015 source citation, Forbidden-Changes preservation across Style swaps, append-only/never-edit discipline, continuity notes cited not restated) are captured as SV-RULE-01 through SV-RULE-04, with four additional operational rules (SV-RULE-05 through SV-RULE-08) added for completeness per DOC-002 QS-08.
- Per SV-RULE-05/SV-RULE-06, no historical entry has been fabricated — the Log (§3) is honestly empty because DOC-015 itself currently has no source entries to derive a variant from, stated explicitly rather than silently left blank or backfilled with an invented example.
- The illustrative worked example in §4 is clearly marked as non-canonical format guidance, not a real logged entry, preserving the honesty of §3's actual log.
- File is located at `characters/influencer/Theodora Helena/library/16 — Style Variants.md`, alongside every other numbered studio document, per the brief's explicit file-location instruction.
- Depends On and Governs fields match the brief's explicit specification exactly.
- The brief's reference to "Rule PC-004-equivalent" is reconciled with this studio's actual DOC-002 rule numbering (PC-01/PC-04) per §1.2, rather than inventing a non-existent PC-004 rule to match the literal string.

**End of DOC-016 — Style Variants v1.0**
