# Storyboard Schema (`storyboard.json`) & External Narration (`narration.json`)

`build-presentation.mjs` compiles `storyboard.json` into:
1. A self-contained, offline-ready, WCAG 2.2 HTML slide deck (`presentation.html`) engineered for a **standard 16:9 stage (`1920×1080` default)** with progressive bullet/step reveal.
2. A reusable external **`narration.json`** file containing the full spoken presentation script aligned 1:1 with every slide and progressive reveal step, consumed directly by `cognotik-essay-presentation-to-video` and other narration/TTS tools.

`verify-presentation.mjs` validates both `storyboard.json`, `presentation.html`, and `narration.json`.

---

## 1. Standard Stage Geometry (`viewport`)

Every presentation targets a canonical 16:9 presentation stage so slide typography, diagrams, and video capture match 1:1 with zero awkward margins or clipping:

- **Default standard size:** `1920 × 1080` (Full HD 16:9).
- In `presentation.html`, each `.slide` is rendered on an exact `1920×1080` stage and uniformly scaled via CSS `transform: scale(...)` to fit smaller browser windows while keeping identical proportions and line breaks.
- At `1920×1080` with `?chromeless=1` (used by `cognotik-essay-presentation-to-video`), the slide fills 100% of the frame at `scale = 1.0`.
- `viewport` is written into `narration.json` so `cognotik-essay-presentation-to-video` automatically uses the exact same dimensions for Playwright recording and HyperFrames rendering.

---

## 2. Standard Presentation Navigation & Progressive Reveal Contract

To ensure speakers and automated recorders **never accidentally skip to the next slide when they meant to advance to the next bullet point**, every deck compiled by `build-presentation.mjs` implements this navigation contract:

### Progressive Reveal (`data-step`)
- Controlled by top-level `progressiveReveal` (default `true`) and optional per-slide `progressiveReveal` (`true` | `false`).
- When enabled on a slide, multi-item elements receive sequential `data-step="1"`, `data-step="2"`, …, `data-step="K"` attributes:
  - `title` / `quote`: 0 progressive steps (shown in full on step `0`).
  - `assertion-visual`: headline + SVG visual appear at step `0`; each bullet in `points` reveals at steps `1..K`.
  - `contrast`: `left` card (`1`), `right` card (`2`), optional `takeaway` bar (`3`).
  - `evidence-grid`: each card in `cards` reveals at steps `1..K`.
  - `inoculation`: `objection` (`1`), `response` (`2`).
  - `limits`: each table row (`rows`) or bullet (`items`) reveals at steps `1..K`.
  - `cta`: each action card (`actions`) reveals at steps `1..K`, optional `closingLine` at `K+1`.
- Each revealable item carries `data-reveal-state="hidden" | "current" | "visible"`.
- Passing `?reveal=all` or printing (`@media print`) shows all steps immediately.

### Keyboard & Button Controls
| Input | Action | Behavior |
| :--- | :--- | :--- |
| `ArrowRight`, `Space`, `ArrowDown`, `Next` button | **`advance()`** | Reveals next step (`step + 1`). Advances to `slide + 1` (at `step = 0`) **only** when `currentStep === totalSteps`. |
| `ArrowLeft`, `ArrowUp`, `Backspace`, `Prev` button | **`retreat()`** | Hides current step (`step - 1`). Moves to `slide - 1` (at its `totalSteps`) **only** when `currentStep === 0`. |
| `PageDown`, `Shift+ArrowRight` | **`nextSlide()`** | Explicit slide jump: skips remaining steps and goes to `slide + 1` (`step = 0`). |
| `PageUp`, `Shift+ArrowLeft` | **`prevSlide()`** | Explicit slide jump: goes to `slide - 1` (`step = 0`). |
| `Home` / `End` | First / Last slide | Jumps to slide `1` (`step = 0`) or slide `N` (`step = 0`). |
| `R` | Reveal all on slide | Reveals all remaining steps on the current slide immediately. |
| `N` / `O` / `T` / `F` | UI toggles | Presenter Notes drawer / Slide Overview grid / Theme cycle / Fullscreen. |

### Machine-Readable State Contract (for Playwright & Tools)
- **URL Hash:** `#slide-<N>` (at step 0) or `#slide-<N>.<S>` (at step `S > 0`).
- **DOM Attributes:**
  - `#deck`: `data-current-slide="<N>"`, `data-total-slides="<T>"`, `data-current-step="<S>"`, `data-total-steps="<M>"`, `data-stage-width="<W>"`, `data-stage-height="<H>"`.
  - Active `<section class="slide">`: `data-current-step="<S>"`, `data-total-steps="<M>"`.
