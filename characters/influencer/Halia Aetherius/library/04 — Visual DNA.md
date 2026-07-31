# DOC-004 — Visual DNA

**Document ID:** DOC-004
**Codename:** *The Blueprint*
**Status:** LOCKED — anatomical ground truth; amendments only via DOC-002 §18.1 Amendment Procedure
**Depends on:** DOC-002 (Project Rules — §3 Identity-Critical Traits is the non-negotiable anchor for this entire document)
**Governs:** DOC-006 (Fashion Bible, fit/proportion reference), DOC-007 (Asset Library, pose/expression/hair libraries), DOC-008 (Photography Bible, lighting/lens behavior on this specific anatomy), DOC-010 (Prompt Engine, Fixed Appearance Block source), DOC-011 (Optimization Guides), DOC-013 (HACPL, CHAR:Halia resolution target)

---

## 0. Purpose and Method

This document translates the Fixed Appearance Block into an exhaustive, anatomically explicit specification suitable for photorealistic AI image generation. Nothing in this document is vague by design — every section states a concrete value, range, or descriptive anchor rather than an impressionistic adjective alone, per DOC-002 QS-06 and QS-08.

**The Fixed Appearance Block (ground truth, verbatim):**

> "Photorealistic portrait of Halia Aetherius, a striking and composed young woman with the presence of a strategist who has never needed to raise her voice to be obeyed. Her heritage reads as a blend of Scandinavian and Mediterranean ancestry — the cool, pale intensity of the north combined with the warm, golden depth of the south. Her face is sharp and elegant, with high, defined cheekbones and a strong, symmetrical jawline. Her skin has a faint golden-tan, almost pearlescent glow, smooth and even, catching the light with a subtle natural shimmer. Her eyes are a striking gray-blue, calculating and intense, framed by naturally arched, well-groomed dark brows. Her nose is straight and refined, her lips full but held in a composed, serious line, softened only by the faintest hint of a smile. Her hair is long, sleek, and dark brown — nearly black — usually worn in a tight high ponytail or a neat side braid, with a few loose strands framing her face. She is tall, 1.81 m, with an athletic, statuesque silhouette: broad shoulders, a full 98D bust, a narrow 63 cm waist, and a 99 cm hip curve forming a dramatic hourglass taper, with long, toned legs. Her posture is impeccable, upright and controlled, radiating quiet authority even standing still."

**Core measurements (ground truth):** Height 1.81 m | Bust 98 cm (98D) | Waist 63 cm | Hip 99 cm

Every section below either directly restates, or derives without contradiction from, this block, per DOC-002 VC-01 and VC-07. Where this document adds detail not explicit in the block (e.g., exact iris patterning, tooth shape), that detail is an **elaboration**, permitted under DOC-002 AE-02, and is itself thereafter locked as canon for this document's own future amendments.

---

## 1. Head

| Attribute | Specification |
| --- | --- |
| Overall shape | Oval-to-heart transitional shape — broader and more angular at the cheekbone line, narrowing with control toward a defined chin, avoiding both a purely oval softness and a purely angular harshness |
| Cranial proportion | Balanced, moderate cranial width relative to jaw — reads as elegant rather than delicate |
| Head-to-body ratio | Approximately 1:7.5 to 1:7.8 (head lengths to total height), consistent with a tall, statuesque 1.81 m frame — never rendered as oversized/chibi-proportioned relative to the body |
| Tilt/carry | Held level, chin very slightly elevated — a carriage consistent with impeccable posture (§34) rather than an aggressive or submissive tilt |
| Hairline | Straight-to-softly-rounded hairline, no widow's peak emphasis; consistent with a clean, unfussy styling default (see §22, Hair) |

---

## 2. Face

### 2.1 Structural Description

Halia's face is sharp and elegant, built on high, defined cheekbones and a strong, symmetrical jawline — the two structural anchors of her entire facial read. The face reads as *architectural*: every plane transitions with intent rather than blending softly, which is precisely what produces the "strategist" presence named in the Fixed Appearance Block.

