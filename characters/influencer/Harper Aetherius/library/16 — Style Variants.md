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

### 2026-07-30 — Instagram profile shot, beach boardwalk, Akira Toriyama interpretation (revision: Akira Toriyama manga/anime style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-29 — "Instagram profile shot, signature beach boardwalk" entry, per DOC-015's append-only rule.)*
**Prompt:** "Akira Toriyama style illustration of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful, with a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass figure. Peach-golden pearlescent skin, soft radiant face with rounded cheeks, gentle jawline, large expressive vivid turquoise eyes with clean bold linework, easy natural smile. Long, wavy light brown hair with golden highlights, loose, dynamic flowing linework. Wearing a fitted vibrant turquoise vest with gold buttons over a white long-sleeve blouse, flowing knee-length turquoise skirt with gold trim, white medium-heel pumps. Standing on a sunlit beach boardwalk at golden hour, ocean rendered in flat stylized color blurred behind her, playful relaxed pose, hair moving in the breeze, genuine laughing smile, square 1:1 composition, subject centered for profile crop. (Akira Toriyama style, Dragon Ball anime aesthetic, clean bold linework, cel-shaded, vibrant flat colors, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, western comic style, heavy crosshatching, muted desaturated colors, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, deformed hands, extra fingers, low quality, watermark, text, signature"

### 2026-07-30 — Budokai 21 tournament ring, orange/navy uniform, Akira Toriyama interpretation (revision: Akira Toriyama manga/anime style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-29 — "Budokai 21 tournament ring, solo, orange/navy martial arts uniform" entry, per DOC-015's append-only rule.)*
**Prompt:** "Akira Toriyama style illustration of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful build, softer shoulders, a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass taper, long toned legs. Peach-golden pearlescent skin, soft radiant face with rounded cheeks, gentle jawline, large expressive vivid turquoise eyes with bold clean linework, soft natural brows. Small delicate nose, full lips with a natural upward curve. Long, wavy light brown hair with golden highlights, tied back for combat, loose strands framing her face, rendered with dynamic flowing linework. Relaxed open posture, radiating warmth even in a ready stance. Wearing a martial arts uniform: alabaster short-sleeved undershirt with a wide round U-neck, vibrant turquoise short-sleeved outer tunic with a deep V-neck front and back loosely fitted through the chest and cinched at the waist, wide alabaster obi sash, vibrant turquoise balloon-style harem pants gathered at the ankles tucked into boots, alabaster fitted wristbands, alabaster mid-calf martial arts boots with turquoise trim and a turquoise front cord. Standing alone in the center of an outdoor tournament ring at the 21st Budokai Tenkaichi, sunlit dusty stone platform, empty ring around her, blurred stadium crowd and banners in the distance, confident ready martial arts stance, playful determined smile. (Akira Toriyama style, Dragon Ball anime aesthetic, clean bold linework, cel-shaded, vibrant flat colors, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, western comic style, heavy crosshatching, muted desaturated colors, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, deformed hands, extra fingers, low quality, watermark, text, signature, other characters, second person"

### 2026-07-30 — Budokai 22 tournament ring, blue/red cheongsam uniform, Akira Toriyama interpretation (revision: Akira Toriyama manga/anime style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-30 — "Budokai 22 tournament ring, solo, blue/red cheongsam-style martial arts uniform" entry, per DOC-015's append-only rule.)*
**Prompt:** "Akira Toriyama style illustration of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful build, softer shoulders, a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass taper, long toned legs. Peach-golden pearlescent skin, soft radiant face with rounded cheeks, gentle jawline, large expressive vivid turquoise eyes with bold clean linework, soft natural brows. Small delicate nose, full lips with a natural upward curve. Long, wavy light brown hair with golden highlights, tied back for combat, loose strands framing her face, dynamic flowing linework. Relaxed open posture radiating warmth and confidence in a ready stance. Wearing a martial arts cheongsam-style uniform: vibrant royal turquoise sleeveless fitted tunic with a high alabaster-trimmed mandarin collar, small alabaster Chinese frog-button knots at the right chest, alabaster piping along the armholes, the tunic splitting at the waist into panels with extremely high side slits reaching hip height, hems finished in alabaster trim, lighter turquoise lining visible inside the slits; wide alabaster obi-style sash wrapped around the waist; bright alabaster loose harem-style martial arts pants tucked into white ribbed leg wraps; alabaster fitted wristbands; light turquoise kung fu shoes with pale trim. Standing alone in the center of an outdoor tournament ring at the 22nd Budokai Tenkaichi, sunlit stone platform, empty ring around her, blurred stadium crowd and banners in the distance, confident ready martial arts stance, bright confident smile. (Akira Toriyama style, Dragon Ball anime aesthetic, clean bold linework, cel-shaded, vibrant flat colors, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, western comic style, heavy crosshatching, muted desaturated colors, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, deformed hands, extra fingers, low quality, watermark, text, signature, other characters, second person"


