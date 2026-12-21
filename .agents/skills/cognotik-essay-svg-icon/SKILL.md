---
name: cognotik-essay-svg-icon
description: >-
  Design, render, and iteratively refine a representative SVG emblem for an
  individual Cognotik essay (articles/<slug>/emblem.svg — non-destructive,
  auto-surfaced in the catalog, 3D library, inspector, dossier, and essay
  header via npm run build), an explicit inline essay figure
  (articles/<slug>/images/<name>.svg), or a site/subproject identity with
  favicon + PNG fallbacks.
---

# Cognotik Essay SVG Emblem & Favicon Designer

Design a **representative SVG** for a specific essay (`articles/<slug>/emblem.svg`),
an explicit inline essay figure (`articles/<slug>/images/<name>.svg`), or the
Cognotik Essays site / companion subproject (`favicon.svg`, `assets/logo.svg`).
Visually verify and iteratively refine it across dark and light surfaces, then
publish cleanly via `npm run build && ./validate.sh`.

Consult [`references/design-checklist.md`](./references/design-checklist.md) for
the visual critique rubric, editorial palette guidance, favicon simplification
rules, and asset placement patterns.

---

## Non-Destructive Default (Read First)

Per `essays/.agents/skills/BEST_PRACTICES.md` (§1.4 & §6.1):

- **Individual Essay Emblems (`articles/<slug>/emblem.svg`) are strictly
  non-destructive.** Do **NOT** edit `articles/<slug>/essay.md`,
  `extracted.txt`, or `essay.json` when creating an essay emblem.
- `scripts/build-manifest.mjs` automatically detects `articles/<slug>/emblem.svg`
  and emits `"emblem": "articles/<slug>/emblem.svg"` on the entry in
  `manifest.json`.
- Running `npm run build` automatically surfaces the emblem across all catalog
  and reader UI surfaces:
  1. **Flat Catalog Drawer** (`js/essays-gateway.js` `.catalog-card-emblem`)
  2. **Static Archive Hub Catalog** (`articles/index.html` `.archive-card-emblem`)
  3. **3D Library Book Cover** (`js/essays-3d.js` cover canvas)
  4. **Selected Essay Inspector Dock** (`#inspector-emblem`)
  5. **Essay Dossier Modal** (`#dossier-emblem`)
  6. **Essay Page Header** (`articles/<slug>/index.html` & `viewer.html?slug=<slug>`)
- Only edit `articles/<slug>/essay.md` when the user **explicitly** requests an
  inline figure/diagram inside the essay body (Deliverable C below).

---

## Deliverables

Choose the deliverable matching the user's request:

### A. Individual Essay Emblem (Default for `articles/<slug>/`)

1. **Representative SVG**: `articles/<slug>/emblem.svg` (`viewBox="0 0 512 512"`).
2. **Do NOT edit `essay.md`**.
3. **Catalog & UI Integration**: Run `npm run build && ./validate.sh` in `essays/`
   and verify `manifest.json` includes `"emblem": "articles/<slug>/emblem.svg"`.

### B. Site or Subproject Identity (`essays` root, `Fractal-Thought-Engine/`, `ohio-family.lawyer/`)

1. **Representative SVG**: `assets/logo.svg` (or `logo.svg` at the target site root).
2. **Site Favicon & Fallbacks** (placed where the HTML serves static assets):
   - `favicon.svg` (distilled from `logo.svg` for 16×16 and 32×32 clarity)
   - `favicon-32.png` (32×32 transparent PNG fallback)
   - `apple-touch-icon.png` (180×180 opaque PNG)
   - _(If a web manifest exists)_ `icon-192.png`, `icon-512.png`, `maskable-512.png`
3. **Site HTML**: `<head>` of `index.html` and `viewer.html` (or subproject
   layouts) updated with SVG favicon, 32×32 PNG fallback, and 180×180
   `apple-touch-icon` links.

### C. Inline Essay Figure (Opt-In Only — When User Explicitly Requests an Inline Diagram)

1. **Figure SVG**: `articles/<slug>/images/<name>.svg` (explicit editorial
   aspect ratio such as `viewBox="0 0 960 540"`).
2. **Markdown Integration (`STYLE_GUIDE.md` §8.8)**:
   - Embed in `articles/<slug>/essay.md` as:
     `![Descriptive alt text](./images/<name>.svg)` followed by
     `Figure N: Caption.`
   - Run `npm run build && ./validate.sh` so static SEO pages stay in sync.

---

## Step 1: Understand the Essay or Site Subject

Before drawing anything, ground the visual metaphor in the text:

1. Read the target essay (`articles/<slug>/essay.md` and/or `essay.json`) or
   site `README.md` to extract its **central structural metaphor** (e.g.,
   issued/decompiled badge enclosing a distributed parliament around an empty
   throne for *The Ego Manifesto*, pheromone trail & branching ant paths for
   *The Trail That Learned to Walk*, causal light-cone order for *Embeddings
   from a Physicist*, uncommitted transaction / B-tree aggregate for *The Right
   to Be Recomputed*).
2. Align with the site's editorial palette (`css/themes.css`,
   `css/essays-gateway.css`, `references/design-checklist.md`): warm ink & paper
   light surfaces (`#faf8f5` / `#222`), deep ink-navy dark surfaces (`#0a0d14` /
   `#e6edf3`), editorial blue (`#58a6ff` / `#0b5cad`), conceptual violet
   (`#bc8cff` / `#6f42c1`), semantic amber (`#f0b429`).
3. Confirm the target deliverable (A: essay emblem, B: site identity, or C:
   explicit inline figure).

---

## Step 2: Design the Representative SVG

Author a clean, self-contained SVG (`viewBox="0 0 512 512"` for emblems, or an
explicit editorial aspect ratio like `viewBox="0 0 960 540"` for inline figures;
explicit `xmlns="http://www.w3.org/2000/svg"`, no external URLs, no `<script>`,
no system-font `<text>` in emblems):

1. **Choose one unmistakable structural metaphor** — depict the essay's core
   concept, diagram, or visual motif rather than generic books, quills, or plain
   text monograms.
2. **Compose for both dark and light catalog cards** — give essay emblems a
   self-contained rounded-square badge backdrop (`x="16" y="16" width="480"
   height="480" rx="108"`) with a subtle rim stroke (`#36486b`) so the emblem
   separates cleanly on both `#0a0d14` (dark) and `#f6f8fa` (light) surfaces and
   reads crisply at catalog thumbnail sizes (`48px–76px`).
3. **Use clean geometry** — integer or 1-decimal coordinates, intentional
   symmetry/grid alignment, crisp linework, and subtle depth via 1–2 gradients
   rather than heavy SVG filters.
4. Write the initial draft to `articles/<slug>/emblem.svg` (or the target path
   for Deliverables B/C).

---

## Step 3: Render & Iteratively Refine the Representative SVG

Never ship an SVG without visually inspecting its rasterized output. Run at
least **2 refinement passes** (or until all checklist items pass):

1. Render a multi-size dark + light contact sheet using
   [`scripts/render-preview.mjs`](./scripts/render-preview.mjs):
   ```bash
   node .agents/skills/cognotik-essay-svg-icon/scripts/render-preview.mjs \
     --svg essays/articles/<slug>/emblem.svg \
     --out /tmp/<slug>-emblem-v1.png \
     --mode hero
   ```
   *(If `sharp` is not installed in the current directory, rasterize with
   `rsvg-convert` at 512, 256, and 128 px — plus 64 px for catalog-card scale —
   and composite onto `#0a0d14` and `#f6f8fa` rows with ImageMagick `convert`.)*
2. Inspect `/tmp/<slug>-emblem-v1.png` directly with `read_file`.
3. Critique the rendered image against the **Representative SVG** checklist in
   [`references/design-checklist.md`](./references/design-checklist.md):
   - Silhouette & instant recognizability at 512px, 256px, 128px, and catalog
     thumbnail scale (`48–64px`)
   - Optical centering and safe margin balance (no edge clipping)
   - Contrast and edge separation on **both** dark (`#0a0d14`) and light
     (`#f6f8fa`) surfaces
   - Visual hierarchy, stroke weight harmony, and alignment precision
4. Edit the SVG to fix every concrete flaw spotted, re-render to `v2`, and
   inspect again with `read_file`. Repeat until clean.

---

## Step 4: Derive & Refine the Site Favicon (`favicon.svg` + PNG Fallbacks)

*(Deliverable B only — skip for individual essay emblems and inline figures.)*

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
   **16×16** and **32×32** cells. Refine until crisp at glance distance.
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

## Step 5: Build, Verify & Clean Up

1. **Individual Essay Emblem (Deliverable A):**
   - Verify `articles/<slug>/essay.md` was **not** modified.
   - Run `npm run build && ./validate.sh` inside `essays/`.
   - Confirm `manifest.json` contains `"emblem": "articles/<slug>/emblem.svg"`
     and `articles/index.html` + `articles/<slug>/index.html` reference the
     emblem cleanly.
2. **Site HTML (Deliverable B):** Add or consolidate `<link rel="icon">` and
   `apple-touch-icon` tags in `index.html` and `viewer.html`.
3. **Inline Figure (Deliverable C):** Confirm `![alt](./images/<name>.svg)` +
   `Figure N: Caption.` follows `STYLE_GUIDE.md` §8.8, then run
   `npm run build && ./validate.sh`.
4. Clean up temporary `/tmp/*-v*.png` preview files once verification is
   complete.
