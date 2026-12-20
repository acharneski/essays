---
name: cognotik-essay-markdown2-report
description: >-
  Author, validate, and compile a rich, interactive Markdown2 report
  (articles/<slug>/rich-report/report.md + themed index.html) using Tools/tools/Markdown2.
  Supports typed opaque resource blocks for diagramming (Mermaid, Graphviz,
  WaveDrom, inert SVG), plotting (Plotly, Vega-Lite, Google Charts, live CSV/TSV
  tables, GeoJSON maps), and interactive components (DataCalculator live workbooks,
  tabbed panels via md2-tabs, scoped CSS stylesheets, MathJax equations, X3D scenes,
  Tartlet audio sketches). Validates with the m2 CLI, compiles a cognotik:theme-synced
  interactive HTML viewer, and emits non-destructive suggested-edits.md when gaps
  emerge. Use when the user asks to write a rich report, visual/interactive dossier,
  or Markdown2 report with diagrams, charts, plots, calculators, or live tables.
---

# Cognotik Essay Rich Report (Markdown2)

Author a self-contained, multi-modal **Markdown2** report (`report.md`) powered by **Markdown2** (`Tools/tools/Markdown2`) under `articles/<slug>/rich-report/` (or a custom `--out` directory for standalone/non-article reports). Rather than flattening complex essays, analyses, or data into static prose, this skill composes **typed, sandboxed, interactive components**—diagrams, interactive plots, live calculators, sortable data tables, tabbed comparisons, typeset math, and scoped document styles—into a single validated `.md` file and compiles a themed, accessible `index.html` viewer.

Treat `articles/<slug>/essay.md`, `extracted.txt`, and `essay.json` as **read-only inputs**.

## Resources & Scripts

| File | Purpose |
| :--- | :--- |
| [`scripts/init-report.mjs`](./scripts/init-report.mjs) | Scaffolds `articles/<slug>/rich-report/` (`sections/`, `manifest.json`, starter `report.md`), inspects `essay.md`, `essay.json`, and any existing companion facets (`argument-analysis`, `causal-systems`, `game-theory-analysis`, `concept-map`, `deep-research`), and detects `Tools/tools/Markdown2`. |
| [`scripts/render-report.mjs`](./scripts/render-report.mjs) | Inspects `report.md` via `@markdown2/core`, inventories all rich components, and compiles a themed, accessible `index.html` viewer powered by `markdown2.js` + `sandboxHandlers()` (with live TOC, component pills, raw source / download toggle, and optional `suggested-edits.md` drawer). |
| [`scripts/verify-report.mjs`](./scripts/verify-report.mjs) | Runs `m2 validate` (requires 0 diagnostics), checks resource richness & JSON/schema invariants (Plotly, Vega-Lite inline-data rule, DataCalculator JSON, CSV headers, `describedby` accessibility), verifies `manifest.json`, `index.html`, and relative links. |
| [`references/components.md`](./references/components.md) | Complete Markdown2 component cookbook: exact `<<<TOKEN` syntax, supported MIME types & fence aliases, plotting/diagramming/calculator patterns, `md2-tabs`, scoped stylesheets, and authoring pitfalls. |
| `Tools/tools/Markdown2/packages/core/dist/bin/m2.js` | Zero-dependency Markdown2 Node.js CLI (`m2 validate`, `m2 tree`, `m2 resolve`, `m2 render`). |

---

## Step 1: Initialize Report Workspace & Discover Inputs

Run from `essays/` (or pass explicit paths):

```bash
node .agents/skills/cognotik-essay-markdown2-report/scripts/init-report.mjs \
  --title "<Report Title>" \
  --input "articles/<slug>/essay.md"
```

- Automatically defaults `--out` to `articles/<slug>/rich-report/` when `--input` points inside `articles/<slug>/` (pass `--out <dir>` for standalone or cross-article reports).
- Pass `--focus "<goal or audience>"` to record the report's analytical brief in `manifest.json`.
- Inspect the JSON output for `reportPath`, `m2Cli`, `detectedSections`, and `companionFacets` (existing analyses you can synthesize without re-deriving from scratch).

---

## Step 2: Plan the Component Architecture

Read `essay.md` (and `essay.json` plus any relevant companion facets discovered in Step 1). Consult [`references/components.md`](./references/components.md) and choose components that **genuinely illuminate the material**—never pad a report with decorative widgets:

| Modality | Markdown2 Component(s) | Best Used For |
| :--- | :--- | :--- |
| **Diagramming** | `text/vnd.mermaid`, `text/vnd.graphviz` (`layout="dot\|neato\|circo\|fdp"`), `text/vnd.wavedrom`, `image/svg+xml` | System architectures, argument/dependency graphs, causal loops, state machines, sequence flows, protocol/timing diagrams, custom vector figures. |
| **Plotting & Charts** | `application/vnd.plotly.v1+json`, `application/vnd.vegalite.v5+json`, `application/geo+json` | Quantitative trajectories, distributions, sensitivity curves, heatmaps, 3D surfaces, faceted comparisons, geographic data. *(All chart data MUST be inline—no remote `url`.)* |
| **Live Data Tables** | `text/csv`, `text/tab-separated-values`, GFM tables | Sortable, filterable, column-resizable claim ledgers, comparison matrices, benchmark datasets, or parameter inventories. |
| **Interactive Models** | `text/vnd.datacalc`, `application/vnd.datacalc+json`, `md2-tabs`, `model/x3d+xml`, `text/vnd.tartlet` | Playable parameter/sensitivity calculators, multi-row computed sheets, tabbed scenario/perspective switchers, 3D geometry, or procedural audio illustrations. |
| **Math & Scoped Styling** | `$…$` / `$$…$$`, `application/x-tex`, `text/css` (`rel="stylesheet"`) | Formal equations, callout cards (`md2-class`), and clean visual hierarchy with user-toggleable styles. |

