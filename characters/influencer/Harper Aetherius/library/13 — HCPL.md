# DOC-013 — Harper Aetherius Canonical Prompt Language (HCPL)

**Document ID:** DOC-013
**Codename:** *The Shorthand*
**Status:** LOCKED — syntax and resolution rules fixed; new field types may be registered under DOC-002 AE-02
**Depends on:** DOC-002 (Project Rules — IDC prefixes, PRC rules), DOC-004 (Visual DNA — Fixed Appearance Block, resolution target for `CHAR:Harper`), DOC-006 (Fashion Bible — OUTFIT field source), DOC-007 (Asset Library — POSE/FACE/HAIR/CAM/LIGHT/LOC field sources), DOC-010 (Prompt Engine — the assembly/adapter system HCPL compiles into)
**Governs:** DOC-014 (Content Calendar, may log entries in HCPL shorthand alongside full prompts), DOC-015 (Prompt History)

---

## 0. Purpose

HCPL (Harper Canonical Prompt Language) is a compact, line-based notation for specifying a complete Harper Aetherius image-generation request in a single, human-typeable string. It exists so that a full creative decision — character, outfit, pose, expression, hair, camera, lighting, location, platform style, and target model — can be written and communicated in roughly one line instead of a paragraph, then mechanically expanded into a complete, model-optimized prompt by the Prompt Engine (DOC-010).

HCPL mirrors the structural pattern of Halia Aetherius's HACPL (Halia Aetherius Canonical Prompt Language) at the sibling-studio level — both languages share the same `FIELD:value` line-based syntax, the same category-prefixed ID convention (DOC-002 IDC-01), and the same compiler-to-full-prompt relationship to their respective Prompt Engines. HCPL is Harper's own instance of this pattern, resolving exclusively to Harper's own catalogued assets (DOC-004, DOC-006, DOC-007) — it never resolves to or borrows from Halia's or any other character's asset libraries, per DOC-002 BC-04.

**Canonical worked example (ground truth, from the generation brief):**

```
CHAR:Harper
OUTFIT:W028
POSE:P113
FACE:E042
HAIR:H007
CAM:C018
LIGHT:LT014
LOC:L088
STYLE:Instagram
MODEL:Flux
```

---

## 1. Syntax Rules

| ID | Rule |
| --- | --- |
| SYN-01 | Each line takes the form `FIELD:value`, with no space around the colon |
| SYN-02 | Fields appear one per line, in the canonical field order defined in §2 — order is not strictly required for correct parsing, but canonical order is required for any HCPL string logged in DOC-014/DOC-015, per DOC-002 QS-04 (consistency) |
| SYN-03 | Field names are always uppercase (`CHAR`, `OUTFIT`, `POSE`, etc.) |
| SYN-04 | Values are catalogue IDs wherever a matching asset exists (e.g., `W028`, `P113`, `LT014`) — bare catalogue IDs, without the word "ID" or any surrounding punctuation |
| SYN-05 | `CHAR` always resolves to `Harper` in this document's scope — HCPL is a single-character language; multi-character scenes are out of scope for v1.0 (see §9, Future Expansion) |
| SYN-06 | A HCPL string is considered complete only when it contains at minimum the two Required fields (§2) — `CHAR` and `MODEL` — plus at least enough scene information to assemble a coherent Variable Block (practically: `OUTFIT` and either `POSE` or `LOC` at minimum) |
| SYN-07 | Fields may be omitted; omitted fields resolve to the Prompt Engine's documented defaults (DOC-010 §2) exactly as if that slot had been left unspecified in the engine directly |
| SYN-08 | Unrecognized field names or malformed IDs (not matching a registered prefix per DOC-002 §14.1) cause the string to fail validation (§6) rather than being silently ignored |
| SYN-09 | A single HCPL string always maps to exactly one assembled prompt — sequences of multiple images (e.g., a four-part carousel) are expressed as multiple separate HCPL strings, not as one string with multiple values per field |

---

## 2. Field Registry

The complete set of recognized HCPL fields, each mapped to its Prompt Engine slot (DOC-010 §2) and source library.

