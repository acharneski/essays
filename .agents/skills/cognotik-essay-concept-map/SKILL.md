---
name: cognotik-essay-concept-map
description: >-
  Analyze an essay and extract a rotatable, multidimensional concept and argument
  map powered by Rotor (rotor/1 JSON cube) under articles/<slug>/concept-map/.
  Uses siloed Concept Cartographer, Argument Architect, and Cube Auditor subagents,
  builds and validates concept-map.rotor via Tools/tools/Rotor/dist/rotor.mjs,
  compiles a self-contained interactive <rotor-view> HTML viewer (index.html),
  and emits non-destructive suggested-edits.md. Use when the user asks to map an
  article's concepts and arguments multidimensionally, build a Rotor notebook
  from an essay, or cross-tabulate themes, argument roles, sections, and
  epistemic statuses.
---

# Cognotik Essay Concept & Argument Map (Rotor)

Extract an essay's linear prose into a **multidimensional `rotor/1` concept & argument cube** (`concept-map.rotor`) powered by **Rotor** (`Tools/tools/Rotor`), cross-tabulating *Theme*, *Argument Role*, *Epistemic Status*, *Section*, and an optional essay-specific 5th axis. Uses **3 siloed subagents** (Concept Cartographer, Argument Architect, Cube Auditor), compiles a self-contained interactive `<rotor-view>` HTML viewer (`index.html`), and writes a non-destructive `suggested-edits.md` handoff under `articles/<slug>/concept-map/`.

Treat `articles/<slug>/essay.md`, `extracted.txt`, and `essay.json` as **read-only inputs**.

## Resources & Scripts

| File | Purpose |
| :--- | :--- |
| [`scripts/init-concept-map.mjs`](./scripts/init-concept-map.mjs) | Scaffolds `articles/<slug>/concept-map/` (`slices/`, `manifest.json`), extracts section headings from `essay.md`, and initializes `concept-map.rotor` via Rotor CLI. |
| [`scripts/render-concept-map.mjs`](./scripts/render-concept-map.mjs) | Compiles `concept-map.rotor` (live interactive `<rotor-view>` with inlined `rotor.umd.js`), `summary.md`, `slices/*.md`, and `suggested-edits.md` into themed `index.html`. |
| [`scripts/verify-concept-map.mjs`](./scripts/verify-concept-map.mjs) | Validates `concept-map.rotor` via `rotor.mjs validate`, checks richness & invariants, verifies `manifest.json`, `summary.md`, `slices/*.md`, and `index.html`. |
| [`references/templates.md`](./references/templates.md) | Canonical `rotor/1` cube schema, dimension/view standards, Rotor CLI examples, and slice report templates. |
| `Tools/tools/Rotor/dist/rotor.mjs` | Zero-dependency Rotor Node.js CLI & importable ESM library for building, querying, pivoting, and validating `concept-map.rotor`. |

---

## Step 1: Initialize Workspace & Empty Rotor Cube

Run from `essays/` (or pass explicit paths):

```bash
node .agents/skills/cognotik-essay-concept-map/scripts/init-concept-map.mjs \
  --title "<Essay Title>" \
  --input "articles/<slug>/essay.md"
```

- Automatically defaults `--out` to `articles/<slug>/concept-map/`.
- Outputs `rotorPath`, `rotorCli`, `detectedSections`, and exact `slices[].outputPath` paths.

---

## Step 2: Parallel Siloed Extraction (Concept Cartographer & Argument Architect)

Use isolated subagents for **cognitive management and epistemic siloing** — neither subagent sees the other's draft, preventing taxonomy bias from flattening logical critique:

1. Define `concept-map-extractor` (`EnableWriteTools: true`) via `define_subagent` with strict grounding rules (cite verbatim quotes and section headings from `essay.md`, never modify the source essay, write full Markdown report to `outputPath`, return a concise structured brief).
2. Launch both Phase-1 subagents **in parallel** via `invoke_subagent`:
   - **Role: `Concept Cartographer`** → `slices/concepts-and-claims.md`
     - Reads `essay.md` (and `essay.json` if present).
     - Proposes 4–7 essay-specific **Themes**, an optional **5th orthogonal dimension** (e.g., *Scale*, *Stakeholder*, *Regime*), and an inventory of 16–36 atomic concepts/claims with verbatim anchor quotes and multi-theme bridges.
   - **Role: `Argument Architect`** → `slices/argument-structure.md`
     - Reads `essay.md` (and `argument-analysis/argument-analysis.json` if present).
     - Maps the thesis/dependency spine, classifies claims by **Argument Role** (`Core Thesis`, `Mechanism`, `Evidence / Example`, `Definition / Frame`, `Counterpoint / Limit`, `Implication`) and **Epistemic Status** (`Established Fact`, `Formal / Deductive`, `Empirical Hypothesis`, `Structural Lens`, `Normative / Value`, `Open Question`), and catalogs counterpoints/limits.
