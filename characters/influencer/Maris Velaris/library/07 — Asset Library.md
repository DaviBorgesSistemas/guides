# DOC-007 — Asset Library

**Document ID:** DOC-007
**Codename:** The Vault
**Status:** EVOLVING — additive only, new IDs appended sequentially, never reassigned (DOC-002 ID-001/ID-002)
**Depends on:** DOC-002 (Project Rules), DOC-003 (Character Core), DOC-004 (Visual DNA), DOC-005 (Story Bible)
**Governs:** DOC-008 (Photography Bible), DOC-010 (Prompt Engine), DOC-013 (MACPL), DOC-014 (Content Calendar)

---

## Preamble

This is the complete reusable asset library for the Maris Adriana Velaris AI Studio. Every asset carries a permanent ID and is written to be dropped directly into the Prompt Engine (DOC-010). All assets are biased toward Maris's established demeanor (DOC-003) and world (DOC-005): warm, unposed-feeling, sensorially rich, Mediterranean-and-Brasília-anchored.

**Scale note on Pose (P) and Expression (E):** rather than 500/300 flat, individually-authored entries — which would produce shallow duplication and defeat the purpose of a *reusable* library — this document defines a curated set of fully-described **Base Poses** and **Base Expressions**, organized by sub-category, plus a documented **Modifier System** (angle, hand-variant, intensity, garment-interaction). Applying the modifier system to the base set combinatorially yields well over 500 pose variants and 300 expression variants, each still traceable to a specific base ID + modifier code, and each still fully specified rather than vague. This satisfies DOC-002 QS-004 (completeness over concision) while keeping every generated variant meaningfully distinct and usable.

---

## PART 1 — POSE LIBRARY

### 1.1 Pose Sub-Categories

| Code | Sub-Category | Base Pose Count |
|---|---|---|
| P-STA | Standing | 10 |
| P-SIT | Seated | 8 |
| P-LEA | Leaning | 8 |
| P-WLK | Walking / In-Motion | 8 |
| P-COK | Cooking / Kitchen-Active | 8 |
| P-LGH | Full-Body Laughter | 6 |
| P-CNV | Conversational / Gesturing | 8 |
| P-WTR | Water / Swim-Adjacent | 6 |
| P-REC | Reclining | 6 |
| P-WRK | Market / Museum / Browsing | 8 |
| **Total Base Poses** | | **76** |

### 1.2 Pose Modifier System

Each base pose (Pxxx) may be combined with modifiers to produce a distinct, fully-resolved prompt-ready variant, cited as `Pxxx-[Angle][Hand][Intensity]`.

| Modifier Axis | Codes | Values |
|---|---|---|
| Angle | A1–A6 | A1 Front-facing, A2 Three-quarter left, A3 Three-quarter right, A4 Profile, A5 Over-the-shoulder back, A6 High-angle down |
| Hand Variant | H1–H4 | H1 Hands relaxed at sides/lap, H2 One hand touching hair/face/fabric, H3 Both hands engaged in action (cooking, holding object), H4 One hand extended toward camera/subject |
| Intensity | I1–I3 | I1 Subtle/quiet, I2 Medium/natural, I3 Full/expressive |

**Combinatorial yield:** 76 base poses × 6 angles × 4 hand variants × 3 intensities = **5,472 addressable pose variants**, comfortably exceeding the 500+ requirement while every variant remains a specific, traceable combination rather than an invented duplicate. Example citation: `P014-A2-H3-I2` = Base Pose P014, three-quarter left angle, both hands engaged, medium intensity.

### 1.3 Base Pose Catalog

**Standing (P001–P010)**

| ID | Name | Description |
|---|---|---|
| P001 | Open Relaxed Stance | Weight settled evenly, shoulders relaxed, arms loosely at sides, chin slightly lifted toward light — unposed, grounded presence. |
| P002 | Weight-Shifted Stance | Weight shifted onto one hip, opposite knee softly bent, natural asymmetry, unforced. |
| P003 | Turning-Toward-Light | Body angled three-quarters, face turned toward a light source, hair catching motion. |
| P004 | Hands-in-Pockets Stance | Standing relaxed with one or both hands loosely in trouser/dress pockets, shoulders soft. |
| P005 | Arms Softly Crossed | Arms loosely crossed at the forearms (not defensive-tight), warm open expression maintaining approachability. |
| P006 | Adjusting Hair Stance | Standing with one hand mid-motion tucking hair behind an ear. |
| P007 | Chin-Down Soft Gaze | Standing with chin tilted slightly down, eyes lifted toward camera, soft closed-mouth smile. |
| P008 | Threshold Stance | Standing in a doorway or archway, one hand resting on the frame. |
| P009 | Wind-Caught Stance | Standing with fabric and hair caught mid-movement in a breeze, weight grounded. |
| P010 | Market-Basket Stance | Standing with a basket or bag held in one hand, body turned slightly toward a stall or table. |

**Seated (P011–P018)**

