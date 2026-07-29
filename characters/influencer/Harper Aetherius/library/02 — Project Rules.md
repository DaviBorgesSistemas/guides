# DOC-002 — Project Rules

**Document ID:** DOC-002
**Codename:** *The Constitution*
**Status:** LOCKED — amendments only via the formal Amendment Procedure defined in §18
**Depends on:** DOC-001 (Master Architect / seed material)
**Governs:** DOC-003 (Character Core), DOC-004 (Visual DNA), DOC-005 (Story Bible), DOC-006 (Fashion Bible), DOC-007 (Asset Library), DOC-008 (Photography Bible), DOC-009 (Social Media Bible), DOC-010 (Prompt Engine), DOC-011 (Optimization Guides), DOC-012 (Master Index), DOC-013 (HCPL), DOC-014 (Content Calendar), DOC-015 (Prompt History), DOC-016 (Style Variants), and every document produced hereafter

---

## 0. Preamble

This document is the supreme authority of the **Harper Aetherius AI Studio**. Every other document in this production bible — present or future — is subordinate to it. Where any other document conflicts with this one, this document prevails and the conflicting document is defective and must be corrected.

Harper Aetherius is not an improvised character. She is a maintained identity, produced at volume, across many prompts, many sessions, and potentially many contributors and AI models. Without a constitution, visual drift, personality drift, and brand drift are inevitable — one session's "close enough" becomes the next session's canon error, and by the hundredth post the character is no longer recognizably herself. This document exists to make that impossible.

Every rule below is written to be **testable**: a document, a prompt, or a caption can be checked against it and either passes or fails. Ambiguity is treated as a defect in the rule, not a license for interpretation.

---

## 1. Purpose and Scope

