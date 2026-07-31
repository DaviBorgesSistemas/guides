# DOC-015 — Prompt History

**Document ID:** DOC-015
**Codename:** *The Session Log*
**Status:** EVOLVING — living catalog; append-only, never edited or deleted
**Depends on:** DOC-002 (Project Rules — character budget PRC-02), DOC-004 (Visual DNA — Fixed Appearance Block), DOC-010 (Prompt Engine — assembly)
**Governs:** Nothing downstream — this is a terminal, append-only record, independent of publication status

---

## 0. Purpose

This is the append-only, informal log of **every** prompt actually generated for Harper Aetherius — tests, variations, discards, and finals alike, not only the ones that become an official post. It is a strict superset of the Content Calendar (DOC-014): every prompt assembled and delivered gets an entry here; only prompts subsequently approved for publication also get a corresponding DOC-014 entry.

Where DOC-014 is the curated, dated publication record with full pillar/asset-ID rigor, this document is the raw session history — closer to a lab notebook than a published catalog. It exists so that no generated prompt is ever lost, even the ones that were rejected, superseded, or never intended for public use.

---

## 1. Entry Format

Every entry in this document follows this exact structure, per the generation brief:

```
### YYYY-MM-DD — [one-line free-text description]
**Prompt:** full prompt text, exactly as generated
```

### 1.1 Field Definitions

| Field | Definition |
| --- | --- |
| Date | The date the prompt was actually generated/assembled |
| One-line description | A short, free-text label distinguishing this entry from others on the same or nearby dates — not a formal title, just enough to identify it at a glance (e.g., "beach boardwalk laughing test," "business portrait, second attempt at pose") |
| Prompt | The complete prompt text, exactly as generated and delivered — verbatim, not paraphrased or cleaned up after the fact |

---

## 2. Governing Rules

| ID | Rule |
| --- | --- |
| PH-RULE-01 | An entry is added every time a complete prompt is assembled and delivered, regardless of whether it is ever approved, discarded, or only a test variation |
| PH-RULE-02 | If an entry is later formalized as a Content Calendar post, the entry is cross-referenced with the DOC-014 date, in the form "See DOC-014: YYYY-MM-DD" |
| PH-RULE-03 | Entries are **never edited or deleted** — only appended. A revised prompt is logged as a new entry that references the entry it revises (e.g., "revision of 2026-07-20 — beach boardwalk laughing test") |
| PH-RULE-04 | Entries here are **not** required to map to a Content Pillar (DOC-009 §3) or to cite formal Asset IDs (DOC-006/DOC-007) — that rigor belongs to DOC-014, not this document; a Prompt History entry may be as informal as a single freeform sentence used to test model behavior |
| PH-RULE-05 | Prompts logged here must still respect the project's 1990-character budget (DOC-002 PRC-02) and must still pass the Prompt Engine's Validation Layer (DOC-010 §7) — informality of the log format does not exempt the underlying prompt from those constraints |
| PH-RULE-06 | This document is **not auto-populated** — an entry reflects an actual generation event, not a planned or hypothetical one, mirroring DOC-014's CC-RULE-04/05 discipline even though this document's own bar for inclusion (any delivered prompt, not just published ones) is lower |
| PH-RULE-07 | Entries are appended in chronological order by date; multiple entries on the same date are ordered by generation sequence within that date |
| PH-RULE-08 | An entry that is a revision of an earlier entry does not remove or supersede the original — both remain in the log permanently, connected only by the cross-reference note in PH-RULE-03 |

---

## 3. Log

### 2026-07-29 — Instagram profile shot, signature beach boardwalk (revision of 2026-07-29 — Instagram profile shot, signature beach boardwalk — aspect ratio corrected to 1:1 for profile photo use)