### 2026-07-30 — Fighter waiting area, floating, white/turquoise/gold bodysuit, Akira Toriyama interpretation (revision: Akira Toriyama manga/anime style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-30 — "Fighter waiting area, floating, white/turquoise/gold Viltrumite-style bodysuit, confident-seductive" entry, per DOC-015's append-only rule.)*
**Prompt:** "Akira Toriyama style illustration of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful build, softer shoulders, a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass taper, long toned legs. Peach-golden pearlescent skin, soft radiant face with rounded cheeks, gentle jawline, large expressive vivid turquoise eyes with bold clean linework, soft natural brows. Small delicate nose, full lips curved into a warm, faintly playful smile. Long, wavy light brown hair with golden highlights, loose, framing her face with dynamic flowing linework. Relaxed confident posture radiating warmth and playful challenge. Wearing a form-fitting white bodysuit with a high closed collar: a vibrant turquoise panel across the bust with a sharp V-shaped cutout accented in gold, a small circular white chest emblem with a stylized eagle-shaped symbol in gold, the turquoise panel splitting at the waist into two asymmetrical draped side-flaps floating slightly outward over white leggings. White sleeves to the wrists banded in turquoise-and-gold, knee-to-mid-calf turquoise boots with gold trim. Hovering roughly 50cm above the ground in a fighters' waiting area just off the tournament arena, calm dim indoor holding-room lighting, blurred benches and equipment in the background, confident challenging pose, direct playful gaze into the camera, ki energy sparkle lines subtly implied around her feet. (Akira Toriyama style, Dragon Ball anime aesthetic, clean bold linework, cel-shaded, vibrant flat colors, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, western comic style, heavy crosshatching, muted desaturated colors, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, standing on ground, feet touching floor, deformed hands, extra fingers, low quality, watermark, text, signature, other characters, second person"

### 2026-07-30 — Poolside golden hour, signature turquoise bikini, Akira Toriyama interpretation (revision: Akira Toriyama manga/anime style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-30 — "Poolside golden hour, signature turquoise bikini, warm confident" entry, per DOC-015's append-only rule.)*
**Prompt:** "Akira Toriyama style illustration of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful, with a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass figure, peach-golden pearlescent skin with clean cel-shaded highlights, soft radiant face with rounded cheeks, large expressive vivid turquoise eyes with bold clean linework, easy genuine smile. Long, wavy light brown hair with golden highlights, loose and slightly damp from the pool, rendered with dynamic flowing linework. Wearing a vibrant turquoise bikini (her signature color), playful minimalist cut, small golden Harpy Eagle charm on the hip strap. Standing poolside at golden hour, relaxed open posture, one hand brushing hair back, warm genuine laughing smile, water rendered in flat stylized golden-hour color sparkling behind her. (Akira Toriyama style, Dragon Ball anime aesthetic, clean bold linework, cel-shaded, vibrant flat colors, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, western comic style, heavy crosshatching, muted desaturated colors, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, deformed hands, extra fingers, low quality, watermark, text, signature, sexualized pose, exaggerated provocative expression"
---

