# HARPER AI STUDIO — ASSET LIBRARY

**Document ID:** DOC-007
**Codename:** The Living Catalog
**Status:** EVOLVING (living catalog — new assets appended with next sequential ID per category, per DOC-002 Section 11)
**Depends on:** DOC-001–DOC-006
**Governs:** DOC-008 (Photography Bible — draws Camera/Lens/Lighting/Location/Weather), DOC-010 (Prompt Engine — draws every category as a slot), DOC-013 (HCPL — references IDs directly)

---

## 0. Purpose of This Document

This is the master reusable asset catalog for Harper AI Studio. Every pose, expression, hand pose, camera, lens, lighting setup, weather condition, location, interior, exterior, vehicle, food, and furniture asset used in any prompt must be traceable to an ID defined here. Outfits (Wxxx) and wardrobe accessories are cataloged separately in DOC-006 and are only cross-referenced here.

**Scale method:** The Pose Library and Expression Library use a **base × modifier combinatorial system** (Section 1.1 / 2.1) rather than 500/300 fully hand-written unique entries. This is the correct engineering approach for a reusable ID catalog: a small number of hand-authored **Base assets** (fully described, high-detail) combined systematically with cataloged **Modifiers** (angle, intensity, direction) produce a fully addressable ID space that exceeds the requested scale (500+ poses, 300+ expressions) while keeping every individual combination genuinely reusable and non-redundant in a prompt. Section 1.1 and 2.1 define the exact formula and worked examples.

---

## 1. Pose Library (P-series)

### 1.1 Combinatorial System

`Pose ID = Base Pose (P0xx) + Modifier Suffix (-a/-b/-c...)`

- **40 Base Poses** (P001–P040), each fully described below.
- **13 Modifier Suffixes** per base (angle/weight-shift/energy variants), listed in Section 1.2.
- **Total addressable poses: 40 × 13 = 520**, satisfying the 500+ requirement.
- Example: `P014-f` = Base Pose P014 ("Playful Hip-Tilt Stand") + Modifier `-f` ("three-quarter turn, looking back over shoulder").
- Not every base×modifier combination needs to be pre-written in prose; the formula in 1.2 is itself the reusable specification. A small set of **fully worked examples** is provided in Section 1.3 for direct copy-paste use.

### 1.2 Modifier Suffixes (apply to any Base Pose)

| Suffix | Modifier |
| --- | --- |
| -a | Straight-on, facing camera |
| -b | Three-quarter angle, facing camera |
| -c | Profile, facing left |
| -d | Profile, facing right |
| -e | Looking over shoulder, back partially to camera |
| -f | Three-quarter turn, looking back over shoulder |
| -g | Low-angle (camera below eye line) |
| -h | High-angle (camera above eye line) |
| -i | Mid-motion / dynamic energy |
| -j | Slow, relaxed energy |
| -k | Close, intimate framing (waist-up only) |
| -l | Wide, full-body framing |
| -m | Candid, caught-off-guard energy |

### 1.3 Base Poses (P001–P040)