- **Global Read/Control API (`window.__presentation`):**
  - `getState()` → `{ slideIndex, slideNumber, totalSlides, slideId, currentStep, totalSteps, stageWidth, stageHeight }`
  - `advance()`, `retreat()`, `nextSlide()`, `prevSlide()`, `revealAll()`, `goTo(slideIndex, stepIndex)`

---

## 3. Top-Level `storyboard.json` Structure

```json
{
  "schemaVersion": 2,
  "title": "Presentation Title",
  "subtitle": "Optional subtitle or framing deck",
  "essaySlug": "optional-essay-slug",
  "essayLink": "../source.md",
  "author": "Author Name",
  "date": "2026-12-15",
  "audience": "Who this deck is designed to persuade",
  "goal": "Concrete belief or action shift sought",
  "arc": "monroe-sparkline",
  "defaultTheme": "paper-light",
  "viewport": { "width": 1920, "height": 1080 },
  "progressiveReveal": true,
  "slides": [
    { "...": "..." }
  ]
}
```

- `arc`: `"monroe-sparkline"` | `"scqa-technical"` | `"narrative-sparkline"` | `"custom"`
- `defaultTheme`: `"paper-light"` (default) | `"ink-dark"` | `"high-contrast"`
- `viewport`: `{ "width": 1920, "height": 1080 }` (default)
- `progressiveReveal`: `true` (default) | `false`

---

## 4. Slide Object Fields

Every item in `slides` supports:

| Field | Type | Required | Description |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Yes | Unique kebab-case slide ID (e.g., `"hook"`, `"core-mechanism"`). |
| `layout` | `string` | Yes | One of: `title`, `assertion-visual`, `contrast`, `evidence-grid`, `inoculation`, `quote`, `limits`, `cta`. |
| `beat` | `string` | Yes | Rhetorical beat: `attention`, `what-is`, `what-could-be`, `mechanism`, `evidence`, `inoculation`, `limits`, `cta`. |
| `sparkline` | `string` | No | Emotional arc polarity: `status-quo`, `vision`, `bridge`, `peak`. |
| `kicker` | `string` | No | Short uppercase eyebrow label (e.g., `"THE STATUS QUO"` or `"INOCULATION"`). |
| `title` | `string` | Yes | For `title` layout: presentation title. For all content layouts: a **declarative Assertion headline** (complete sentence, ~6–15 words). |
| `subtitle` | `string` | No | Short lead-in or framing line (1 sentence max). |
| `epistemicTag` | `string` | No | Optional badge (`fact`, `model`, `interpretation`, `hypothesis`, `conjecture`, `normative`). |
| `progressiveReveal` | `boolean` | No | Override deck-level `progressiveReveal` for this slide. |
| `notes` | `string` | Yes | Complete presenter script for the slide (used as fallback if `narration` steps are omitted, and shown in the Presenter Notes drawer). |
| `narration` | `array` | Recommended | Step-aligned full spoken delivery array (see §5 below). **Write to give the actual presentation**, not a brief overview (~100–175 words total per content slide across its steps, ~25–50 words per step). |
| `durationSec` | `number` | No | Target speaking duration in seconds (default `60`). |

---

## 5. Step-Aligned Narration (`slide.narration` & External `narration.json`)

To actually **give the presentation** (rather than rushing through a 1-sentence summary per slide), author `narration` on each slide as an array of spoken beats aligned with the slide's progressive reveal steps:

```json
"narration": [
  {
    "step": 0,
    "text": "Opening spoken framing when the slide headline and diagram first appear (2-4 sentences, ~40-65 words).",
    "highlightSelector": ".visual-stage",
    "bannerLabel": "The Core Mechanism"
  },
  {
    "step": 1,
    "text": "Full spoken explanation for the first revealed bullet point or card—explain the mechanism, concrete example, and why it matters (2-3 sentences, ~35-55 words).",
    "highlightSelector": "[data-step=\"1\"]"
  },
  {
    "step": 2,
    "text": "Full spoken explanation for the second revealed point, closing with a natural verbal bridge into the next slide (2-3 sentences, ~35-55 words).",
    "highlightSelector": "[data-step=\"2\"]"
  }
]
```

### Emitted External `narration.json` Schema
`build-presentation.mjs` automatically writes `<output-dir>/narration.json` on every build:

```json
{
  "schemaVersion": 2,
  "slug": "essay-slug",
  "title": "Presentation Title",
  "subtitle": "Optional subtitle",
  "theme": "paper-light",
  "viewport": { "width": 1920, "height": 1080 },
  "progressiveReveal": true,
  "totalDurationSec": 780,
  "totalWordCount": 1850,
  "slides": [
    {
      "id": "cooperation-gradient",
      "index": 3,
      "title": "Healthy institutions make each person's success depend on helping others succeed.",
      "layout": "assertion-visual",
      "beat": "what-could-be",
      "sparkline": "vision",
      "durationSec": 65,
      "totalSteps": 2,
      "steps": [
        {
          "revealIndex": 0,
          "text": "...",
          "highlightSelector": ".visual-stage",
          "bannerLabel": null,
          "pauseAfterMs": 450
        },
        {
          "revealIndex": 1,
          "text": "...",
          "highlightSelector": "[data-step=\"1\"]",
          "bannerLabel": null,
          "pauseAfterMs": 450
        },
        {
          "revealIndex": 2,
          "text": "...",
          "highlightSelector": "[data-step=\"2\"]",
          "bannerLabel": null,
          "pauseAfterMs": 550
        }
      ],
      "fullText": "..."
    }
  ]
}
```

- If a slide omits `narration`, `build-presentation.mjs` deterministically splits `notes` across `0..totalSteps` (or puts it on step `0` when `totalSteps === 0`) so older `storyboard.json` files remain 100% compatible.
- `narration.json` is the **single source of truth** for `cognotik-essay-presentation-to-video` and any other TTS/narration consumer.

---

## 6. Layout-Specific Fields

### 1. `title` (Opening Hero — 0 progressive steps)
- `title`, `subtitle`, `kicker`
- `meta`: optional array of short strings (e.g., `["Author", "12 min talk", "Based on Essay"]`)
- `centralQuestion`: optional highlighted question box

### 2. `assertion-visual` (Assertion-Evidence Core Slide — `points.length` steps)
- `svg`: inline `<svg viewBox="0 0 640 360" role="img" aria-label="..."><title>...</title>...</svg>` using CSS tokens (`var(--color-accent)`, `var(--color-text)`, `var(--color-muted)`, `var(--color-surface-2)`, `var(--color-border)`).
- `points`: optional array of 2–3 concise supporting bullets (`string` or `{ label, text, tag? }`). Each bullet reveals sequentially as steps `1..K`.
- `caption`: optional short visual caption.

### 3. `contrast` (Sparkline "What Is" vs. "What Could Be" — 2–3 steps)
- `left`: `{ heading, badge?, items: [string, ...] }` (Step `1`)
- `right`: `{ heading, badge?, items: [string, ...] }` (Step `2`)
- `takeaway`: optional bottom synthesis bar (Step `3`).

### 4. `evidence-grid` (2–4 Structured Proof Cards — `cards.length` steps)
- `cards`: array of `{ heading, body, stat?, tag? }` (keep each card ≤ 20 words). Each card reveals as steps `1..K`.

### 5. `inoculation` (Steelman Objection + Response — 2 steps)
- `objection`: `{ heading?, quote, source? }` — the strongest counter-argument stated fairly (Step `1`).
- `response`: `{ heading?, summary, points?: [string, ...] }` — the answer or boundary condition (Step `2`).

### 6. `quote` (High-Impact Pull Quote / Turning Point — 0 progressive steps)
- `quote`: string
- `attribution`: string
- `context`: optional 1-sentence framing below the quote.

### 7. `limits` (Epistemic Honesty / Falsifiers — `rows.length` or `items.length` steps)
- `rows`: array of `{ claim, status, falsifier }` rendered as a clean table (each row is a step), OR `items`: array of concise falsifier/limit bullets (each bullet is a step).

### 8. `cta` (Closing Synthesis & Call to Action — `actions.length` [+ 1 if `closingLine`] steps)
- `actions`: array of 1–3 concrete steps (`{ heading, detail }`).
- `closingLine`: memorable final sentence ("New Bliss" / takeaway).
- `links`: optional array of `{ label, href }` (e.g., link to full essay).

---

## 7. Inline SVG Guidelines

- Always set `viewBox="0 0 640 360"` (or `0 0 600 320`) and omit hardcoded `width`/`height` so SVGs scale fluidly inside the `1920×1080` stage.
- Always include `<title>...</title>` inside `<svg>` for screen-reader accessibility.
- Use CSS custom properties (`var(--color-text)`, `var(--color-accent)`, `var(--color-accent-2)`, `var(--color-surface-2)`, `var(--color-border)`) instead of hardcoded hex colors so diagrams remain high-contrast in light, dark, and high-contrast themes.