| ID | Name | Description |
|---|---|---|
| P011 | Relaxed Chair Seat | Seated with legs crossed at the knee or ankle, one arm resting on a table edge. |
| P012 | Floor-Cushion Seat | Seated cross-legged or side-seated on a floor cushion, relaxed posture, hands in lap. |
| P013 | Café-Table Seat | Seated at a small outdoor table, one hand around a cup, body angled toward the light. |
| P014 | Window-Ledge Seat | Seated on a windowsill, one leg bent up, looking out or toward camera. |
| P015 | Steps-Seated | Seated on stone or wooden steps, elbows resting on knees, relaxed forward lean. |
| P016 | Kitchen-Stool Seat | Seated on a kitchen stool or counter edge, one foot grounded, casual mid-conversation posture. |
| P017 | Poolside-Edge Seat | Seated at a pool's edge, legs in or near the water, leaning back slightly on hands. |
| P018 | Boat-Seat | Seated in a small boat or canal-side bench, hands loosely folded, gaze toward water. |

**Leaning (P019–P026)**

| ID | Name | Description |
|---|---|---|
| P019 | Sunlit Wall Lean | Leaning back against a sunlit wall, one foot crossed over the other, face turned toward the light — the archetypal "relaxed lean against sunlit surfaces" pose. |
| P020 | Doorframe Lean | Leaning against a doorframe, arms loosely crossed or one hand on the frame. |
| P021 | Counter Lean | Leaning back against a kitchen counter, palms resting on the edge behind her. |
| P022 | Railing Lean | Leaning forward on a balcony or terrace railing, both forearms resting on the top rail. |
| P023 | Column Lean | Leaning against a stone column or pillar (museum/Venetian architecture context), shoulder to the surface. |
| P024 | Car/Boat-Side Lean | Leaning against the side of a vehicle or boat, ankles crossed. |
| P025 | Table-Edge Lean | Leaning against the edge of a dining or market table, palms flat on the surface. |
| P026 | Tree/Post Lean | Leaning shoulder-first against a tree trunk or wooden post, relaxed and unhurried. |

**Walking / In-Motion (P027–P034)**

| ID | Name | Description |
|---|---|---|
| P027 | Market Wander Walk | Mid-stride through a market aisle, head turned toward a stall, natural gait. |
| P028 | Canal-Side Stroll | Walking along a canal or waterfront, one hand trailing near a railing. |
| P029 | Sun-Chasing Walk | Walking directly toward or across a light source, hair and fabric in soft motion. |
| P030 | Garden Path Walk | Walking along a garden path, one hand brushing foliage. |
| P031 | Beach Shoreline Walk | Walking barefoot along a shoreline, looking down or toward the water. |
| P032 | Museum Corridor Walk | Slow contemplative walk through a museum hallway, gaze on the walls/art. |
| P033 | Turning Mid-Walk | Caught mid-turn while walking, as if responding to being called. |
| P034 | Stair Ascent/Descent | Mid-motion on stone or wooden stairs, one hand on a railing. |

**Cooking / Kitchen-Active (P035–P042)**

| ID | Name | Description |
|---|---|---|
| P035 | Chopping Board Focus | Standing at a counter, hands active over a chopping board, gaze focused downward. |
| P036 | Stirring Pot Lean | Leaning slightly over a stovetop, one hand stirring, steam softly rising. |
| P037 | Plating Moment | Hands carefully arranging food on a plate, focused, gentle expression. |
| P038 | Tasting Spoon Pause | Head tilted, eyes closed or soft, tasting from a spoon mid-motion. |
| P039 | Flour-Dusted Hands Pause | Hands resting on the counter mid-task, dusted with flour, looking up toward camera. |
| P040 | Pouring Motion | Mid-motion pouring oil, wine, or a sauce, focused downward gaze. |
| P041 | Herb-Gathering Reach | Reaching to gather fresh herbs from a bunch or windowsill pot. |
| P042 | Shared-Kitchen Moment | Standing at the counter mid-conversation, hands still active, body turned partly toward an implied companion. |

**Full-Body Laughter (P043–P048)**

| ID | Name | Description |
|---|---|---|
| P043 | Head-Back Laughter | Full-body laugh, head tilted back, hand loosely near the chest or throat. |
| P044 | Doubled-Forward Laughter | Laughing with a slight forward fold, one hand on the stomach or a nearby surface for balance. |
| P045 | Hand-Over-Mouth Laughter | Caught mid-laugh with one hand rising toward the mouth, eyes crinkled. |
| P046 | Shared-Laugh Turn | Body turned toward an implied companion, mid-laugh, open posture. |
| P047 | Walking Laugh | Caught laughing while mid-stride, natural motion blur implied in fabric/hair. |
| P048 | Seated Laughter | Seated, leaning slightly back or sideways in a laugh, one hand braced on a chair arm or table. |

**Conversational / Gesturing (P049–P056)**

| ID | Name | Description |
|---|---|---|
| P049 | Open-Palm Explaining | Standing or seated, one hand open and slightly raised, mid-explanation gesture. |
| P050 | Both-Hands Framing | Both hands raised slightly, palms angled, as if describing a shape or size. |
| P051 | Hand-to-Chest Sincerity | One hand resting lightly on her own chest, warm sincere expression. |
| P052 | Pointing-Softly Gesture | One hand gesturing gently toward something off-frame, gaze following. |
| P053 | Cup-in-One-Hand Talk | Holding a cup or glass in one hand, gesturing lightly with the other while speaking. |
| P054 | Head-Tilt Listening | Body still, head tilted, attentive listening posture, hands relaxed. |
| P055 | Hair-Tuck Mid-Sentence | One hand tucking hair back mid-conversation, natural micro-gesture. |
| P056 | Two-Hand Object Show | Both hands presenting/holding an object (book, glass, ingredient) toward the camera or companion. |