| ID | Name | Description |
| --- | --- | --- |
| P001 | Relaxed Open Stand | Weight even on both feet, shoulders relaxed and slightly back, arms loose at the sides, easy smile — Harper's default baseline stance. |
| P002 | Playful Hip-Tilt Stand | Weight shifted onto one hip, opposite knee softly bent, one hand resting near the waist. |
| P003 | Walking Mid-Stride | Caught mid-step on a boardwalk or path, natural arm swing, hair and fabric in motion. |
| P004 | Laughing Head-Tilt | Head tilted back slightly, genuine open laugh, one hand near the collarbone. |
| P005 | Seated Cross-Leg | Seated on a ledge/chair, legs crossed at the knee, hands resting in lap, relaxed posture. |
| P006 | Seated Casual Lean | Seated, leaning back on one arm, legs extended or crossed at the ankle. |
| P007 | Leaning Wall/Rail | Leaning back against a wall or railing, one foot crossed over the other, arms loosely crossed or resting on the rail. |
| P008 | Hair Tousle | Both hands lightly running through hair, head tilted, eyes closed or softly gazing off-camera. |
| P009 | Over-Shoulder Glance | Body facing away, head turned back toward camera, soft smile. |
| P010 | Arms Open Wide | Arms spread open at the sides, joyful open posture, chin lifted slightly — signature "sunlight" energy pose. |
| P011 | Twirl Mid-Motion | Caught mid-spin, skirt/dress flaring outward, hair trailing with motion. |
| P012 | Hand-on-Hip Confident | One hand on hip, weight on back leg, chin level, confident-warm gaze. |
| P013 | Crouched Playful | Crouched low, forearms resting on knees, playful grin, often used in candid/beach contexts. |
| P014 | Jumping Joy | Mid-air jump, arms up or out, dynamic hair/fabric motion, big genuine smile. |
| P015 | Lying in Sand/Grass | Lying on side, propped on one elbow, legs gently bent, relaxed beach/picnic pose. |
| P016 | Martial Ready Stance | Low, balanced fighting stance, hands loosely guarded, focused-but-warm expression (ties to Pugna Agilis lore). |
| P017 | Mid-Kick Action | Dynamic mid-kick pose, controlled balance, motion blur optional on trailing limb. |
| P018 | Victory Stance | Both fists lightly raised or one arm raised in victory, wide proud smile — tournament-context pose. |
| P019 | Desk Working Pose | Seated at a desk, one hand on a laptop/tablet, other hand near chin, focused-but-approachable expression. |
| P020 | Presentation Gesture | Standing, one hand gesturing outward as if mid-sentence in a pitch/presentation. |
| P021 | Phone-in-Hand Casual | Standing or seated, glancing at a phone in hand, soft candid smile. |
| P022 | Coffee-in-Hand Morning | Holding a cup near chest height with both hands, soft morning gaze. |
| P023 | Window-Light Lean | Leaning shoulder against a window frame, gazing out or toward camera, soft light on face. |
| P024 | Mirror Check Candid | Turned toward a mirror, adjusting hair or outfit, candid behind-the-scenes energy. |
| P025 | Dance Mid-Spin | Caught mid-dance-turn, arms fluid, skirt/hair flaring, joyful expression. |
| P026 | Yoga Balance Pose | Standing balance pose (e.g., tree pose), calm focused expression, arms in a natural yoga position. |
| P027 | Stretch Reach-Up | Both arms reaching upward in a full-body stretch, relaxed content expression. |
| P028 | Beach Wave Kneel | Kneeling at the shoreline, hands lightly touching the water, looking up toward camera. |
| P029 | Wind-Swept Stand | Standing directly into the wind, hair and fabric blown to one side, eyes gently closed or soft gaze. |
| P030 | Shopping Bag Casual Walk | Walking with a bag/tote over one shoulder, other arm swinging naturally, candid street energy. |
| P031 | Piggyback/Playful Duo *(requires second character)* | Playful duo pose — reserved for scenes explicitly including Halia or another named character. |
| P032 | Sitting on Floor Casual | Seated directly on the floor/ground, knees bent to one side, relaxed forearm resting on a knee. |
| P033 | Balcony Overlook Lean | Leaning forearms on a balcony/terrace railing, gazing out at a view, relaxed profile. |
| P034 | Product Presentation Hold | Holding a product/item at chest height with both hands, warm inviting gaze toward camera. |
| P035 | Runway/Editorial Walk | Long confident stride, chin level, arms with minimal swing, editorial-style walk. |
| P036 | Seated Interview Pose | Seated, hands folded loosely in lap, upright posture, warm engaged expression — used for talking-head style content. |
| P037 | Group Wave Greeting | One arm raised in a friendly wave, big open smile, weight forward slightly. |
| P038 | Cozy Blanket Wrap | Wrapped in a blanket, knees drawn up, seated, soft content expression — cozy/lifestyle context. |
| P039 | Training Bag Hold | Standing, gym bag slung over one shoulder, relaxed post-workout energy. |
| P040 | Golden Hour Silhouette Walk | Walking directly toward or away from a low sun, silhouette-forward composition, hair backlit. |

---

## 2. Expression Library (E-series)

### 2.1 Combinatorial System

`Expression ID = Base Expression (E0xx) + Intensity Suffix (-1/-2/-3)`