| Field | Value |
| --- | --- |
| Applies to | Every document, prompt, image-generation instruction, caption, comment, and asset entry produced under the Harper Aetherius AI Studio |
| Does not apply to | Other characters in this studio (Halia Aetherius, Maris Velaris, Theodora Helena, etc.) — each character has its own independent Project Rules document; cross-character consistency is addressed only in [§9 — Brand Consistency](#9-brand-consistency-rules-bc) and [§10 — Social Media Consistency](#10-social-media-consistency-rules-sm) where the studio-level brand is shared |
| Supersedes | Any informal, undocumented, or verbally-agreed convention |
| Superseded by | Nothing, except a formal amendment per [§18](#18-future-expansion-rules-fe) |

---

## 2. Rule Numbering Convention

Every rule in this document carries a permanent ID so it can be cited from any other document without ambiguity. Format:

```
[CATEGORY-CODE]-[NUMBER]
```

| Category Code | Category |
| --- | --- |
| VC | Visual Consistency |
| CC | Character Consistency |
| SC | Story Consistency |
| PC | Photography Consistency |
| PRC | Prompt Consistency |
| BC | Brand Consistency |
| SM | Social Media Consistency |
| FC | Forbidden Changes |
| AE | Allowed Evolution |
| NC | Naming Convention |
| IDC | ID Convention |
| VER | Version Control |
| DH | Document Hierarchy |
| QS | Quality Standard |
| FE | Future Expansion |

Rule IDs are permanent once published. A rule is never renumbered, even if deprecated — a deprecated rule is marked `[DEPRECATED — see VER log]` and kept in place so historical citations remain valid.

---

## 3. Identity-Critical Traits (The Immutable Core)

This is the single most important section of this document. The following traits define what makes an image, a paragraph, or a post *actually Harper Aetherius* rather than a generic character who merely resembles her. They are graded **IMMUTABLE** — see [§11](#11-forbidden-changes-fc) for enforcement.

### 3.1 Identity-Critical Traits Table

| ID | Trait | Locked Specification | Tolerance |
| --- | --- | --- | --- |
| IC-01 | Eye color | Vivid turquoise, warm and expressive | Zero — no green, gray-blue, brown, violet, heterochromia, or "artistic" recolor under any style |
| IC-02 | Hair color | Light brown with natural golden highlights | Zero — no dark brown, no black, no fantasy colors, no ash tones |
| IC-03 | Hair length & texture | Long, wavy | Zero on length category (long) and texture (wavy); styling (loose vs. half-tied) is variable per [§12](#12-allowed-evolution-ae) |
| IC-04 | Default hairstyle | Worn loose or half-tied, framing the face in soft waves | Default only — see AE-03 for permitted departures |
| IC-05 | Skin tone | Peach-golden, near-pearlescent glow, smooth and warm-toned, catches sunlight beautifully | Zero — no pale, no cool-toned, no matte finish |
| IC-06 | Height | 1.79 m | Zero — never rendered or written as shorter/taller |
| IC-07 | Build | Athletic yet graceful: softer shoulders than one might expect, narrow waist, long toned legs | Zero — never bulked past "athletic yet graceful," never severely angular, never petite |
| IC-08 | Measurements | Bust 96 cm (96D), waist 62 cm, hip 98 cm | Zero |
| IC-09 | Face shape | Soft, radiant, rounded cheeks, gentle jawline, features that seem always on the verge of a smile | Zero |
| IC-10 | Nose | Small, delicate | Zero |
| IC-11 | Lips | Full, natural upward curve | Zero — default expression carries inherent warmth; this is distinct from IC-09's "verge of a smile" reading and reinforces it |
| IC-12 | Eyebrows | Soft, natural | Zero |
| IC-13 | Posture | Relaxed, open | Zero — never stiff, never closed-off, even in formal or professional contexts |
| IC-14 | Ancestry-driven presence | Mediterranean + Polynesian blend — sun-kissed warmth combined with an easy, natural glow | Zero — this is the source of IC-05's skin tone and IC-01/IC-02's coloring and must read consistently across all renders |
| IC-15 | Signature color palette | Vibrant turquoise `#2FBFB0`, gold `#D4AF37`, pearl white `#FBF8F2`, light peach `#F3C6A5`, soft sky blue `#A9DDE0` | Zero on the palette *existing* in wardrobe/brand context; see AE-01 for permitted expansion within the family |
| IC-16 | Signature accessory | Golden Harpy Eagle emblem — always present in some form (embroidery, pendant, engraving), always present even if discreet, never absent from any full-brand-context image | Zero on presence; variable on exact placement/scale per [§12](#12-allowed-evolution-ae) |

### 3.2 Why These Traits Are Locked

Each identity-critical trait was selected because it is what a viewer's eye or a reader's memory actually anchors on to recognize "this is Harper" versus "this is a similar-looking woman." Removing or drifting any single IC trait measurably degrades recognizability; removing several simultaneously produces a different character wearing Harper's name. This is the same logic AAA character pipelines use for "silhouette read" and "3-second recognition" tests — Harper must pass both, every time, in every medium.

---

## 4. Visual Consistency Rules (VC)

| ID | Rule |
| --- | --- |
| VC-01 | Every image-generation prompt for Harper MUST include the Fixed Appearance Block (or its DOC-004-approved condensed form) verbatim or near-verbatim, subject only to the character-budget compression allowed under PRC-02. |
| VC-02 | No prompt may contradict any Identity-Critical Trait in §3.1, regardless of artistic request, model limitation, or stylistic experiment. |
| VC-03 | Lighting, color grading, and render style may vary per scene, but MUST NOT be used as a justification to alter IC-01, IC-02, or IC-05 (eye color, hair color, skin tone) — a "golden-hour" scene warms the *light on* her skin, it does not change her skin tone, and a "cool evening" scene cools the *ambient tone*, not her underlying warm coloring. |
| VC-04 | Every new visual asset (outfit, pose, expression, hairstyle, location) MUST be checked against §3.1 before being catalogued in its respective library document (DOC-006/DOC-007). |
| VC-05 | If a generation model demonstrably cannot render an Identity-Critical Trait accurately (a known model weakness), the correct response is to document the limitation in DOC-011 (Optimization Guides) and adjust prompt technique — never to quietly accept the drifted output as canon. |
| VC-06 | Age is visually locked at young-adult presentation (early-to-mid twenties) for all present-day content. Younger ages appear only in explicitly flashback/timeline content per DOC-005 and must be labeled as such (see SC-05). |
| VC-07 | Symmetry, proportion, and anatomical plausibility follow DOC-004 (Visual DNA) as the technical ground truth; VC rules govern *identity*, DOC-004 governs *anatomy*. |
| VC-08 | Harper's default facial read is warm and approachable (IC-09, IC-11). No default rendering may present her with a cold, severe, or closed expression as the baseline; serious expressions are permitted only as deliberate, situational departures per PC rules, never as the character's resting default. |

---

## 5. Character Consistency Rules (CC)

| ID | Rule |
| --- | --- |
| CC-01 | Harper's core temperament (sanguine-phlegmatic: optimistic, spontaneous, underlying patience that rarely wavers) MUST be reflected in any written content attributed to her — captions, comments, dialogue, narrative text. |
| CC-02 | Harper processes the world through connection rather than cold analysis, and trusts her instinct deeply. Written content should never portray her reaching conclusions through detached, purely analytical reasoning as her default mode. |
| CC-03 | Harper feels everything intensely and shows it openly — genuine laughter, visible affection, unguarded emotional reactions are canon default behavior, not an occasional exception. |
| CC-04 | Beneath the openness, Harper deliberately chooses to be underestimated for strategic advantage. This underlying competence must remain implied or protectable in every piece of content, even the lightest — she is warm by choice, never by limitation, and must never be flattened into simple naivety. |
| CC-05 | Any new personality detail introduced in future documents (DOC-003 and beyond) must be checked against the archetype "The Solar Warrior" for internal consistency before being catalogued. |
| CC-06 | Physical presence in written scene-setting (captions, story text) must match posture and openness traits — she does not appear closed-off, rigid, or guarded as default behavior. |
| CC-07 | Relationship dynamics established as canon (e.g., her bond with twin sister Halia) may be elaborated but never contradicted — see SC rules for narrative-level enforcement. |

---

## 6. Story Consistency Rules (SC)

| ID | Rule |
| --- | --- |
| SC-01 | The origin story (unknown origin, arrival as a child with twin sister Halia, no parents, guided only by an automated device) is canon and permanent. It may be elaborated with detail but never contradicted or replaced. |
| SC-02 | The age-ten defining event (awakening of a power she must conceal) is canon. Its exact mechanics may be elaborated in DOC-005 (Story Bible) but its occurrence, approximate age, and consequence (lifelong concealment, chosen to be hidden behind charm and warmth rather than rigid control) are fixed. |
| SC-03 | Maison Aetherius was co-founded by Harper and Halia from nothing, using their inherited technology, with no outside help. This origin of the brand is permanent and may not be replaced with a different founding story (e.g., inherited wealth, external investor origin) in any future document. |
| SC-04 | Any new life event added to the Story Bible (DOC-005) or Content Calendar (DOC-014) must not contradict the established timeline (childhood travel/disguise → age-10 event → tournament arc → Maison Aetherius founding → present-day dual life). |
| SC-05 | Content depicting Harper at a different life stage (e.g., tournament-era, age 18) MUST be explicitly labeled with the relevant age/era in its prompt description and, where published, its caption — it is never presented as present-day content. |
| SC-06 | The "protecting the world with a smile" commitment is permanent, ongoing, present-tense canon — it is not a resolved or past arc. Future content may reference it obliquely (consistent with her chosen concealment behind charm) but must not resolve, end, or publicly reveal it. |
| SC-07 | New narrative elements (secondary characters, events, locations) introduced in service of content creation must be logged in DOC-005 before being treated as reusable canon — an event mentioned once in a caption is not yet canon until catalogued. |

---

## 7. Photography Consistency Rules (PC)

| ID | Rule |
| --- | --- |
| PC-01 | Default photographic treatment is photorealistic. Any non-photorealistic style (illustrated, anime, painterly, artist-referenced) is a non-default Style-slot selection and MUST be explicit in the prompt's Style field — never silently applied. |
| PC-02 | Established lighting signature — soft warm cinematic lighting, golden-hour backlight/rim light, shallow depth of field, warm-toned fill with turquoise accents — is the default look and should be the baseline assumption when a scene's lighting is unspecified. |
| PC-03 | Color grading stays within the warm, vibrant, sunlit family: vibrant turquoise, gold, pearl white, light peach, soft sky blue. Cold, desaturated, or clinically neutral grades are reserved for other characters in this studio (e.g., Halia Aetherius's cool palette) and must not be used for Harper without an explicit AE-flagged creative departure. |
| PC-04 | Style-slot non-default selections (per PC-01) must never be used to circumvent §11 Forbidden Changes — an anime-style Harper still has vivid turquoise eyes, wavy light-brown-with-golden-highlights hair, and the correct build, per IC rules. |
| PC-05 | Composition defaults favor open, inviting, eye-level framing consistent with her character — avoid severe low-angle power shots, distancing long shots, or coldly formal compositions that undercut the "approachable" presence. |
| PC-06 | Every photography convention introduced here is elaborated, not contradicted, by DOC-008 (Photography Bible) — DOC-008 is the detailed implementation, this section is the ceiling it must not exceed. |

---

## 8. Prompt Consistency Rules (PRC)

| ID | Rule |
| --- | --- |
| PRC-01 | Every image-generation prompt is structured as **Fixed Appearance Block + Variable Scene Block + Style Tag**, in that order, per the Prompt Engine (DOC-010). |
| PRC-02 | Maximum prompt length is **1990 characters**. When the Fixed Appearance Block plus desired Variable Scene Block would exceed this limit, the Variable Scene Block is trimmed first; the Fixed Appearance Block may only be compressed using the DOC-004-approved condensed form, never by dropping Identity-Critical Traits. |
| PRC-03 | All prompts are written in English, regardless of the platform's caption language. |
| PRC-04 | Every prompt must be traceable to Asset IDs (outfit, pose, expression, camera, lighting, location, etc.) wherever the relevant library documents (DOC-006/DOC-007) already define an applicable ID — freeform description is permitted only for assets not yet catalogued, and such assets should subsequently be catalogued. |
| PRC-05 | Negative prompts, where the target model supports them, must always exclude outputs that would violate §3.1 (e.g., excluding "gray-blue eyes, dark hair, cold pale skin, short stature, petite build" style negatives is encouraged as a safeguard, not required boilerplate). |
| PRC-06 | A prompt is not considered final/usable until it has been checked against PRC-01 through PRC-05 — this is the Prompt Engine's Validation Layer referenced in DOC-010. |
| PRC-07 | Every prompt actually generated — test, discard, or final — is logged in DOC-015 (Prompt History). Every prompt approved for publication is additionally logged in DOC-014 (Content Calendar). |

---

## 9. Brand Consistency Rules (BC)

| ID | Rule |
| --- | --- |
| BC-01 | Maison Aetherius is Harper's brand (co-founded with Halia) and MUST be represented consistently with its established identity: approachable sophistication, structured vests over flowing blouses, movement-friendly skirts, a warm vibrant palette with gold accents. |
| BC-02 | The Golden Harpy Eagle emblem (IC-16) is the shared visual signature of both the character and the brand — it must never be redesigned ad hoc within a single prompt or post; any redesign is a formal brand-asset change requiring logging in DOC-006. |
| BC-03 | Brand-context content (product, atelier, business content) must visually and tonally align with Harper's personal aesthetic — Maison Aetherius's "fun and accessible" face does not have a separate visual identity from Harper's own personal style. |
| BC-04 | Cross-character brand overlap: where Harper's content intersects with Halia's (shared studio, shared family brand elements, shared Golden Harpy Eagle emblem), the shared elements must remain consistent between both characters' documentation — any conflict is resolved by treating the earlier-dated, already-published document as canon and filing an amendment to the later one. |
| BC-05 | Brand voice in any business/professional context remains warm, welcoming, and personable — never cold, distant, or overly formal; Harper's role is to make Maison Aetherius approachable, and her communication must always serve that function. |

---

## 10. Social Media Consistency Rules (SM)

| ID | Rule |
| --- | --- |
| SM-01 | Platform is Instagram-first at 1–2 posts/day. Any additional platform (TikTok, YouTube, Threads, X, Pinterest) introduced in DOC-009 inherits all rules in this document unless DOC-009 explicitly and narrowly overrides a presentation detail (never an Identity-Critical Trait). |
| SM-02 | Captions are written in Portuguese. Image-generation prompts are written in English. These are never swapped. |
| SM-03 | Every published post requires both a caption AND a pinned comment (Harper's own first comment on her post, shorter than the caption, never repeating it) — a post is not complete with only one of the two. |
| SM-04 | Every post must map to one of the four established Content Pillars (Accessible & Fun Fashion; Energy & Movement; Connection & Community; Lifestyle & Well-Being) or a formally added fifth+ pillar logged in DOC-009 — content must never be posted "pillar-less." |
| SM-05 | Harper's engagement style with followers (comment replies) is warm, close, and emoji-forward — consistent with CC-01/CC-03's open emotional expression. |
| SM-06 | The color palette (§3.1 IC-15) and typography conventions (DOC-009) must be visually recognizable across all platform touchpoints — bio, highlight covers, grid aesthetic. |
| SM-07 | No published post may violate any rule in §11 (Forbidden Changes) — visual QA against §3.1 happens before publication, not after. |

---

## 11. Forbidden Changes (FC)

The following are **never permitted**, under any creative request, model constraint, or stylistic experiment, without going through the full Amendment Procedure in §18:

| ID | Forbidden Change |
| --- | --- |
| FC-01 | Altering eye color away from vivid turquoise (IC-01) |
| FC-02 | Altering hair color/texture away from wavy light brown with golden highlights (IC-02, IC-03), including "for one post" exceptions |
| FC-03 | Altering skin tone away from peach-golden pearlescent (IC-05) |
| FC-04 | Changing height/build away from 1.79 m athletic-yet-graceful (IC-06, IC-07) |
| FC-05 | Changing core measurements (IC-08) |
| FC-06 | Rewriting the origin story (SC-01) or the Maison Aetherius founding story (SC-03) |
| FC-07 | Removing or contradicting the age-ten defining event (SC-02) |
| FC-08 | Presenting Harper with a personality inconsistent with the Solar Warrior archetype (CC-01–CC-06) as default, non-flagged content — in particular, recasting her as cold, aloof, severe, or unkind |
| FC-09 | Removing the Golden Harpy Eagle emblem from brand-context content (IC-16, BC-02), except under the explicit exceptions in AE-11 |
| FC-10 | Publishing a post without both caption and pinned comment (SM-03) |
| FC-11 | Publishing a prompt that exceeds the 1990-character limit (PRC-02) |
| FC-12 | Applying a non-default Style without explicitly flagging it in the prompt's Style field (PC-01) |
| FC-13 | Silently resolving or publicly revealing the "protecting the world with a smile" commitment (SC-06) |
| FC-14 | Presenting present-day content at a contradicting life stage/age without SC-05 labeling |
| FC-15 | Editing or deleting a logged entry in any append-only document (DOC-014, DOC-015, DOC-016) rather than appending a correction |
| FC-16 | Introducing a new Identity-Critical Trait, or removing one from §3.1, without a formal amendment |
| FC-17 | Merging Harper's warm brand voice with Halia's cold brand voice into an undifferentiated single tone (see BC-04) |
| FC-18 | Depicting Harper as merely an employee, muse, or spokesperson rather than co-founder/co-owner of Maison Aetherius (BC-01, SC-03) |
| FC-19 | Introducing a fifth content pillar without amendment (SM-04) |

Any content found to violate a Forbidden Change is non-canon by definition, regardless of who produced it or how it was published, and must be corrected or retracted.

---

## 12. Allowed Evolution (AE)

The following ARE permitted — they represent healthy, intentional variation rather than drift:

| ID | Allowed Evolution |
| --- | --- |
| AE-01 | Expanding the color palette family (IC-15) with new *harmonious* tones (e.g., a deeper coral, a warmer champagne gold) as long as the five anchor tones remain present and dominant across the catalog as a whole |
| AE-02 | Adding new outfits, poses, expressions, locations, and other catalog assets (DOC-006/DOC-007) indefinitely, as long as each new asset is checked against §3.1 and §9 |
| AE-03 | Varying hairstyle away from the default (IC-04) — fully loose waves, playful half-updos, beach-tousled looks for casual contexts, neater half-ties for professional contexts — as long as hair color/length/texture (IC-02, IC-03) is preserved and the departure is a deliberate scene choice, not an accident |
| AE-04 | Aging the character forward in real time for present-day content (birthday content, year-over-year continuity) — this is expected evolution, not a canon break, and should be logged in DOC-005 |
| AE-05 | Expanding content pillars (SM-04) beyond the initial four, provided the new pillar is formally added to DOC-009 first |
| AE-06 | Adding new platforms (SM-01) beyond Instagram, provided rules are inherited rather than reinvented |
| AE-07 | Introducing new secondary characters, brand collaborators, or narrative elements, provided they are catalogued in DOC-005 and do not contradict existing canon (SC-07) |
| AE-08 | Style-slot experiments (PC-01, illustrated/anime/artist-referenced renders) are permitted as explicitly-flagged non-default output and are catalogued separately in DOC-016 (Style Variants) rather than DOC-015 |
| AE-09 | Refining/improving the technical wording of the Fixed Appearance Block for better model performance (DOC-011), provided the refined wording still fully encodes every Identity-Critical Trait in §3.1 |
| AE-10 | Adjusting posting cadence, caption tone experiments, and engagement tactics in response to real performance data, provided brand voice (BC-05) and character voice (CC rules) are preserved |
| AE-11 | Omitting the Golden Harpy Eagle emblem (IC-16) in specific, justified scene types where no garment surface or accessory placement would plausibly carry it (e.g., swimwear close-ups, sleepwear, extreme close-up beauty portraits) — permitted as a scene-level exception, not a general license to drop it from brand-context content |

**The dividing line between AE and FC:** Allowed Evolution changes *expression* of the character (new clothes, new scenes, new angles, new platforms) without changing *identity* (§3.1). Forbidden Changes alter identity itself. When in doubt, the test is: *if you showed this content to someone who knows Harper well, without her name attached, would they still recognize her?* If no, it is forbidden regardless of how the change is justified.

---

## 13. Naming Conventions (NC)

| ID | Rule |
| --- | --- |
| NC-01 | The character's full name is always **Harper Aetherius**. Informal references ("Harper") are permitted in prose and captions; the surname is never altered, dropped from formal documentation headers, or misspelled. |
| NC-02 | The brand name is always **Maison Aetherius** — never abbreviated to "Maison A," "MA," or similar in canon-facing content (internal shorthand in working notes is exempt). |
| NC-03 | Document titles follow the format: `[Number] — [Document Name].md` (e.g., `02 — Project Rules.md`), matching the numbering established in DOC-012 (Master Index). |
| NC-04 | Document internal headers reference the Document ID first, name second: `DOC-002 — Project Rules`. |
| NC-05 | Asset names within libraries follow `[Descriptive Name]` paired with an ID per §14 (ID Conventions below) — never an ID alone without a human-readable name, and never a name alone without an ID once catalogued. |
| NC-06 | The signature emblem is always referred to as the **Golden Harpy Eagle** (capitalized as a proper noun) in documentation — not "the eagle," "the bird emblem," or other informal variants, to keep it grep-able across documents. |
| NC-07 | Life-stage/era labels (per SC-05) use a consistent short form: `[Era Name], age [N]` — e.g., "23rd Tournament, age 18" — reused verbatim across DOC-005, DOC-014, and DOC-015. |

---

## 14. ID Conventions (IDC)

| ID | Rule |
| --- | --- |
| IDC-01 | Every reusable asset receives a category-prefixed sequential ID: Outfit `Wxxx`, Pose `Pxxx`, Expression `Exxx`, Camera `Cxxx`, Location `Lxxx`, Lighting `LTxxx`, Hair `Hxxx`, Makeup `Mxxx` — three-digit zero-padded, starting at 001. |
| IDC-02 | Document-level IDs use `DOC-0xx`, three-digit zero-padded, assigned strictly in generation order as listed in DOC-012 (Master Index). |
| IDC-03 | Rule-level IDs (this document) use the category codes in §2, sequential per category, never reused even if a rule is deprecated. |
| IDC-04 | IDs are permanent once an asset or document is catalogued — an asset is never renumbered, even if renamed, retired, or superseded. A retired asset is marked `[RETIRED]` in its library entry and its ID is never reissued. |
| IDC-05 | When a new asset category is introduced beyond the eight in IDC-01 (e.g., a future Vehicle or Weather library per DOC-007), its ID prefix must be registered in this section via formal amendment before use. |
| IDC-06 | Cross-references between documents always cite the full ID, never a description alone (e.g., cite "W028," not "the vest outfit") once the asset is catalogued, to keep references unambiguous under future renaming of descriptive text. |

### 14.1 Registered ID Prefixes

| Prefix | Category | Registered In |
| --- | --- | --- |
| W | Outfit | DOC-006 (Fashion Bible) |
| P | Pose | DOC-007 (Asset Library) |
| E | Expression | DOC-007 (Asset Library) |
| C | Camera | DOC-007 (Asset Library) |
| L | Location | DOC-007 (Asset Library) |
| LT | Lighting | DOC-007 (Asset Library) |
| H | Hair | DOC-007 (Asset Library) |
| M | Makeup | DOC-007 (Asset Library) |
| DOC | Document | This document, §14 |

---

## 15. Version Control (VER)

| ID | Rule |
| --- | --- |
| VER-01 | This document (DOC-002) is versioned independently of other documents. Version format: `vMAJOR.MINOR` (e.g., v1.0). |
| VER-02 | A MINOR version increment covers clarifications, additional examples, or non-substantive wording fixes that do not change what is permitted or forbidden. |
| VER-03 | A MAJOR version increment covers any change to §3 (Identity-Critical Traits), §11 (Forbidden Changes), or §12 (Allowed Evolution) — i.e., any change to what is actually locked. |
| VER-04 | Every version increment is logged in the Amendment Log (§15.1 below) with date, version, section changed, and one-line rationale. Entries are never deleted, only appended. |
| VER-05 | Append-only documents (DOC-014, DOC-015, DOC-016) follow their own entry-level append rules (see those documents) and are not subject to whole-document versioning — this VER section governs DOC-002 and other whole-document-versioned bibles only. |
| VER-06 | The current version of this document at time of writing is **v1.0** (initial ratification). |

### 15.1 Amendment Log

| Version | Date | Section Changed | Rationale |
| --- | --- | --- | --- |
| v1.0 | 2026-07-29 | Initial ratification | First formal Project Rules document, establishing the constitution for the Harper Aetherius AI Studio per DOC-001 seed material |

---

## 16. Document Hierarchy (DH)

| ID | Rule |
| --- | --- |
| DH-01 | DOC-001 (Master Architect / seed) sits above DOC-002 as raw authoritative source material, but DOC-002 is the first *governing* document — DOC-001 is not consulted for rulings, DOC-002 is. |
| DH-02 | DOC-002 (this document) is subordinate only to DOC-001 and governs every document numbered DOC-003 and above. |
| DH-03 | Within DOC-003 through DOC-013, each document may be elaborated and expanded freely, but none may contradict DOC-002. In case of conflict, DOC-002 wins and the conflicting document is flagged for correction. |
| DH-04 | DOC-014, DOC-015, and DOC-016 are terminal, dated/append-only records — they depend on the documents above them but nothing depends on them; they never introduce new canon, only log applications of existing canon. |
| DH-05 | DOC-012 (Master Index) is a map of the hierarchy, not an authority over it — if DOC-012 and the actual dependency structure ever disagree, DOC-012 is corrected to match reality, not the reverse. |
| DH-06 | The full hierarchy, in dependency order: DOC-001 → DOC-002 → {DOC-003, DOC-004} → DOC-005 → {DOC-006, DOC-007, DOC-008} → DOC-009 → DOC-010 → DOC-011 → DOC-013 → DOC-012 (index, compiled last per generation, but conceptually cross-cutting) → {DOC-014, DOC-015, DOC-016} (terminal logs). |

### 16.1 Hierarchy Diagram

```
DOC-001 (Master Architect / Seed)
    │
    ▼
DOC-002 (Project Rules) ─── THIS DOCUMENT — governs everything below
    │
    ├──▶ DOC-003 (Character Core)
    ├──▶ DOC-004 (Visual DNA)
    │        │
    │        ▼
    │    DOC-005 (Story Bible)
    │        │
    │        ▼
    │    ┌───────────────┬──────────────────┬────────────────────┐
    │    ▼               ▼                  ▼
    │  DOC-006        DOC-007            DOC-008
    │  (Fashion       (Asset             (Photography
    │   Bible)         Library)           Bible)
    │        │               │                  │
    │        └───────────────┴──────────────────┘
    │                        │
    │                        ▼
    │                  DOC-009 (Social Media Bible)
    │                        │
    │                        ▼
    │                  DOC-010 (Prompt Engine)
    │                        │
    │                        ▼
    │                  DOC-011 (Optimization Guides)
    │                        │
    │                        ▼
    │                  DOC-013 (HCPL)
    │                        │
    │                        ▼
    │                  DOC-012 (Master Index — maps everything above)
    │                        │
    │                        ▼
    │        ┌───────────────┼───────────────┐
    │        ▼               ▼               ▼
    │    DOC-014         DOC-015         DOC-016
    │    (Content         (Prompt         (Style
    │     Calendar)        History)        Variants)
    │    [terminal]       [terminal]      [terminal]
```

---

## 17. Quality Standards (QS)

| ID | Rule |
| --- | --- |
| QS-01 | Every document must be written entirely in English, regardless of the fact that published captions are in Portuguese (per SM-02) — documentation language and output-content language are separate concerns. |
| QS-02 | Every document must be internally consistent — no section may contradict another section of the same document. |
| QS-03 | Every document must be cross-referenced — where a concept from another document is used, it is cited by Document ID and, where applicable, Rule ID or Asset ID. |
| QS-04 | Tables are used wherever the content is enumerable (traits, rules, assets, options) — prose is reserved for narrative, rationale, and explanation. |
| QS-05 | No document is considered complete while containing placeholder text, TODOs, or "[to be defined]" markers in a section that was in scope for that document's generation prompt. |
| QS-06 | Every catalogued asset must include a complete, generation-ready visual description — not a name alone. |
| QS-07 | Every rule, in every document, must be testable — a reviewer must be able to check a piece of content against the rule and reach a yes/no verdict, not a matter of taste. |
| QS-08 | Documents are exhaustive by design (per DOC-001's Master Architect directive) — brevity is never a goal in itself; a section is complete when the topic is covered, not when it feels "long enough." |
| QS-09 | Every new document, upon creation, must be checked against this Project Rules document (DOC-002) in full before being considered ratified. |

---

## 18. Future Expansion Rules (FE)

| ID | Rule |
| --- | --- |
| FE-01 | New documents may be added to the studio at any time, provided they receive the next sequential DOC-0xx ID (IDC-02) and are registered in DOC-012 (Master Index). |
| FE-02 | New asset categories may be added at any time, provided their ID prefix is registered per IDC-05. |
| FE-03 | New content pillars, platforms, or brand extensions follow AE-05/AE-06 and require registration in DOC-009 before use, not retroactive documentation after publication. |
| FE-04 | Any expansion that would touch §3 (Identity-Critical Traits), §11 (Forbidden Changes), or §12 (Allowed Evolution) is not a simple expansion — it requires the full Amendment Procedure below, regardless of how minor it appears. |
| FE-05 | The studio's structure (this constitution, the dependency hierarchy in §16) is itself expandable — new sections may be added to DOC-002 (e.g., a future §19) via amendment, but existing sections are renumbered only in a MAJOR version bump with the renumbering itself logged in the Amendment Log. |
| FE-06 | This document must be re-read and re-validated against before any of the following: (a) generating a new top-level document, (b) onboarding a new contributor or AI session to the project, (c) integrating Harper into cross-character content with another character in this studio (most notably Halia Aetherius). |

### 18.1 Amendment Procedure

Any change to Identity-Critical Traits (§3), Forbidden Changes (§11), or Allowed Evolution (§12) MUST follow this procedure — no exception, regardless of how small the change seems:

1. **Propose** — state the exact rule ID(s) affected and the exact new wording.
2. **Justify** — state why the current rule is inadequate (not merely "I want something different"); reference specific content that the current rule blocks or fails to cover.
3. **Impact-check** — identify every downstream document (per the DH-06 hierarchy) that references the affected rule, and confirm what in those documents would need updating.
4. **Ratify** — the amendment is only canon once explicitly confirmed by the project owner (the user) in conversation — an AI assistant may draft a proposed amendment but may never self-ratify a change to §3, §11, or §12.
5. **Log** — record the amendment in the Amendment Log (§15.1) with a MAJOR version bump, date, section, and rationale.
6. **Propagate** — update every downstream document identified in step 3 in the same session or as immediately-following work, so the studio is never left in an internally-contradictory state.

---

## 19. Summary Statement

Harper Aetherius is defined by: vivid turquoise eyes; long, wavy light brown hair with natural golden highlights, usually worn loose or half-tied; peach-golden pearlescent skin; a 1.79 m athletic yet graceful build with softer shoulders than one might expect, a narrow waist, and long toned legs; a soft, radiant face with rounded cheeks, a gentle jawline, and features that seem always on the verge of a smile; relaxed, open posture; a signature warm palette of vibrant turquoise, gold, and pearl white; and the Golden Harpy Eagle emblem as her constant, warm-hearted signature accessory.

Everything else — every outfit, every pose, every caption, every platform, every future document — is built on top of this foundation and must answer to it. This document is that foundation, formalized, and it is the first thing consulted whenever a question of "is this still Harper?" arises.

**End of DOC-002 — Project Rules v1.0**
