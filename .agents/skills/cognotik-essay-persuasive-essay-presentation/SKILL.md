---
name: cognotik-essay-persuasive-essay-presentation
description: >-
  Strategically design, storyboard, build, and verify a self-contained,
  accessible HTML persuasive presentation for an essay. Combines evidence-based
  persuasion frameworks (Nancy Duarte's Sparkline, Monroe's Motivated Sequence,
  Pyramid Principle/SCQA, Inoculation Theory, and Assertion-Evidence slide
  design) with Cognotik epistemic honesty (claim statuses and falsifiers),
  1920x1080 fixed-aspect stage engineering, progressive bullet/step reveal
  navigation standards, and reusable external narration.json output. Use when
  the user asks to create a presentation, slide deck, pitch, talk, or persuasive
  HTML deck for an essay.
---

# Persuasive Essay Presentation Skill

Transform an essay (from `articles/<slug>/essay.json`, `markdown/<slug>.md`, or any text/analysis bundle) into a **strategically engineered, self-contained HTML persuasive presentation** (`presentation.html`) backed by an explicit persuasion brief (`strategy.md`), a structured Assertion-Evidence storyboard (`storyboard.json`), and a **reusable external narration script (`narration.json`)** aligned 1:1 with progressive reveal steps.

## Resources & Scripts

| File | Purpose |
| :--- | :--- |
| [`references/persuasion-research.md`](./references/persuasion-research.md) | Research foundation: Sparkline, Monroe's Motivated Sequence, SCQA, Inoculation Theory, Assertion-Evidence slide design, and Cognotik epistemic ethos. |
| [`references/storyboard-schema.md`](./references/storyboard-schema.md) | Canonical `storyboard.json` + `narration.json` schemas, `1920×1080` stage contract, step-aware navigation standards, slide layouts, and cognitive-load budgets. |
| [`scripts/init-presentation.mjs`](./scripts/init-presentation.mjs) | Scaffolds the presentation directory, auto-extracts thesis/points/counterpoints/claims from `articles/<slug>/essay.json` when available, and writes `manifest.json`. |
| [`scripts/build-presentation.mjs`](./scripts/build-presentation.mjs) | Zero-dependency Node.js compiler that renders `storyboard.json` into a `1920×1080`-optimized, offline-ready, WCAG 2.2-compliant `presentation.html` with progressive reveal navigation **and** emits the external `narration.json` file. |
| [`scripts/verify-presentation.mjs`](./scripts/verify-presentation.mjs) | Audits `storyboard.json`, `presentation.html`, and `narration.json` for rhetorical arc completeness, Assertion-Evidence cognitive load, full-delivery narration depth, step alignment, accessibility, and self-containment. |

---

## Step 1: Discover Sources & Initialize Workspace

1. **Locate all available inputs** for the target essay:
   - Primary essay: `articles/<slug>/essay.json` + `articles/<slug>/essay.md` (preferred; treat both as **read-only** inputs).
   - Optional enrichment: if `cognotik-essay-multiperspective-analysis`, `cognotik-essay-game-theory-analysis`, or `cognotik-essay-argument-analysis` reports exist under `articles/<slug>/`, include them via `--analysis` — they supply high-value counterpoints, incentive traps, and stakeholder objections.
2. **Choose output directory**:
   - Default to `articles/<slug>/presentation/` (if an `articles/<slug>/` workspace exists) or `presentations/<slug>/`.
3. **Run the scaffolding script**:
   ```bash
   node .agents/skills/cognotik-essay-persuasive-essay-presentation/scripts/init-presentation.mjs \
     --essay "<path/to/articles/<slug>/essay.json or markdown/<slug>.md>" \
     --out "<output-dir>" \
     --audience "<Target audience description>" \
     --goal "<Desired audience shift or call to action>"
   ```
   - Optional flags: `--arc <auto|monroe-sparkline|scqa-technical|narrative-sparkline>`, `--analysis <path>` (repeatable), `--duration <minutes>` (default `12`).
   - Outputs `manifest.json` (with standard `viewport: { width: 1920, height: 1080 }` and `narration.json` path) and `source-extract.json`.

