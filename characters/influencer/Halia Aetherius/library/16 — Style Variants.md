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

The generation brief refers to "Rule PC-004-equivalent" as the governing non-default-Style-declaration rule. In this studio's actual DOC-002 numbering, the rule matching that description is **PC-01** ("Default photographic treatment is photorealistic... non-default Style... MUST be explicit"), with **PC-04** as its closely related companion rule ("Style-slot non-default selections must never be used to circumvent §9 Forbidden Changes"). Both are cited throughout this document as "PC-01/PC-04" to preserve the brief's explicit "PC-004-equivalent" phrasing while pointing at the correct, actually-existing rule IDs rather than a rule number that does not exist in this studio's DOC-002. Per DOC-002 QS-02 (internal consistency), this document uses the real rule IDs rather than inventing a fictitious PC-004 to match the brief's literal string.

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
### 2026-07-30 — Instagram profile shot, rooftop streetwear, Akira Toriyama interpretation (revision: Akira Toriyama manga/anime style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-29 — "Instagram profile shot, signature rooftop streetwear" entry, per DOC-015's append-only rule.)*
**Prompt:** "Akira Toriyama style illustration of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque, with a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass figure. Golden-tan pearlescent skin, sharp elegant face, high cheekbones, strong jawline, striking gray-blue eyes with clean bold linework, naturally arched dark brows, composed serious expression softened by a faint smile. Long, sleek dark brown hair nearly black, in a tight high ponytail, dynamic flowing linework. Wearing an oversized deep grayish-blue windbreaker jacket over a black cropped top, wide-leg cargo pants with a silver side stripe, chunky white sneakers, small golden Harpy Eagle emblem embroidered on the chest. Standing on an urban rooftop at golden hour, city skyline rendered in flat stylized color blurred behind her, confident relaxed pose, one hand in pocket, wind moving her hair slightly, square 1:1 composition, subject centered for profile crop. (Akira Toriyama style, Dragon Ball anime aesthetic, clean bold linework, cel-shaded, vibrant flat colors, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, official art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, western comic style, heavy crosshatching, muted desaturated colors, blonde hair, red hair, green eyes, brown eyes, short stature, deformed hands, extra fingers, low quality, watermark, text, signature"

### 2026-07-30 — Budokai 21 tournament ring, orange/navy uniform, Akira Toriyama interpretation (revision: Akira Toriyama manga/anime style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-29 — "Budokai 21 tournament ring, solo, orange/navy martial arts uniform" entry, per DOC-015's append-only rule.)*
**Prompt:** "Akira Toriyama style illustration of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque build, broad shoulders, a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass taper, long toned legs. Golden-tan pearlescent skin, sharp elegant face, high cheekbones, strong symmetrical jawline, striking gray-blue eyes with bold clean linework, calculating and intense, naturally arched dark brows. Straight refined nose, full lips in a composed line with a faint hint of a smile. Long, sleek dark brown hair nearly black, in a tight high ponytail, loose strands framing the face, rendered with clean dynamic linework. Impeccable upright posture, quiet authority even in a ready stance. Wearing a martial arts uniform: alabaster short-sleeved undershirt with a wide round U-neck, vibrant gray-blue short-sleeved outer tunic with a deep V-neck front and back loosely fitted through the chest and cinched at the waist, wide alabaster obi sash, vibrant gray-blue balloon-style harem pants gathered at the ankles tucked into boots, alabaster fitted wristbands, alabaster mid-calf martial arts boots with gray-blue trim and a gray-blue front cord. Standing alone in the center of an outdoor tournament ring at the 21st Budokai Tenkaichi, sunlit dusty stone platform, empty ring around her, blurred stadium crowd and banners in the distance, confident ready martial arts stance. (Akira Toriyama style, Dragon Ball anime aesthetic, clean bold linework, cel-shaded, vibrant flat colors, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, official art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, western comic style, heavy crosshatching, muted desaturated colors, blonde hair, red hair, green eyes, brown eyes, short stature, deformed hands, extra fingers, low quality, watermark, text, signature, other characters, second person"