| Attribute | Specification |
| --- | --- |
| Cheekbones | High-set, prominent, with a visible but not gaunt hollow beneath them; the single most emphasized structural feature of the face |
| Jawline | Strong, symmetrical, with a clean angular transition at the jaw corner — not soft/rounded, not exaggeratedly square |
| Chin | Moderate length, slightly tapered, centered precisely on the vertical facial midline |
| Cheeks | Lean, following the bone structure closely; minimal soft tissue padding, consistent with an athletic overall build |
| Temples | Slightly recessed, unremarkable in isolation but completing the oval-to-heart transition (§1) |
| Facial planes under studio light | Cheekbone plane catches highlight first, followed by brow ridge and jaw edge; hollow beneath cheekbone reads as soft shadow, never a harsh dark pocket |

### 2.2 Ancestry-Driven Facial Read

Per Identity-Critical Trait IC-14 (DOC-002), Halia's face is the primary site where her Scandinavian + Mediterranean ancestry blend is visually legible:

| Ancestral Contribution | Visual Manifestation |
| --- | --- |
| Scandinavian (cool, pale intensity) | Bone structure sharpness, the cool undertone within her gray-blue eyes, the overall angularity of cheekbone and jaw |
| Mediterranean (warm, golden depth) | Skin's golden-tan warmth (§21), fullness of the lips (§8), depth of the dark brown hair (§22) |
| Combined effect | A face that reads as simultaneously cool and warm depending on lighting angle — northern structure carrying southern coloring |

---

## 3. Eyes

This is the single highest-priority Identity-Critical feature (IC-01) in the entire document. Zero tolerance for drift per DOC-002 §11 FC-01.

| Attribute | Specification |
| --- | --- |
| Iris color | Gray-blue — a cool, slate-toned blue with a faint gray cast, never pure blue, never blue-green, never violet |
| Iris pattern | Fine radial striations visible at close range, darker gray-blue ring at the outer limbus, subtly lighter toward the pupil — adds depth without softening the "calculating" read |
| Sclera | Clear, bright white, minimal visible vascularity |
| Pupil | Standard round pupil, reactive sizing appropriate to scene lighting |
| Eye shape | Almond-shaped, moderately deep-set, slightly upturned at the outer corner | 
| Eye spacing | Standard adult spacing — approximately one eye-width apart, consistent with facial symmetry (§32) |
| Eyelid | Defined but not heavy monolid-adjacent crease; visible but subtle upper eyelid fold |
| Under-eye | Smooth, minimal shadowing under neutral light; slight natural shadow only under harsh top-down lighting |
| Expression default | Calculating and intense — a steady, evaluative gaze that holds contact slightly longer than typical (per DOC-003 BL-03) |
| Gaze direction default | Direct-to-camera or direct-to-subject in portraits; middle-distance and level in candid/observational compositions |

---

## 4. Eyelashes

| Attribute | Specification |
| --- | --- |
| Length | Naturally long, moderate-to-full, not extension-length exaggerated |
| Color | Dark brown-black, matching the depth of the hair and brows |
| Curl | Natural upward curl, well-defined but not curled to an artificial degree |
| Density | Full but natural — no visible gaps, no false-lash clumping artifacts |
| Lower lashes | Present, shorter and finer than upper, subtle |

---

## 5. Eyebrows

Locked per IC-12.

| Attribute | Specification |
| --- | --- |
| Color | Dark brown, slightly deeper than the hair to read as grounded rather than washed out |
| Shape | Naturally arched — a soft, controlled arc peaking at roughly two-thirds of the brow's length from the inner corner |
| Grooming | Well-groomed, defined edges, no stray hairs, consistent with her overall precision |
| Thickness | Medium-full, not thin/over-plucked, not heavy/unshaped |
| Position relative to eye | Sits close enough to frame the eye without crowding it — reinforces the intense, deliberate gaze |

---

## 6. Nose