### 2026-07-30 — Instagram profile shot, beach boardwalk, DC Comics New 52 interpretation (revision: DC Comics New 52 house style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-29 — "Instagram profile shot, signature beach boardwalk" entry, per DOC-015's append-only rule.)*
**Prompt:** "DC Comics New 52 style comic book illustration of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful, with a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass figure, heroic comic-book proportions. Peach-golden pearlescent skin with bold inked shading, soft radiant face with rounded cheeks, gentle jawline, vivid turquoise eyes with sharp comic linework, easy confident smile. Long, wavy light brown hair with golden highlights, loose, dynamic inked hair strands. Wearing a fitted vibrant turquoise vest with gold buttons over a white long-sleeve blouse, flowing knee-length turquoise skirt with gold trim, white medium-heel pumps. Standing on a sunlit beach boardwalk at golden hour, ocean rendered in dramatic high-contrast comic coloring blurred behind her, confident relaxed pose, hair moving in the breeze, genuine smile, square 1:1 composition, subject centered for profile crop. (DC Comics New 52 style, bold ink outlines, dramatic cel-shaded comic coloring, heroic anatomy, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official comic art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, anime style, soft pastel colors, flat shoujo shading, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, deformed hands, extra fingers, low quality, watermark, text, signature"

### 2026-07-30 — Budokai 21 tournament ring, orange/navy uniform, DC Comics New 52 interpretation (revision: DC Comics New 52 house style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-29 — "Budokai 21 tournament ring, solo, orange/navy martial arts uniform" entry, per DOC-015's append-only rule.)*
**Prompt:** "DC Comics New 52 style comic book illustration of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful build with heroic comic-book proportions, softer shoulders, a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass taper, long toned legs. Peach-golden pearlescent skin rendered with bold inked shading, soft radiant face with rounded cheeks, gentle jawline, vivid turquoise eyes with sharp comic linework, soft natural brows. Small delicate nose, full lips with a natural upward curve. Long, wavy light brown hair with golden highlights, tied back for combat, loose strands framing her face, rendered with dynamic inked hair strands. Confident heroic ready stance. Wearing a martial arts uniform reimagined with New 52 armor-plated detailing: alabaster short-sleeved undershirt with sharp angular seams, vibrant turquoise short-sleeved outer tunic with a deep V-neck, cinched waist, wide alabaster obi sash, vibrant turquoise harem pants tapered at the ankles into boots, alabaster wristbands with subtle metallic trim, alabaster mid-calf boots with alabaster trim. Standing alone in the center of an outdoor tournament ring at the 21st Budokai Tenkaichi, dramatic high-contrast lighting, dusty stone platform, blurred stadium crowd and banners in the distance, dynamic heroic pose, determined smile. (DC Comics New 52 style, bold ink outlines, dramatic cel-shaded comic coloring, heroic anatomy, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official comic art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, anime style, soft pastel colors, flat shoujo shading, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, deformed hands, extra fingers, low quality, watermark, text, signature, other characters, second person"

### 2026-07-30 — Budokai 22 tournament ring, blue/red cheongsam uniform, DC Comics New 52 interpretation (revision: DC Comics New 52 house style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-30 — "Budokai 22 tournament ring, solo, blue/red cheongsam-style martial arts uniform" entry, per DOC-015's append-only rule.)*
**Prompt:** "DC Comics New 52 style comic book illustration of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful build with heroic comic-book proportions, softer shoulders, a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass taper, long toned legs. Peach-golden pearlescent skin with bold inked shading, soft radiant face with rounded cheeks, gentle jawline, vivid turquoise eyes with sharp comic linework, soft natural brows. Small delicate nose, full lips with a natural upward curve. Long, wavy light brown hair with golden highlights, tied back for combat, dynamic inked hair strands. Confident heroic ready stance. Wearing a martial arts cheongsam-style uniform reimagined with New 52 armor-plated detailing: vibrant royal turquoise sleeveless fitted tunic with a high alabaster-trimmed mandarin collar, angular alabaster piping along the armholes, the tunic splitting at the waist into panels with high side slits, hems in alabaster trim; wide alabaster sash wrapped around the waist; bright alabaster harem-style martial arts pants tucked into white ribbed leg wraps; alabaster wristbands with metallic accents; light alabaster boots with sharp trim. Standing alone in the center of an outdoor tournament ring at the 22nd Budokai Tenkaichi, dramatic high-contrast lighting, dusty stone platform, blurred stadium crowd and banners in the distance, dynamic heroic pose, confident smile. (DC Comics New 52 style, bold ink outlines, dramatic cel-shaded comic coloring, heroic anatomy, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official comic art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, anime style, soft pastel colors, flat shoujo shading, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, deformed hands, extra fingers, low quality, watermark, text, signature, other characters, second person"