### 2026-07-30 — Budokai 22 tournament ring, blue/red cheongsam uniform, Akira Toriyama interpretation (revision: Akira Toriyama manga/anime style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-30 — "Budokai 22 tournament ring, solo, blue/red cheongsam-style martial arts uniform" entry, per DOC-015's append-only rule.)*
**Prompt:** "Akira Toriyama style illustration of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque build, broad shoulders, a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass taper, long toned legs. Golden-tan pearlescent skin, sharp elegant face, high cheekbones, strong symmetrical jawline, striking gray-blue eyes with bold clean linework, calculating and intense, naturally arched dark brows. Straight refined nose, full lips in a composed line, confident smile. Long, sleek dark brown hair nearly black, in a tight high ponytail, loose strands framing the face, clean dynamic linework. Impeccable upright posture, quiet authority in a ready stance. Wearing a martial arts cheongsam-style uniform: vibrant royal gray-blue sleeveless fitted tunic with a high alabaster-trimmed mandarin collar, small alabaster Chinese frog-button knots at the right chest, alabaster piping along the armholes, the tunic splitting at the waist into panels with extremely high side slits reaching hip height, hems finished in alabaster trim, lighter gray-blue lining visible inside the slits; wide alabaster obi-style sash wrapped around the waist; bright alabaster loose harem-style martial arts pants tucked into white ribbed leg wraps; alabaster fitted wristbands; light alabaster kung fu shoes with pale trim. Standing alone in the center of an outdoor tournament ring at the 22nd Budokai Tenkaichi, sunlit stone platform, empty ring around her, blurred stadium crowd and banners in the distance, confident ready martial arts stance. (Akira Toriyama style, Dragon Ball anime aesthetic, clean bold linework, cel-shaded, vibrant flat colors, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, official art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, western comic style, heavy crosshatching, muted desaturated colors, blonde hair, red hair, green eyes, brown eyes, short stature, deformed hands, extra fingers, low quality, watermark, text, signature, other characters, second person"

### 2026-07-30 — Fighter waiting area, floating, white/gold bodysuit, Akira Toriyama interpretation (revision: Akira Toriyama manga/anime style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-30 — "Fighter waiting area, floating, white/gold Viltrumite-style bodysuit, confident-seductive" entry, per DOC-015's append-only rule.)*
**Prompt:** "Akira Toriyama style illustration of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque build, broad shoulders, a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass taper, long toned legs. Golden-tan pearlescent skin, sharp elegant face, high cheekbones, strong symmetrical jawline, striking gray-blue eyes with bold clean linework, calculating and intense, naturally arched dark brows. Straight refined nose, full lips in a composed line curved into a faint confident smile. Long, sleek dark brown hair nearly black, in a tight high ponytail, loose strands framing the face, dynamic flowing linework. Impeccable posture radiating quiet authority and challenge. Wearing a form-fitting white bodysuit with a high closed collar: a  gray-blue panel across the bust with a sharp V-shaped cutout, a small circular white chest emblem with a stylized inverted G-shaped symbol, the gray-blue panel splitting at the waist into two asymmetrical draped side-flaps floating slightly outward over white leggings. White sleeves to the wrists banded in gray-blue, knee-to-mid-calf gray-blue boots matching the bodice. Hovering roughly 1m above the ground in a fighters' waiting area just off the tournament arena, calm dim indoor holding-room lighting, blurred benches and equipment in the background, confident challenging pose, direct sultry gaze into the camera, ki energy sparkle lines subtly implied around her feet. (Akira Toriyama style, Dragon Ball anime aesthetic, clean bold linework, cel-shaded, vibrant flat colors, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, official art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, western comic style, heavy crosshatching, muted desaturated colors, blonde hair, red hair, green eyes, brown eyes, short stature, standing on ground, feet touching floor, deformed hands, extra fingers, low quality, watermark, text, signature, other characters, second person"

### 2026-07-30 — Poolside golden hour, signature grayish-blue bikini, Akira Toriyama interpretation (revision: Akira Toriyama manga/anime style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-30 — "Poolside golden hour, signature grayish-blue bikini, calm confident" entry, per DOC-015's append-only rule.)*
**Prompt:** "Akira Toriyama style illustration of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque, with a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass figure, golden-tan pearlescent skin with clean cel-shaded highlights, sharp elegant face with high cheekbones, strong jawline, striking gray-blue eyes with bold clean linework, calm composed expression. Long, sleek dark brown hair nearly black, worn down with a slight wave, rendered with dynamic flowing linework. Wearing a deep grayish-blue bikini (her signature color), minimalist cut, small golden Harpy Eagle charm on the hip strap. Standing poolside at golden hour, impeccable upright posture, arms relaxed at her sides, calm composed gaze toward the horizon, water rendered in flat stylized golden-hour color reflecting behind her. (Akira Toriyama style, Dragon Ball anime aesthetic, clean bold linework, cel-shaded, vibrant flat colors, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, official art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, western comic style, heavy crosshatching, muted desaturated colors, blonde hair, red hair, green eyes, brown eyes, short stature, deformed hands, extra fingers, low quality, watermark, text, signature, sexualized pose, exaggerated provocative expression"