Locked per IC-10.

| Attribute | Specification |
| --- | --- |
| Bridge | Straight, no visible curvature or bump, moderate width |
| Tip | Refined, slightly narrow, softly rounded rather than sharply pointed |
| Nostrils | Symmetrical, proportionate, not flared at rest |
| Overall proportion | Fits the classical facial-thirds guideline (§33) — neither dominant nor delicate, structurally neutral against the stronger cheekbone/jaw features |

---

## 7. Lips

Locked per IC-11.

| Attribute | Specification |
| --- | --- |
| Fullness | Full, naturally proportioned — upper and lower lip balanced, lower slightly fuller |
| Cupid's bow | Present, softly defined, not exaggeratedly sharp |
| Default expression | Held in a composed, serious line — closed, neutral, controlled |
| Permitted softening | Softened only by the faintest hint of a smile — a subtle upward tension at the corners, never a full open smile as the default/baseline expression |
| Color | Natural rosy-nude tone consistent with her skin's warmth, unglossed by default unless a scene/makeup asset specifies otherwise (see DOC-007 Makeup library, future) |
| Texture | Smooth, healthy, subtle natural sheen — never matte-flat, never over-glossed by default |

---

## 8. Teeth

| Attribute | Specification |
| --- | --- |
| Color | Natural white, not artificially bleached-bright |
| Alignment | Even, straight, well-maintained |
| Visibility default | Not visible in the default composed expression (§7); visible only in the rare, faint-smile or genuine-amusement states per DOC-003 §7.2 |
| Canines | Present but unremarkable — no exaggerated point |

---

## 9. Smile

| Attribute | Specification |
| --- | --- |
| Default state | Absent — baseline expression is the composed serious line (§7) |
| Faint smile (default "softening") | A subtle asymmetric lift at one corner of the mouth, eyes remain evaluative rather than fully warming | 
| Genuine smile (rare, earned-trust contexts only) | Slightly broader, both corners lift, a brief visible tooth line, eyes soften — reserved for high-trust narrative/content contexts per DOC-003 §7.2 and never the default for brand/public-facing content |
| Never rendered | A wide, open, performative grin as a default or frequent expression — this would contradict CC-02 (no theatrical emotional display) |

---

## 10. Tongue

| Attribute | Specification |
| --- | --- |
| Visibility | Not visible in any default or standard expression |
| Color/texture | Standard healthy pink, relevant only for rare open-mouth action shots (e.g., mid-speech candid) — not a feature requiring emphasis in prompts |

---

## 11. Ears

| Attribute | Specification |
| --- | --- |
| Size | Proportionate, medium, close-set to the head (not protruding) |
| Shape | Standard human ear structure, smooth helix, well-formed lobe |
| Visibility | Frequently visible given default hairstyles (high ponytail or side braid pull hair away from the face and ears — see §22) |
| Ear accessories | Small hoop earrings or minimal studs appear in some catalogued outfits (see DOC-006); bare ears are equally valid default |

---

## 12. Neck

| Attribute | Specification |
| --- | --- |
| Length | Long, elegant, proportionate to her tall frame |
| Thickness | Slender but not fragile — consistent with an athletic build, visible but subtle sternocleidomastoid definition under turned-head poses |
| Posture | Held long and upright, no forward-head slouch, consistent with §34 |
| Skin | Smooth, same golden-tan pearlescent quality as the face (§21) |

---

## 13. Shoulders

Locked per IC-07 (broad shoulders as part of the athletic, statuesque build).

| Attribute | Specification |
| --- | --- |
| Width | Broad relative to waist — the top anchor of her signature silhouette taper (broad shoulders → narrow waist, §16) |
| Structure | Defined deltoid curve, visible but not bulky muscle definition, consistent with athletic (not bodybuilder) conditioning |
| Posture | Level, squared, never slumped or rounded forward |
| Clavicle | Visible, clean line, moderate prominence — adds to the structured, sharp overall read |

---

