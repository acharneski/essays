---
name: cognotik-essay-svg-icon
description: >-
  Use this skill to design, render, and iteratively refine a representative SVG
  emblem, editorial mark, or header illustration for the Cognotik Essays site,
  an individual essay, or a companion subproject; derive a high-legibility site
  favicon (SVG + PNG fallbacks); and integrate the assets into index.html,
  viewer.html, manifest.js, or essay markdown (following STYLE_GUIDE.md §8.8).
---

# Cognotik Essay SVG & Favicon Designer

Design a **representative SVG** for the Cognotik Essays site, a specific essay,
or a companion subproject (such as `Fractal-Thought-Engine/` or
`ohio-family.lawyer/`), visually verify and iteratively refine it across dark
and light surfaces, distill a **site favicon** (+ raster fallbacks) when
targeting a site/subproject, and wire the assets cleanly into HTML,
`manifest.js`, or essay Markdown.

Consult [`references/design-checklist.md`](./references/design-checklist.md) for
the visual critique rubric, editorial palette guidance, favicon simplification
rules, and HTML/Markdown integration patterns.

---

## Deliverables

Depending on whether you are designing for the **site / subproject** or an
**individual essay**:

### A. Site or Subproject Identity (`essays` root, `Fractal-Thought-Engine/`, `ohio-family.lawyer/`)

1. **Representative SVG**: `assets/logo.svg` (or `logo.svg` at the target site root).
2. **Site Favicon & Fallbacks** (placed where the HTML serves static assets):
   - `favicon.svg` (distilled from `logo.svg` for 16×16 and 32×32 clarity)
   - `favicon-32.png` (32×32 transparent PNG fallback)
   - `apple-touch-icon.png` (180×180 opaque PNG)
   - _(If a web manifest exists)_ `icon-192.png`, `icon-512.png`, `maskable-512.png`
3. **Site HTML**: `<head>` of `index.html` and `viewer.html` (or subproject
   layouts) updated with SVG favicon, 32×32 PNG fallback, and 180×180
   `apple-touch-icon` links.

### B. Individual Essay Emblem or Diagram (`markdown/<slug>.md`)

1. **Representative SVG**: `assets/icons/<slug>.svg` (emblem/thumbnail) or
   `assets/figures/<slug>-<name>.svg` (inline essay figure).
2. **Markdown & Manifest Integration**:
   - In `markdown/<slug>.md`, embed figures following `STYLE_GUIDE.md` §8.8:
     `![Descriptive alt text](../assets/figures/<slug>-<name>.svg)` followed by
     `Figure N: Caption.`
   - If `manifest.js` or essay cards display icons/thumbnails, reference the
     relative SVG path cleanly.

---

## Step 1: Understand the Essay or Site Subject

Before drawing anything, ground the visual metaphor in the text:

1. Read the target essay (`markdown/<slug>.md`) or site `README.md` to extract
   its **central structural metaphor** (e.g., pheromone trail & branching ant
   paths for *The Trail That Learned to Walk*, causal light-cone order for
   *Embeddings from a Physicist*, uncommitted transaction / B-tree aggregate for
   *The Right to Be Recomputed*, diagonal/Sabbath seal for *The Letter That
   Makes No Sound*, balance & arrows for *The New Adventures of Socrates*).
2. Inspect `tokens.css` / `theme.themecad.js` (or `index.html` / `viewer.html`
   styles) to align with the site's editorial palette (warm ink & paper light
   surfaces `#faf8f5` / `#222`, deep slate dark surfaces `#0e1117` / `#e6edf3`,
   accent blue `#0b5cad` / `#58a6ff`).
3. Locate all HTML entry points (`index.html`, `viewer.html`, or subproject
   templates) and static asset paths.

---

## Step 2: Design the Representative SVG

Author a clean, self-contained SVG (`viewBox="0 0 512 512"` for emblems, or an
explicit editorial aspect ratio like `viewBox="0 0 960 540"` for essay figures;
explicit `xmlns="http://www.w3.org/2000/svg"`, no external URLs or `<script>`):

1. **Choose one unmistakable structural metaphor** — depict the essay's core
   concept, diagram, or visual motif rather than generic books, quills, or plain
   text monograms.
2. **Compose for both light paper and dark ink surfaces** — give emblems a
   self-contained rounded-square badge backdrop (e.g. `rx="112"` with subtle
   border/highlight) or ensure strokes/fills have strong contrast on both
   `#0a0d14` and `#f6f8fa`.
