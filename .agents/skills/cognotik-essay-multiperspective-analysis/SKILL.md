---
name: cognotik-essay-multiperspective-analysis
description: >-
  Run a structured multiperspective analysis on any input data (files, essays,
  proposals, codebases, or inline text) by spawning perspective-dedicated
  subagents in parallel. Each subagent writes a detailed Markdown report to its
  own file, and the coordinator synthesizes a linked Markdown summary that ties
  all perspective reports together. Use when the user asks for a
  multiperspective analysis, stakeholder review, multi-lens critique, or red/blue
  team breakdown.
---

# Multiperspective Analysis Action

Simulate a rigorous multiperspective analysis using **perspective-dedicated subagents**. Each subagent analyzes the same input data strictly through its assigned lens and writes a detailed Markdown report under `perspectives/<slug>.md`. After all subagents complete, the coordinator synthesizes `summary.md` with relative Markdown links connecting every perspective report.

## Resources & Scripts

| File | Purpose |
| :--- | :--- |
| [`scripts/init-analysis.mjs`](./scripts/init-analysis.mjs) | Scaffolds the output directory (defaulting to `articles/<slug>/multiperspective-analysis/` for article inputs), writes `manifest.json` (and `input.md` for inline text), normalizes perspective slugs, and emits subagent briefs. |
| [`scripts/render-analysis.mjs`](./scripts/render-analysis.mjs) | Compiles `manifest.json`, `summary.md`, `perspectives/*.md`, and optional `suggested-edits.md` into a self-contained, themed interactive HTML viewer (`index.html`). |
| [`scripts/verify-analysis.mjs`](./scripts/verify-analysis.mjs) | Validates that every perspective report and `summary.md` exist, are non-empty, have required structure, and have zero broken or missing Markdown links. |
| [`references/templates.md`](./references/templates.md) | Canonical Markdown templates for `perspectives/<slug>.md` and `summary.md`. |

---

## Step 1: Resolve Input Data, Output Directory, and Perspectives

1. **Input data**:
   - Accept one or more workspace file paths (prefer `articles/<slug>/essay.md` or `articles/<slug>/`), a directory of files, or inline text/prompt from the user.
   - Treat `essay.md`, `extracted.txt`, and `essay.json` as **read-only inputs** — never modify the source article directly during analysis.
   - If the user provides inline text rather than files, pass `--input-text` (or save it to `<out>/input.md` via `init-analysis.mjs`) so every subagent reads the exact same canonical source.
2. **Output directory**:
   - Use the user-specified directory if provided.
   - When the input is inside `articles/<slug>/`, `init-analysis.mjs` automatically defaults to `articles/<slug>/multiperspective-analysis/`.
   - For non-article inline inputs, defaults to `analyses/<topic-slug>-<YYYY-MM-DD>/`.
3. **Perspectives (Hybrid selection)**:
   - **User-specified**: If the user lists perspectives (names or `Name: focus` pairs), use them verbatim.
   - **Auto-derived**: Otherwise, read/skim the input data first and derive **4 to 6 genuinely distinct, high-signal perspectives** tailored to the subject matter.
     - Ensure real analytical diversity (different stakeholders, disciplines, incentives, or time horizons — not synonyms).
     - Always include at least one **adversarial / steelman-critique** lens to stress-test assumptions and uncover blind spots.
     - For each perspective, define a short `name` (2–4 words) and a crisp `lens` (1–2 sentences describing what it prioritizes, what questions it asks, and what failure modes it watches for).

---

## Step 2: Initialize the Analysis Workspace

Run the zero-dependency Node.js scaffolding script:

```bash
node .agents/skills/cognotik-essay-multiperspective-analysis/scripts/init-analysis.mjs \
  --title "<Analysis Title>" \
  --out "<output-dir>" \
  --input "<path/to/input1.md>" \
  --perspective "Perspective Name|Concise lens description of priorities and questions" \
  --perspective "Another Perspective|Concise lens description"
```

- Repeat `--input` for multiple files, or pass `--input-text "<text>"` (or `--input-stdin`) for inline input.
- Repeat `--perspective "Name|Lens"` for each perspective (or pass `--perspectives-json <file.json>`).
- The script creates `<output-dir>/perspectives/`, writes `<output-dir>/manifest.json` (and `<output-dir>/input.md` if inline), and prints JSON containing each perspective's normalized `slug`, absolute `outputPath`, and relative `file` path.

---

## Step 3: Spawn Perspective-Dedicated Subagents in Parallel

Use isolated subagents not only for parallelism, but for **cognitive management and epistemic siloing**: each subagent sees only the source essay and its own lens (never sibling drafts), preventing premature consensus and keeping the coordinator's context clean via compact structured briefs.

