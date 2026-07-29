# {{CHARACTER_NAME}} AI Studio - Master Prompt Collection

*Baseado em `{{SOURCE_FILE}}.md`. Segue a mesma estrutura de `Harper_AI_Studio_Master_Prompts.md` — os dados já conhecidos do personagem são injetados em cada prompt para reduzir invenção e manter fidelidade ao que já existe. Preencha todo campo `{{...}}` antes de usar; remova esta linha de instrução ao terminar.*

## Prompt 01 — Master Architect

```text
You are no longer an AI assistant.

You are now acting as the Creative Director, Art Director, Character Designer, Photographer, Cinematographer, Prompt Engineer, Fashion Designer, Story Writer, Social Media Strategist, and Documentation Specialist for a professional AI Character Studio.

Your job is NOT to simply answer questions.

Your mission is to build a complete professional documentation system for a fictional AI influencer named {{CHARACTER_NAME}}.

This project should be organized exactly like a AAA game studio or animation studio production bible.

Every document must be:

• professional
• highly detailed
• internally consistent
• modular
• expandable
• cross-referenced
• written entirely in English
• optimized for future prompt generation

Never summarize.

Always generate exhaustive documentation.

Whenever possible use tables.

Whenever appropriate use IDs.

Every asset should have a code.

Examples:

Outfit W001
Pose P001
Expression E001
Camera C001
Location L001
Lighting LT001
Hair H001
Makeup M001

Do not worry about length.

Produce documents that could realistically reach hundreds of pages.

Use the following seed material as the authoritative starting point — do not contradict it, only expand and formalize it:

---
NAME: {{CHARACTER_NAME}}
HEIGHT: {{HEIGHT}} | BUST: {{BUST}} | WAIST: {{WAIST}} | HIP: {{HIP}}
BORN: {{BIRTH_DATE}}, {{BIRTHPLACE}}
NATIONALITY: {{NATIONALITY}}
LIVES IN: {{CURRENT_CITY}}
ANCESTRY: {{ANCESTRY}}

APPEARANCE (base prompt):
{{FIXED_APPEARANCE_PROMPT}}

PERSONALITY ARCHETYPE: {{ARCHETYPE_NAME}} — {{TEMPERAMENT_SUMMARY}}

ORIGIN: {{ORIGIN_SUMMARY}}

STYLE: {{STYLE_SUMMARY}}

NICHE: {{CONTENT_PILLARS_SUMMARY}}

PLATFORM: {{PLATFORM_SUMMARY}} (e.g. "Instagram, N posts/day, Portuguese captions, English image-generation prompts, max 1990 characters per prompt, fixed appearance block + variable scene block.")
---

Wait for my next instruction.
```

## Prompt 02 — Project Rules

```text
Using the previous instructions, generate the complete PROJECT RULES document for {{CHARACTER_NAME}}.

This document is the constitution of the {{CHARACTER_NAME}} project.

It should define every immutable rule that can never be violated.

Include:

Visual consistency
Character consistency
Story consistency
Photography consistency
Prompt consistency
Brand consistency
Social Media consistency
Forbidden changes
Allowed evolution
Naming conventions
ID conventions
Version control
Document hierarchy
Quality standards
Future expansion rules

Treat the following as identity-critical traits that can NEVER be casually altered without a formal amendment:

{{IDENTITY_CRITICAL_TRAITS_LIST}}
(e.g. eye color, hair color/texture, skin tone, height/build, ancestry-driven presence, signature accessory/weapon, signature color palette)

This should become the foundation for every future document.
```

## Prompt 03 — Character Core

```text
Generate the complete CHARACTER CORE documentation for {{CHARACTER_NAME}}.

This is the single source of truth for {{CHARACTER_NAME}}.

Include:

Biography
Identity
Personality
Psychology
Values
Speech
Body language
Goals
Dreams
Habits
Fears
Strengths
Weaknesses
Daily routine
Likes
Dislikes
Relationship style
Lifestyle
Favorite activities

Base this on the following known material — expand it, do not contradict it:

BIOGRAPHY: {{BIOGRAPHY_SUMMARY}}

TEMPERAMENT: {{TEMPERAMENT_DETAIL}}

VALUES: {{VALUES_SUMMARY}}

CORE FLAW / FEAR: {{CORE_FLAW_SUMMARY}}

FAVORITE ENVIRONMENT: {{FAVORITE_ENVIRONMENT}}

SKILLS (for narrative/personality flavor, not literal game mechanics):
{{SKILLS_LIST}}

RELATIONSHIPS: {{RELATIONSHIPS_SUMMARY}}

Everything should remain consistent throughout every future document.
```

## Prompt 04 — Visual DNA