---
### 2026-07-30 — Instagram profile shot, rooftop streetwear, DC Comics New 52 interpretation (revision: DC Comics New 52 house style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-29 — "Instagram profile shot, signature rooftop streetwear" entry, per DOC-015's append-only rule.)*
**Prompt:** "DC Comics New 52 style comic book illustration of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque, with a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass figure, heroic comic-book proportions. Golden-tan pearlescent skin with bold inked shading, sharp elegant face, high cheekbones, strong jawline, striking gray-blue eyes with sharp comic linework, naturally arched dark brows, composed confident expression. Long, sleek dark brown hair nearly black, in a tight high ponytail, dynamic inked hair strands. Wearing an oversized deep grayish-blue windbreaker jacket over a black cropped top, wide-leg cargo pants with a silver side stripe, chunky white sneakers, small golden Harpy Eagle emblem embroidered on the chest. Standing on an urban rooftop at golden hour, city skyline rendered in dramatic high-contrast comic coloring blurred behind her, confident relaxed pose, one hand in pocket, wind moving her hair slightly, square 1:1 composition, subject centered for profile crop. (DC Comics New 52 style, bold ink outlines, dramatic cel-shaded comic coloring, heroic anatomy, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, official comic art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, anime style, soft pastel colors, flat shoujo shading, blonde hair, red hair, green eyes, brown eyes, short stature, deformed hands, extra fingers, low quality, watermark, text, signature"

### 2026-07-30 — Budokai 21 tournament ring, orange/navy uniform, DC Comics New 52 interpretation (revision: DC Comics New 52 house style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-29 — "Budokai 21 tournament ring, solo, orange/navy martial arts uniform" entry, per DOC-015's append-only rule.)*
**Prompt:** "DC Comics New 52 style comic book illustration of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque build with heroic comic-book proportions, broad shoulders, a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass taper, long toned legs. Golden-tan pearlescent skin with bold inked shading, sharp elegant face, high cheekbones, strong symmetrical jawline, striking gray-blue eyes with sharp comic linework, naturally arched dark brows. Straight refined nose, full lips in a composed serious line. Long, sleek dark brown hair nearly black, in a tight high ponytail, dynamic inked hair strands. Impeccable heroic ready stance, quiet authority. Wearing a martial arts uniform reimagined with New 52 armor-plated detailing: alabaster short-sleeved undershirt with sharp angular seams, vibrant gray-blue short-sleeved outer tunic with a deep V-neck, cinched waist, wide alabaster obi sash, vibrant gray-blue harem pants tapered into boots, alabaster wristbands with subtle metallic trim, alabaster mid-calf boots with gray-blue trim. Standing alone in the center of an outdoor tournament ring at the 21st Budokai Tenkaichi, dramatic high-contrast lighting, dusty stone platform, blurred stadium crowd and banners in the distance, dynamic heroic pose. (DC Comics New 52 style, bold ink outlines, dramatic cel-shaded comic coloring, heroic anatomy, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, official comic art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, anime style, soft pastel colors, flat shoujo shading, blonde hair, red hair, green eyes, brown eyes, short stature, deformed hands, extra fingers, low quality, watermark, text, signature, other characters, second person"