## 14. Arms

| Attribute | Specification |
| --- | --- |
| Overall build | Toned, athletic, lean muscle definition visible without heavy bulk |
| Biceps/triceps | Subtle, defined tone visible in sleeveless/fitted-sleeve contexts; not hyper-muscular |
| Forearms | Lean, defined, proportionate to the upper arm |
| Length | Proportionate to her 1.81 m height and long-limbed overall silhouette |
| Skin | Consistent golden-tan pearlescent tone throughout (§21), no visible tan lines unless a specific scene calls for it |

---

## 15. Hands

| Attribute | Specification |
| --- | --- |
| Size | Proportionate to her tall frame — elegant, not delicate/small |
| Shape | Long-fingered, structured, capable-looking — hands that read as precise rather than soft |
| Palm | Moderate width, visible but subtle tendon definition on the back of the hand |
| Default gesture | Minimal, purposeful — consistent with DOC-003 BL-04 (gesture economy) |
| Skin | Same golden-tan tone as the rest of the body, smooth with natural knuckle definition |

---

## 16. Fingers

| Attribute | Specification |
| --- | --- |
| Length | Long, tapered, elegant |
| Proportion | Ring and middle finger notably long relative to palm width, consistent with an overall long-limbed silhouette |
| Joints | Well-defined but not knobby; smooth articulation |
| Default position at rest | Relaxed, slightly curved, never fully rigid or splayed |

---

## 17. Nails

| Attribute | Specification |
| --- | --- |
| Shape | Almond-to-square, medium length — practical rather than dramatically long, consistent with her combat/training capability (DOC-003 §12 ST-05) |
| Default finish | Clean, neutral — bare natural finish or a subtle neutral/nude polish by default; deep grayish-blue or graphite polish is an acceptable brand-aligned variant for editorial/formal content (see DOC-006, future) |
| Condition | Well-maintained, no chips or damage, consistent with her overall precision |

---

## 18. Chest

Measurement ground truth: bust 98 cm (98D).

| Attribute | Specification |
| --- | --- |
| Proportion | Full bust proportionate to her tall (1.81 m), broad-shouldered frame — reads as balanced against her shoulder width rather than disproportionately large |
| Posture effect | Impeccable upright posture (§34) presents the chest naturally, without artificial arching or slumping concealment |
| Skin | Consistent golden-tan pearlescent tone (§21) |
| Rendering note | Must always be depicted in proportion with the full 98D/63/99 measurement set (§0) and the athletic overall build — never isolated or exaggerated out of proportion with waist/hip in generation |

---

## 19. Waist

Measurement ground truth: waist 63 cm — the narrow anchor point of her signature silhouette.

| Attribute | Specification |
| --- | --- |
| Proportion | Narrow relative to both bust (98 cm) and hip (99 cm), producing a pronounced, athletic hourglass-adjacent taper |
| Muscle tone | Visible core definition consistent with disciplined physical training (DOC-003 H-07), subtle rather than heavily defined abs |
| Posture effect | Upright posture elongates and further defines the waist taper |

---

## 20. Back

| Attribute | Specification |
| --- | --- |
| Posture | Straight, controlled spinal alignment — no visible slouch or forward curve, consistent with §34 |
| Muscle definition | Lean, toned latissimus and upper-back definition consistent with athletic conditioning and combat training background |
| Shoulder blades | Defined but not sharply protruding, visible subtly under fitted or backless garments |
| Skin | Consistent golden-tan pearlescent tone (§21) |

---

## 21. Legs

Part of the "long, toned legs" identity-critical trait (IC-07).

| Attribute | Specification |
| --- | --- |
| Length | Long, proportionate to her tall 1.81 m frame — legs read as a visually dominant proportion of her total height |
| Build | Toned, athletic, lean muscle definition through thigh and calf, consistent with training discipline, never heavily muscled/bulky |
| Thighs | Firm, proportionate, defined quadriceps/hamstring tone visible in fitted or athletic-wear contexts |
| Calves | Defined, moderate muscle shape, consistent with an active, trained physique |
| Knees | Proportionate, unremarkable, smooth |
| Skin | Consistent golden-tan pearlescent tone (§21) throughout |

