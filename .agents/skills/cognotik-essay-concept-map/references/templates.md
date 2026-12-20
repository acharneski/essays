# Templates & Cube Schema — `cognotik-essay-concept-map`

## 1. Canonical Rotor Cube Design (`concept-map.rotor`)

Every article concept/argument map is a valid **`rotor/1`** JSON notebook built and validated with `Tools/tools/Rotor/dist/rotor.mjs`.

### Standard Dimensions

Define **4 core dimensions** plus **1 optional essay-specific 5th dimension** (4–5 categorical dimensions total; avoid date dimensions since essay concepts are structural rather than chronological):

| Dimension | `kind` | Typical Values | Notes |
| :--- | :--- | :--- | :--- |
| **Theme** | `categorical` | 4–7 essay-specific concept clusters (e.g., `Proxy Drift`, `Blame Allocation`, `Institutional Memory`, `Error Asymmetry`) | Multi-valued! Assign 2+ values when a concept/claim bridges themes so Rotor renders the `↺` echo badge. |
| **Argument Role** | `categorical` | `Core Thesis`, `Mechanism`, `Evidence / Example`, `Definition / Frame`, `Counterpoint / Limit`, `Implication` | Captures what logical job the item performs in the essay. |
| **Epistemic Status** | `categorical` | `Established Fact`, `Formal / Deductive`, `Empirical Hypothesis`, `Structural Lens`, `Normative / Value`, `Open Question` | Mirrors Cognotik's epistemic honesty conventions. |
| **Section** | `categorical` | Ordered section headings from `essay.md` (shortened to readable labels, e.g., `I. Opening`, `II. The Proxy`, ...) | Preserves linear narrative flow so `Section × Theme` shows conceptual arc. |
| **5th Axis *(Optional)*** | `categorical` | Essay-specific orthogonal axis (e.g., **Scale**: `Individual`, `Team`, `Institution`, `Civilization`; or **Actor**; or **Regime**) | Add only when it genuinely illuminates cross-cuts not captured by the 4 core axes. |

### Item (`records`) Authoring Standards

Target **16–36 atomic items** (enough to populate cross-tabs meaningfully without drowning cells in clutter):

- **Concise Markdown Title + Grounded Body**: Start each item with a bold title (`**Title** — ...`), followed by a 1–3 sentence synthesis and a brief verbatim anchor quote or section reference (`> "..."` or `(§II)`).
- **Multi-Valued Coordinates (`↺` Echoes)**: When an item genuinely links two themes or recurs across two sections, assign both values on that dimension (`-d Theme="Proxy Drift" -d Theme="Blame Allocation"`). Do not over-tag; echoes should mark true conceptual hinges (typically 15–35% of items).
- **Zero Orphan Coordinates**: Every item should have at least `Theme`, `Argument Role`, `Epistemic Status`, and `Section` assigned (unless intentionally left unassigned to highlight an unintegrated idea).

### Required Saved Views (`views[]`)

Create **4–5 named views** in `concept-map.rotor` (delete the empty `Default` placeholder view or replace it):

1. `Theme × Argument Role` *(active view)* — rows: `Theme`, cols: `Argument Role`, `cellMode: "stack"`
2. `Section × Theme` — rows: `Section`, cols: `Theme`, `cellMode: "list"`
3. `Argument Role × Epistemic Status` — rows: `Argument Role`, cols: `Epistemic Status`, `cellMode: "stack"`
4. `Theme × Epistemic Status` — rows: `Theme`, cols: `Epistemic Status`, `cellMode: "count"` (instant rigor heatmap!)
5. `<5th Axis> × Theme` *(if 5th dimension exists)* — rows: `<5th Axis>`, cols: `Theme`, `cellMode: "stack"`

---

## 2. Populating the Cube via Rotor CLI (`rotor.mjs`)

You can populate `concept-map.rotor` either via `rotor.mjs` CLI commands or via a short one-off Node.js ESM script importing `rotor.mjs`:

```js
import {
  loadNotebook,
  saveNotebook,
  addDimension,
  addRecord,
  addView,
  assertInvariants,
} from '/path/to/Tools/tools/Rotor/dist/rotor.mjs';
```

Or directly via CLI:

```bash
ROTOR="node ../Tools/tools/Rotor/dist/rotor.mjs"
$ROTOR dims add concept-map.rotor "Theme" --values "Theme A,Theme B,Theme C,Theme D"
$ROTOR dims add concept-map.rotor "Argument Role" --values "Core Thesis,Mechanism,Evidence / Example,Definition / Frame,Counterpoint / Limit,Implication"
$ROTOR dims add concept-map.rotor "Epistemic Status" --values "Established Fact,Formal / Deductive,Empirical Hypothesis,Structural Lens,Normative / Value,Open Question"
$ROTOR dims add concept-map.rotor "Section" --values "I. Intro,II. Mechanism,III. Limits"

$ROTOR records add concept-map.rotor \
  "**Blame-as-Proxy** — Institutions optimize auditability over outcome quality. (§II)" \
  -d "Theme=Theme A" -d "Theme=Theme B" \
  -d "Argument Role=Core Thesis" \
  -d "Epistemic Status=Empirical Hypothesis" \
  -d "Section=II. Mechanism" \
  --strict-values

$ROTOR views add concept-map.rotor "Theme × Argument Role" --rows "Theme" --cols "Argument Role" --activate
$ROTOR validate concept-map.rotor --json
$ROTOR pivot concept-map.rotor --rows "Theme" --cols "Argument Role" --counts
```

---

## 3. Slice Report Templates (`slices/*.md`)

### `slices/concepts-and-claims.md` (Concept Cartographer)
Required headings:
- `# Concepts & Claims Cartography — <Essay Title>`
- `## Proposed Theme Taxonomy` (table of 4–7 themes + definition + why distinct)
- `## Candidate 5th Dimension` (orthogonal axis proposal + values, or why 4 axes suffice)
- `## Atomic Concept & Claim Inventory` (numbered list with verbatim anchor quotes, section, and multi-theme bridges)

### `slices/argument-structure.md` (Argument Architect)
Required headings:
- `# Argument Structure & Epistemic Roles — <Essay Title>`
- `## Thesis & Dependency Spine` (core thesis, load-bearing mechanisms, key warrants)
- `## Role & Epistemic Classification` (table mapping claims/concepts to `Argument Role`, `Epistemic Status`, and evidence basis)
- `## Counterpoints, Boundaries & Limits` (what the essay concedes vs. leaves unaddressed)

### `slices/gaps-and-tensions.md` (Cube Auditor)
Required headings:
- `# Structural Gaps, Echoes & Tensions — <Essay Title>`
- `## Pivot Table Diagnostics` (interpret `Theme × Argument Role` and `Theme × Epistemic Status` counts)
- `## High-Centrality Echo Bridges (↺)` (items spanning 2+ themes that hold the essay together)
- `## Sparse Cells & Structural Blind Spots` (themes with assertions but missing evidence, mechanisms, or counterpoints)
- `## Epistemic Mismatches & Orphan Concepts` (normative leaps, ungrounded metaphors, or ideas dropped mid-essay)

---

## 4. Executive Synthesis (`summary.md`)

Required headings:
- `# Multidimensional Concept & Argument Map — <Essay Title>`
- `## Architecture of the Cube` (dimensions, item count, saved views, and how to rotate it)
- `## Load-Bearing Hubs & Bridges` (the highest-leverage echo concepts and core argument spine)
- `## Structural Blind Spots & Tensions` (key findings from the Cube Auditor's pivot analysis)
- `## Companion Slice Reports` (relative links to `./slices/concepts-and-claims.md`, `./slices/argument-structure.md`, `./slices/gaps-and-tensions.md`, `./concept-map.rotor`, and `./suggested-edits.md` if present)
