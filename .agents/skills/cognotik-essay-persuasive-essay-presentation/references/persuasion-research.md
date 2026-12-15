# Research Foundation: Persuasive Essay Presentations

This document synthesizes the evidence-based rhetorical, cognitive, and technical principles behind the `cognotik-essay-persuasive-essay-presentation` skill.

---

## 1. Rhetorical Architecture (Macro-Structure)

A persuasive presentation is not a compressed essay; it is a **directed journey from an audience's current mental model to a new commitment**. Four complementary frameworks govern the macro-arc:

| Framework | Core Mechanism | Best Used For |
| :--- | :--- | :--- |
| **Nancy Duarte's Sparkline** (*Resonate*) | Oscillates repeatedly between **"What Is"** (painful status quo) and **"What Could Be"** (better future / clearer model), creating rhythmic tension and release until a "New Bliss" close. | Sustaining attention and emotional momentum across 10–20 slides. |
| **Monroe's Motivated Sequence** | 5-step persuasive logic: **Attention → Need → Satisfaction → Visualization → Action**. | Argumentative, policy, or systems essays seeking a concrete shift in belief or action. |
| **Pyramid Principle / SCQA** (Barbara Minto) | **Situation → Complication → Question → Answer** up front, followed by MECE supporting pillars. | Technical, architectural, or executive audiences who want the thesis early and proof structured top-down. |
| **Inoculation Theory** (William McGuire) | Preemptively introduces and addresses the audience's strongest counter-arguments mid-deck, neutralizing resistance before Q&A or rival framing. | Controversial or counter-intuitive essays where silent skepticism would otherwise derail persuasion. |

### Selecting the Arc by Essay Mode

- **Argumentative / Exploratory / Systems essays** (`mode: argumentative | exploratory`): Combine **Monroe + Sparkline + Inoculation**. Open with a concrete hook (`attention`), diagnose the broken status quo (`what-is`), reveal the reframing/mechanism (`what-could-be` / `mechanism`), prove it with 2–3 high-signal examples (`evidence`), steelman and answer the strongest objections (`inoculation`), disclose falsifiers (`limits`), and end with a clear takeaway (`cta`).
- **Technical / Formal essays** (`mode: formal | expository`): Use **SCQA + Assertion-Evidence**. Lead with the core architectural insight early, support with inline SVG diagrams and trade-off tables, and close with adoption/verification steps.
- **Narrative / Fiction / Allegory essays** (`mode: narrative`, `type: fiction | dialogue`): Use **Narrative Sparkline**. Preserve story tension — do not spoil the ending on Slide 2. Move from concrete scene → fracture/stakes → turning point → symbolic reveal → what the story illuminates for the audience.

---

## 2. Cognitive Design (Micro-Structure): Assertion-Evidence

Research by **Michael Alley** (Assertion-Evidence model) and **Richard Mayer** (Multimedia Learning Theory) shows that traditional "topic headline + 6 bullet points" slides fail because audiences cannot read dense prose and listen to a speaker simultaneously (split-attention / cognitive overload):

1. **Declarative Assertion Headlines**: Replace vague labels (`"Incentive Problems"`) with a full-sentence takeaway (`"Institutions optimize for defensible blame, not lower harm"`). Even a skimmer who only reads headlines grasps the entire argument.
2. **Visual-First Evidence**: Pair each assertion with a diagram (inline SVG), structured contrast table, concrete example, or minimal card grid rather than nested bullet lists.
3. **Strict Word Budgets**: Aim for **25–55 visible words** per slide body (hard ceiling ~75 words). Move detailed prose, citations, nuance, and transition cues into **Presenter Notes**.
4. **One Idea Per Slide**: If a slide tries to make two competing assertions, split it into two slides.

---

## 3. Epistemic Ethos (Persuasion Without Slophistry)

Aligned with Cognotik `STYLE_GUIDE.md`, durable persuasion with sophisticated audiences depends on **intellectual honesty**:

- **Mark epistemic weight**: Preserve `fact`, `model`, `interpretation`, `hypothesis`, `conjecture`, and `normative` distinctions from `essay.json` rather than flattening speculation into certainty.
- **Steelman before refuting**: On `inoculation` slides, state the objection in the strongest form an opponent would recognize.
- **Name your falsifiers**: Include a `limits` slide ("Where This Could Be Wrong") listing concrete observations that would count against the thesis. Paradoxic effect: explicit boundary conditions *increase* perceived credibility (ethos).

---

## 4. Accessible Self-Contained HTML Deck Standards (WCAG 2.2)

- **Single-File Portability**: Inline CSS and vanilla JS with zero external CDN dependencies so the presentation works offline, in any browser, and archives cleanly alongside the essay.
- **Perceptual Color & Contrast**: Use OKLCH-calibrated themes (`paper-light`, `ink-dark`, `high-contrast`) meeting WCAG AA/AAA text contrast (≥ 7:1 for body text), with zero hardcoded stray colors in SVG diagrams (use `var(--color-*)`).
- **Keyboard & Screen-Reader Accessibility**: Semantic `<main>` + `<section>` slides, `aria-live="polite"` slide announcer, programmatic focus on slide transitions, visible focus outlines (WCAG 2.4.7), fluid `rem`/`clamp()` typography (WCAG 1.4.4), and `prefers-reduced-motion` support.
- **Print & PDF Handouts**: Dedicated `@media print` rules paginate every slide cleanly onto its own page (`break-after: page`) and hide interactive chrome.