| Field | Prompt Engine Slot | Source Library | Required? | Example Value |
| --- | --- | --- | --- | --- |
| `CHAR` | Character (Slot 1) | DOC-004 | Required | `Harper` |
| `OUTFIT` | Outfit (Slot 2) | DOC-006 `Wxxx` | Recommended | `W028` |
| `POSE` | Pose (Slot 3) | DOC-007 `Pxxx` | Recommended | `P113` |
| `FACE` | Expression (Slot 4) | DOC-007 `Exxx` | Recommended | `E042` |
| `HAIR` | Hair (Slot 5) | DOC-007 `HAxxx` | Optional | `HA007` |
| `MAKEUP` | Makeup (Slot 6) | DOC-006 (future `Mxxx`) | Optional | `M003` |
| `LOC` | Location (Slot 7) | DOC-007 `Lxxx`/`INTxxx`/`EXTxxx` | Recommended | `L001` |
| `CAM` | Camera (Slot 8) | DOC-007 `Cxxx` | Optional | `C018` |
| `LIGHT` | Lighting (Slot 9) | DOC-007 `LTxxx` | Optional | `LT014` |
| `WX` | Weather (Slot 10) | DOC-007 `WXxxx` | Optional | `WX001` |
| `MOOD` | Mood (Slot 11) | Free text | Optional | `playful, relaxed` |
| `ACTION` | Action (Slot 12) | Free text / DOC-007 `HPxxx` | Optional | `HP015` or free text |
| `STYLE` | Style (Slot 13) | DOC-008 §7 / DOC-002 PC-01 | Optional | `Instagram`, `Photorealistic`, `Editorial` |
| `MODEL` | Platform (Slot 14) | DOC-010 §6 | **Required** | `Flux` |
| `NEG` | Negative Prompt (Slot 15) | DOC-010 §5 | Optional | `NEG-05` |

### 2.1 Note on the `HAIR` Field Prefix

Per DOC-002 §14.1, the registered prefix for the Hair asset category is `H`, matching the original studio-wide convention (`H001`, `H002`, ...). DOC-007's Hair Accessories sub-library uses the compound prefix `HAxxx` (Hair Accessory) to distinguish accessory objects from hairstyle descriptions proper (DOC-004 §24, which are prose, not ID-catalogued). Where a HCPL `HAIR` field value is supplied, it resolves to a DOC-007 `HAxxx` Hair Accessory entry layered onto the DOC-004 §24 default hairstyle (loose or half-tied waves) — it does not currently select among alternate base hairstyles, which remain governed by DOC-002 IC-04 and DOC-002 AE-03 rather than by a dedicated ID catalog. Should a dedicated base-hairstyle ID catalog (e.g., `HSxxx`) be introduced in a future DOC-006/DOC-007 amendment, this field's resolution scope will expand accordingly and this note will be updated.

### 2.2 Note on the `STYLE` Field's Dual Use

The `STYLE` field accepts two different kinds of value, disambiguated by the resolver (§4):

- **Platform/genre values** (`Instagram`, `Editorial`, `Fashion`, `Lifestyle`, `Travel`, `Commercial`) resolve against DOC-008's genre doctrine (§10–§15 of that document), selecting compositional and lighting bias.
- **Render-style values** (`Photorealistic` [default], `Illustrated`, `Anime`, or a named artist reference) resolve against DOC-008 §7 / DOC-002 PC-01, selecting the Style Tag's descriptive parenthetical per DOC-010 §3.3.

A HCPL string may specify both in practice by supplying the platform/genre value in `STYLE` and relying on the Prompt Engine's photorealistic default (DOC-002 PC-01) for render style, or by extending to `STYLE:Instagram/Illustrated` (slash-separated) if an explicit non-default render style is required — any non-default render style used this way must still be logged in DOC-016 (Style Variants) per DOC-002 PC-01/PC-04, exactly as it would be if specified directly in the Prompt Engine.

---

## 3. Canonical Field Order

For any HCPL string intended for logging (DOC-014/DOC-015) or documentation, fields appear in this order — matching the canonical worked example exactly:

```
CHAR
OUTFIT
POSE
FACE
HAIR
MAKEUP
LOC
CAM
LIGHT
WX
MOOD
ACTION
STYLE
MODEL
NEG
```

*(The canonical worked example in §0 omits `MAKEUP`, `WX`, `MOOD`, `ACTION`, and `NEG` — this is expected and correct per SYN-07; omitted fields simply do not appear as lines in the string.)*

---

## 4. Resolution Rules

How a parsed HCPL string is expanded into a full prompt, in strict correspondence with DOC-010's Stage 1 (Slot Resolution) and Stage 2 (Block Assembly).