### 2026-07-30 — Budokai 22 tournament ring, blue/red cheongsam uniform, DC Comics New 52 interpretation (revision: DC Comics New 52 house style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-30 — "Budokai 22 tournament ring, solo, blue/red cheongsam-style martial arts uniform" entry, per DOC-015's append-only rule.)*
**Prompt:** "DC Comics New 52 style comic book illustration of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque build with heroic comic-book proportions, broad shoulders, a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass taper, long toned legs. Golden-tan pearlescent skin with bold inked shading, sharp elegant face, high cheekbones, strong symmetrical jawline, striking gray-blue eyes with sharp comic linework, naturally arched dark brows. Straight refined nose, full lips in a composed line, confident expression. Long, sleek dark brown hair nearly black, in a tight high ponytail, dynamic inked hair strands. Impeccable heroic ready stance. Wearing a martial arts cheongsam-style uniform reimagined with New 52 armor-plated detailing: vibrant royal gray-blue sleeveless fitted tunic with a high alabaster-trimmed mandarin collar, angular alabaster piping along the armholes, the tunic splitting at the waist into panels with high side slits, hems in alabaster trim; wide alabaster sash wrapped around the waist; bright alabaster harem-style martial arts pants tucked into white ribbed leg wraps; alabaster wristbands with metallic accents; light alabaster boots with sharp trim. Standing alone in the center of an outdoor tournament ring at the 22nd Budokai Tenkaichi, dramatic high-contrast lighting, dusty stone platform, blurred stadium crowd and banners in the distance, dynamic heroic pose. (DC Comics New 52 style, bold ink outlines, dramatic cel-shaded comic coloring, heroic anatomy, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, official comic art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, anime style, soft pastel colors, flat shoujo shading, blonde hair, red hair, green eyes, brown eyes, short stature, deformed hands, extra fingers, low quality, watermark, text, signature, other characters, second person"

### 2026-07-30 — Fighter waiting area, floating, white/gold bodysuit, DC Comics New 52 interpretation (revision: DC Comics New 52 house style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-30 — "Fighter waiting area, floating, white/gold Viltrumite-style bodysuit, confident-seductive" entry, per DOC-015's append-only rule.)*
**Prompt:** "DC Comics New 52 style comic book illustration of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque build with heroic comic-book proportions, broad shoulders, a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass taper, long toned legs. Golden-tan pearlescent skin with bold inked shading, sharp elegant face, high cheekbones, strong symmetrical jawline, striking gray-blue eyes with sharp comic linework, naturally arched dark brows. Straight refined nose, full lips in a composed line curved into a faint confident smile. Long, sleek dark brown hair nearly black, in a tight high ponytail, dynamic inked hair strands. Confident heroic floating pose radiating quiet authority and challenge. Wearing a form-fitting white superhero bodysuit reimagined with New 52 armor seams and paneling: high closed collar, a gray-blue panel across the bust with a sharp V-shaped cutout, a small circular chest emblem with a stylized eagle-shaped symbol, the gray-blue panel splitting at the waist into two asymmetrical armored side-flaps over white leggings, white sleeves banded in gray-blue, knee-to-mid-calf gray-blue boots matching the bodice. Hovering roughly 1m above the ground in a fighters' waiting area just off the tournament arena, dramatic high-contrast comic lighting, blurred benches and equipment in the background, confident challenging pose, direct heroic gaze into the camera. (DC Comics New 52 style, bold ink outlines, dramatic cel-shaded comic coloring, heroic anatomy, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, official comic art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, anime style, soft pastel colors, flat shoujo shading, blonde hair, red hair, green eyes, brown eyes, short stature, standing on ground, feet touching floor, deformed hands, extra fingers, low quality, watermark, text, signature, other characters, second person"