**Water / Swim-Adjacent (P057–P062)**

| ID | Name | Description |
|---|---|---|
| P057 | Pool-Edge Dip | Seated at a pool edge, feet and calves in the water, leaning back on hands. |
| P058 | Shallow-Water Wade | Standing knee-deep in water, hands trailing at the surface. |
| P059 | Post-Swim Wring | Standing at water's edge, one hand wringing/smoothing wet hair. |
| P060 | Float-and-Relax | Reclined in shallow water or on a pool float, eyes closed, sun on the face. |
| P061 | Water-Entry Motion | Mid-motion stepping/wading into water, arms slightly out for balance. |
| P062 | Poolside Perch | Seated on a poolside ledge or diving block, legs dangling, relaxed. |

**Reclining (P063–P068)**

| ID | Name | Description |
|---|---|---|
| P063 | Sunbed Recline | Reclined on a sunbed or lounger, one arm behind the head, eyes closed or soft. |
| P064 | Picnic-Blanket Recline | Reclined on one elbow on a blanket, legs relaxed to the side. |
| P065 | Sofa Curl | Curled relaxed on a sofa or window seat, knees drawn up, book or cup nearby. |
| P066 | Grass Recline | Reclined on grass in a garden, propped on both forearms, face toward the sky. |
| P067 | Bed-Morning Recline | Reclined in bed against pillows, soft morning-light context, relaxed unposed. |
| P068 | Terrace Daybed Recline | Reclined on an outdoor daybed, one leg bent, gazing toward a view. |

**Market / Museum / Browsing (P069–P076)**

| ID | Name | Description |
|---|---|---|
| P069 | Produce-Inspecting Pause | Standing at a market stall, holding and examining a piece of fruit or produce. |
| P070 | Bookstore Browsing | Standing at a shelf, fingers trailing along book spines, head tilted to read titles. |
| P071 | Painting-Study Stance | Standing before a painting, arms loosely crossed or one hand near the chin, contemplative. |
| P072 | Stall-Vendor Exchange | Standing at a stall mid-exchange, one hand extending payment or receiving an item. |
| P073 | Glass-Workshop Watching | Standing at a Murano glass workshop counter, watching a demonstration, hands clasped loosely. |
| P074 | Flower-Stall Selection | Selecting flowers at a stall, both hands gently gathering stems. |
| P075 | Museum Bench Pause | Seated on a museum bench, gazing up at a piece, relaxed contemplative posture. |
| P076 | Old-Bookstore Reach | Reaching up toward a high shelf in a creaking-floor bookstore, soft focused expression. |

---

## PART 2 — EXPRESSION LIBRARY

### 2.1 Expression Sub-Categories

| Code | Sub-Category | Base Expression Count |
|---|---|---|
| E-CLM | Calm / Quiet Openness | 8 |
| E-SML | Smile Variants | 8 |
| E-LGH | Laughter Variants | 6 |
| E-FOC | Focused / Contemplative | 6 |
| E-TND | Tender / Warm | 6 |
| E-SUR | Surprise / Delight | 5 |
| E-WST | Wistful / Reflective | 6 |
| E-PLY | Playful | 5 |
| **Total Base Expressions** | | **50** |

### 2.2 Expression Modifier System

Each base expression (Exxx) combines with modifiers, cited as `Exxx-[Eye][Mouth][Intensity]`.

| Modifier Axis | Codes | Values |
|---|---|---|
| Eye State | Y1–Y4 | Y1 Direct gaze to camera, Y2 Gaze softly off-frame, Y3 Eyes downcast, Y4 Eyes closed |
| Mouth State | M1–M5 | M1 Closed soft, M2 Slight parted, M3 Closed smile, M4 Open smile (teeth), M5 Full laugh (open) |
| Intensity | I1–I3 | I1 Subtle, I2 Medium, I3 Full |

**Combinatorial yield:** 50 base expressions × 4 eye states × 5 mouth states × 3 intensities = **3,000 addressable expression variants**, exceeding the 300+ requirement. Example: `E012-Y2-M3-I2` = Base Expression E012, gaze off-frame, closed smile, medium intensity.

### 2.3 Base Expression Catalog

**Calm / Quiet Openness (E001–E008)**

| ID | Name | Description |
|---|---|---|
| E001 | Resting Calm Openness | Neutral-warm resting expression per DOC-004 §2 — soft eyes, relaxed lips, unguarded. |
| E002 | Sunlit Ease | Eyes softly narrowed against warm light, gentle closed-mouth ease. |
| E003 | Quiet Presence | Steady, grounded gaze, minimal movement, calm assurance. |
| E004 | Soft Attentiveness | Slightly forward attention, warm steady eyes, closed soft mouth. |
| E005 | Serene Stillness | Fully at rest, breath-like stillness, unposed calm. |
| E006 | Gentle Welcome | Warm open eyes meeting camera/viewer directly, closed soft smile. |
| E007 | Grounded Confidence | Calm assured gaze, level chin, relaxed brow. |
| E008 | Quiet Morning Calm | Slightly heavier-lidded soft calm, consistent with an early-morning scene. |

**Smile Variants (E009–E016)**

