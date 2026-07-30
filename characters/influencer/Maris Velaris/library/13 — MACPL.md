# DOC-013 — Maris Adriana Velaris Canonical Prompt Language (MACPL)

**Document ID:** DOC-013
**Codename:** The Shorthand
**Status:** EVOLVING — additive only (new fields/values); core grammar is LOCKED per DOC-002 §14 unless formally amended
**Depends on:** DOC-002 (Project Rules), DOC-004 (Visual DNA), DOC-010 (Prompt Engine)
**Governs:** DOC-014 (Content Calendar — Asset ID citation may use MACPL shorthand), DOC-015 (Prompt History)

---

## Preamble

MACPL is a compact, line-based symbolic notation for specifying a complete Maris Adriana Velaris image prompt using only Asset IDs and short keywords, instead of hand-writing prose. A MACPL string is not itself the final prompt — it is a *specification* that the Prompt Engine (DOC-010) resolves, in order, through its four-stage pipeline (Resolution → Assembly → Validation → Model Adapter) into a complete, model-ready prompt. MACPL is to DOC-010 what a short recipe card is to the full cooking process: compact, unambiguous, and fully reconstructible.

---

## 1. Grammar

```
FIELD:VALUE
FIELD:VALUE
...
```

- One field per line, `FIELD:VALUE` format, no spaces around the colon.
- Fields may appear in any order but are conventionally written in the canonical order defined in §2.
- Unrecognized fields or malformed lines cause the Resolution stage to halt with an error, per DOC-010 §3 — MACPL never "guesses" a missing or malformed field.
- A MACPL block is delimited informally by context (e.g., inside a code block in DOC-014/DOC-015 entries) — no special start/end token is required beyond normal Markdown code-fencing.

## 2. Canonical Field Order and Reference

| Field | Required? | Accepts | Resolves Via |
|---|---|---|---|
| `CHAR` | Yes, always `Maris` | `Maris` | DOC-004 Fixed Appearance Block (verbatim/canonical-compressed) |
| `OUTFIT` | Recommended | Wxxx (+ optional ACxxx/Jxxx/SHxxx/Bxxx) | DOC-006 Fashion Bible |
| `POSE` | Recommended | Pxxx (+ optional `-A#H#I#` modifier suffix) | DOC-007 Pose Library |
| `FACE` | Recommended | Exxx (+ optional `-Y#M#I#` modifier suffix) | DOC-007 Expression Library |
| `HAIR` | Optional | Hxxx | DOC-007 Hair Library (styling variant only — base hair fixed by DOC-004 §24) |
| `MAKEUP` | Optional | Mxxx | DOC-007 Makeup Library |
| `HAND` | Optional | HPxxx | DOC-007 Hand Pose Library |
| `LOC` | Recommended | Lxxx / INxxx / EXxxx | DOC-007 Location/Interior/Exterior Libraries |
| `CAM` | Optional (defaults to C001) | Cxxx | DOC-007 Camera Library |
| `LENS` | Optional (defaults to LN001) | LNxxx | DOC-007 Lens Library |
| `LIGHT` | Optional (defaults to LT001) | LTxxx | DOC-007 Lighting Library |
| `WEATHER` | Optional | WXxxx | DOC-007 Weather Library |
| `MOOD` | Optional | Free text | DOC-003 Character Core (constrains to personality range) |
| `ACTION` | Optional | Free text or HPxxx | DOC-007 Hand Pose Library / free text |
| `STYLE` | Optional (defaults to `Photoreal`) | Platform name (`Instagram`, `TikTok`, etc.) *or* render style (`Photoreal`, or a declared DOC-016 alternate) | DOC-009 (platform) / DOC-002 PC-004 (render style) |
| `NEG` | Optional | Free text | DOC-011 per-model negative prompt guidance |
| `MODEL` | Yes | One of the 8 supported models (DOC-011) | DOC-011 Optimization Guides |

**Note on the `STYLE` field's dual role:** per the worked example (`STYLE:Instagram`), this field can carry a *platform* value, which the Prompt Engine treats as formatting/aspect-ratio context (DOC-010 §9) rather than a render-style override. To specify a non-default *render* style (e.g., an illustrated or artist-referenced look per DOC-002 PC-004), use an explicit `RENDERSTYLE:` field instead (§2.1) — this keeps platform context and render-style declaration unambiguous and prevents an Instagram-formatting request from being misread as a request to abandon photorealism.

### 2.1 Extended/Optional Field

| Field | Required? | Accepts | Resolves Via |
|---|---|---|---|
| `RENDERSTYLE` | Optional (defaults to `Photoreal`) | `Photoreal` or a named non-default style | DOC-002 PC-004; non-default values are logged to DOC-016 |

## 3. Resolution Rules