### 2026-07-30 — Poolside golden hour, signature grayish-blue bikini, DC Comics New 52 interpretation (revision: DC Comics New 52 house style, Style slot per Rule PC-01/PC-04)
*(Revision of the 2026-07-30 — "Poolside golden hour, signature grayish-blue bikini, calm confident" entry, per DOC-015's append-only rule.)*
**Prompt:** "DC Comics New 52 style comic book illustration of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque, with a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass figure, heroic comic-book proportions. Golden-tan pearlescent skin with bold inked shading, sharp elegant face, high cheekbones, strong jawline, striking gray-blue eyes with sharp comic linework, naturally arched dark brows, calm composed expression. Long, sleek dark brown hair nearly black, worn down with a slight wave, dynamic inked hair strands. Wearing a deep grayish-blue bikini (her signature color), minimalist cut, small golden Harpy Eagle charm on the hip strap. Standing poolside at golden hour, impeccable upright heroic posture, arms relaxed at her sides, calm composed gaze toward the horizon, water rendered in dramatic high-contrast comic coloring reflecting behind her. (DC Comics New 52 style, bold ink outlines, dramatic cel-shaded comic coloring, heroic anatomy, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, official comic art, highly detailed)"
**Negative prompt:** "photorealistic, 3d render, anime style, soft pastel colors, flat shoujo shading, blonde hair, red hair, green eyes, brown eyes, short stature, deformed hands, extra fingers, low quality, watermark, text, signature, sexualized pose, exaggerated provocative expression"
---

## 4. Worked Example (Illustrative Only — Not a Real Entry)

To clarify the expected format once real entries exist, here is a fully worked but explicitly hypothetical example, shown for format reference only and **not counted as a logged entry** in §3:

> *This is a format illustration, not an actual logged Style Variant. It assumes a hypothetical prior DOC-015 entry dated 2026-08-01 titled "rooftop streetwear test" existed — no such entry currently exists in DOC-015.*
>
> ### 2026-08-03 — Rooftop streetwear, anime interpretation (revision: anime, Style slot per Rule PC-01/PC-04)
> *(Revision of the 2026-08-01 — "rooftop streetwear test" entry, per DOC-015's append-only rule.)*
> **Prompt:** "Anime style portrait of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque, with a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass figure. Golden-tan pearlescent skin, sharp elegant face with high cheekbones, strong jawline. Long, sleek dark brown hair nearly black, in a tight high ponytail. Striking gray-blue eyes, calculating and intense, serious composed expression. Wearing an oversized deep grayish-blue windbreaker jacket over a black cropped top, wide-leg cargo pants with a silver side stripe, chunky white sneakers. Standing on an urban rooftop at golden hour, city skyline blurred behind her, confident relaxed pose, one hand in pocket. (anime style, cel-shaded, clean linework, gray-blue eyes, dark brown hair, golden-tan skin, tall athletic build) (masterpiece, best quality, highly detailed)"
> **Negative prompt:** "photorealistic, 3d render, brown eyes, green eyes, blonde hair, short stature, deformed hands, low quality"

Note how the hypothetical example above still preserves every Identity-Critical Trait (gray-blue eyes, dark brown nearly-black hair, golden-tan pearlescent skin, 1.81m athletic statuesque build with 98D-63-99 measurements) even though the render style itself has changed — this is SV-RULE-02 in practice.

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
| Eyes | Gray-blue, calculating and intense — regardless of render style |
| Hair | Dark brown, nearly black, long and sleek — regardless of render style |
| Skin | Golden-tan, pearlescent undertone — regardless of render style (may read differently under a stylized rendering technique, but the underlying tone description must remain) |
| Build | 1.81 m, athletic, statuesque, with 98D-63-99 measurements — regardless of render style |
| Palette | Signature cold palette (deep grayish-blue, graphite, silver, ice white, cold gold accent) — regardless of render style, unless the specific scene's outfit/context calls for a different but still-canon palette per DOC-006 |
| Signature accessory | Golden Harpy Eagle emblem, where the scene's brand context calls for it per DOC-002 IC-16 — regardless of render style |

Cross-reference DOC-011 (Optimization Guides) for model-specific technique on preserving these traits when the target model itself has a strong stylistic default (e.g., PixAI's anime-leaning platform bias, DOC-011 §6) — that guidance applies with equal or greater force here, since a deliberate Style Variant is already asking the model to move away from its safest, most identity-preserving rendering mode.

---

## 7. Compliance Statement

This document has been checked against DOC-002 (Project Rules), DOC-004 (Visual DNA), and DOC-015 (Prompt History) in full:

- Header format matches the Document ID / Codename / Status / Depends on / Governs pattern used by every other document in this studio.
- Entry format matches the exact structure specified in the generation brief, including the mandatory source-citation line.
- All four rules from the generation brief (mandatory DOC-015 source citation, Forbidden-Changes preservation across Style swaps, append-only/never-edit discipline, continuity notes cited not restated) are captured as SV-RULE-01 through SV-RULE-04, with four additional operational rules (SV-RULE-05 through SV-RULE-08) added for completeness per DOC-002 QS-08.
- Per SV-RULE-05/SV-RULE-06, no historical entry has been fabricated — the Log (§3) is honestly empty because DOC-015 itself currently has no source entries to derive a variant from, stated explicitly rather than silently left blank or backfilled with an invented example.
- The illustrative worked example in §4 is clearly marked as non-canonical format guidance, not a real logged entry, preserving the honesty of §3's actual log.
- File is located at `characters/influencer/Halia Aetherius/library/16 — Style Variants.md`, alongside every other numbered studio document, per the brief's explicit file-location instruction.
- Depends On and Governs fields match the brief's explicit specification exactly.
- The brief's reference to "Rule PC-004-equivalent" is reconciled with this studio's actual DOC-002 rule numbering (PC-01/PC-04) per §1.2, rather than inventing a non-existent PC-004 rule to match the literal string.

**End of DOC-016 — Style Variants v1.0**