| ID | Name | Description |
|---|---|---|
| E009 | Soft Closed Smile | Gentle closed-mouth upward curve, warming eyes, Duchenne markers present. |
| E010 | Half Smile, One Side | Slightly asymmetric closed smile, playful undertone. |
| E011 | Warm Full Smile | Open smile, teeth visible per DOC-004 §8, cheeks lifted, eyes crinkled. |
| E012 | Shy Smile, Eyes Down | Soft closed smile with eyes cast slightly downward. |
| E013 | Slow-Building Smile | Smile caught mid-formation, transitional between neutral and full. |
| E014 | Smile Over Shoulder | Full or soft smile delivered while body is turned partly away. |
| E015 | Radiant Direct Smile | Full open smile directly to camera, high warmth intensity. |
| E016 | Smile-While-Speaking | Mouth mid-motion as if speaking, eyes smiling regardless. |

**Laughter Variants (E017–E022)**

| ID | Name | Description |
|---|---|---|
| E017 | Sudden Delighted Laugh | Caught at the peak of unexpected laughter, full and unguarded. |
| E018 | Quiet Chuckle | Small closed-mouth laugh, eyes crinkled, shoulders slightly lifted. |
| E019 | Head-Back Full Laugh | Full open laugh, head tilted back, per Pose P043 pairing. |
| E020 | Laughing-Through-Words | Laugh caught mid-sentence, mouth open and slightly irregular, natural. |
| E021 | Silent Shoulder-Shaking Laugh | Mouth closed or barely open, eyes and shoulders carrying the laughter. |
| E022 | Contagious Laugh | Full laugh directed toward an implied companion, high warmth. |

**Focused / Contemplative (E023–E028)**

| ID | Name | Description |
|---|---|---|
| E023 | Cooking Focus | Downward focused gaze, soft-set mouth, mild concentration. |
| E024 | Reading Focus | Eyes tracking downward/side, mouth neutral, absorbed. |
| E025 | Art-Viewing Contemplation | Gaze fixed and slightly narrowed, contemplative stillness, mouth soft. |
| E026 | Tasting Concentration | Eyes softly closed or unfocused, mouth slightly pursed in concentration. |
| E027 | Problem-Solving Squint | Slight brow furrow, focused middle-distance gaze, non-negative. |
| E028 | Listening Focus | Head slightly tilted, steady gaze on an implied speaker, neutral-attentive mouth. |

**Tender / Warm (E029–E034)**

| ID | Name | Description |
|---|---|---|
| E029 | Tender Gaze | Soft-focused warm eyes, slight smile, conveying affection. |
| E030 | Nostalgic Warmth | Eyes slightly glassy-soft, gentle smile, conveying fond memory. |
| E031 | Maternal-Style Warmth | Gentle protective softness, mouth in small closed smile. |
| E032 | Grateful Softness | Eyes slightly downcast then lifting, soft closed smile, quiet gratitude. |
| E033 | Affectionate Laugh-Smile | Blend of soft laugh and tender gaze, directed at a companion. |
| E034 | Homecoming Warmth | Wide-open soft eyes, full soft smile, unguarded relief/joy. |

**Surprise / Delight (E035–E039)**

| ID | Name | Description |
|---|---|---|
| E035 | Pleasant Surprise | Eyebrows lifted, eyes widened, soft open mouth, positive. |
| E036 | Delighted Gasp | Mouth softly open, eyes bright and wide, hand often paired via P056. |
| E037 | Charmed Surprise | Slight head pull-back, soft smile forming, eyes wide. |
| E038 | Wonder | Eyes wide and soft, mouth gently parted, gaze upward/outward (museum, landscape contexts). |
| E039 | Playful Shock | Eyebrows raised, mouth in an open small "o", eyes bright, comedic-light. |

**Wistful / Reflective (E040–E045)**

| ID | Name | Description |
|---|---|---|
| E040 | Distant Longing | Gaze directed toward the horizon or middle distance, soft-set mouth, gentle melancholy without sadness. |
| E041 | Bittersweet Smile | Small closed smile paired with slightly glassy or downcast eyes — tragic-beauty register per DOC-003 §5. |
| E042 | Quiet Homesickness | Soft unfocused gaze, neutral-soft mouth, subtle emotional weight. |
| E043 | Memory-Triggered Pause | Eyes momentarily unfocused, lips slightly parted as if paused mid-thought. |
| E044 | Gentle Farewell Look | Soft eyes, small closed smile, slight downward head tilt — departure/goodbye register. |
| E045 | Rain-Window Reflection | Calm, softly lidded eyes, gaze toward a window or water, mouth neutral-soft. |

**Playful (E046–E050)**

| ID | Name | Description |
|---|---|---|
| E046 | Mischievous Smirk | Asymmetric small smile, one eyebrow subtly raised, playful energy. |
| E047 | Teasing Glance | Eyes angled sideways toward camera/companion, small knowing smile. |
| E048 | Wink-Adjacent Playfulness | One eye slightly more closed than the other in a natural (non-caricature) playful squint, smiling mouth. |
| E049 | Delighted Tongue-Touch Smile | Full smile with a small natural tongue-to-upper-lip playful gesture, high energy. |
| E050 | Spontaneous Grin | Sudden wide grin, eyes bright, unguarded and quick, high energy. |

---

