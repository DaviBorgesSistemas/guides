# HARPER AI STUDIO — HARPER CANONICAL PROMPT LANGUAGE (HCPL)

**Document ID:** DOC-013
**Codename:** The Compact Notation Layer
**Status:** STABLE
**Depends on:** DOC-002 (Project Rules), DOC-004 (Visual DNA), DOC-006 (Fashion Bible — Wxxx), DOC-007 (Asset Library — Pxxx/Exxx/Cxxx/LTxxx/Lxxx and all other asset IDs), DOC-010 (Prompt Engine — the assembly system HCPL compiles down to)
**Governs:** Any shorthand prompt authoring for Harper; all HCPL strings must compile to a valid DOC-010 input-slot set before assembly.

---

## 0. Purpose of This Document

HCPL is a compact, line-based notation for specifying a complete Harper image-generation request using only asset IDs already catalogued elsewhere in the studio (DOC-004, DOC-006, DOC-007). It exists so that a full creative brief — character, outfit, pose, face, hair, camera, lighting, location, style, and target model — can be written in ten short lines instead of a paragraph, then mechanically translated ("compiled") into a complete, platform-optimized prompt by the Prompt Engine (DOC-010) and Optimization Guides (DOC-011).

HCPL is a **notation**, not a new set of assets — every value on the right of a `KEY:VALUE` pair must resolve to an ID that already exists in DOC-004, DOC-006, or DOC-007, or to a defined enum value in this document (Section 2).

---

## 1. Syntax

```
KEY:VALUE
```

- One key-value pair per line.
- Keys are fixed, uppercase, colon-separated from their value — no spaces around the colon.
- Lines may appear in any order, but the canonical/preferred order is the one shown in Section 2.
- Unrecognized keys or unresolvable IDs are compile errors (Section 5) — HCPL never silently ignores invalid input.
- Comments are permitted on their own line, prefixed with `#`, and are stripped before compilation.

---

## 2. Key Reference

| Key | Required? | Value Type | Resolves Against | Example |
| --- | --- | --- | --- | --- |
| `CHAR` | Yes | Character name | DOC-004 §37 (currently only "Harper" is defined; reserved for future multi-character scenes) | `CHAR:Harper` |
| `OUTFIT` | Yes | Wxxx or accessory ID | DOC-006 | `OUTFIT:W028` |
| `POSE` | Yes | Pxxx + modifier suffix | DOC-007 §1 | `POSE:P012-b` |
| `FACE` | Yes | Exxx + intensity suffix | DOC-007 §2 | `FACE:E042-2` |
| `HAND` | No | HPxxx | DOC-007 §3 | `HAND:HP004` |
| `HAIR` | No | Free-text variant or Hxxx (once catalogued, per DOC-012 §7 open item) | DOC-004 §27–30 | `HAIR:loose` |
| `MAKEUP` | No | Free-text (Mxxx pending, per DOC-010 §8 open item) | DOC-004 (natural default) | `MAKEUP:natural` |
| `CAM` | Yes | Cxxx | DOC-007 §4 | `CAM:C001` |
| `LENS` | No | LNxxx (inferred from CAM if omitted) | DOC-007 §5 | `LENS:LN003` |
| `LIGHT` | Yes | LTxxx | DOC-007 §6 | `LIGHT:LT001` |
| `WEATHER` | No | WXxxx | DOC-007 §7 | `WEATHER:WX001` |
| `LOC` | Yes | Lxxx / INxxx / EXxxx | DOC-007 §8–10 | `LOC:L001` |
| `MOOD` | No | Free-text | DOC-003 §3 (must be plausible) | `MOOD:warm, curious` |
| `ACTION` | No | Free-text (Pose-implied if omitted) | — | `ACTION:laughing mid-turn` |
| `STYLE` | Yes | Enum: `Instagram` / `Editorial` / `Fashion` / `Lifestyle` / `Travel` / `Commercial` | DOC-008 (genre) | `STYLE:Instagram` |
| `RENDER` | No | Enum: `Photoreal` / `Illustrated` / `Anime` | DOC-002 Rule PC-004 (defaults to Photoreal) | `RENDER:Photoreal` |
| `MODEL` | Yes | Enum: `Flux` / `FluxKontext` / `SDXL` / `Leonardo` / `SeaArt` / `PixAI` / `Krea` / `Midjourney` / `StableDiffusion` | DOC-010 §5, DOC-011 | `MODEL:Flux` |
| `NEG` | No | Free-text additions to baseline | DOC-010 §3 | `NEG:no crowd` |

**Rule HCPL-001:** `STYLE` in HCPL refers to the **photography genre** (DOC-008), not the render style — that is `RENDER`. This mirrors the distinction already present between DOC-008 (genre) and DOC-002 Rule PC-004 (render style), and must not be conflated.

---

## 3. Canonical Example

```
CHAR:Harper
OUTFIT:W028
POSE:P012-b
FACE:E042-2
HAND:HP002
HAIR:loose
CAM:C002
LIGHT:LT001
LOC:L001
STYLE:Instagram
MODEL:Flux
```

This resolves to: Harper, wearing **W028 (Beaded Turquoise Evening Dress)**, in **P012-b (Hand-on-Hip Confident, three-quarter angle)**, with **E042-2 (Contemplative Half-Smile, moderate)**, hand pose **HP002 (Hand on Hip)**, hair loose, shot on **C002 (Full-Body Editorial)** camera, **LT001 (Golden Hour Backlight)**, at **L001 (Sunlit Beach Boardwalk)**, styled for **Instagram** genre (DOC-008 §10), compiled for the **Flux** model (DOC-011 §1).