3. **Use clean geometry** — integer or 1-decimal coordinates, intentional
   symmetry/grid alignment, crisp linework, and subtle depth via 1–2 gradients
   or layered opacity rather than heavy SVG filters.
4. Write the initial draft to the target path (e.g. `assets/logo.svg` or
   `assets/icons/<slug>.svg`).

---

## Step 3: Render & Iteratively Refine the Representative SVG

Never ship an SVG without visually inspecting its rasterized output. Run at
least **2 refinement passes** (or until all checklist items pass):

1. Render a multi-size dark + light contact sheet using
   [`scripts/render-preview.mjs`](./scripts/render-preview.mjs):
   ```bash
   node .agents/skills/cognotik-essay-svg-icon/scripts/render-preview.mjs \
     --svg assets/logo.svg \
     --out /tmp/essay-logo-v1.png \
     --mode hero
   ```
2. Inspect `/tmp/essay-logo-v1.png` directly with `read_file`.
3. Critique the rendered image against the **Representative SVG** checklist in
   [`references/design-checklist.md`](./references/design-checklist.md):
   - Silhouette & instant recognizability at 128px, 256px, and 512px
   - Optical centering and margin balance (no edge clipping)
   - Contrast and edge separation on **both** dark (`#0a0d14`) and light
     (`#f6f8fa`) surfaces
   - Visual hierarchy, stroke weight harmony, and alignment precision
4. Edit the SVG to fix every concrete flaw spotted, re-render to `v2`, and
   inspect again with `read_file`. Repeat until clean.

---

## Step 4: Derive & Refine the Site Favicon (`favicon.svg` + PNG Fallbacks)

*(Skip this step if only designing an inline essay figure.)*

Do **not** simply copy a detailed 512×512 illustration as the favicon — fine
lines and secondary details turn to mush at 16×16.

1. Create `favicon.svg` in the site root using `viewBox="0 0 64 64"`, distilling
   the core motif from `logo.svg`:
   - Keep only the primary recognizable silhouette (aim for ≤ 7 geometric
     primitives, < 4 KB).
   - Thicken strokes to ≥ 4–6 units (6–9% of the 64px viewBox).
   - Remove fine hairlines, small labels, `<text>` nodes, and low-contrast
     ornaments.
   - Ensure strong contrast on both dark and light browser tab bars (a crisp
     rounded badge backdrop `rx="14"` or `prefers-color-scheme` CSS inside
     `<style>`).
2. Render the favicon contact sheet (64px, 32px, 16px actual size + 4× zoom on
   dark & light tab surfaces):
   ```bash
   node .agents/skills/cognotik-essay-svg-icon/scripts/render-preview.mjs \
     --svg favicon.svg \
     --out /tmp/essays-favicon-v1.png \
     --mode favicon
   ```
3. Inspect `/tmp/essays-favicon-v1.png` with `read_file`, focusing on the
   **16×16** and **32×32** cells. Refine stroke weights, spacing, and contrast
   until the 16×16 icon reads cleanly as a browser tab icon.
4. Export raster PNG fallbacks using
   [`scripts/export-favicons.mjs`](./scripts/export-favicons.mjs) (pass `--pwa`
   if a web manifest exists):
   ```bash
   node .agents/skills/cognotik-essay-svg-icon/scripts/export-favicons.mjs \
     --svg favicon.svg \
     --out-dir . \
     --bg "#0a0d14" \
     [--pwa]
   ```

---

## Step 5: Integrate into Site HTML, `manifest.js`, or Essay Markdown

1. **Site HTML (`index.html` and `viewer.html`):** Add or update favicon links
   in `<head>`:
   ```html
   <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
   <link rel="icon" type="image/png" sizes="32x32" href="./favicon-32.png" />
   <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png" />
   ```
2. **Essay Markdown (`STYLE_GUIDE.md` §8.8):** Embed figures with descriptive
   alt text (stating what the figure shows) and a `Figure N: Caption.` line
   immediately below. Ensure any data conveyed by the figure is also described
   in prose.
3. **Subprojects:** If targeting `Fractal-Thought-Engine/` (Jekyll) or
   `ohio-family.lawyer/` (Eleventy), place assets in the subproject's static
   asset directory and verify its build copies them cleanly.
4. Clean up temporary `/tmp/*-v*.png` preview files once verification is
   complete.