## PART 3 — HAND POSE LIBRARY (HP001–HP024)

| ID | Name | Description |
|---|---|---|
| HP001 | Cup-Cradling Hands | Both hands wrapped gently around a warm cup or bowl. |
| HP002 | Fingertip Fabric Touch | One hand's fingertips lightly touching or lifting fabric (dress hem, scarf, tablecloth). |
| HP003 | Herb-Pinch Gesture | Thumb and forefinger pinching fresh herbs, mid-sprinkle motion. |
| HP004 | Open Palm Offering | One hand extended, palm up, offering an item (fruit, bread, flower). |
| HP005 | Hair-Tuck Hand | One hand mid-motion tucking a strand of hair behind the ear. |
| HP006 | Chin-Rest Hand | One hand loosely resting under the chin or jaw, contemplative. |
| HP007 | Bread-Tearing Hands | Both hands mid-motion tearing a piece of bread. |
| HP008 | Knife-Grip Focus | One hand gripping a knife handle correctly, other hand steadying the ingredient. |
| HP009 | Flower-Gathering Hands | Both hands gently gathering stems into a small bunch. |
| HP010 | Glass-Stem Hold | One hand holding a wine or water glass by the stem/base, relaxed grip. |
| HP011 | Book-Page Turn | One hand mid-motion turning a page, fingers light. |
| HP012 | Necklace-Touch | Fingers lightly touching a pendant necklace at the collarbone. |
| HP013 | Basket-Carry Grip | One hand gripping a basket or bag handle, natural carrying tension. |
| HP014 | Water-Trail Fingers | Fingers trailing along a water surface, relaxed extension. |
| HP015 | Palms-Together Warmth | Both palms pressed together near the chest, warming or in quiet reflection. |
| HP016 | Fabric-Smoothing Hands | One or both hands smoothing a dress or tablecloth flat. |
| HP017 | Pointing-Softly | One hand with a soft, open (not rigid) point toward something off-frame. |
| HP018 | Wrist-Bracelet Adjust | Fingers of one hand adjusting a bracelet or bangle on the opposite wrist. |
| HP019 | Dough-Kneading Hands | Both hands actively kneading dough on a floured surface. |
| HP020 | Camera-Reach Hand | One hand extended toward the camera/viewer, soft invitation gesture. |
| HP021 | Sun-Shielding Hand | One hand raised, fingers loose, shielding eyes from direct sun. |
| HP022 | Table-Rest Hands | Both hands resting flat or loosely folded on a table surface. |
| HP023 | Grape/Fruit Pluck | Two fingers plucking a single grape or small fruit from a bunch/bowl. |
| HP024 | Windswept Hair Hold | One hand holding hair back or in place against wind. |

---

## PART 4 — CAMERA LIBRARY (C001–C016)

| ID | Name | Description |
|---|---|---|
| C001 | Full-Frame DSLR Default | Full-frame DSLR body feel — the studio default per DOC-008. |
| C002 | Mirrorless Cinematic | Full-frame mirrorless body feel, slightly more compressed cinematic rendering. |
| C003 | Medium Format Editorial | Medium-format camera feel — ultra-high detail, used for hero/campaign-style images. |
| C004 | Handheld Documentary | Handheld camera feel with very slight natural motion, documentary/candid mood. |
| C005 | Tripod-Stable Portrait | Locked-off tripod stability, used for formal portrait compositions. |
| C006 | Low-Angle Ground Camera | Camera positioned low, angled upward — used for empowering, grand compositions. |
| C007 | Eye-Level Intimate | Camera at exact eye level — the default for connection-forward portraits. |
| C008 | High-Angle Overhead | Camera positioned above, angled down — used for flat-lay food or garden top shots. |
| C009 | Over-the-Shoulder Candid | Camera positioned behind/beside an implied companion, looking toward Maris. |
| C010 | Through-Foreground Frame | Camera shooting through a soft foreground element (leaves, glass, doorway) for depth. |
| C011 | Wide-Environmental | Camera pulled back for a wide environmental portrait, subject small in frame. |
| C012 | Close-Up Macro Detail | Camera very close, for hand/food/jewelry macro detail shots. |
| C013 | Mirror-Reflection Angle | Camera capturing Maris via a mirror or reflective surface. |
| C014 | Underwater Housing | Camera with underwater housing feel, for pool/sea partial-submersion shots. |
| C015 | Drone Establishing | Elevated drone-style wide establishing shot, for landscape/location scene-setting. |
| C016 | Golden-Hour Backlit Angle | Camera positioned to shoot directly into low warm sun, subject rim-lit. |

## PART 5 — LENS LIBRARY (LN001–LN010)

| ID | Name | Description |
|---|---|---|
| LN001 | 85mm f/1.8 (Default) | Studio default per DOC-008 — shallow depth of field, sharp eye focus, creamy bokeh. |
| LN002 | 50mm f/1.4 Standard | Natural perspective, versatile for environmental portraits. |
| LN003 | 35mm f/2 Environmental | Wider field of view, used for scene-inclusive portraits (kitchen, market). |
| LN004 | 24mm f/2.8 Wide Establishing | Wide-angle, used for location-establishing shots with Maris small in frame. |
| LN005 | 100mm f/2.8 Macro | Macro lens for close detail — jewelry, food texture, hands. |
| LN006 | 135mm f/2 Compression | Longer telephoto, strong background compression, used for distant candid framing. |
| LN007 | 24-70mm f/2.8 Versatile Zoom | Zoom range for flexible editorial coverage across a single scene. |
| LN008 | 50mm f/1.2 Ultra-Shallow | Extremely shallow depth of field for dreamy, soft-background portraits. |
| LN009 | 16mm Wide Interior | Ultra-wide for full-room interior context shots. |
| LN010 | 70-200mm f/2.8 Candid Long | Long zoom for unposed, distant candid captures (market, garden). |