*(Note: this specific outfit/location pairing — an evening gown on a beach boardwalk — would normally fail the DOC-007 §14 plausibility check for a literal "everyday" context, but is valid here as a deliberate editorial/fantasy juxtaposition. HCPL does not block unusual pairings; it only flags them, per Section 5, Warning-level.)*

---

## 4. Compilation Pipeline

```
HCPL string
     │
     ▼
1. PARSE      → split into KEY:VALUE lines, strip comments
     │
     ▼
2. RESOLVE    → look up each VALUE against DOC-004/006/007 catalogs
     │
     ▼
3. VALIDATE   → run DOC-010 §7 Validation Checklist:
                 - required keys present (CHAR, OUTFIT, POSE, FACE, CAM, LIGHT, LOC, STYLE, MODEL)
                 - all IDs resolve to real catalog entries
                 - plausibility check (DOC-007 §14)
                 - Forbidden Changes check (DOC-002 §8)
     │
     ▼
4. MAP        → convert HCPL STYLE enum → DOC-008 genre section
                convert HCPL MODEL enum → DOC-010 §5 / DOC-011 adapter
     │
     ▼
5. ASSEMBLE   → run DOC-010 §4 Assembly Logic (Fixed + Wardrobe + Scene + Setting + Style blocks)
     │
     ▼
6. ADAPT      → apply the DOC-011 model-specific optimization for the MODEL value
     │
     ▼
7. OUTPUT     → complete platform-ready prompt + negative prompt (if applicable) + parameter flags
```

---

## 5. Compile-Time Diagnostics

| Level | Trigger | Example |
| --- | --- | --- |
| **Error** (blocks compilation) | Missing required key | `POSE` omitted → `ERROR: missing required key POSE` |
| **Error** | Unresolvable ID | `OUTFIT:W999` where W999 doesn't exist in DOC-006 → `ERROR: OUTFIT W999 not found in DOC-006` |
| **Error** | Forbidden Change violation | An HCPL value that would contradict DOC-002 §8 (e.g., an implied eye-color override) → `ERROR: violates DOC-002 Forbidden Change [eye color]` |
| **Warning** (compiles, but flagged) | Implausible pairing per DOC-007 §14 | `OUTFIT:W030 + LOC:EX006` (bridal-adjacent gown at a tournament arena) → `WARNING: unusual outfit/location pairing — confirm intentional` |
| **Warning** | Character budget near limit | Assembled prompt > 1800 characters → `WARNING: approaching 1990-char limit (DOC-002 PR-003), consider trimming Setting detail` |
| **Info** | Defaults applied | Optional key omitted → `INFO: LENS not specified, inferred from CAM per DOC-010 §2` |

---

## 6. Worked Compilation — Multi-Model Output

**Input HCPL:**

```
CHAR:Harper
OUTFIT:W067
POSE:P028-a
FACE:E014-2
CAM:C002
LIGHT:LT001
WEATHER:WX001
LOC:L001
STYLE:Instagram
MODEL:SDXL
```

**Compiled output (SDXL, per DOC-011 §3):**

> Photorealistic portrait of Harper Aetherius, 1.79m tall, athletic and graceful build, peach-golden pearlescent skin, (vivid turquoise eyes:1.2), (wavy light brown hair with golden highlights:1.2), loose. Wearing a vibrant turquoise bikini with thin gold hardware at the hip ties. Kneeling at the shoreline, hands lightly touching the water, looking up toward camera, soft natural squint against warm sunlight, gentle warm smile. Sunlit beach boardwalk, ocean blurred behind her, clear sunny sky, golden hour backlight. Full-body editorial framing. (masterpiece, best quality, highly detailed, beautiful and aesthetic:1.2)
> **Negative:** deformed hands, extra fingers, cross-eyed, cold/pale skin tone, incorrect eye color, flat lighting, bad anatomy...

**Same input, compiled for `MODEL:Midjourney` instead (per DOC-011 §8):**

> Photorealistic portrait of Harper Aetherius, a radiant young woman, 1.79m tall, athletic graceful build, peach-golden pearlescent skin, vivid turquoise almond-shaped eyes, wavy light brown hair with golden highlights, loose. Kneeling at the shoreline in a vibrant turquoise bikini with gold hardware, hands lightly touching the water, looking up with a soft sun-kissed squint smile. Sunlit beach boardwalk, ocean blurred behind her, golden hour backlight, clear sky. --ar 4:5 --stylize 200 --v 6 --no deformed hands, extra fingers, cold lighting, anime

*(This demonstrates HCPL's core value: one compact input, multiple correctly-adapted outputs, with identity anchors preserved in both per DOC-011 Section 0.)*

---

## 7. Extensibility Rules

1. New keys may be added to HCPL only if they map to a slot already defined in DOC-010 Section 2, or a new slot formally added there first — HCPL never invents a slot DOC-010 doesn't know about.
2. New enum values for `STYLE`, `RENDER`, or `MODEL` are added here the moment a corresponding new genre (DOC-008), render style (DOC-002 PC-004), or platform adapter (DOC-010/DOC-011) is ratified.
3. HCPL strings should be treated as save-able, versionable creative briefs — a studio operator can store a library of HCPL snippets for frequently reused shots (e.g., "signature Instagram portrait") independent of which model ultimately renders them.

---

## 8. Amendment Log

_No amendments have been made to this document. This is the original, ratified version._

---

**This is the compact canonical prompt notation of Harper AI Studio. Every HCPL string must compile through the pipeline in Section 4 before being treated as a valid production prompt.**