---

## Step 2: Draft the Persuasion Strategy Brief (`<out>/strategy.md`)

Read [`references/persuasion-research.md`](./references/persuasion-research.md) and write `<out>/strategy.md` **before** designing slides:

1. **Audience Model**: Who is listening, what they currently believe, what they care about, and the top 2–3 objections they will raise silently.
2. **Controlling Idea & Call to Action**: One crisp sentence the audience must remember, plus the concrete shift in belief, decision, or behavior requested at the end.
3. **Rhetorical Architecture**:
   - **Argumentative / Systems / Policy essays** → **Monroe + Sparkline + Inoculation**: alternate between *What Is* (status-quo pain/failure) and *What Could Be* (mechanism/vision), preemptively steelman and refute the strongest counterpoints mid-deck, disclose falsifiers/limits to earn high-trust ethos, and close on a specific action.
   - **Technical / Formal essays** → **SCQA (Pyramid Principle) + Assertion-Evidence**: Situation → Complication → Core Answer up front → Visual/architectural proof → Trade-offs & limits → Adoption path.
   - **Narrative / Fiction / Allegory essays** → **Narrative Sparkline**: Grounded world → Disruption & tension → Turning point / symbolic proof → Thematic reveal → Resonance for the audience.
4. **Epistemic Honesty Rules**: Never inflate `conjecture` or `hypothesis` into `fact`. Carry epistemic badges (`fact`, `model`, `interpretation`, `hypothesis`, `conjecture`, `normative`) from `essay.json` where relevant, and reserve a slide for **Limits / Where This Could Be Wrong**.

*(Optional)* For high-stakes decks, spawn a quick `research` or adversarial subagent to red-team `strategy.md` and surface the single sharpest objection a skeptical audience member would ask.

---

## Step 3: Author the Assertion-Evidence Storyboard & Full Delivery Script (`<out>/storyboard.json`)

Write `<out>/storyboard.json` conforming to [`references/storyboard-schema.md`](./references/storyboard-schema.md):

1. **Standard Stage & Progressive Reveal**:
   - Set `"viewport": { "width": 1920, "height": 1080 }` and `"progressiveReveal": true` at the top level.
   - Every content slide reveals its supporting bullets, contrast cards, evidence cards, inoculation boxes, limits rows, or CTA actions sequentially (`data-step="1..K"`), so the audience absorbs one idea at a time alongside the speaker.
2. **Assertion Headlines**: Every content slide's `title` MUST be a complete declarative takeaway sentence (typically 6–15 words), not a vague topic header.
3. **Low Visual Cognitive Load**: Target **25–55 visible body words** per slide (hard budget ≤ 75 words). Keep the slide canvas clean and visual; put full explanations, concrete examples, citations, and verbal transitions into the spoken narration.
4. **Visual-First Evidence**: Vary layouts across consecutive slides (`title`, `contrast`, `assertion-visual`, `evidence-grid`, `inoculation`, `quote`, `limits`, `cta`). Include clean inline `<svg>` diagrams (`viewBox="0 0 640 360"` with `<title>`) using CSS theme variables (`var(--color-accent)`, `var(--color-text)`, `var(--color-surface-2)`) so diagrams adapt automatically across light, dark, and high-contrast themes.
5. **Rhetorical Pacing**: Tag every slide with `beat` (`attention`, `what-is`, `what-could-be`, `mechanism`, `evidence`, `inoculation`, `limits`, `cta`) and `sparkline` (`status-quo`, `vision`, `bridge`, `peak`) to ensure rhythmic contrast rather than a flat lecture.
6. **Full Spoken Delivery (`narration` + `notes`)**:
   - **Write to actually give the presentation, not summarize it.** A 10–15 minute talk needs real spoken substance: aim for **~100–175 spoken words (~40–70s) per content slide** (matching `durationSec`), structured in `slide.narration` as step-aligned beats:
     - `step: 0`: Introduce the slide's assertion and visual/framing (~35–60 words).
     - `step: 1..K`: Deliver each revealed bullet/card/objection/row with concrete reasoning, examples, and emphasis (~25–55 words each), ending the final step with a smooth verbal bridge to the next slide.
   - Write for the ear: avoid raw markdown, file paths, or bracketed tags (`[fact:C1]`) in `narration[].text` so the emitted `narration.json` feeds directly into TTS and `cognotik-essay-presentation-to-video` without rewriting.