### 2026-07-30 — Fighter waiting area, floating, white/turquoise/gold bodysuit, DC Comics New 52 interpretation (revision: DC Comics New 52 house style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-30 — "Fighter waiting area, floating, white/turquoise/gold Viltrumite-style bodysuit, confident-seductive" entry, per DOC-015's append-only rule.)*
**Prompt:** "DC Comics New 52 style comic book illustration of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful build with heroic comic-book proportions, softer shoulders, a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass taper, long toned legs. Peach-golden pearlescent skin with bold inked shading, soft radiant face with rounded cheeks, gentle jawline, vivid turquoise eyes with sharp comic linework, soft natural brows. Small delicate nose, full lips curved into a warm, confident smile. Long, wavy light brown hair with golden highlights, loose, dynamic inked hair strands. Confident heroic floating pose. Wearing a form-fitting white superhero bodysuit reimagined with New 52 armor seams and paneling: high closed collar, a vibrant turquoise panel across the bust with a sharp V-shaped cutout accented in gold, a small circular chest emblem with a stylized eagle-shaped symbol in gold, the turquoise panel splitting at the waist into two asymmetrical armored side-flaps over white leggings, white sleeves banded in turquoise-and-gold, knee-to-mid-calf turquoise boots with gold trim. Hovering roughly 1m above the ground in a fighters' waiting area just off the tournament arena, dramatic high-contrast comic lighting, blurred benches and equipment in the background, confident challenging pose, direct heroic gaze into the camera. (DC Comics New 52 style, bold ink outlines, dramatic cel-shaded comic coloring, heroic anatomy, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official comic art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, anime style, soft pastel colors, flat shoujo shading, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, standing on ground, feet touching floor, deformed hands, extra fingers, low quality, watermark, text, signature, other characters, second person"

### 2026-07-30 — Poolside golden hour, signature turquoise bikini, DC Comics New 52 interpretation (revision: DC Comics New 52 house style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-30 — "Poolside golden hour, signature turquoise bikini, warm confident" entry, per DOC-015's append-only rule.)*
**Prompt:** "DC Comics New 52 style comic book illustration of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful, with a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass figure, heroic comic-book proportions. Peach-golden pearlescent skin with bold inked shading, soft radiant face with rounded cheeks, vivid turquoise eyes with sharp comic linework, easy genuine smile. Long, wavy light brown hair with golden highlights, loose and slightly damp from the pool, dynamic inked hair strands. Wearing a vibrant turquoise bikini (her signature color), playful minimalist cut, small golden Harpy Eagle charm on the hip strap. Standing poolside at golden hour, relaxed heroic posture, one hand brushing hair back, warm genuine laughing smile, water rendered in dramatic high-contrast comic coloring sparkling behind her. (DC Comics New 52 style, bold ink outlines, dramatic cel-shaded comic coloring, heroic anatomy, turquoise eyes, wavy light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, official comic art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, anime style, soft pastel colors, flat shoujo shading, gray eyes, blue eyes only, brown eyes, dark brown hair, black hair, straight sleek hair, cold pale skin, short stature, deformed hands, extra fingers, low quality, watermark, text, signature, sexualized pose, exaggerated provocative expression"
---


## 4. Worked Example (Illustrative Only — Not a Real Entry)

To clarify the expected format once real entries exist, here is a fully worked but explicitly hypothetical example, shown for format reference only and **not counted as a logged entry** in §3:

> *This is a format illustration, not an actual logged Style Variant. It assumes a hypothetical prior DOC-015 entry dated 2026-08-01 titled "beach boardwalk laughing test" existed — no such entry currently exists in DOC-015.*
>
> ### 2026-08-03 — Beach boardwalk laughing scene, anime interpretation (revision: anime, Style slot per Rule PC-01/PC-04)
> *(Revision of the 2026-08-01 — "beach boardwalk laughing test" entry, per DOC-015's append-only rule.)*
> **Prompt:** "Anime style portrait of Harper Aetherius, a radiant and warm young woman, 1.79m tall, athletic and graceful, with a full 96D bust, a narrow 62cm waist, and 98cm hips forming a soft hourglass figure. Peach-golden pearlescent skin, soft radiant face with rounded cheeks, gentle jawline. Long, wavy light brown hair with golden highlights, loose. Vivid turquoise eyes, warm and expressive, full laughing smile. Wearing a fitted vibrant turquoise vest with gold buttons over a white long-sleeve blouse, flowing knee-length turquoise skirt with gold trim, white medium-heel pumps. Standing on a sunlit beach boardwalk at golden hour, ocean blurred behind her, playful relaxed pose, hair moving in the breeze. (anime style, cel-shaded, clean linework, turquoise eyes, light brown hair with golden highlights, peach-golden skin, tall graceful build) (masterpiece, best quality, highly detailed)"
> **Negative prompt:** "photorealistic, 3d render, gray eyes, brown eyes, dark hair, cold pale skin, short stature, deformed hands, low quality"

Note how the hypothetical example above still preserves every Identity-Critical Trait (vivid turquoise eyes, wavy light-brown-with-golden-highlights hair, peach-golden pearlescent skin, 1.79m athletic-yet-graceful build with 96D-62-98 measurements) even though the render style itself has changed — this is SV-RULE-02 in practice.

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
| Eyes | Vivid turquoise, warm and expressive — regardless of render style |
| Hair | Wavy, light brown with natural golden highlights, usually loose or half-tied — regardless of render style |
| Skin | Peach-golden, pearlescent undertone — regardless of render style (may read differently under a stylized rendering technique, but the underlying tone description must remain) |
| Build | 1.79 m, athletic and graceful, with 96D-62-98 measurements — regardless of render style |
| Palette | Signature warm palette (vibrant turquoise, gold, pearl white, light peach, soft sky blue) — regardless of render style, unless the specific scene's outfit/context calls for a different but still-canon palette per DOC-006 |
| Signature accessory | Golden Harpy Eagle emblem, where the scene's brand context calls for it per DOC-002 IC-16 — regardless of render style |

Cross-reference DOC-011 (Optimization Guides) for model-specific technique on preserving these traits when the target model itself has a strong stylistic default (e.g., PixAI's anime-leaning platform bias, DOC-011 §6) — that guidance applies with equal or greater force here, since a deliberate Style Variant is already asking the model to move away from its safest, most identity-preserving rendering mode. Note also DOC-011 §10 GP-07's cross-character caution: a stylized rendering that cools or desaturates Harper's warm palette risks drifting toward Halia's visual register specifically, which is a special-case failure mode worth checking explicitly whenever a Style Variant's grading looks even slightly cooler than the DOC-015 source.

---

## 7. Compliance Statement

This document has been checked against DOC-002 (Project Rules), DOC-004 (Visual DNA), and DOC-015 (Prompt History) in full:

- Header format matches the Document ID / Codename / Status / Depends on / Governs pattern used by every other document in this studio.
- Entry format matches the exact structure specified in the generation brief, including the mandatory source-citation line.
- All four rules from the generation brief (mandatory DOC-015 source citation, Forbidden-Changes preservation across Style swaps, append-only/never-edit discipline, continuity notes cited not restated) are captured as SV-RULE-01 through SV-RULE-04, with four additional operational rules (SV-RULE-05 through SV-RULE-08) added for completeness per DOC-002 QS-08.
- Per SV-RULE-05/SV-RULE-06, no historical entry has been fabricated — the Log (§3) is honestly empty because DOC-015 itself currently has no source entries to derive a variant from, stated explicitly rather than silently left blank or backfilled with an invented example.
- The illustrative worked example in §4 is clearly marked as non-canonical format guidance, not a real logged entry, preserving the honesty of §3's actual log.
- File is located at `characters/influencer/Harper Aetherius/library/16 — Style Variants.md`, alongside every other numbered studio document, per the brief's explicit file-location instruction.
- Depends On and Governs fields match the brief's explicit specification exactly.
- The brief's reference to "Rule PC-004-equivalent" is reconciled with this studio's actual DOC-002 rule numbering (PC-01/PC-04) per §1.2, rather than inventing a non-existent PC-004 rule to match the literal string.

**End of DOC-016 — Style Variants v1.0**