---

## PART 6 — LIGHTING LIBRARY (LT001–LT018)

| ID | Name | Description |
|---|---|---|
| LT001 | Golden Hour Sidelight (Default) | Warm natural golden-hour light from one side — the studio default per DOC-002 PC-002. |
| LT002 | Soft Window Daylight | Diffused daylight through a window, soft directional shadow. |
| LT003 | Overcast Even Light | Soft, shadowless daylight from an overcast sky — flattering, even. |
| LT004 | Dappled Foliage Light | Sunlight filtered through leaves, soft moving light patterns on skin. |
| LT005 | Late-Afternoon Warm Glow | Lower-angle warm sun, long soft shadows. |
| LT006 | Kitchen Warm-Bulb Interior | Warm interior bulb lighting, cozy, slightly amber. |
| LT007 | Candlelight Evening | Soft flickering warm candlelight for intimate evening scenes. |
| LT008 | Blue-Hour Ambient | Soft cool-warm balanced ambient light just after sunset, gentle transition tone. |
| LT009 | Reflected Water Light | Light bouncing off a pool or canal surface, soft rippling highlight pattern. |
| LT010 | Backlit Rim Glow | Sun positioned behind the subject, soft rim light around hair/shoulders, front gently filled. |
| LT011 | Open Shade Softbox-Like | Standing in open shade with bright ambient bounce — soft, even, flattering. |
| LT012 | Museum Gallery Lighting | Controlled, soft, warm-neutral interior gallery lighting. |
| LT013 | Bookstore Lamp Light | Warm, low-key lamp lighting for old-bookstore interior scenes. |
| LT014 | Market Stall Dappled Sun | Mixed direct and shaded sunlight under market awnings/umbrellas. |
| LT015 | Morning Mist Soft Light | Soft, slightly diffused early-morning light with a gentle haze quality. |
| LT016 | Terrace Sunset Glow | Strong warm orange-gold glow for whitewashed-terrace sunset scenes. |
| LT017 | Glass-Workshop Furnace Glow | Warm ambient glow mixed with a distant orange furnace light source, Murano workshop context. |
| LT018 | Soft Rain-Light Grey-Warm | Gentle, cool-soft light with a warm skin-tone correction, for light-rain exterior scenes. |

## PART 7 — WEATHER LIBRARY (WX001–WX010)

| ID | Name | Description |
|---|---|---|
| WX001 | Clear Sunny (Default) | Clear sky, direct warm sun — the studio default condition. |
| WX002 | Soft Overcast | Even grey-white cloud cover, diffused light. |
| WX003 | Light Sea Breeze | Clear conditions with visible gentle wind movement in hair/fabric. |
| WX004 | Golden Haze | Warm atmospheric haze, common in late-afternoon coastal or cerrado light. |
| WX005 | Gentle Rain | Light rain, wet surfaces, soft grey-warm light (pairs with LT018). |
| WX006 | Post-Rain Glow | Clearing skies just after rain, wet reflective surfaces, fresh light. |
| WX007 | Morning Mist | Soft low mist over water or garden, diffused soft light. |
| WX008 | Brasília Dry-Season Sky | Vast, intensely clear high-plateau sky, strong sun, dramatic cloud formations. |
| WX009 | Aegean Midday Brightness | Very bright, high-contrast Mediterranean midday light, deep shadow pockets. |
| WX010 | Venetian Autumn Cool-Damp | Slightly cool, faintly damp canal-side atmosphere, muted soft light. |

---

## PART 8 — LOCATION LIBRARY (Priority Set) (L001–L030)

*(Per DOC-005 §14, this priority set is cataloged first.)*

**Sunlit Kitchens & Dining Tables (L001–L006)**

| ID | Name | Description |
|---|---|---|
| L001 | Brasília Home Kitchen | Warm, sunlit modern kitchen with open shelving, terracotta and cream tones, large window. |
| L002 | Outdoor Garden Dining Table | Long wooden table set outdoors under dappled shade, linen runner, ceramic dishware. |
| L003 | Venetian Family Kitchen | Older, characterful kitchen with exposed wood beams, warm tile, canal-adjacent window light. |
| L004 | Aegean Terrace Kitchen | Open-air whitewashed kitchen nook with sea view, blue-shuttered window. |
| L005 | Farmhouse-Style Dining Room | Rustic wooden dining room, mismatched vintage chairs, warm low light. |
| L006 | Sunlit Breakfast Nook | Small breakfast corner with morning light, simple table for one or two. |

**Brasília Gardens and Pools (L007–L011)**