1. **Define the subagent type** once using `define_subagent`:
   - `Name`: `perspective-analyst`
   - `EnableWriteTools`: `true`
   - `Description`: `Dedicated analyst that examines input data from a single assigned perspective and writes a detailed Markdown report.`
   - `SystemPrompt`: Instruct the subagent to:
     - Stay strictly faithful to its assigned perspective — do not dilute findings into generic consensus.
     - Ground claims in the actual input data (quote or cite specific sections, claims, or data points).
     - Write the full detailed Markdown report to its assigned `outputPath` following [`references/templates.md`](./references/templates.md), including a top back-link `[← Back to Summary](../summary.md)`.
     - Return a concise structured brief (core thesis, top 3–5 findings, primary risk/objection, and open questions) to the coordinator when finished.

2. **Invoke all perspective subagents in parallel** in a single turn using `invoke_subagent`:
   - `TypeName`: `perspective-analyst`
   - `Role`: `Perspective: <Name>` (distinct role per subagent)
   - `Prompt`: Include:
     - The perspective `name` and `lens`.
     - Exact absolute path(s) to the input file(s) to read.
     - Exact absolute `outputPath` (`<output-dir>/perspectives/<slug>.md`) to write.
     - The required Markdown structure from [`references/templates.md`](./references/templates.md).
     - Instruction to return a concise executive brief once the file is written.

3. **Wait for all subagents** to complete (end the turn without polling; the system notifies you as each finishes). If any subagent reports a gap or asks a question, respond via `send_message`.

---

## Step 4: Synthesize the Linked Summary (`<output-dir>/summary.md`)

Once all perspective subagents have written their reports and returned their briefs:

1. Read [`references/templates.md`](./references/templates.md) (and spot-check any perspective file if you need exact quotes or details beyond the subagent brief).
2. Write `<output-dir>/summary.md` in Markdown format. It MUST include:
   - **Header & Metadata**: title, date, input source links, and perspective count.
   - **Executive Summary**: high-level synthesis across all lenses.
   - **Perspectives at a Glance**: a Markdown table where every row links directly to its detailed report (`[Perspective Name](./perspectives/<slug>.md)`), with its core thesis and primary concern/insight.
   - **Points of Convergence**: areas where multiple perspectives independently agree, with inline Markdown links to each supporting perspective file.
   - **Key Tensions & Trade-Offs**: areas where perspectives conflict or reveal competing priorities, linking to each side's detailed report.
   - **Blind Spots & Open Questions**: gaps, missing data, or unresolved questions surfaced across the reports.
   - **Synthesis & Recommended Next Steps**: actionable takeaways weighted by the tensions above.
   - **Detailed Perspective Reports**: a clean linked list to every `./perspectives/<slug>.md` file.

---

## Step 5: Draft Suggested Edits (When Actionable), Render Viewer & Verify

1. **Optional `suggested-edits.md` (Non-Destructive Handoff):** If the analysis uncovered factual gaps, unaddressed strong objections, broken analogies, or clarity issues worth revising in the essay, write `<output-dir>/suggested-edits.md` following [BEST_PRACTICES.md](../BEST_PRACTICES.md) §6.2 (Priority Queue `P0`/`P1`/`P2`, verbatim anchor quotes from `essay.md`, evidence links to `./perspectives/<slug>.md`, concrete replacement prose, and intentional tensions not to smooth away). Do **not** edit `essay.md` directly.
2. **Compile the interactive HTML viewer (`<output-dir>/index.html`):**
   ```bash
   node .agents/skills/cognotik-essay-multiperspective-analysis/scripts/render-analysis.mjs --dir "<output-dir>"
   ```
3. **Run the verification script** before finishing:
   ```bash
   node .agents/skills/cognotik-essay-multiperspective-analysis/scripts/verify-analysis.mjs --dir "<output-dir>"
   ```
   - Confirms `manifest.json`, `summary.md`, and every `perspectives/<slug>.md` exist and are non-empty.
   - Confirms every perspective in `manifest.json` is linked from `summary.md`.
   - Confirms every relative Markdown link in `summary.md` and `perspectives/*.md` resolves to an existing file.
   - Checks for back-links from each perspective report to `../summary.md`.
   - If any errors are reported, fix them and re-run until the command exits `0`.
4. **Register the article facet in the site UI** (when output lives under `articles/<slug>/multiperspective-analysis/`):
   ```bash
   npm run build
   ```
   This updates `manifest.json` (`entry.facets.multiperspective`), static SEO pages, and `sitemap.xml` so the analysis surfaces in the 3D Library, Catalog, Dossier, and Markdown Reader.

Finally, present the user with clickable `file://` links to `index.html`, `summary.md`, `suggested-edits.md` (if created), and the individual perspective files, plus a brief highlight of the top convergence points and key tensions.