| Rule ID | Rule |
|---|---|
| MACPL-001 | `CHAR:Maris` always resolves to the complete DOC-004 Fixed Appearance Block. This resolution is non-negotiable and cannot be overridden by any other field — this is the mechanism that makes identity drift structurally difficult even at the shorthand level. |
| MACPL-002 | Every ID field is resolved independently against its governing document (per §2's "Resolves Via" column) before assembly — MACPL performs no cross-field inference (e.g., `LOC:L018` does not automatically imply a particular `WEATHER` value; if unspecified, `WEATHER` is simply omitted from the Variable Scene Block rather than guessed). |
| MACPL-003 | Fields omitted from a MACPL block are simply not included in the Variable Scene Block, except `CAM`, `LENS`, and `LIGHT`, which fall back to their stated defaults (C001, LN001, LT001) per DOC-008's baseline. |
| MACPL-004 | A MACPL block that resolves to a Forbidden Change (DOC-002 §8) or contradicts an Identity-Critical Trait halts at the Prompt Engine's Validation stage (DOC-010 §5) — MACPL itself performs no validation; it is purely a specification language. |
| MACPL-005 | `MODEL` determines which DOC-011 Optimization Guide adapter is applied at Stage 4 — the same MACPL block resolves to different final prompt *syntax* (but identical *content*) depending on the `MODEL` value. |

## 4. Worked Example (Canonical)

**Input MACPL:**
```
CHAR:Maris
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

**Resolution trace:**

| Field | Value | Resolves To |
|---|---|---|
| CHAR | Maris | DOC-004 Fixed Appearance Block (full text) |
| OUTFIT | W028 | DOC-006 entry W028 — *(luxury-category example; exact garment per catalog)* |
| POSE | P113 | *(Reserved ID beyond DOC-007's current 76 base poses — see §5 note)* |
| FACE | E042 | DOC-007 Base Expression E042 — Bittersweet Smile |
| HAIR | H007 | *(Reserved ID — Hair styling library to be populated as a DOC-007 extension)* |
| CAM | C018 | *(Reserved ID beyond DOC-007's current 16 cameras — see §5 note)* |
| LIGHT | LT014 | DOC-007 LT014 — Market Stall Dappled Sun |
| LOC | L088 | *(Reserved ID beyond DOC-007's current 30 locations — see §5 note)* |
| STYLE | Instagram | DOC-009 platform formatting context (aspect ratio 4:5/1:1/9:16) |
| MODEL | Flux | DOC-011 §1 Flux adapter — near-verbatim natural-language output |

**Assembly (Stage 2):** Fixed Appearance Block (from CHAR) + [W028 description] + [P113 pose description] + [E042 expression: bittersweet smile, gaze slightly downcast] + [H007 hair styling] + [LT014 lighting: dappled market sunlight] + [L088 location description] → Variable Scene Block, followed by the standard Style Tag.

**Model Adapter (Stage 4):** Because `MODEL:Flux`, output remains in full natural-language paragraph form per DOC-011 §1 — the resolved blocks above are concatenated into flowing prose with minimal restructuring.

**Note on IDs beyond current catalog range:** P113, C018, H007, and L088 exceed the ID ranges currently populated in DOC-007 (which as of this writing spans P001–P076, C001–C016, and L001–L030, with no Hxxx Hair Library yet formally cataloged). This worked example is preserved exactly as specified to demonstrate MACPL's *grammar and resolution mechanism* — per MACPL-004-adjacent logic, in live use the Prompt Engine's Resolution stage would halt on an unresolvable ID and flag it, rather than fabricate a description. This is intentional: it demonstrates that MACPL correctly detects and rejects out-of-catalog references, and flags DOC-007 expansion (new pose/camera/location entries P077+, C017+, L031+, plus a new Hxxx Hair Library) as a natural next step for the Asset Library. The `FACE:E042` and `LIGHT:LT014` fields, both within current catalog range, resolve successfully as shown above.

## 5. ID Range Governance

MACPL does not define its own ID ranges — it defers entirely to DOC-006/DOC-007's ID conventions (DOC-002 §13). When a MACPL block references an ID beyond the currently-cataloged range, this signals one of two things: (a) a typo, correctable by checking the relevant library document, or (b) a legitimate need to expand that library, in which case the new asset should be formally added to DOC-006/DOC-007 first (receiving the next sequential ID per DOC-002 ID-001), and only then referenced in a MACPL block.

## 6. Usage Context

MACPL is intended primarily as the compact citation format inside DOC-014 (Content Calendar) and DOC-015 (Prompt History) entries — allowing those logs to record *exactly which assets* produced a given prompt without repeating full prose descriptions inline, satisfying DOC-002 PR-003's asset-traceability requirement in a space-efficient way. The full resolved prompt (post Prompt Engine processing) is what's actually submitted to the AI model — MACPL is the human/system-readable specification that produces it, not a syntax any image model understands natively.

---

## Cross-Reference Index

| Section | Governs / Feeds Into |
|---|---|
| §1–§3 (Grammar, Fields, Resolution Rules) | DOC-010 (Prompt Engine — Stage 1 Resolution Layer input format) |
| §4 (Worked Example) | DOC-011 (Model Adapter demonstration) |
| §6 (Usage Context) | DOC-014, DOC-015 (Asset ID citation format) |

---

*End of DOC-013 — MACPL. This notation is a specification language only; all validation and content resolution authority remains with DOC-010 (Prompt Engine) and DOC-002 (Project Rules).*