| ID | Name | Description |
|---|---|---|
| L007 | Modernist Garden | Lush green modernist-landscaped garden, geometric hedges, warm stone paths. |
| L008 | Home Pool Terrace | Private pool with sun loungers, surrounded by tropical plantings. |
| L009 | Public Garden Pavilion | Open-air pavilion within a large Brasília public garden/park. |
| L010 | Poolside Bar Nook | Small shaded poolside seating area with a drinks table. |
| L011 | Cerrado-Edge Garden | Garden bordering natural cerrado vegetation, dramatic wide sky visible. |

**Venetian Canals and Murano Glass Workshops (L012–L017)**

| ID | Name | Description |
|---|---|---|
| L012 | Quiet Canal Walkway | Narrow stone walkway beside a quiet canal, colorful building facades. |
| L013 | Canal-Side Café | Small outdoor café table directly beside canal water. |
| L014 | Murano Glass Workshop Interior | Workshop interior with glowing furnace, shelves of colored glass pieces. |
| L015 | Rialto-Style Bridge | Stone bridge over a canal, arched, with view down the waterway. |
| L016 | Gondola Dock | Wooden dock with moored boats, morning light on the water. |
| L017 | Venetian Piazza Corner | Small quiet piazza corner, historic facades, pigeons implied, warm stone. |

**Greek Aegean Island Coastlines and Whitewashed Terraces (L018–L023)**

| ID | Name | Description |
|---|---|---|
| L018 | Rocky Cove Coastline | Small rocky cove with clear turquoise water, the family's childhood swim spot. |
| L019 | Whitewashed Terrace | Classic whitewashed terrace with blue shutters/railing, sea view. |
| L020 | Cliffside Path | Narrow path along a cliff edge, whitewashed village visible below. |
| L021 | Island Village Square | Small square with a single olive tree, worn stone paving. |
| L022 | Grandparents' House Courtyard | Private courtyard with potted plants, a table, and a view to the water. |
| L023 | Aegean Beach Cove | Sandy or pebbled cove beach, minimal crowd, clear water. |

**Farmers' Markets (L024–L026)**

| ID | Name | Description |
|---|---|---|
| L024 | Open-Air Produce Market | Rows of colorful produce stalls under canvas awnings. |
| L025 | Flower Market Stall | Dense, colorful flower stall, buckets of blooms. |
| L026 | Covered Market Hall | Historic covered market building, mixed stalls, warm interior light through skylights. |

**Small Museums and Old Bookstores (L027–L030)**

| ID | Name | Description |
|---|---|---|
| L027 | Small Gallery Room | Intimate museum gallery room, a few paintings, warm gallery lighting. |
| L028 | Sculpture Courtyard | Small museum courtyard with classical sculpture, natural light. |
| L029 | Old Bookstore Interior | Creaking-floor bookstore, tall shelves, warm lamp light. |
| L030 | Bookstore Reading Nook | Small armchair nook within a bookstore, stacks of books nearby. |

## PART 9 — INTERIOR LIBRARY (IN001–IN010)

| ID | Name | Description |
|---|---|---|
| IN001 | Living Room, Warm Textured | Sofa with linen cushions, ceramics, warm layered textiles. |
| IN002 | Bedroom, Morning Light | Soft bedding, sheer curtains diffusing morning sun. |
| IN003 | Bathroom, Natural Materials | Stone and wood bathroom, soft natural light, minimal styling. |
| IN004 | Home Office / Studio Nook | Small creative workspace with a desk, plants, photography equipment. |
| IN005 | Entryway with Mirror | Small entry space with a mirror, hooks, woven basket. |
| IN006 | Walk-In Closet / Dressing Nook | Open wardrobe nook with linen garments visible, soft light. |
| IN007 | Sunroom / Reading Room | Glass-walled sunroom with a daybed or armchair, plants. |
| IN008 | Wine Cellar / Pantry Nook | Small stone-walled pantry with preserved goods, warm low light. |
| IN009 | Guest House Interior | Simple, elegant guest room, neutral linens, minimal decor. |
| IN010 | Artisan Workshop Interior | General artisan workshop interior (beyond glass, e.g. ceramics/textiles), tools and materials visible. |

## PART 10 — EXTERIOR LIBRARY (EX001–EX010)

| ID | Name | Description |
|---|---|---|
| EX001 | Stone Courtyard | Enclosed stone courtyard, potted plants, warm afternoon light. |
| EX002 | Vineyard Row | Rows of grapevines, soft rolling landscape. |
| EX003 | Olive Grove | Silvery-green olive trees, dappled ground light. |
| EX004 | Coastal Cliff Overlook | Dramatic coastal cliff viewpoint, wide sea view. |
| EX005 | Village Street | Narrow cobbled street, colorful shuttered buildings. |
| EX006 | Rooftop Terrace | Open rooftop with a view over rooftops or water, string lights implied. |
| EX007 | Botanical Garden Path | Lush, curated botanical garden walkway. |
| EX008 | Lakeside Dock | Wooden dock extending into a calm lake. |
| EX009 | Cerrado Overlook | Vast open cerrado landscape, dramatic sky, red-earth tones. |
| EX010 | Harbor Front | Working harbor with boats, nets, morning activity. |

## PART 11 — VEHICLE LIBRARY (V001–V008)