3. End the turn and wait reactively for both subagents to finish.

---

## Step 3: Assemble & Validate `concept-map.rotor` via Rotor CLI

Reconcile both siloed reports into `<out>/concept-map.rotor` conforming to [`references/templates.md`](./references/templates.md):

1. Define 4–5 categorical dimensions (`Theme`, `Argument Role`, `Epistemic Status`, `Section`, plus optional 5th axis) using `Tools/tools/Rotor/dist/rotor.mjs` (either via CLI `dims add` / `records add` / `views add` or by running a short Node.js ESM script importing `rotor.mjs`).
2. Populate 16–36 concise, quote-grounded Markdown items. Assign **multi-valued coordinates** on `Theme` or `Section` wherever an item genuinely bridges multiple clusters so Rotor displays the **`↺` echo badge**.
3. Create 4–5 named views (replacing the empty `Default` view), with `Theme × Argument Role` active:
   - `Theme × Argument Role` (`cellMode: "stack"`, active)
   - `Section × Theme` (`cellMode: "list"`)
   - `Argument Role × Epistemic Status` (`cellMode: "stack"`)
   - `Theme × Epistemic Status` (`cellMode: "count"`)
   - `<5th Axis> × Theme` *(when a 5th dimension is defined)*
4. Validate invariants and generate deterministic pivot matrices for Step 4:

```bash
ROTOR="../Tools/tools/Rotor/dist/rotor.mjs"
node "$ROTOR" validate "<out>/concept-map.rotor" --json
node "$ROTOR" dims list "<out>/concept-map.rotor"
node "$ROTOR" pivot "<out>/concept-map.rotor" --rows "Theme" --cols "Argument Role" --counts
node "$ROTOR" pivot "<out>/concept-map.rotor" --rows "Theme" --cols "Epistemic Status" --counts
node "$ROTOR" pivot "<out>/concept-map.rotor" --rows "Section" --cols "Theme" --counts
```

---

## Step 4: Siloed Structural Gap & Tension Audit (Cube Auditor)

Spawn one fresh siloed subagent (**Role: `Cube Auditor`** → `slices/gaps-and-tensions.md`) that sees **only** `essay.md`, `concept-map.rotor`, and the deterministic Rotor pivot tables from Step 3 (not the coordinator's drafting notes):

- Diagnose **sparse / empty cells** (themes with assertions but zero evidence, mechanisms, or counterpoints).
- Identify **high-centrality echo bridges (`↺`)** holding the essay's argument together.
- Flag **epistemic mismatches** (core theses resting on metaphorical or normative cells) and **orphan concepts** dropped mid-essay.

Wait reactively for the Cube Auditor to finish.

---

## Step 5: Synthesize `summary.md` & Non-Destructive `suggested-edits.md`

1. Write `<out>/summary.md` following [`references/templates.md`](./references/templates.md) §4, linking `./concept-map.rotor`, all 3 `./slices/*.md` reports, and `./suggested-edits.md` (if created).
2. When the cube audit reveals structural blind spots, ungrounded themes, or orphan concepts, write `<out>/suggested-edits.md` following [BEST_PRACTICES.md](../BEST_PRACTICES.md) §6.2. Do **not** modify `essay.md` or `essay.json`.

---

## Step 6: Render Viewer, Verify & Register Facet

```bash
node .agents/skills/cognotik-essay-concept-map/scripts/render-concept-map.mjs --dir "<out>"
node .agents/skills/cognotik-essay-concept-map/scripts/verify-concept-map.mjs --dir "<out>"
npm run build
```

Present clickable `file://` links to `index.html`, `concept-map.rotor`, `summary.md`, `suggested-edits.md`, and the 3 slice reports.