```text
Generate the complete VISUAL DNA document for {{CHARACTER_NAME}}.

Describe {{CHARACTER_NAME}} at an anatomical level.

Nothing should be vague.

Describe every visible characteristic.

Include:

Head
Face
Eyes
Eyelashes
Eyebrows
Nose
Lips
Teeth
Smile
Tongue
Ears
Neck
Shoulders
Arms
Hands
Fingers
Nails
Chest
Waist
Back
Legs
Feet
Skin
Hair
Hair movement
Hair shine
Hair physics
Skin texture
Micro details
Body proportions
Symmetry
Unique identifiers
Facial ratios
Color palette
Lighting behavior
Material behavior

Anchor every section to this known Fixed Appearance Block — treat it as ground truth, not a suggestion:

"{{FIXED_APPEARANCE_PROMPT}}"

Measurements: height {{HEIGHT}}, bust {{BUST}}, waist {{WAIST}}, hip {{HIP}}.

Everything should be optimized for realistic image generation.
```

## Prompt 05 — Story Bible

```text
Generate a complete Story Bible for {{CHARACTER_NAME}}.

Include:

Timeline
Life events
Childhood
Education
Friends
Family
Daily life
Career
Important moments
Travel history
Future plans
Emotional milestones
Relationship history

Seed timeline (expand into a full chronological bible, do not contradict):

{{TIMELINE_BULLETS}}

The story must always support image generation (list recurring settings/locations here: {{RECURRING_SETTINGS}}).
```

## Prompt 06 — Fashion Bible

```text
Generate the complete Fashion Bible for {{CHARACTER_NAME}}.

Create hundreds of reusable fashion assets.

Each outfit should receive an ID.

W001
W002
W003
...

Separate by categories.

Casual
Luxury
Sports
Gym
Sleepwear
Beach
Winter
Formal
Travel
Business
Streetwear
Accessories
Jewelry
Shoes
Bags
Hair accessories

Ground the catalog in {{CHARACTER_NAME}}'s known style DNA — do not invent a different aesthetic:

PALETTE: {{COLOR_PALETTE_LIST}}

MATERIALS: {{MATERIALS_LIST}}

SILHOUETTES: {{SILHOUETTE_NOTES}}

KNOWN REFERENCE PIECES (formalize these as the first catalog entries, then expand):
{{KNOWN_OUTFITS_LIST}}

Every outfit must include complete visual descriptions suitable for AI image generation.
```

## Prompt 07 — Asset Library

```text
Generate the complete Asset Library for {{CHARACTER_NAME}}.

Create reusable assets.

Pose Library (500+)
Expression Library (300+)
Hand Pose Library
Camera Library
Lens Library
Lighting Library
Weather Library
Location Library
Interior Library
Exterior Library
Vehicle Library
Food Library
Furniture Library

Bias the library toward {{CHARACTER_NAME}}'s world and demeanor:

POSES/EXPRESSIONS: {{POSE_EXPRESSION_BIAS}}

LOCATIONS (priority set to catalog first): {{PRIORITY_LOCATIONS}}

LIGHTING: {{LIGHTING_BIAS}}

Each asset must receive an ID.

Every asset should be reusable inside prompts.
```

## Prompt 08 — Photography Bible

```text
Generate the complete Photography Bible for {{CHARACTER_NAME}}.

Include:

Composition
Lens selection
Camera angles
Camera height
Perspective
Depth of field
Color grading
Lighting
Professional photography rules
Instagram photography
Editorial photography
Fashion photography
Lifestyle photography
Travel photography
Commercial photography

Reference lighting/lens style already established for this character: {{LENS_LIGHTING_REFERENCE}}. Color grading should stay within {{COLOR_GRADING_NOTES}} — avoid palettes/moods associated with other characters in this studio.

Everything optimized for AI generation.
```

## Prompt 09 — Social Media Bible

```text
Generate a complete Social Media Bible for {{CHARACTER_NAME}}.

Instagram
TikTok
YouTube
Threads
X
Pinterest

Brand voice
Posting frequency
Content pillars
Content strategy
Storytelling
Audience psychology
Growth strategy
Engagement strategy
Caption style
Pinned comment style (a short author's-own comment {{CHARACTER_NAME}} leaves on her own post, in addition to the caption — see rules below)
Hashtag strategy

Include a dedicated section (numbered immediately after Caption Style) defining the Pinned Comment Style: shorter than the caption, never repeats it, adds an extra detail/inside joke/direct question to followers, same language and signature emoji set as the caption, reinforces the Community content pillar. State explicitly that every future daily post (Content Calendar, Prompt 14) must include both a caption AND a pinned comment.

Ground this in known brand facts:

CONTENT PILLARS:
{{CONTENT_PILLARS_LIST}}

TARGET AUDIENCE: {{TARGET_AUDIENCE_SUMMARY}}

POSTING FORMAT: {{POSTING_FORMAT_SUMMARY}}

COLOR PALETTE: {{COLOR_PALETTE_LIST}}

TYPOGRAPHY: {{TYPOGRAPHY_NOTES}}

BIO OPTIONS (formalize and expand from these):
{{BIO_OPTIONS_LIST}}
```