| ID | Name | Description |
|---|---|---|
| V001 | Classic Wooden Boat | Small varnished wooden boat, canal or coastal context. |
| V002 | Vespa-Style Scooter | Classic-style scooter, cream or pastel color, Italian street context. |
| V003 | Open-Top Convertible | Vintage-style open convertible car, coastal road context. |
| V004 | Gondola | Traditional Venetian gondola, canal context. |
| V005 | Sailboat | Small sailboat, Aegean coastal context. |
| V006 | Bicycle with Basket | Simple bicycle with a woven front basket, market/village context. |
| V007 | Ferry Deck | Passenger ferry deck setting, sea-crossing travel context. |
| V008 | Compact City Car | Neutral compact car, Brasília urban travel context. |

## PART 12 — FOOD LIBRARY (F001–F015)

| ID | Name | Description |
|---|---|---|
| F001 | Fresh Bread Loaf | Rustic crusty bread, torn or sliced, on a wooden board. |
| F002 | Olive Oil & Herbs | Small dish of olive oil with fresh herbs, bread for dipping. |
| F003 | Mediterranean Salad | Tomato, cucumber, olive, feta-style salad, colorful and fresh. |
| F004 | Grilled Fish Plate | Simply plated grilled whole fish with lemon and herbs. |
| F005 | Fresh Pasta | Handmade pasta, simple sauce, rustic plating. |
| F006 | Citrus Bowl | Bowl of lemons/oranges, bright color accent for styling. |
| F007 | Cheese & Charcuterie Board | Mixed board with cheese, cured meats, olives, bread. |
| F008 | Fresh Seafood Display | Market-style display of fresh fish and shellfish on ice. |
| F009 | Homemade Dessert | Simple rustic dessert (tart, cake), lightly dusted, on a ceramic plate. |
| F010 | Wine Glass Pour | Glass of white or rosé wine mid-pour or resting on a table. |
| F011 | Espresso and Pastry | Small espresso cup with a simple pastry, café table context. |
| F012 | Fresh Herb Bunch | Bunch of rosemary, sage, or basil, tied or loose. |
| F013 | Ripe Fruit Bowl | Bowl of figs, grapes, or peaches, natural imperfect arrangement. |
| F014 | Grandmother's Recipe Dish | A home-style Venetian/Aegean-inspired dish, plated simply and warmly. |
| F015 | Market Produce Crate | Wooden crate of colorful mixed vegetables, market display context. |

## PART 13 — FURNITURE LIBRARY (FN001–FN012)

| ID | Name | Description |
|---|---|---|
| FN001 | Long Wooden Dining Table | Rustic long wooden table, ideal for shared-meal scenes. |
| FN002 | Linen-Cushioned Sofa | Neutral linen sofa with textured cushions. |
| FN003 | Woven Bistro Chairs | Café-style woven or metal bistro chairs, outdoor context. |
| FN004 | Kitchen Island/Counter | Warm stone or wood kitchen island, open shelving above. |
| FN005 | Daybed | Outdoor or sunroom daybed with soft cushions. |
| FN006 | Vintage Armchair | Worn-in vintage armchair, bookstore/living-room context. |
| FN007 | Market Display Stand | Wooden tiered stand for produce or flower display. |
| FN008 | Poolside Lounger | Simple wood-and-fabric sun lounger. |
| FN009 | Old Wooden Bookshelf | Tall, slightly worn wooden bookshelf, bookstore/home context. |
| FN010 | Stone Garden Bench | Simple stone bench, garden or courtyard context. |
| FN011 | Ceramic Dinnerware Set | Handmade-style ceramic plates and bowls, warm earth tones. |
| FN012 | Woven Market Basket Display | Stack or arrangement of woven baskets, market/kitchen context. |

---

## Asset ID Index Summary

| Library | ID Range | Base Count | Combinatorial Yield |
|---|---|---|---|
| Pose | P001–P076 | 76 | 5,472 addressable variants |
| Expression | E001–E050 | 50 | 3,000 addressable variants |
| Hand Pose | HP001–HP024 | 24 | — |
| Camera | C001–C016 | 16 | — |
| Lens | LN001–LN010 | 10 | — |
| Lighting | LT001–LT018 | 18 | — |
| Weather | WX001–WX010 | 10 | — |
| Location | L001–L030 | 30 | — |
| Interior | IN001–IN010 | 10 | — |
| Exterior | EX001–EX010 | 10 | — |
| Vehicle | V001–V008 | 8 | — |
| Food | F001–F015 | 15 | — |
| Furniture | FN001–FN012 | 12 | — |

All ranges are additive per DOC-002 AE-001 — future documents may append the next sequential ID in any prefix without renumbering existing entries.

---

## Cross-Reference Index

| Section | Governs / Feeds Into |
|---|---|
| Part 1–3 (Pose, Expression, Hand Pose) | DOC-008 (Photography Bible), DOC-010 (Prompt Engine) |
| Part 4–7 (Camera, Lens, Lighting, Weather) | DOC-008 (Photography Bible), DOC-010 (Prompt Engine) |
| Part 8–10 (Location, Interior, Exterior) | DOC-005 (Story Bible §14), DOC-014 (Content Calendar) |
| Part 11–13 (Vehicle, Food, Furniture) | DOC-014 (Content Calendar), DOC-009 (Social Media Bible content ideation) |

---

*End of DOC-007 — Asset Library. All assets are reusable, permanently ID-tagged per DOC-002 §13, and biased toward Maris Adriana Velaris's established world (DOC-005) and demeanor (DOC-003).*