---

## Step 4: Compile the HTML Deck & External `narration.json`

Run the Node.js presentation builder:

```bash
node .agents/skills/cognotik-essay-persuasive-essay-presentation/scripts/build-presentation.mjs \
  --storyboard "<output-dir>/storyboard.json" \
  --out "<output-dir>/presentation.html"
```

This generates **two synchronized outputs**:
1. **`<output-dir>/presentation.html`** — a single, offline-capable, WCAG 2.2-accessible deck featuring:
   - **Standard `1920×1080` (16:9) stage** that fills Full HD screens and video captures 1:1 (`?chromeless=1` hides the bottom bar) and uniformly scales via `transform: scale(...)` to fit smaller browser windows without clipping or reflow.
   - Zero external JS/CSS/font dependencies; 3 perceptual OKLCH themes (`paper-light`, `ink-dark`, `high-contrast`) with `localStorage` (`cognotik:theme`), `?theme=`, and `T` hotkey.
   - **Step-aware navigation standard**: `ArrowRight`/`Space`/`ArrowDown` advance the next progressive reveal step and only move to the next slide after all steps on the current slide are revealed; `ArrowLeft`/`ArrowUp`/`Backspace` step backward; `PageDown`/`Shift+ArrowRight` and `PageUp`/`Shift+ArrowLeft` jump directly between slides; `R` reveals all steps on the current slide; URL hash syncs as `#slide-N` / `#slide-N.S`; `window.__presentation` exposes deterministic state for automation.
   - Toggleable Presenter Notes drawer (`N`) highlighting the active step's narration, Slide Overview grid (`O`), Fullscreen (`F`), `?reveal=all`, and `@media print` 1-slide-per-page PDF export.
2. **`<output-dir>/narration.json`** — external, reusable step-aligned narration data (`schemaVersion: 2`, `viewport`, `theme`, `totalDurationSec`, `slides[].steps[]`) consumed directly by `cognotik-essay-presentation-to-video` and other downstream tools.

---

## Step 5: Verify Rhetoric, Cognitive Load, Narration Depth & Accessibility

Run the verification script:

```bash
node .agents/skills/cognotik-essay-persuasive-essay-presentation/scripts/verify-presentation.mjs \
  --storyboard "<output-dir>/storyboard.json" \
  --html "<output-dir>/presentation.html" \
  --narration "<output-dir>/narration.json"
```

- Verifies rhetorical arc completeness (opening hook, contrast/mechanism, inoculation/limits for argumentative decks, closing CTA).
- Audits Assertion-Evidence compliance (headline length/form, visible word-count budgets, inline SVG `<title>`).
- Audits **narration completeness & step alignment**: verifies `narration.json` exists, every slide's step count matches the rendered progressive reveal steps, and flags slides whose spoken narration is too thin (overview-like instead of full presentation delivery).
- Audits `1920×1080` stage geometry, step-aware navigation (`window.__presentation`), HTML self-containment, and WCAG semantic landmarks.
- Fix any reported errors (and address warnings where practical) until exit code is `0`.
- When output lives under `articles/<slug>/presentation/`, run `npm run build` so `scripts/build-manifest.mjs` registers `presentation` and `entry.facets.presentation` across the UI and sitemap.

Finally, present the user with clickable `file://` links to `presentation.html`, `narration.json`, `strategy.md`, and `storyboard.json`, plus a brief summary of the rhetorical arc, slide/step count, and estimated speaking duration.