---

## 22. Feet

| Attribute | Specification |
| --- | --- |
| Size | Proportionate to her tall frame — not exaggerated in either direction |
| Shape | Standard elegant human foot structure, moderate arch |
| Default footwear | Frequently shown footwear-clad per catalogued outfits (see DOC-006); bare feet, when depicted, follow the same golden-tan skin tone consistency (§21) |

---

## 23. Skin

Locked per IC-05. This is a full elaboration of the Fixed Appearance Block's skin description.

| Attribute | Specification |
| --- | --- |
| Base tone | Golden-tan, faint and even — not deep/dark tan, not pale |
| Finish quality | Almost pearlescent glow — a subtle luminous quality distinct from oily shine or matte flatness |
| Texture | Smooth and even overall; see §24 for micro-texture detail |
| Shimmer behavior | Catches light with a subtle natural shimmer — most visible on high planes (cheekbone, collarbone, shoulder) under directional light; must never read as glitter/cosmetic shimmer product, only skin's natural light response |
| Undertone | Warm-golden undertone dominant, with a faint cool cast beneath from the Scandinavian ancestral contribution (§2.2) — produces the "pearlescent" quality specifically because warm and cool undertones coexist |
| Consistency requirement | Uniform across all visible body areas (face, neck, chest, arms, hands, legs) — no tan-line contrast, no patchiness, per IC-05 zero-tolerance |
| Blemishes/marks | None by default — clean, smooth complexion; DOC-004 does not currently define any birthmark, scar, or unique skin marking (see §31, Unique Identifiers, for the one documented exception) |

---

## 24. Hair

Locked per IC-02, IC-03, IC-04.

### 24.1 Base Specification

| Attribute | Specification |
| --- | --- |
| Color | Dark brown, nearly black — not pure black, retains a subtle warm brown depth visible in direct light |
| Length | Long — falls well past shoulder length, at minimum mid-back length when worn loose |
| Texture | Sleek, straight, smooth strand structure — no natural curl or wave pattern |
| Density | Full, thick without being voluminous/bulky — reads as healthy and well-maintained |
| Part | Center-to-slightly-off-center part, clean and precise |

### 24.2 Default Styles

| Style | Description |
| --- | --- |
| Tight high ponytail (primary default) | Hair pulled back with precision to a high crown position, smooth surface with no flyaways except the deliberate face-framing strands (§24.5), tail falls straight and sleek down the back |
| Neat side braid (secondary default) | A single, tightly woven braid falling over one shoulder, smooth and controlled, consistent with her precision-styling habit (DOC-003 H-04) |
| Loose (leisure/intimate contexts only) | Worn down, per DOC-002 AE-03 — permitted variation, not a default, reserved for off-duty/private scene contexts |

### 24.3 Face-Framing Strands

A few loose strands are always permitted framing the face even in tied styles — this is an explicit part of the Fixed Appearance Block and should not be omitted even in the tightest ponytail rendering, as it softens the otherwise severe precision without compromising the "controlled" read.

---

## 25. Hair Movement

| Attribute | Specification |
| --- | --- |
| Ponytail/braid motion | Falls and swings as a single, cohesive, weighted mass — consistent with thick, healthy, sleek hair; no frizzy fragmentation |
| Loose-strand motion | Face-framing strands move independently and lightly, responsive to air movement (wind, walking) |
| Wind response | Reads as elegant and controlled even in motion — hair sweeps rather than scatters chaotically, reinforcing the composed character read even during dynamic poses |
| Stillness default | At rest/no-wind, hair holds its styled shape with minimal loose movement, consistent with precision styling |

---

## 26. Hair Shine