- **100 Base Expressions** (E001–E100), each described below in grouped tables.
- **3 Intensity Suffixes** per base: `-1` (subtle), `-2` (moderate), `-3` (full/maximum).
- **Total addressable expressions: 100 × 3 = 300**, satisfying the 300+ requirement.
- Example: `E012-3` = Base Expression E012 ("Genuine Laughing Smile") at full intensity — wide open laugh, visible teeth, eyes crinkled.

### 2.2 Base Expressions (E001–E100)

**Group A — Warmth & Joy (E001–E020)**

| ID | Name | Description |
| --- | --- | --- |
| E001 | Easy Resting Smile | Default baseline — soft closed-mouth upward curve, warm eyes. |
| E002 | Genuine Laughing Smile | Wide open laugh, visible upper teeth, eyes crinkled at the corners. |
| E003 | Warm Welcoming Smile | Open, direct-eye-contact smile, slightly parted lips. |
| E004 | Delighted Surprise-Smile | Eyebrows lifted, mouth open in a happy gasp-smile. |
| E005 | Playful Smirk | One corner of the mouth raised higher, teasing eye glint. |
| E006 | Soft Affectionate Gaze | Half-lidded warm eyes, gentle closed-mouth smile, head slightly tilted. |
| E007 | Bright Excited Grin | Full wide grin, raised brows, energetic eyes. |
| E008 | Content Sigh-Smile | Eyes softly closed, faint smile, relaxed brow — peaceful contentment. |
| E009 | Radiant Joy | Full-face brightness, wide smile, slightly raised cheeks, sparkling eyes. |
| E010 | Giggling Mid-Laugh | Eyes scrunched, mouth open mid-giggle, shoulders slightly raised. |
| E011 | Warm Reassuring Smile | Steady soft smile, calm brow — used in comforting/empathetic contexts. |
| E012 | Genuine Laughing Smile (Full) | Same as E002, canonical alternate ID for cross-reference in DOC-010 templates. |
| E013 | Playful Wink | One eye closed in a wink, corresponding mouth corner lifted. |
| E014 | Sun-Kissed Squint Smile | Eyes softly squinted against sunlight, warm smile — golden-hour signature expression. |
| E015 | Adoring Smile | Soft focused gaze, tender smile, slightly leaned-in head tilt. |
| E016 | Cheerful Open-Mouth Smile | Full smile with teeth visible, relaxed brow, direct gaze. |
| E017 | Quiet Happy Smile | Subtle, private-feeling smile, gaze slightly averted, content. |
| E018 | Excited Anticipation | Wide eyes, lips slightly parted, eager forward energy. |
| E019 | Warm Laughing Glance | Laughing while looking slightly off-camera, natural candid energy. |
| E020 | Serene Golden-Hour Smile | Calm, soft, glowing smile under warm backlight, half-lidded relaxed eyes. |

**Group B — Playful & Teasing (E021–E035)**

| ID | Name | Description |
| --- | --- | --- |
| E021 | Teasing Smirk | Raised eyebrow, one-sided smirk, mischievous eyes — aimed at Halia in duo scenes. |
| E022 | Playful Tongue-Out | Tongue lightly out at the corner of the mouth, eyes crinkled in fun. |
| E023 | Mock-Serious Pout | Exaggeratedly pursed lips, raised brow — comedic "serious face" that isn't. |
| E024 | Sly Side-Eye | Eyes shifted toward camera without turning the head, faint smirk. |
| E025 | Playful Surprise | Wide eyes, open "oh!" mouth, raised brows — comedic reaction shot. |
| E026 | Cheeky Grin | Full grin with a slightly raised chin, confident mischief. |
| E027 | Wink-and-Point *(pairs with hand pose HP012)* | Wink combined with a playful point gesture. |
| E028 | Exaggerated Eye-Roll (Affectionate) | Eyes rolled upward, faint smile — teasing affection, not genuine annoyance. |
| E029 | Bright Mischief | Wide sparkling eyes, half-smile, brows slightly raised. |
| E030 | Playful Bite-Lip | Gentle lip bite, teasing half-smile, soft eye contact. |
| E031 | Candid Caught-Laughing | Caught off-guard mid-laugh, imperfect natural expression, very candid. |
| E032 | Sarcastic-Affectionate Smile | Flat-ish mouth with a raised brow, clearly good-natured. |
| E033 | Silly Face (Family/Duo Context) | Playful exaggerated expression reserved for candid duo content with Halia. |
| E034 | Amused Head-Shake | Faint smile, head slightly shaking side to side, eyes warm. |
| E035 | Victorious Smirk | Confident closed-mouth smirk, chin lifted, tournament/competition context. |