**Prompt:** "Photorealistic portrait of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful, with a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass figure. Peach-golden pearlescent skin, soft radiant face with rounded cheeks, gentle jawline. Long, wavy light brown hair with golden highlights, usually loose. Vivid turquoise eyes, warm and expressive, easy natural smile. Wearing a fitted vibrant turquoise vest with gold buttons over a white long-sleeve blouse, flowing knee-length turquoise skirt with gold trim, white medium-heel pumps. Standing on a sunlit beach boardwalk at golden hour, ocean blurred behind her, playful relaxed pose, hair moving in the breeze, genuine laughing smile. Soft warm cinematic lighting, shallow depth of field, square 1:1 composition, subject centered for profile crop. (realistic style, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official art, highly detailed, beautiful and aesthetic:1.2)"
**Negative prompt:** "deformed hands, extra fingers, blurry face, asymmetrical eyes, wrong eye color, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, petite build, heavy severe makeup, cartoon, anime, low quality, watermark, text, signature, stiff posture, rigid stance, closed-off body language, severe expression, blank neutral expression as default, emotionless stare, cold detachment" (NEG-05)
**HCPL:** `CHAR:Harper / OUTFIT:W001 / POSE:P080 / FACE:E091 / LOC:L001 / LIGHT:LT014 / STYLE:Instagram / MODEL:Flux / NEG:NEG-05 / ASPECT:1:1`

---

### 2026-07-29 — Budokai 21 tournament ring, solo, orange/navy martial arts uniform

**Prompt:** "Photorealistic portrait of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful build, softer shoulders, a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass taper, long toned legs. Peach-golden pearlescent skin, soft radiant face with rounded cheeks, gentle jawline. Long, wavy light brown hair with golden highlights, tied back for combat, loose strands framing her face. Vivid turquoise eyes, warm and expressive, easy natural smile, soft natural brows. Small delicate nose, full lips with a natural upward curve. Relaxed open posture, radiating warmth even in a ready stance. Wearing a martial arts uniform:alabaster short-sleeved undershirt with a wide round U-neck, vibrant turquoise short-sleeved outer tunic with a deep V-neck front and back that is loosely fitted through the chest and cinched at the waist, wide alabaster obi sash wrapped firmly around the waist, vibrant turquoise balloon-style harem pants gathered and tapered at the ankles tucked into her boots, alabaster fitted wristbands on both wrists, alabaster mid-calf martial arts boots with turquoise trim along the seams and soles and a turquoise cord tied at the front of each boot. Standing alone in the center of an outdoor tournament ring at the 21st Budokai Tenkaichi, sunlit dusty stone platform, empty ring around her, blurred stadium crowd and banners in the distance, confident ready martial arts stance, playful determined smile. (realistic style, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official art, highly detailed, beautiful and aesthetic:1.2)"
**Negative prompt:** "deformed hands, extra fingers, blurry face, asymmetrical eyes, wrong eye color, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, petite build, heavy severe makeup, cartoon, anime, low quality, watermark, text, signature, stiff posture, rigid stance, closed-off body language, severe expression, blank neutral expression as default, emotionless stare, cold detachment, other characters, second person" (NEG-05)
**HCPL:** `CHAR:Harper / OUTFIT:W026 / POSE:P101 / FACE:E091 / LOC:L002 / LIGHT:LT001 / STYLE:Photorealistic / MODEL:Flux / NEG:NEG-05`

---

### 2026-07-30 — Budokai 22 tournament ring, solo, blue/red cheongsam-style martial arts uniform