| Attribute | Specification |
| --- | --- |
| Base shine quality | Sleek, glossy highlight consistent with healthy, well-maintained dark hair |
| Highlight behavior | A clean, elongated specular highlight along the crown and ponytail/braid length under directional light (particularly golden-hour and studio key light) |
| Color of highlight | Warm-toned highlight where lit by golden/warm light sources; cooler, silvery highlight under neutral or cool studio light — hair should respond naturally to scene lighting temperature |
| Never rendered | Dull, flat, or matte hair texture — shine is a consistent, non-negotiable quality of her hair rendering |

---

## 27. Hair Physics

| Attribute | Specification |
| --- | --- |
| Weight behavior | Reads as naturally heavy/dense — swings and settles with real mass, not weightless/floaty |
| Ponytail dynamics | Swings as a unified strand-mass in motion (walking, turning, wind), settling back to a controlled hang at rest |
| Braid dynamics | Rigid-adjacent structure, moves as a single unit with minimal individual-strand separation |
| Loose-hair dynamics (leisure contexts) | Falls naturally with sleek drape, minimal volume/poof, consistent with the straight, sleek texture (§24.1) |
| Collision behavior | Hair drapes naturally over shoulders/collar without unnatural clipping through garments or body in generation |

---

## 28. Skin Texture

| Attribute | Specification |
| --- | --- |
| Macro texture | Smooth, even, healthy — minimal visible pore texture at portrait distance |
| Micro texture (close-up) | Fine, natural pore detail visible only at true macro/close-up range — avoids both airbrushed-plastic over-smoothing and excessive pore/blemish emphasis |
| Fine lines | None emphasized — consistent with her young-adult age presentation (DOC-002 VC-06) |
| Highlight response | Subtle natural shimmer (§23) concentrates on cheekbone, brow bone, bridge of nose, cupid's bow, collarbone, and shoulder — the classic highlight zones, but restrained rather than glossy/wet-look |

---

## 29. Micro Details

| ID | Detail | Description |
| --- | --- | --- |
| MD-01 | Eye catch-light | A single, clean catch-light in each eye under directional lighting — reinforces the "calculating and intense" gaze quality |
| MD-02 | Jaw muscle definition | Very subtle masseter definition visible only when jaw is set/tense (rare — e.g., controlled-anger states per DOC-003 §7.2) |
| MD-03 | Collarbone shadow | Soft, natural shadow beneath the collarbone under most lighting, consistent with lean shoulder/chest structure |
| MD-04 | Ponytail base flyaways | One or two extremely fine, barely-visible flyaway hairs at the ponytail base is acceptable and adds realism without contradicting the "precision" read — should not be exaggerated into a messy look |
| MD-05 | Lip texture | Fine natural lip-line texture visible at close range beneath the smooth default finish (§7) |
| MD-06 | Nail bed | Natural pink nail bed visible beneath the neutral/bare default nail finish (§17) |

---

## 30. Body Proportions

| Attribute | Specification |
| --- | --- |
| Total height | 1.81 m (ground truth) |
| Overall build classification | Athletic, statuesque |
| Silhouette shape | Broad shoulders → tapered narrow waist → hip flare to 99 cm → long legs — a pronounced, elegant taper-and-flare, not a straight column |
| Bust-waist-hip ratio | 98–63–99 (ground truth) — a dramatic, athletic hourglass proportion |
| Leg-to-torso ratio | Leg-dominant — legs read as the visually longer proportion of her total height, consistent with "long, toned legs" in the Fixed Appearance Block |
| Limb length | Long relative to torso — arms and legs both read as elongated, contributing to the "statuesque" quality |
| Bone frame classification | Medium-to-broad frame at the shoulder, narrow at the waist — never petite-framed |

---

## 31. Symmetry

| Attribute | Specification |
| --- | --- |
| Facial symmetry | Strong bilateral symmetry, explicitly called out in the Fixed Appearance Block ("strong, symmetrical jawline") — left and right cheekbone height, eye shape/size, and jaw angle should match closely |
| Permitted asymmetry | The faint default smile (§9) is asymmetric by design (one corner lifts) — this is the sole intentional, canon asymmetry in her default expression |
| Body symmetry | Standard bilateral body symmetry — shoulders level, hips level at neutral stance, no intentional asymmetric body markers beyond the one exception below |