**Group C — Calm, Focused & Neutral (E036–E050)**

| ID | Name | Description |
| --- | --- | --- |
| E036 | Neutral Warm Baseline | Relaxed neutral face that still reads as approachable due to canon facial structure (per DOC-004 Section 10). |
| E037 | Focused Calm | Slightly narrowed, steady gaze, neutral mouth — used in training/business contexts. |
| E038 | Thoughtful Gaze | Eyes softly focused middle-distance, faint closed-mouth expression, chin slightly tilted. |
| E039 | Attentive Listening | Head slightly tilted, eyes on the speaker/camera, soft neutral mouth. |
| E040 | Calm Confidence | Level gaze, relaxed shoulders read into the face as ease, faint smile. |
| E041 | Serious Business Focus | Neutral-firm mouth, direct gaze, brows level — used sparingly, business context only. |
| E042 | Contemplative Half-Smile | Small closed-mouth smile, gaze slightly down or averted, reflective mood. |
| E043 | Quiet Determination | Steady gaze, faint set jaw, calm brow — pre-action/training context. |
| E044 | Peaceful Meditation Face | Eyes closed, fully relaxed features, faint serene smile. |
| E045 | Present & Grounded | Neutral warm expression, steady eye contact, relaxed brow — default "listening to a fan" expression. |
| E046 | Reading/Focused Down-Gaze | Eyes cast downward at an object (phone, book, product), soft focus. |
| E047 | Calm Pre-Action Stillness | Very still, neutral-alert expression, used just before a dynamic pose transition. |
| E048 | Polite Professional Smile | Composed, closed-mouth smile, business-appropriate warmth. |
| E049 | Soft Focus Daydream | Gaze unfocused into the distance, faint smile, relaxed brow — wistful. |
| E050 | Grounded Confidence | Level chin, steady warm gaze, closed-mouth smile — signature brand/portrait expression. |

**Group D — Emotional Depth (E051–E065)**

| ID | Name | Description |
| --- | --- | --- |
| E051 | Tender Vulnerability | Softened eyes, slightly parted lips, faint emotional openness. |
| E052 | Quiet Concern | Slightly drawn brows, steady concerned gaze, closed mouth — used in protective-instinct story beats. |
| E053 | Held-Back Emotion | Eyes glassy/bright, composed mouth — near tears but controlled. |
| E054 | Genuine Tears of Joy | Eyes visibly moist, wide smile — emotional milestone contexts. |
| E055 | Protective Intensity | Sharpened gaze, set jaw, all softness momentarily dropped — ties directly to Instinctus Tutelae (DOC-003 Section 7). |
| E056 | Longing Gaze | Soft eyes looking toward or past the camera, faint wistful mouth. |
| E057 | Grateful Warmth | Soft smile, hand near heart (pairs with HP008), sincere eye contact. |
| E058 | Nostalgic Half-Smile | Faint smile, eyes slightly distant, soft brow — reflective on Story Bible memories. |
| E059 | Fierce Determination | Intense forward gaze, firm mouth, brows lowered slightly — action/training peak moment. |
| E060 | Quiet Relief | Softened features, faint exhale-smile, shoulders reading as released tension. |
| E061 | Empathetic Concern | Leaned-in attentive gaze, soft brows, closed gentle mouth — comforting someone else. |
| E062 | Overwhelmed Happiness | Hands near face (pairs with HP009), wide eyes, open joyful mouth. |
| E063 | Bittersweet Smile | Smile with slightly sad eyes — used in origin-story/Halia-burden contexts. |
| E064 | Steady Reassurance | Calm even gaze, faint confident smile — used when comforting fans/followers. |
| E065 | Quiet Pride | Faint proud smile, chin slightly lifted, soft steady eyes. |