Aim for **at least 3 distinct rich resource types** (e.g., 1+ diagram, 1+ plot/chart or live CSV table, 1+ interactive DataCalculator or `md2-tabs` panel) plus `rel="describedby"` accessibility descriptions on diagrams/SVGs.

### Optional: Parallel Siloed Component Authoring (For Complex Reports)

For long essays or multi-faceted syntheses, use **2–3 siloed subagents** (`define_subagent` with `EnableWriteTools: true`) to keep context clean and prevent one modality from crowding out another:

- **Role: `Diagram & Structure Architect`** → `<out>/sections/diagrams.md` (Mermaid/Graphviz/SVG structural maps + `describedby` alt-text).
- **Role: `Quantitative & Plot Analyst`** → `<out>/sections/plots-and-data.md` (CSV tables, Plotly/Vega-Lite specs with inline data, and explicit labeling of empirical vs. illustrative/model-derived numbers).
- **Role: `Interactive Model Builder`** → `<out>/sections/interactive.md` (DataCalculator workbooks, tabbed scenario comparisons, and math formulations).

Launch in parallel, wait reactively, then assemble `<out>/report.md` from the verified section drafts.

---

## Step 3: Author `report.md` in Valid Markdown2

Write `<out>/report.md` obeying the Markdown2 Working Draft 0.2 contract (see [`references/components.md`](./references/components.md)):

1. **YAML Frontmatter** at byte 0 (`---` … `---`) with `title`, `subtitle`, `date`, `source`, `summary`, and `components`.
2. **Optional Scoped Stylesheet** (`<<<STYLE type="text/css" rel="stylesheet" title="Report Theme"` wrapped in `<!-- … -->`) using subtle callout classes (`md2-class="callout"`), never overriding reader chrome or hiding fallbacks.
3. **Executive Summary & Key Takeaways** — concise prose + a live `text/csv` or GFM summary table.
4. **Rich Component Sections** — weave prose tightly with typed `<<<TOKEN` resource blocks:
   - Every resource block MUST declare an exact MIME `type` and a human-readable `title`.
   - Choose a `TOKEN` that never appears alone on any line inside its payload; use **distinct tokens** for nested resources.
   - Place `rel="describedby"` immediately after diagrams and SVG figures for accessibility.
   - Clearly distinguish **empirical data** from **illustrative / toy-model curves** in chart titles and captions (epistemic honesty).
   - Never use raw HTML or remote `![alt](url)` images in prose; use Markdown2 resources instead.
5. **Limits, Methodology & Epistemic Notes** — document model assumptions, data provenance, and falsifiers.

Validate continuously during authoring:

```bash
node ../Tools/tools/Markdown2/packages/core/dist/bin/m2.js validate "<out>/report.md"
```

Fix every diagnostic until `m2 validate` exits `0` with zero warnings/errors.

---

## Step 4: Emit Optional `suggested-edits.md` (Non-Destructive)

If building the diagrams, plots, or interactive calculators exposes factual gaps, unstated quantitative assumptions, broken analogies, or structural ambiguities in `articles/<slug>/essay.md`, write `<out>/suggested-edits.md` following [BEST_PRACTICES.md](../BEST_PRACTICES.md) §6.2 (Priority Queue, verbatim anchor quotes, proposed voice-matched replacements, and Intentional Tensions). **Never modify `essay.md` or `essay.json`.**

---

## Step 5: Compile Viewer, Verify & Register Facet

Run the deterministic render and verification scripts, then rebuild the site manifest (when operating inside `essays/`):

```bash
node .agents/skills/cognotik-essay-markdown2-report/scripts/render-report.mjs --dir "<out>"
node .agents/skills/cognotik-essay-markdown2-report/scripts/verify-report.mjs --dir "<out>"
npm run build
```

Optional `render-report.mjs` flags:
- `--mode cdn` *(default)* — loads `https://md2.cognotik.com/lib/markdown2.js` with `sandboxHandlers()` (lightweight HTML, full sandboxed renderers).
- `--mode standalone` — inlines `Tools/tools/Markdown2/apps/lib/dist/markdown2.umd.js` directly into `index.html` for offline core rendering while still pointing `sandboxHandlers({ baseUrl: 'https://md2.cognotik.com/sandbox/' })` at the hosted sandboxes.
- `--theme dark|light|warm|highContrast` — default initial theme when `localStorage` has no saved `cognotik:theme`.

Present clickable `file://` links to `index.html`, `report.md`, `manifest.json`, and `suggested-edits.md` (if created), plus a brief summary of the rendered components and verification results.
