# Design Checklist & Integration Reference (Cognotik Essays)

## 1. Editorial Visual Language & Palette

The Cognotik Essays site prioritizes calm, high-legibility editorial typography
across both warm paper light themes and deep ink dark themes (managed via
ThemeCAD `tokens.css` when present, or the default `index.html` / `viewer.html`
styles). Anchor emblems and figures to these defaults unless a piece specifies
its own visual motif:

| Role                          | Dark Surface Default  | Light / Paper Default | Notes                               |
| :---------------------------- | :-------------------- | :-------------------- | :---------------------------------- |
| Canvas / badge backdrop       | `#0a0d14`             | `#f8f6f1`             | Deep ink navy / warm editorial paper |
| Elevated surface              | `#141926`             | `#efeae0`             | Subtle card/callout layer           |
| Primary editorial accent      | `#58a6ff`             | `#0b5cad`             | Crisp link & focal blue             |
| Secondary conceptual accent   | `#bc8cff`             | `#6f42c1`             | Complementary violet                |
| Fact / confirmed semantic     | `#56d364`             | `#1a7f37`             | Semantic green                      |
| Contested / caution semantic  | `#f0b429`             | `#9a6700`             | Semantic amber                      |
| Alert / counterexample accent | `#ff6b6b`             | `#cf222e`             | Semantic coral-red                  |
| Primary ink / highlight       | `#e6edf3`             | `#222222`             | High-contrast foreground            |

---

## 2. Representative SVG (`emblem.svg` / `assets/logo.svg`) Critique Rubric

When inspecting `/tmp/<name>-v*.png` via `read_file`, check every item:

- **Metaphor clarity**: Does the mark capture the essay's or site's structural
  question (systems, incentives, arrows, trails, cones, ledgers) without
  falling back on generic clip-art (quills, lightbulbs, clipboards)?
- **Silhouette at 128px & catalog thumbnail scale (48–64px)**: Squint at the
  128×128 cell (and imagine it at 54×54 on a catalog card). Does the primary
  shape hold together without looking busy or muddled?
- **Optical balance**: Is the visual center of mass aligned with `(256, 256)`?
  Asymmetric shapes (arrows, triangles, scales, cones) often need slight optical
  offsets beyond mathematical bounding-box centering.
- **Safe padding**: Keep all artwork inside at least an 8–10% margin from the
  `512×512` viewBox edge (or inside the rounded-square badge with clean inner
  padding) so nothing clips on circular/rounded crops.
- **Dark & light surface separation**:
  - On `#0a0d14` (dark): Dark badges need a subtle 1–2px rim highlight or inner
    stroke (`rgba(255,255,255,0.12)` / `#2a3650`) so the badge doesn't melt into
    the dark card.
  - On `#f6f8fa` (light): Bright highlights shouldn't disappear; dark badges or
    strong saturated fills maintain crisp edges.
- **Technical cleanliness**:
  - `viewBox="0 0 512 512"` (or explicit figure dimensions) with
    `xmlns="http://www.w3.org/2000/svg"`
  - No `<script>`, no external `href="http..."`, no system-font `<text>`
    dependencies in emblems (convert essential glyphs to `<path>`).
  - Compact markup (typically 1–10 KB).

---

## 3. Site Favicon (`favicon.svg`) Simplification Rules

A browser tab icon renders at **16×16 CSS pixels** (32×32 on 2× Retina). To
derive `favicon.svg` (`viewBox="0 0 64 64"`) from `logo.svg`:

1. **Strip secondary details**: Remove subtle gridlines, drop shadows, tiny
   dots, secondary annotations, and thin borders (< 3 units in a 64px viewBox).
2. **Boost stroke weights**: Minimum stroke width **4–6 units** in a `64×64`
   viewBox so strokes survive rasterization at 16px without fading to grey.
3. **Widen negative space**: Gaps between adjacent shapes should be at least
   **4–5 units** in a `64×64` viewBox so they don't fuse together at 16px.
4. **No `<text>` elements**: Never rely on `<text>` in a favicon; font metrics
   vary across OSes and 16px text is unreadable.
5. **High-contrast silhouette**: Use a self-contained rounded-square badge
   (`width="64" height="64" rx="14"`) with bright foreground strokes/fills, OR
   add an inline `<style>` with `@media (prefers-color-scheme: light)` if using
   a transparent background.

When inspecting `/tmp/<name>-favicon-v*.png`:

- Verify the **16×16 (4× zoom)** cell first: check for merged gaps, vanished
  strokes, or muddy anti-aliasing.
- Verify the **16×16 actual** cell on both dark and light rows: it should read
  as a crisp, intentional mark at glance distance.

---

## 4. Site HTML & Essay Asset Placement Patterns

| Target | Where to Put SVG & PNGs | Notes |
| :--- | :--- | :--- |
| **Individual essay emblem** *(default)* | `articles/<slug>/emblem.svg` | **Non-destructive** — do NOT edit `essay.md`. Auto-detected by `scripts/build-manifest.mjs` (`entry.emblem`) and surfaced in Catalog Drawer, Archive Hub (`articles/index.html`), 3D Library book cover, Inspector Dock, Dossier Modal, and Essay Header via `npm run build`. |
| **Inline essay figure** *(opt-in only)* | `articles/<slug>/images/<name>.svg` | Only when user explicitly asks for an inline figure inside `essay.md`. Embed via `![Alt text](./images/<name>.svg)` + `Figure N: Caption.` (`STYLE_GUIDE.md` §8.8), then run `npm run build`. |
| **Essays site root** (`index.html`, `viewer.html`) | Repo root (`favicon.svg`, `favicon-32.png`, `icons/apple-touch-icon.png`) and `assets/logo.svg` | Wire identical `<link rel="icon">` tags into both `index.html` and `viewer.html`. |
| **Subproject: `Fractal-Thought-Engine/`** | `Fractal-Thought-Engine/assets/` + root `favicon.svg` / `site.webmanifest` | Run `export-favicons.mjs --pwa` if updating `site.webmanifest` icons. |
| **Subproject: `ohio-family.lawyer/`** | `ohio-family.lawyer/src/` static passthrough directory | Check `eleventy.config.js` passthrough copy paths. |

### Recommended `<head>` Snippet

```html
<link rel="icon" type="image/svg+xml" href="./favicon.svg" />
<link rel="icon" type="image/png" sizes="32x32" href="./favicon-32.png" />
<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png" />
```

Replace or consolidate any conflicting legacy `<link rel="icon" ...>` entries
rather than leaving duplicate icon declarations.