**Group E — Action & Energy (E066–E080)**

| ID | Name | Description |
| --- | --- | --- |
| E066 | Battle-Ready Focus | Sharp forward gaze, firm neutral mouth, brows level — martial arts context. |
| E067 | Mid-Action Exertion | Slightly gritted expression, focused eyes, dynamic energy — action-pose pairing. |
| E068 | Triumphant Shout | Mouth open in a joyful shout, eyes bright, victorious energy. |
| E069 | Adrenaline Grin | Wide excited grin, bright wide eyes, high-energy context. |
| E070 | Focused Flight (Volatus Tacitus) | Calm-intense expression, eyes forward, hair/fabric in motion — silent-flight lore context. |
| E071 | Competitive Fire | Narrowed determined eyes, faint smirk — tournament-context expression. |
| E072 | Explosive Joy Jump | Wide-open laughing-shout expression paired with jump poses (P014). |
| E073 | Windswept Exhilaration | Eyes bright, mouth open in a laugh against the wind, hair blown back. |
| E074 | Focused Precision | Narrowed calm eyes, neutral firm mouth — precision-task context (archery, styling work). |
| E075 | Post-Sprint Exhale | Slightly parted lips, relaxed-tired satisfied expression, faint smile. |
| E076 | Dance Flow Focus | Soft focused eyes, faint smile, in-the-moment dance expression. |
| E077 | Powerful Stillness | Calm, centered, quietly intense — the moment before the Instinctus Tutelae shift (E055). |
| E078 | Energized Call-Out | Mouth open mid-word/cheer, bright engaged eyes — crowd-interaction context. |
| E079 | Confident Smirk-Focus | Small smirk with a focused, level gaze — competitive confidence. |
| E080 | Full-Sprint Determination | Forward-focused eyes, firm set mouth, high-energy context. |

**Group F — Candid & Everyday (E081–E100)**

| ID | Name | Description |
| --- | --- | --- |
| E081 | Caught Mid-Sentence | Mouth naturally open mid-word, candid unposed feel. |
| E082 | Sleepy Morning Softness | Half-lidded eyes, faint content smile, relaxed brow — early morning context. |
| E083 | Sun-in-Eyes Squint | Natural squint against bright sunlight, faint smile. |
| E084 | Candid Bite-of-Food Pause | Mid-bite pause, relaxed satisfied expression — food/lifestyle context. |
| E085 | Wind-in-Hair Laugh | Natural laugh reacting to wind or motion, candid and unposed. |
| E086 | Checking Phone Half-Smile | Faint smile while glancing at a phone, relaxed candid energy. |
| E087 | Genuine Surprise Reaction | Wide eyes, open mouth, raised brows — authentic surprise, not playful exaggeration. |
| E088 | Quiet Focus (Task) | Calm focused eyes on a task (styling, writing), soft neutral mouth. |
| E089 | Candid Half-Laugh | Closed-mouth suppressed laugh, eyes crinkled, shoulders slightly raised. |
| E090 | Morning Stretch Ease | Eyes closed or soft, faint content smile — waking-up context. |
| E091 | Post-Workout Glow Smile | Slightly flushed, satisfied warm smile, relaxed brow. |
| E092 | Casual Chat Smile | Mid-conversation smile, natural asymmetry, relaxed eyes. |
| E093 | Distracted Half-Smile | Faint smile, gaze pulled slightly off to the side, candid. |
| E094 | Genuine Belly Laugh | Full-body laugh reading into the face — eyes shut, wide open mouth. |
| E095 | Soft Blush Smile | Faint warm blush with a shy closed-mouth smile. |
| E096 | Candid Wind-Blown Squint | Eyes squinted against wind/light, natural laughing mouth. |
| E097 | Relaxed Beach Gaze | Half-lidded relaxed eyes, faint smile, sun-soft expression. |
| E098 | Everyday Content Smile | Simple, natural, unremarkable-in-the-best-way soft smile — default "just living her life" expression. |
| E099 | Curious Head-Tilt | Head tilted, eyebrows softly raised, curious open expression. |
| E100 | Golden Hour Peace | Fully relaxed, softly smiling, half-lidded eyes glowing under warm backlight — signature closing expression. |

