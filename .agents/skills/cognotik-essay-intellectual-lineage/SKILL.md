---
name: cognotik-essay-intellectual-lineage
description: >-
  Map an essay's intellectual history, prior art, philosophical precursors,
  parallel disciplinary traditions, and classic counter-traditions under
  articles/<slug>/intellectual-lineage/. Spawns siloed tradition-specialist
  subagents in parallel, compiles a chronological lineage timeline and
  interactive HTML viewer (index.html), and emits non-destructive
  suggested-edits.md for citations and attribution. Use when the user asks for
  prior art, intellectual history, influences, precursors, or literature
  context for an essay.
---

# Cognotik Essay Intellectual Lineage

Situate an essay within the broader history of ideas — mapping **who thought this before**, **which parallel traditions converged on similar mechanisms**, **which classic counter-traditions reject it**, and **what is genuinely novel in this essay** — under `articles/<slug>/intellectual-lineage/`.

Treat `articles/<slug>/essay.md`, `extracted.txt`, and `essay.json` as **read-only inputs**. Capture recommended citations and attribution framing in `suggested-edits.md`.

## Resources & Scripts

| File | Purpose |
| :--- | :--- |
| [`scripts/init-lineage.mjs`](./scripts/init-lineage.mjs) | Scaffolds `articles/<slug>/intellectual-lineage/` (`traditions/`), writes `manifest.json`, and prints exact subagent paths. |
| [`scripts/render-lineage.mjs`](./scripts/render-lineage.mjs) | Compiles `lineage.json` (chronological timeline + novelty matrix), `summary.md`, `traditions/*.md`, and optional `suggested-edits.md` into `index.html`. |
| [`scripts/verify-lineage.mjs`](./scripts/verify-lineage.mjs) | Validates `manifest.json`, `lineage.json`, `summary.md`, `traditions/*.md`, and `index.html`. |
| [`references/templates.md`](./references/templates.md) | Canonical schemas for `lineage.json`, tradition reports, and `summary.md`. |

---

## Step 1: Select Traditions & Initialize Workspace

Read `articles/<slug>/essay.md` (and `essay.json` if present) and select **3 to 5 genuinely distinct disciplinary traditions** tailored to the essay (e.g., *Classical Philosophy*, *Institutional Economics & Public Choice*, *Cybernetics & Computer Science*, *Legal & Political Theory*, *Philosophy of Science*).

```bash
node .agents/skills/cognotik-essay-intellectual-lineage/scripts/init-lineage.mjs \
  --title "<Essay Title>" \
  --input "articles/<slug>/essay.md" \
  --tradition "Institutional Economics|Public choice, Ostrom, Hayek, Hirschman, Goodhart" \
  --tradition "Cybernetics & CS|Wiener, Ashby, Ashby's Law, distributed systems, stigmergy" \
  --tradition "Political Philosophy|Hobbes, Rawls, Scott, Arendt, legitimacy"
```

Defaults `--out` to `articles/<slug>/intellectual-lineage/` when `--input` is inside `articles/<slug>/`.

---

## Step 2: Spawn Siloed Tradition-Specialist Subagents in Parallel

Use isolated subagents for **cognitive management and disciplinary siloing** so each tradition reports its genuine canon without flattening everything into one generic bibliography:

1. Define `lineage-historian` (`EnableWriteTools: true`) via `define_subagent`:
   - Ground every precursor in concrete thinkers, works, and years (mark uncertain citations explicitly rather than fabricating page numbers).
   - Separate **Direct Ancestors**, **Parallel Convergences**, **Classic Counter-Traditions**, and **What This Essay Adds / Diverges On**.
   - Write to `traditions/<slug>.md` and return a concise structured brief.
2. Launch all tradition subagents in parallel via `invoke_subagent` and wait reactively.

---

## Step 3: Synthesize `lineage.json`, `summary.md` & `suggested-edits.md`

1. Write `<out>/lineage.json` conforming to [`references/templates.md`](./references/templates.md) with chronological `precursors[]` (`year`, `thinker`, `work`, `tradition`, `relation: "ancestor" | "parallel" | "rival"`, `connection`, `divergence`).
2. Write `<out>/summary.md` synthesizing the cross-tradition map, closest precursors vs. genuine novelty, and links to every `./traditions/<slug>.md`.
3. Write `<out>/suggested-edits.md` following [BEST_PRACTICES.md](../BEST_PRACTICES.md) §6.2 with ready-to-paste `## References` entries (`[@key]`) and optional "Building on / Diverging from X" framing suggestions. Do **not** edit `essay.md` directly.

---

## Step 4: Render Viewer, Verify & Register Facet

```bash
node .agents/skills/cognotik-essay-intellectual-lineage/scripts/render-lineage.mjs --dir "<out>"
node .agents/skills/cognotik-essay-intellectual-lineage/scripts/verify-lineage.mjs --dir "<out>"
npm run build
```

Present clickable `file://` links to `index.html`, `summary.md`, `suggested-edits.md`, and the tradition reports.