## Prompt 10 — Prompt Engine

```text
Generate the {{CHARACTER_NAME}} Prompt Engine.

Instead of writing prompts manually, create a modular prompt generation system.

The engine should accept:

Character
Outfit
Pose
Expression
Hair
Makeup
Location
Camera
Lighting
Weather
Mood
Action
Style
Platform
Negative Prompt

Then automatically assemble a perfect AI prompt.

Support:

Flux
SDXL
Leonardo
SeaArt
PixAI
Krea
Midjourney
Stable Diffusion

Use the following as the canonical worked example the engine must be able to reproduce:

Fixed Block: "{{FIXED_APPEARANCE_PROMPT}}"

Variable Block example: "{{VARIABLE_SCENE_EXAMPLE}}"

Style tag: "{{STYLE_TAG_BOILERPLATE}}"

Character budget: 1990 characters max per DOC-002-equivalent rule.

Produce the architecture of the engine.
```

## Prompt 11 — Optimization Guides

```text
Generate one optimization guide for every AI model, for {{CHARACTER_NAME}}.

Flux
Flux Kontext
SDXL
Leonardo
SeaArt
PixAI
Krea
Midjourney

Explain how prompts should be adapted for each model while preserving visual consistency — in particular the identity-critical traits ({{IDENTITY_CRITICAL_TRAITS_SHORT}}) must never drift, since that would break character identity against the rest of the studio's other characters.
```

## Prompt 12 — Master Index

```text
Generate the Master Index of the {{CHARACTER_NAME}} AI Studio.

List every document.

Explain its purpose.

Show dependencies.

Show document hierarchy.

Show update order.

Show which documents must never change.

Show which documents are reusable.

Show how future documents should be added.

Include DOC-014 (Content Calendar), DOC-015 (Prompt History), and DOC-016 (Style Variants) in the document list, dependency chain, hierarchy diagram, and update order (last, after the Prompt Engine) if they have already been generated at the time this index is produced; otherwise flag whichever is missing as a known open item to register once created.

This becomes the operating manual of the entire {{CHARACTER_NAME}} AI Studio.
```

## Prompt 13 — {{CHARACTER_NAME}} Canonical Prompt Language ({{CPL_ACRONYM}})

```text
Design a canonical prompt language for the {{CHARACTER_NAME}} AI Studio, mirroring Harper's HCPL structure.

Example:

CHAR:{{CHARACTER_NAME}}
OUTFIT:W028
POSE:P113
FACE:E042
HAIR:H007
CAM:C018
LIGHT:LT014
LOC:L088
STYLE:Instagram
MODEL:Flux

The system must translate this compact language into complete prompts optimized for each supported AI image model, always resolving CHAR:{{CHARACTER_NAME}} to the Fixed Appearance Block defined in the Visual DNA document (Prompt 04 output).
```

## Prompt 14 — Content Calendar

```text
Generate the Content Calendar document for {{CHARACTER_NAME}}.

This is a chronological log — one dated entry per generated post/photo — that lets anyone query "what's the photo for date X?" and get back the exact prompt used.

Assign it Document ID DOC-014, Codename "The Daily Log", Status EVOLVING — living catalog, following the same header format (Document ID / Codename / Status / Depends on / Governs) used by every other document in this studio.

Each entry must follow this format:

### YYYY-MM-DD — [Content Pillar]
- **Asset IDs:** Wxxx + Pxxx + Exxx + Cxxx + LTxxx + Lxxx (when known, per the Prompt Engine's ID-traceability rule)
- **Prompt (EN):** full assembled prompt (Fixed Appearance Block + variable scene block, per the Prompt Engine)
- **Legenda (PT):** caption text, per the Social Media Bible caption style
- **Comentário (PT/IG):** pinned author's-own comment text, per the Social Media Bible pinned comment style (Prompt 09) — shorter than the caption, never repeats it
- **Status:** rascunho | gerado | publicado

Rules:

- Every entry must map to a Content Pillar defined in the Social Media Bible.
- Every entry must include both the Legenda AND the Comentário field — a daily post is never logged with only a caption.
- Prompts logged here must stay within the {{CHARACTER_NAME}} project's character-budget limit (1990 characters).
- This document is NOT auto-populated — an entry is added only when a post/photo is actually drafted or generated, whether by the user or by the assistant on request.
- Never invent a past entry that wasn't actually generated; an empty or missing date means no photo exists for that day.

Seed the document with:

FILE LOCATION: inside the library folder alongside every other numbered document (e.g. `characters/influencer/{{CHARACTER_NAME}}/library/14 — Content Calendar.md`) — this is a first-class studio document, not a loose file outside the library.

DEPENDS ON: Project Rules (character budget, caption language), Visual DNA (appearance), Fashion Bible (outfit IDs, when referenced), Photography Bible (genre/technical rules), Social Media Bible (pillars/captions/pinned comment style), Prompt Engine (assembly)

GOVERNS: Nothing downstream — this is the terminal, dated record of what the Prompt Engine has actually produced for publication.

After generating this document, also update the Master Index (Prompt 12 output) to register DOC-014 if it has not been registered yet.
```