| ID | Rule |
| --- | --- |
| RSV-01 | `CHAR:Harper` always resolves to the DOC-004 Fixed Appearance Block — by default the Condensed form (DOC-004 §37), matching DOC-010 ENG-01, unless character budget (§6) allows and warrants the Full form |
| RSV-02 | Every other field resolves to its source library's exact descriptor text for the given ID, per DOC-010 RES-01 — no paraphrasing |
| RSV-03 | Fields omitted from the HCPL string resolve to the Prompt Engine's documented defaults (DOC-010 §2 table) — an omitted `OUTFIT`, for example, resolves to `W001` exactly as it would if the Prompt Engine's Outfit slot were left blank |
| RSV-04 | Resolved field values are assembled into the Variable Block in the fixed order specified by DOC-010 §3.2, **not** in HCPL's own field order (§3) — HCPL's field order is optimized for human readability and consistent logging, while DOC-010's assembly order is optimized for natural prose flow; the resolver reorders during expansion |
| RSV-05 | Per DOC-010 ENG-02, any resolved field whose value matches the current default, or is already fully implied by the Fixed Block, is omitted from the assembled Variable Block rather than redundantly restated — with the exception that a resolved Expression exceeding the Fixed Block's baseline (e.g., a full laughing smile versus the baseline "easy natural smile") is restated explicitly, per DOC-010 §3.2's documented exception |
| RSV-06 | `MODEL` selects which DOC-010 §6 Model Adapter formats the final output — this is the last step of resolution, applied after the Fixed + Variable + Style blocks are fully assembled |
| RSV-07 | `NEG`, if present, resolves to the named DOC-010 §5 Negative Prompt Set ID (e.g., `NEG-05`); if absent, the Prompt Engine's default (`NEG-05`) is applied automatically per DOC-010 §2 |

---

## 5. Worked Example — Full Resolution Trace

Using the canonical example from §0, resolved against DOC-006 and DOC-007's actual catalogued entries.

**Input HCPL string:**

```
CHAR:Harper
OUTFIT:W028
POSE:P113
FACE:E042
HAIR:H007
CAM:C018
LIGHT:LT014
LOC:L088
STYLE:Instagram
MODEL:Flux
```

**Field-by-field resolution:**