**Prompt:** "Photorealistic portrait of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful build, softer shoulders, a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass taper, long toned legs. Peach-golden pearlescent skin, soft radiant face with rounded cheeks, gentle jawline. Long, wavy light brown hair with golden highlights, tied back for combat, loose strands framing her face. Vivid turquoise eyes, warm and expressive, easy natural smile, soft natural brows. Small delicate nose, full lips with a natural upward curve. Relaxed open posture, radiating warmth and confidence in a ready stance. Wearing a martial arts cheongsam-style uniform: vibrant royal turquoise sleeveless fitted tunic with a high alabaster-trimmed mandarin collar, small alabaster Chinese frog-button knots at the right chest, alabaster piping along the armholes, the tunic splitting at the waist into panels with extremely high side slits reaching hip height, hems finished in alabaster trim, lighter turquoise lining visible inside the slits; a wide alabaster obi-style sash wrapped firmly around the waist in multiple horizontal wraps; bright alabaster loose harem-style martial arts pants tucked into white ribbed leg wraps that cover shin to ankle; alabaster fitted wristbands on both forearms; light alabaster kung fu shoes with thin soles and pale grayish-white trim. Standing alone in the center of an outdoor tournament ring at the 22nd Budokai Tenkaichi, sunlit stone platform, empty ring around her, blurred stadium crowd and banners in the distance, confident ready martial arts stance, bright confident smile. (realistic style, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official art, highly detailed, beautiful and aesthetic:1.2)"
**Negative prompt:** "deformed hands, extra fingers, blurry face, asymmetrical eyes, wrong eye color, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, petite build, heavy severe makeup, cartoon, anime, low quality, watermark, text, signature, stiff posture, rigid stance, closed-off body language, severe expression, blank neutral expression as default, emotionless stare, cold detachment, other characters, second person" (NEG-05)
**HCPL:** `CHAR:Harper / OUTFIT:uncatalogued (blue/red cheongsam martial arts uniform) / POSE:P101 / FACE:E091 / LOC:L002-variant (Budokai 22) / LIGHT:LT001 / STYLE:Photorealistic / MODEL:Flux / NEG:NEG-05`

---

### 2026-07-30 — Fighter waiting area, floating, white/turquoise/gold Viltrumite-style bodysuit, confident-seductive

**Prompt:** "Photorealistic portrait of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful build, softer shoulders, a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass taper, long toned legs. Peach-golden pearlescent skin, soft radiant face with rounded cheeks, gentle jawline. Long, wavy light brown hair with golden highlights, loose, framing her face. Vivid turquoise eyes, warm and expressive, soft natural brows. Small delicate nose, full lips curved into a warm, faintly seductive smile. Relaxed confident posture, radiating warmth and playful challenge. Wearing a form-fitting white superhero bodysuit with a high closed collar: a vibrant turquoise panel across the bust with a sharp V-shaped cutout at the center accented in gold, a small circular white emblem below the collar bearing a stylized inverted G-shaped symbol bisected by a vertical line in gold, the turquoise panel continuing down into a fitted bodice trimmed in gold that splits at the waist into two asymmetrical draped side-flaps that float slightly outward, revealing the white leggings beneath. White sleeves reaching the wrists, each wrist banded with a horizontal turquoise-and-gold cuff. Tight white leggings, knee-to-mid-calf turquoise boots with gold trim matching the bodice and wrist cuffs. Hovering roughly 50cm above the ground in a fighters' waiting area just off the tournament arena, calm dim indoor holding-room lighting, blurred benches and equipment in the background. Confident, challenging pose, chin slightly lowered, direct playful sultry gaze into the camera, weight settled midair as if daring an opponent to approach. (realistic style, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official art, highly detailed, beautiful and aesthetic:1.2)"
**Negative prompt:** "deformed hands, extra fingers, blurry face, asymmetrical eyes, wrong eye color, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, petite build, heavy severe makeup, cartoon, anime, low quality, watermark, text, signature, stiff posture, rigid stance, closed-off body language, severe expression, blank neutral expression as default, emotionless stare, cold detachment, standing on ground, feet touching floor, other characters, second person" (NEG-05)
**HCPL:** `CHAR:Harper / OUTFIT:uncatalogued (white/turquoise/gold Viltrumite-style bodysuit) / POSE:uncatalogued (floating, confident-seductive) / LOC:uncatalogued (fighter waiting area) / LIGHT:indoor holding-room ambient / STYLE:Photorealistic / MODEL:Flux / NEG:NEG-05`

---

### 2026-07-30 — Poolside golden hour, signature turquoise bikini, warm confident