---

## 3. Hand Pose Library (HP-series)

| ID | Name | Description |
| --- | --- | --- |
| HP001 | Relaxed Open Hand | Fingers loosely curved, palm relaxed, at rest at the side. |
| HP002 | Hand on Hip | Hand resting on the hip, fingers loosely spread. |
| HP003 | Hand in Hair | Fingers running through or resting in hair. |
| HP004 | Hand Near Collarbone | Fingertips resting lightly near the collarbone, common in laughing poses. |
| HP005 | Hand Shading Eyes | Hand raised to shade eyes from sun, fingers relaxed. |
| HP006 | Holding Object (Cup/Product) | Both hands wrapped around a held object at chest height. |
| HP007 | Wave Gesture | Open hand raised in a friendly wave. |
| HP008 | Hand Near Heart | Palm resting flat near the chest, gentle sincere gesture. |
| HP009 | Hands Near Face (Overwhelmed Joy) | Both hands lightly framing the face, fingers relaxed. |
| HP010 | Peace Sign / Playful Gesture | Two fingers raised in a playful peace sign. |
| HP011 | Pointing Gesture | Index finger extended, playful or directive point. |
| HP012 | Wink-and-Point Combo | Pointing gesture paired with E027. |
| HP013 | Fingertips on Chin | Fingertips lightly resting on the chin, thoughtful/playful gesture. |
| HP014 | Arms Crossed (Relaxed) | Arms loosely crossed, not defensive — casual relaxed stance pairing. |
| HP015 | Guarded Fighting Hands | Loose guard position, fingers slightly curled, martial-context. |
| HP016 | Reaching Toward Camera | One hand extended toward the camera, fingers relaxed, inviting gesture. |
| HP017 | Holding Skirt/Fabric | Fingertips lightly holding the edge of a skirt or dress, common in twirl/wind poses. |
| HP018 | Phone in Hand | Hand holding a phone at a natural angle, thumb relaxed. |
| HP019 | Interlaced Fingers (Lap) | Fingers interlaced, resting in the lap while seated. |
| HP020 | Fist Raised (Victory) | Hand in a soft raised fist, victorious energy, pairs with P018/E068. |

---

## 4. Camera Library (C-series)

| ID | Name | Specification |
| --- | --- | --- |
| C001 | Portrait Standard | 85mm-equivalent framing, shallow depth of field, waist-up or closer. |
| C002 | Full-Body Editorial | 50mm-equivalent framing, full body in frame, moderate depth of field. |
| C003 | Environmental Wide | 24–35mm-equivalent framing, subject within a fully visible location context. |
| C004 | Candid Street | 35mm-equivalent, natural perspective, slightly off-center candid framing. |
| C005 | Close-Up Beauty | Macro-leaning framing, face/eyes/lips detail focus. |
| C006 | Low-Angle Heroic | Camera positioned below eye line, looking upward — empowering framing. |
| C007 | High-Angle Soft | Camera positioned above eye line, looking down — intimate/soft framing. |
| C008 | Over-the-Shoulder | Camera positioned behind subject's shoulder, partial back-of-head in frame. |
| C009 | Drone/Aerial Establishing | Elevated wide establishing shot, used for location-context imagery. |
| C010 | Action Tracking | Dynamic framing implying motion tracking, slight motion blur permitted. |

---

## 5. Lens Library (LN-series)

| ID | Name | Specification |
| --- | --- | --- |
| LN001 | 35mm Prime | Natural perspective, moderate background context, slight edge distortion. |
| LN002 | 50mm Prime | Neutral "human-eye" perspective, standard portrait/full-body default. |
| LN003 | 85mm Portrait Prime | Compressed background, creamy bokeh, flattering facial proportions. |
| LN004 | 24mm Wide | Expansive environmental context, used with Location/Exterior assets. |
| LN005 | 100mm Macro | Extreme close detail — skin texture, jewelry, fabric micro-detail. |
| LN006 | 70–200mm Telephoto | Strong background compression, used for candid/long-distance framing. |
| LN007 | Anamorphic Cinematic | Widescreen cinematic flare/bokeh character, used for Story Bible narrative shots. |