| Field | Value | Resolves To |
| --- | --- | --- |
| CHAR | Harper | DOC-004 Condensed Fixed Appearance Block (§37) |
| OUTFIT | W028 | "Urban Layered Blouse — Pearl-white oversized blouse under a cropped turquoise vest, wide-leg white trousers, white sneakers" (DOC-006 §3) |
| POSE | P113 | "Walking briskly, playful bounding pace, energetic business context" (DOC-007 §2) |
| FACE | E042 | "Soft resting smile, eyes narrowed in happy concentration on a task" (DOC-007 §3) |
| HAIR | H007 *(see §2.1 note — resolves as a Hair Accessory value)* | Per §2.1, `H007` is interpreted against the registered `H`/`HA` prefix; treated here as equivalent to DOC-007 `HA007` — "Minimal Gold Bobby Pins" layered onto the default loose/half-tied waves |
| CAM | C018 | "Through-foreground shot, framed by out-of-focus elements" (DOC-007 §5) |
| LIGHT | LT014 | "Golden-hour signature beach/boardwalk rim-light — the flagship lighting setup" (DOC-007 §7.1) |
| LOC | L088 *(illustrative — outside DOC-007's currently registered L001–L060 range)* | Flagged by the Validation Layer (§6) as an unregistered ID pending catalog expansion; resolver would request the ID be added to DOC-007 §9 before the string can fully resolve |
| STYLE | Instagram | DOC-008 §10 (Instagram Photography) genre doctrine |
| MODEL | Flux | DOC-010 §6.1 / DOC-011 §1 adapter and optimization guide |

**Note on this trace:** unlike the equivalent worked example for other characters in this studio (where several literal brief IDs fall outside the populated ranges), most of this canonical example's IDs (`W028`, `P113`, `E042`, `C018`, `LT014`) resolve cleanly against Harper's actual DOC-006/DOC-007 catalogs, since her Fashion Bible and Asset Library were generated at full scale (202 outfits, 520 poses, 310 expressions, 60 cameras, 70 lighting setups). Only `LOC:L088` falls outside the currently registered `L001–L060` range, and `HAIR:H007` is interpreted per §2.1's `H`/`HA` prefix note. This document does not retroactively expand DOC-007's Location registry to make `L088` resolve — per DOC-002 SC-07, an asset is not canon until it is actually catalogued, and silently stretching another document's registry to patch a compatibility gap here would violate that rule. In production use, `LOC:L021` (Ilha do Sul coastline) or any other registered ID would resolve cleanly.

---

## 6. Validation Layer

HCPL strings pass through validation before being handed to the Prompt Engine, extending DOC-010 §7 with HCPL-specific syntax checks.

| ID | Check | Failure Action |
| --- | --- | --- |
| HVL-01 | Every field name is recognized (§2 registry) | Reject with an "unrecognized field" error, naming the offending field |
| HVL-02 | Every ID value matches its field's registered prefix (e.g., `OUTFIT` values must start with `W`, per DOC-002 §14.1) | Reject with a "prefix mismatch" error |
| HVL-03 | Every ID value falls within its source library's currently registered range (e.g., `LOC:L088` when only `L001–L060` exist) | Reject with an "unregistered ID" error — this is the case demonstrated in §5's `LOC:L088` |
| HVL-04 | `CHAR` is present and equals `Harper` | Reject if missing or any other value — HCPL v1.0 is single-character scoped (SYN-05) |
| HVL-05 | `MODEL` is present and matches one of the eight DOC-010 §6 supported adapters | Reject if missing or unsupported |
| HVL-06 | The resolved combination passes DOC-010's full Stage 3 Validation Layer (character budget, Identity-Critical Trait presence, Forbidden Change absence, coherence) | Same failure actions as DOC-010 §7 |
| HVL-07 | Era-locked asset IDs (DOC-006 W197–W202) trigger the same mandatory era/age labeling requirement as DOC-010 RES-05 — HCPL strings using these IDs must carry the label in accompanying metadata even though HCPL itself has no dedicated era-label field |

---

## 7. Compilation Pipeline

```
HCPL string (e.g., "CHAR:Harper\nOUTFIT:W028\n...")
        │
        ▼
┌─────────────────────────┐
│  HCPL Parser               │   ← applies §1 Syntax Rules
│  (line-split, field:value  │
│   extraction)              │
└─────────────┬─────────────┘
              │
              ▼
┌─────────────────────────┐
│  HCPL Validation Layer     │   ← applies §6 checks (HVL-01–HVL-07)
└─────────────┬─────────────┘
              │  (pass)
              ▼
┌─────────────────────────┐
│  Field Resolution          │   ← applies §4 rules (RSV-01–RSV-07),
│  (ID → descriptor text)    │      delegates to DOC-010 RES-01–RES-06
└─────────────┬─────────────┘
              │
              ▼
┌─────────────────────────┐
│  DOC-010 Prompt Engine      │   ← Stage 2 (Block Assembly),
│  Stages 2–4                 │      Stage 3 (Validation),
│                              │      Stage 4 (Model Adapter)
└─────────────┬─────────────┘
              │
              ▼
      Final, model-formatted prompt
      (+ Negative Prompt, if applicable)
```

HCPL is strictly a front-end notation over the DOC-010 Prompt Engine — it introduces no new assembly logic of its own beyond parsing and field-to-slot mapping. Every rule governing the actual prompt construction (block order, character budget, Identity-Critical Trait enforcement, model adapters) remains defined exclusively in DOC-010, referenced here rather than duplicated, per DOC-002 QS-02 (internal consistency — no document contradicts another).

---

## 8. Usage Examples

### 8.1 Minimal Valid String

```
CHAR:Harper
MODEL:SDXL
```

Resolves entirely to Prompt Engine defaults (DOC-010 §2): Condensed Fixed Block, W001 outfit, P080 pose, E091 expression, default loose/half-tied hair, L001 location, C060 camera, LT014 lighting, WX001 weather, default photorealistic style, NEG-05 negative prompt — the full "signature beach boardwalk" default composition, per DOC-010 §8's worked example.

### 8.2 Business-Context String

```
CHAR:Harper
OUTFIT:W068
POSE:P113
FACE:E062
LOC:L009
LIGHT:LT040
STYLE:Commercial
MODEL:SDXL
NEG:NEG-05
```

Resolves to: Co-Founder's Uniform (W068) + walking briskly with playful, energetic pace (P113) + genuine open smile toward camera, brand-content default warmth (E062) + Maison Aetherius executive office (L009) + signature business/office lighting (LT040) + Commercial genre doctrine (DOC-008 §15) + SDXL adapter with weighted Identity-Critical terms per DOC-011 §3.

### 8.3 Tournament-Era String (Era-Locked)

```
CHAR:Harper
OUTFIT:W199
POSE:P242
FACE:E098
LOC:L015
LIGHT:LT015
STYLE:Editorial
MODEL:Midjourney
```

Per HVL-07, this string's assembled prompt and any Content Calendar/Prompt History entry must carry the label "23rd Tournament, age 18" in accompanying metadata (DOC-002 SC-05, NC-07), even though the HCPL string itself has no dedicated field for it — the label lives in the logging layer (DOC-014/DOC-015), not in the compact notation.

### 8.4 Kontext Edit String (Illustrative Extension)

HCPL v1.0 does not define a dedicated edit/reference-image field, since HCPL compiles to full generation prompts (DOC-010 §3), while Flux Kontext (DOC-011 §2) operates on targeted edit instructions layered onto an existing reference image rather than a from-scratch Fixed+Variable+Style assembly. Kontext workflows are therefore currently **out of HCPL's scope** and are composed directly per DOC-011 §2.2's instruction-pair technique rather than through this notation. This is registered as a candidate for HCPL v2.0 (§9).

---

## 9. Future Expansion

Per DOC-002 §18 (Future Expansion Rules) and FE-04's requirement that changes touching identity-critical structure require the full Amendment Procedure, the following are anticipated, non-breaking extensions to HCPL, none of which are active in v1.0:

| ID | Candidate Extension | Notes |
| --- | --- | --- |
| FUT-01 | A dedicated base-hairstyle ID field, once DOC-006/DOC-007 register a base-hairstyle catalog (cross-ref §2.1) | Would not replace `HAIR`, which remains scoped to accessories |
| FUT-02 | A dedicated `EDIT:` field or sibling mini-language for Flux Kontext-style instruction pairs (cross-ref §8.4) | Would formalize Kontext workflows into HCPL rather than leaving them as a DOC-011-only technique |
| FUT-03 | Multi-character scene support (e.g., a second `CHAR2:Halia` field for scenes explicitly involving both twins) | Requires coordination with Halia's own HACPL and a cross-studio consistency rule beyond DOC-002's single-character scope — not to be implemented unilaterally from Harper's side |
| FUT-04 | A dedicated `ERA:` field to carry the SC-05 era/age label directly in the notation rather than only in logging metadata (cross-ref §8.3) | Would reduce reliance on downstream documents to remember the label |
| FUT-05 | A `MAKEUP` field resolution target once DOC-006's `Mxxx` sub-catalog (referenced but not yet populated per DOC-010 §9) is formalized | Currently accepts free text per DOC-010 RES-02 fallback |

None of these are active; this table exists so future sessions extending HCPL do so consistently rather than inventing ad hoc syntax, per DOC-002 QS-03.

---

## 10. Compliance Statement

This document has been checked against DOC-002 (Project Rules) and DOC-010 (Prompt Engine) in full:

- HCPL mirrors Halia's HACPL structural pattern (line-based `FIELD:value` notation, category-prefixed IDs, compiler-to-Prompt-Engine relationship), while resolving exclusively to Harper's own catalogued assets, per DOC-002 BC-04.
- `CHAR:Harper` is confirmed to always resolve to the DOC-004 Fixed Appearance Block (§4 RSV-01), exactly as required.
- The canonical worked example from the generation brief is reproduced verbatim in §0 and fully traced through resolution in §5 — five of its six catalogue-ID fields (`W028`, `P113`, `E042`, `C018`, `LT014`) resolve cleanly against Harper's fully-populated DOC-006/DOC-007 catalogs, with `LOC:L088` honestly flagged as falling outside the currently-registered range rather than silently inventing a catalog entry to make it resolve — per DOC-002 SC-07.
- All fields correspond one-to-one with DOC-010's 15 Prompt Engine slots, with no duplicated or conflicting assembly logic (§7), per DOC-002 QS-02.
- Every catalogue-ID field is validated against DOC-002 §14.1's registered prefixes before resolution (§6).
- Future extension paths are documented (§9) without being prematurely implemented, consistent with DOC-002's Amendment Procedure discipline for anything touching identity-critical or cross-character structure.

**End of DOC-013 — Harper Aetherius Canonical Prompt Language (HCPL) v1.0**