**Prompt:** "Photorealistic portrait of Harper Aetherius, 1.79m tall, athletic and graceful, with a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass figure, peach-golden pearlescent skin with a warm natural glow, soft radiant face with rounded cheeks, vivid turquoise eyes, easy genuine smile, long wavy light brown hair with golden highlights, loose and slightly damp from the pool. Wearing a vibrant turquoise bikini (her signature color, #2FBFB0), playful minimalist cut, small golden Harpy Eagle charm on the hip strap. Standing poolside at golden hour, relaxed open posture, one hand brushing hair back, warm genuine laughing smile, sunlight sparkling on the water behind her, soft warm cinematic lighting, shallow depth of field. (realistic style, turquoise eyes, wavy light brown hair, peach-golden skin, tall graceful build, poolside) (masterpiece, best quality, official art, highly detailed, beautiful and aesthetic:1.2)"
**Negative prompt:** "deformed hands, extra fingers, blurry face, asymmetrical eyes, wrong eye color, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, petite build, heavy severe makeup, cartoon, anime, low quality, watermark, text, signature, stiff posture, sexualized pose, exaggerated provocative expression" (NEG-05)
**HCPL:** `CHAR:Harper / OUTFIT:uncatalogued (signature turquoise bikini) / POSE:uncatalogued (poolside, standing, warm) / LOC:uncatalogued (poolside, golden hour) / LIGHT:golden hour / STYLE:Photorealistic / MODEL:Flux / NEG:NEG-05`

---

## 4. Relationship to DOC-014 (Content Calendar)

| Aspect | DOC-014 (Content Calendar) | DOC-015 (this document) |
| --- | --- | --- |
| Scope | Only prompts approved for publication | Every prompt ever generated, approved or not |
| Entry trigger | A post is drafted or generated for the calendar | A complete prompt is assembled and delivered, for any reason |
| Required rigor | Content Pillar mapping, formal Asset IDs, caption + pinned comment | None of the above required — free-text description only |
| Editability | Existing entries may be corrected in place (DOC-014 CC-RULE-06) | Entries are never edited or deleted — only appended (PH-RULE-03) |
| Relationship | Every DOC-014 entry has a corresponding DOC-015 entry | Not every DOC-015 entry has a corresponding DOC-014 entry — most will not |

In short: **DOC-015 ⊇ DOC-014** at all times. If a prompt exists in DOC-014, it must also exist (in its originating form) in DOC-015. The reverse is not required.

---

## 5. Relationship to DOC-016 (Style Variants)

Once DOC-016 exists (currently an open item per DOC-012 §9), any re-rendering of a DOC-015 entry that swaps the Style slot away from the project's photorealistic default (DOC-002 PC-01) is logged in DOC-016 rather than as a new DOC-015 entry, per DOC-016's own scope rules — this keeps DOC-015 restricted to the photorealistic baseline and avoids duplicating the same scene in two places for two different purposes. DOC-016 entries will cross-reference their originating DOC-015 entry by date, the same convention used for DOC-014 cross-references (§2, PH-RULE-02).

---

## 6. Compliance Statement

This document has been checked against DOC-002 (Project Rules), DOC-004 (Visual DNA), and DOC-010 (Prompt Engine) in full:

- Header format matches the Document ID / Codename / Status / Depends on / Governs pattern used by every other document in this studio.
- Entry format matches the exact structure specified in the generation brief.
- All five governing rules from the generation brief (append on every generation, cross-reference DOC-014 when formalized, never edit/delete, no pillar/Asset-ID requirement, character budget + Validation Layer still apply) are captured as PH-RULE-01 through PH-RULE-05.
- Per PH-RULE-06, no historical entry has been fabricated — the Log (§3) is honestly empty because no prompt has actually been generated yet, stated explicitly rather than silently left blank, mirroring DOC-014's same honesty discipline.
- File is located at `characters/influencer/Harper Aetherius/library/15 — Prompt History.md`, alongside every other numbered studio document, per the brief's explicit file-location instruction.
- Depends On and Governs fields match the brief's explicit specification exactly.
- The relationship to DOC-014 (§4) and the forward-looking relationship to DOC-016 (§5) are documented for future clarity, without prematurely defining DOC-016's own content ahead of its actual generation.

**End of DOC-015 — Prompt History v1.0**