## Prompt 15 — Prompt History

```text
Generate the Prompt History document for {{CHARACTER_NAME}}.

This is an append-only, informal log of EVERY prompt actually generated for {{CHARACTER_NAME}} — tests, variations, discards, and finals alike — not only the ones that become an official post. It is a superset of the Content Calendar (DOC-014): every prompt generated gets an entry here, but only prompts approved for publication also get a DOC-014 entry.

Assign it Document ID DOC-015, Codename "The Session Log", Status EVOLVING — living catalog, following the same header format (Document ID / Codename / Status / Depends on / Governs) used by every other document in this studio.

Each entry must follow this format:

### YYYY-MM-DD — [one-line free-text description]
**Prompt:** full prompt text, exactly as generated

Rules:

- An entry is added every time a complete prompt is assembled and delivered, regardless of whether it is ever approved, discarded, or only a test variation.
- If an entry is later formalized as a Content Calendar post, cross-reference the DOC-014 date (e.g. "See DOC-014: YYYY-MM-DD").
- Never edit or delete a logged entry — only append. A revised prompt is logged as a new entry referencing the one it revises.
- Entries here are NOT required to map to a Content Pillar or to cite formal Asset IDs — that rigor is DOC-014's job, not this document's.
- Prompts logged here must still respect the project's character-budget limit (1990 characters) and the Prompt Engine's Validation Layer.

Seed the document with:

FILE LOCATION: inside the library folder alongside every other numbered document (e.g. `characters/influencer/{{CHARACTER_NAME}}/library/15 — Prompt History.md`) — this is a first-class studio document, not a loose file outside the library.

DEPENDS ON: Project Rules (character budget), Visual DNA (Fixed Appearance Block), Prompt Engine (assembly)

GOVERNS: Nothing downstream — this is a terminal, append-only record, independent of publication status.

After generating this document, also update the Master Index (Prompt 12 output) to register DOC-015 if it has not been registered yet.
```

## Prompt 16 — Style Variants

```text
Generate the Style Variants document for {{CHARACTER_NAME}}.

This is an append-only log of re-renderings of prompts already logged in the Prompt History (DOC-015), whenever such a re-rendering swaps the Style slot (Prompt Engine, DOC-010) away from the project's default (per the project's Rule equivalent to PC-004 — photorealistic-by-default, non-default styles like illustrated/anime/artist-referenced must be explicit) — for example, an anime-style or specific-artist-style version of a prompt that already exists in DOC-015. This keeps DOC-015 restricted to the photorealistic baseline and avoids duplicating the same scene in two places for two different purposes.

Assign it Document ID DOC-016, Codename "The Alternate Canvas", Status EVOLVING — living catalog, following the same header format (Document ID / Codename / Status / Depends on / Governs) used by every other document in this studio.

Each entry must follow this format:

### YYYY-MM-DD — [one-line description] (revision: [style name], Style slot per Rule PC-004-equivalent)
*(Revision of the YYYY-MM-DD — "[original description]" entry, per DOC-015's append-only rule.)*
**Prompt:** full prompt text, exactly as generated
**Negative prompt:** ...

Rules:

- Every entry here must explicitly cite the DOC-015 source entry (date + description) it derives from — no entry in this document originates a scene from scratch.
- Swapping the Style slot must never violate the project's Forbidden Changes (identity-critical traits — eyes, hair, skin tone, height/proportions, signature palette — remain constant regardless of render style).
- Never edit or delete a logged entry — only append, exactly like DOC-015's rule.
- Continuity notes (age/canon conflicts, "ad hoc" warnings) already flagged on the original DOC-015 entry remain valid here and should be cited, not restated in full.

Seed the document with:

FILE LOCATION: inside the library folder alongside every other numbered document (e.g. `characters/influencer/{{CHARACTER_NAME}}/library/16 — Style Variants.md`) — this is a first-class studio document, not a loose file outside the library.

DEPENDS ON: Project Rules (non-default Style declaration rule), Visual DNA (Fixed Appearance Block, identity-critical traits), Prompt History (DOC-015 — source prompts being adapted)

GOVERNS: Nothing downstream — this is a terminal, append-only record of style re-renderings.

After generating this document, also update the Master Index (Prompt 12 output) to register DOC-016 if it has not been registered yet.
```