---

## 32. Unique Identifiers

| ID | Identifier | Description |
| --- | --- | --- |
| UI-01 | Gray-blue eye color | The single most identity-critical visual marker (§3); no other catalogued character in this studio shares this exact eye color per DOC-002 §7 BC-04 cross-character distinction |
| UI-02 | Golden Harpy Eagle emblem | Not an anatomical feature but a constant accompanying visual signature (DOC-002 IC-16) — always present in brand-context imagery, catalogued fully in DOC-006 |
| UI-03 | Asymmetric faint smile | The specific one-corner-lift default soft expression (§9, §31) is a recognizable, repeatable signature expression, not a generic "slight smile" |
| UI-04 | Cheekbone-jaw architecture | The specific combination of high cheekbones + strong symmetrical jaw + tapered chin is Halia's most distinctive facial signature and should be prioritized for consistency above secondary features (nose, ear shape) if any model output must trade off detail fidelity |

*Note: No birthmarks, tattoos, scars, or asymmetric body markings are currently canon. Should a future document (via Amendment Procedure) introduce one, it must be added here and cross-referenced in DOC-006/DOC-007 as appropriate.*

---

## 33. Facial Ratios

Standard portrait-proportion guidelines, adapted to Halia's specific structure for generation consistency:

| Ratio Guideline | Halia's Application |
| --- | --- |
| Facial thirds (hairline–brow / brow–nose base / nose base–chin) | Approximately even thirds, with a very slight elongation in the lower third due to jaw structure — reinforces the strong jawline read |
| Facial fifths (horizontal, eye-width increments) | Standard five-eye-width face proportion; eyes spaced one eye-width apart (§3) |
| Interpupillary-to-nose-width | Nose width approximately equal to the distance between the inner corners of the eyes — standard, unremarkable proportion (consistent with "refined" nose, §6) |
| Lip-to-nose vertical spacing | Moderate, unremarkable — the lip fullness (§7) is a volume trait, not a spacing trait |
| Cheekbone width vs. jaw width | Cheekbone width slightly exceeds jaw width, tapering to the chin — the defining ratio behind the "sharp and elegant" face read |
| Chin-to-jaw angle | A defined, moderately acute angle (not a soft round curve) at the jaw corner — key to the "strong jawline" trait |

---

## 34. Color Palette (Anatomical)

Distinct from the brand/wardrobe palette (DOC-002 IC-15) — this table governs the natural anatomical coloring only.

| Feature | Color Reference |
| --- | --- |
| Skin | Golden-tan, pearlescent — approximate warm mid-tone with golden undertone, faint cool cast beneath |
| Eyes | Gray-blue (slate-toned blue with gray cast) |
| Hair | Dark brown, nearly black (warm-brown depth visible in direct light, not blue-black) |
| Eyebrows/lashes | Dark brown, slightly deeper than hair |
| Lips | Natural rosy-nude, consistent with warm skin undertone |
| Nails (default) | Natural pink bed, bare or neutral/nude polish |

This anatomical palette is permanently distinct from, and should never be confused with, the deep grayish-blue/graphite/silver/gold brand palette applied to wardrobe, environment, and brand assets (DOC-002 IC-15) — Halia's *body* is warm-toned; her *styling* is cool-toned. This contrast is intentional and central to her overall visual identity.

---

## 35. Lighting Behavior

How Halia's specific anatomy and skin/hair qualities should respond to light, for consistent rendering across scenes (cross-references DOC-008, Photography Bible, for full lighting doctrine):