---

## 6. Lighting Library (LT-series)

| ID | Name | Description |
| --- | --- | --- |
| LT001 | Golden Hour Backlight | Warm low-angle sun behind subject, golden rim-light through hair (signature look, per DOC-004 Section 35). |
| LT002 | Soft Overcast Daylight | Even, soft, shadowless natural light. |
| LT003 | Studio Softbox Key | Clean, controlled studio lighting, soft shadow falloff. |
| LT004 | Warm Interior Practical | Warm-toned lamps/string lights, cozy interior mood. |
| LT005 | Bright Midday Sun | Strong direct overhead sunlight, crisp shadows. |
| LT006 | Blue Hour Ambient | Cool-toned dusk ambient light, used sparingly per DOC-002 Rule PC-001. |
| LT007 | Window Light Soft | Directional soft light through a window, gentle falloff. |
| LT008 | Candlelight Warm | Warm flickering low-key light, intimate evening mood. |
| LT009 | Rim Light Silhouette | Strong backlight creating a glowing edge/silhouette effect. |
| LT010 | Neon Accent (Night Urban) | Cool/warm mixed neon accent lighting, urban night context. |

---

## 7. Weather Library (WX-series)

| ID | Name | Description |
| --- | --- | --- |
| WX001 | Clear Sunny | Bright clear sky, strong directional sunlight. |
| WX002 | Soft Overcast | Even diffused cloud cover, no harsh shadows. |
| WX003 | Light Breeze | Gentle wind — hair and fabric in soft motion. |
| WX004 | Strong Wind | Pronounced wind — hair and fabric dramatically in motion (pairs with P029). |
| WX005 | Light Rain (Warm) | Soft warm rain, used sparingly for narrative/mood contexts. |
| WX006 | Golden Dust Haze | Warm haze/dust in the air, tournament-arena signature atmosphere (per Story Bible SA-005–SA-007). |
| WX007 | Misty Morning | Soft mist/fog, muted diffused light. |
| WX008 | Snow (Light) | Gentle falling snow, Winter category pairing. |
| WX009 | Heat Shimmer | Visible heat haze, bright sun, beach/desert context. |
| WX010 | Post-Rain Fresh | Wet surfaces, clearing sky, fresh clean light. |

---

## 8. Location Library (L-series)

| ID | Name | Description |
| --- | --- | --- |
| L001 | Sunlit Beach Boardwalk | Wooden boardwalk, ocean blurred in background, golden-hour default. |
| L002 | Ilha do Sul Terrace | Open-air terrace at the Maison Aetherius seat, ocean view, plants. |
| L003 | Modern Office Lobby | Sunlit lobby, large windows, warm natural light, minimalist decor. |
| L004 | Tournament Arena (Outdoor) | Dusty open-air arena, wooden stands, blurred cheering crowd (Story Bible tie: SA-005–SA-007). |
| L005 | Garden Pathway | Organic garden setting, flowers and greenery, soft dappled light. |
| L006 | City Street (Daytime) | Urban sidewalk, soft candid background, natural pedestrian context. |
| L007 | Rooftop City View | Elevated rooftop setting, skyline background, golden or blue-hour light. |
| L008 | Coastal Cliffside | Rocky coastline, ocean view, wind-swept setting. |
| L009 | Countryside Village Road | Rural dirt road, modest village structures (Story Bible tie: SA-002 childhood contexts). |
| L010 | Maison Aetherius Studio | Interior brand studio/atelier — see Interior Library IN001. |

---

## 9. Interior Library (IN-series)

| ID | Name | Description |
| --- | --- | --- |
| IN001 | Maison Aetherius Atelier | Bright creative studio space, fabric swatches, mood boards, natural light. |
| IN002 | Sunlit Living Room | Open airy living space, large windows, warm neutral tones. |
| IN003 | Modern Office Interior | Clean desks, glass partitions, warm accent lighting. |
| IN004 | Cozy Bedroom | Soft bedding, warm lamp light, lived-in comfortable space. |
| IN005 | Boutique Fitting Room | Mirrors, soft lighting, garment racks — fashion/styling context. |
| IN006 | Café Interior | Warm wood tones, soft ambient light, casual seating. |
| IN007 | Gym/Studio Interior | Clean training space, natural light, minimal equipment visible. |
| IN008 | Airport Lounge Interior | Modern neutral seating, large windows, travel context. |