| Lighting Condition | Expected Behavior |
| --- | --- |
| Golden-hour backlight (default/signature, per DOC-002 PC-02) | Skin's golden-tan tone intensifies and glows; hair rim-lights with a warm halo along the crown/ponytail edge; eyes may appear slightly darker/more saturated against the warm backlight, catch-light still visible |
| Soft frontal/key light | Skin's pearlescent shimmer reads clearly on cheekbone/brow highlight zones (§28); eyes show clean catch-light (MD-01); even, flattering full-face illumination |
| Hard top-down light | Subtle shadow beneath cheekbones and brow ridge — must not exaggerate into harsh, unflattering hollows; eyes may shadow slightly under the brow |
| Cool/neutral studio light | Hair shine shifts cooler/silvery (§26); skin retains its warm undertone but with the cool ancestral cast (§23) more visible — this is the lighting condition that most clearly shows both ancestry contributions at once |
| Low light / silhouette | Statuesque silhouette (broad shoulder–narrow waist–hip flare–long legs, §30) must remain legible even in silhouette or low-key lighting — the body proportion is itself an identity marker, not just the face |
| Direct sun / high contrast | Natural shimmer (§23) becomes most pronounced; strong catch-light in eyes; hair gloss highlight is sharp and elongated (§26) |

---

## 36. Material Behavior

How real-world materials (skin, hair, and by extension nearby fabric per DOC-006) should behave physically for photorealistic consistency:

| Material | Behavior |
| --- | --- |
| Skin | Sub-surface-scattering-consistent softness at edges (ears, fingers, nose bridge under strong backlight) rather than flat opaque rendering — critical to the "pearlescent glow" quality (§23) |
| Hair | Behaves as a dense, glossy, weighted mass (§27) — individual strand rendering at close range, cohesive mass rendering at distance |
| Eyes | Wet-surface specular behavior — moist catch-light and subtle corner tear-duct shine, never a flat/matte iris render |
| Nails | Slight natural gloss even at bare/neutral finish (§17) — never fully matte |
| Lips | Subtle natural sheen (§7) — soft specular response to light, not high-gloss wet-look by default |

---

## 37. Condensed Fixed Appearance Block (Prompt-Engine Reference)

Per DOC-002 PRC-02, when the full Fixed Appearance Block plus a Variable Scene Block would exceed the 1990-character limit, the following condensed form MAY be used instead — it preserves every Identity-Critical Trait from §3.1 of DOC-002 while reducing character count. This condensed form is authoritative for DOC-010 (Prompt Engine) and is the only approved compression of the Fixed Appearance Block.

> "Photorealistic portrait of Halia Aetherius, a composed and striking young woman, 1.81m tall, athletic and statuesque build, broad shoulders, a full 98D bust, a narrow 63cm waist, and 99cm hips forming a dramatic hourglass taper, long toned legs. Golden-tan pearlescent skin, sharp elegant face, high cheekbones, strong symmetrical jawline. Long, sleek dark brown hair nearly black, in a tight high ponytail or side braid, loose strands framing the face. Striking gray-blue eyes, calculating and intense, naturally arched dark brows. Straight refined nose, full lips in a composed serious line, faint hint of a smile. Impeccable upright posture, quiet authority."

Character count of condensed block: approximately 660 characters, leaving substantial budget for the Variable Scene Block and Style Tag within the 1990-character ceiling.

---

## 38. Compliance Statement

This document has been checked against DOC-002 (Project Rules) in full:

- Every Identity-Critical Trait (IC-01 through IC-16) is represented explicitly, in full anatomical detail, with zero contradiction.
- No section introduces a visual element that would violate any Forbidden Change (§11 of DOC-002).
- All measurements match the ground-truth values (height 1.81 m, bust 98 cm/98D, waist 63 cm, hip 99 cm) exactly, per §0.
- The anatomical color palette (§34) is explicitly distinguished from the brand/wardrobe palette (DOC-002 IC-15) to prevent future document confusion.
- The condensed Fixed Appearance Block (§37) preserves all IC traits and is registered as the sole approved compression, per PRC-02.

**End of DOC-004 — Visual DNA v1.0**