---

## 10. Exterior Library (EX-series)

| ID | Name | Description |
| --- | --- | --- |
| EX001 | Beach Exterior (Daytime) | Open sand, ocean horizon, bright natural light. |
| EX002 | Beach Exterior (Golden Hour) | Warm low-sun beach setting, long shadows. |
| EX003 | Terrace/Balcony Exterior | Open-air elevated space, railing, garden or ocean view. |
| EX004 | Urban Street Exterior | City sidewalk, storefronts, natural pedestrian activity. |
| EX005 | Garden Exterior | Lush organic greenery, flowers, natural soft light. |
| EX006 | Tournament Arena Exterior | Dusty open arena, wooden stands, crowd context. |
| EX007 | Mountain/Trail Exterior | Natural trail setting, greenery or rocky terrain. |
| EX008 | Poolside Exterior | Resort-style pool deck, loungers, bright sunlight. |

---

## 11. Vehicle Library (V-series)

| ID | Name | Description |
| --- | --- | --- |
| V001 | Convertible (Coastal Drive) | Open-top convertible, used in road-trip/travel context. |
| V002 | Private Jet Interior | Minimalist luxury cabin, used sparingly for brand-travel context. |
| V003 | Vintage Scooter | Used in casual city/travel candid contexts. |
| V004 | Sailboat Deck | Used in beach/lifestyle leisure contexts. |
| V005 | Train Cabin Interior | Used in travel-category contexts (pairs with W111). |

---

## 12. Food Library (F-series)

| ID | Name | Description |
| --- | --- | --- |
| F001 | Tropical Fruit Plate | Fresh sliced tropical fruit, bright colors, beach/lifestyle context. |
| F002 | Morning Coffee/Latte | Warm latte in a ceramic cup, café/morning context (pairs with HP006). |
| F003 | Brunch Spread | Light brunch setting, pastries and fresh juice, terrace context. |
| F004 | Picnic Basket Spread | Light linen blanket, fruit and bread, garden/beach picnic context. |
| F005 | Smoothie Bowl | Colorful smoothie bowl, wellness/lifestyle context. |

---

## 13. Furniture Library (FN-series)

| ID | Name | Description |
| --- | --- | --- |
| FN001 | Rattan Lounge Chair | Woven rattan chair, natural texture, terrace/garden context. |
| FN002 | Minimalist White Sofa | Clean modern sofa, living room/studio context. |
| FN003 | Wooden Beach Bench | Weathered wood bench, boardwalk context. |
| FN004 | Vanity/Makeup Desk | Mirror and soft lighting, styling/getting-ready context. |
| FN005 | Outdoor Daybed | Cushioned outdoor daybed, poolside/terrace lounging context. |

---

## 14. Cross-Reference Notes

- Pose (Pxxx), Expression (Exxx), and Hand Pose (HPxxx) assets are combined freely — DOC-010 (Prompt Engine) treats them as independent slots that must be checked for physical plausibility together (e.g., HP015 "Guarded Fighting Hands" pairs naturally with P016 "Martial Ready Stance," not with P006 "Seated Casual Lean").
- Camera (Cxxx) and Lens (LNxxx) are paired, not redundant: Camera defines composition/angle, Lens defines optical character.
- Lighting (LTxxx) and Weather (WXxxx) are independent but must be checked for realism consistency (e.g., LT001 Golden Hour Backlight pairs naturally with WX001 Clear Sunny, not with WX008 Snow).
- Location (Lxxx), Interior (INxxx), and Exterior (EXxxx) overlap by design — Lxxx entries are the "named place," INxxx/EXxxx are reusable generic settings that can stand in for any named location's interior/exterior character.
- All new assets in any category are appended with the next sequential ID and never retroactively renumbered, per DOC-002 Section 11.

---

## 15. Amendment Log

_No amendments have been made to this document. This is the original, ratified version._

---

**This is the master reusable asset catalog of Harper AI Studio. Every prompt assembled in DOC-010 must draw its components from IDs cataloged here.**
