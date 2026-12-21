# Best Practices for `essays/.agents/skills`

This document defines the architectural, operational, and editorial standards for designing, maintaining, and integrating agent skills in `essays/.agents/skills/`. It is grounded in the Cognotik Essays repository architecture (`articles/<slug>/`, `scripts/build-manifest.mjs`, `viewer.html`, `js/md2-reader.js`, `js/essays-gateway.js`, `scripts/generate-seo-pages.mjs`, and `scripts/s3-sync.cjs`) and an audit of the existing skills in this directory.

---

## 1. Core Principles

1. **Per-Article Scoping by Default.** Every analytical or companion skill operates on a specific article under `articles/<slug>/` and stores its outputs inside that article's directory — using a dedicated subdirectory for multi-file modules or a single file (or minimal pair) when single-file output is sufficient.
2. **Every Reader-Facing Output Is an Article Facet.** If a skill produces knowledge, media, or interactivity meant for readers, it MUST be automatically detected at build time (`scripts/build-manifest.mjs`), surfaced in the site UI (3D Gateway, Catalog, Dossier, Markdown Reader, and static SEO pages), and equipped with a commensurate viewer.
3. **Subagents for Cognitive Management and Epistemic Siloing — Not Just Speed.** Use subagents not merely for wall-clock parallelism, but to bound context windows, prevent cross-lens contamination and premature consensus, and separate analytical roles (modeler, critic, synthesizer, editor).
4. **Non-Destructive Analysis; Suggested Edits Over Silent Mutation.** Analysis skills treat `essay.md`, `extracted.txt`, and `essay.json` as read-only inputs by default. When an analysis surfaces factual gaps, epistemic mismatches, or structural improvements, it emits a structured `suggested-edits.md` handoff document for follow-up agentic or human revision.
5. **Deterministic Node.js Tooling Around LLM Judgment.** Per `.agents/rules/prefer-nodejs.md`, keep scaffolding, schema validation, math/matrix solving, HTML compilation, and link/integrity verification in zero-dependency Node.js ESM scripts (`.mjs`). Reserve LLM tokens for reading, reasoning, synthesis, and authoring.

---

## 2. Skill Taxonomy

Not every skill in `essays/.agents/skills/` plays the same role. Classify each skill into one of three categories so expectations stay clear:

| Category | Role | Mutates Article? | Produces UI Facet? | Examples |
| :--- | :--- | :--- | :--- | :--- |
| **Analysis & Companion Facet Skills** | Analyze an essay or transform it into a companion artifact (epistemic audit, game theory, multiperspective, deep research, quiz, presentation, video) | **No** (read-only; emits `suggested-edits.md` when relevant) | **Yes** (detected in `manifest.json` + surfaced in UI with viewer) | `cognotik-essay-argument-analysis` (Mode B), `cognotik-essay-deep-research`, `cognotik-essay-game-theory-analysis`, `cognotik-essay-multiperspective-analysis`, `cognotik-essay-quiz`, `cognotik-essay-persuasive-essay-presentation`, `cognotik-essay-presentation-to-video` |
| **Ingestion & Editorial Mutation Skills** | Explicitly create, normalize, or migrate canonical article files (`essay.md`, `essay.json`, `extracted.txt`) | **Yes** (explicitly invoked to mutate; should support `--dry-run`) | No (updates core article & catalog) | `cognotik-essay-ingest`, `cognotik-essay-standards`, `cognotik-essay-argument-analysis` (Mode A extraction) |
| **Shared Asset & Pipeline Utilities** | Produce reusable visual/media assets or provide lower-level rendering primitives invoked by other skills | Only when explicitly embedding assets | Optional (e.g., essay emblem/icon) | `cognotik-essay-svg-icon`, `hyperframes` |

---

## 3. Per-Article Directory & File Layout

All per-article skill outputs MUST live inside `articles/<slug>/` so that:
- Every artifact belongs unambiguously to its source essay.
- `scripts/build-manifest.mjs` can discover facets automatically by inspecting `articles/<slug>/`.
- `scripts/s3-sync.cjs` deploys companion facets automatically under `/articles/<slug>/...` with clean relative URLs.
- Multiple articles and multiple facets can coexist without top-level clutter (avoid dumping outputs into root-level `analyses/<topic>-<date>/` or `research/<slug>/` unless the user explicitly runs the skill on non-article inline input).

### 3.1 Choosing a Subdirectory vs. a Single File

| Pattern | When to Use | Canonical Path | Example |
| :--- | :--- | :--- | :--- |
| **Dedicated Subdirectory** | Multi-file output: canonical JSON data, one or more Markdown reports, subagent artifacts, interactive `index.html` viewer, `suggested-edits.md`, or media pipelines | `articles/<slug>/<facet>/` | `articles/<slug>/argument-analysis/`<br>`articles/<slug>/game-theory-analysis/`<br>`articles/<slug>/multiperspective-analysis/`<br>`articles/<slug>/deep-research/`<br>`articles/<slug>/presentation/` |
| **Single File (or Minimal Pair)** | Self-contained, singular artifact with no sub-reports or asset tree | `articles/<slug>/<facet>.html` (with optional `<facet>.json`) or `articles/<slug>/<asset>.svg` | `articles/<slug>/quiz.html` (+ `quiz.json`)<br>`articles/<slug>/emblem.svg` |

### 3.2 Canonical Per-Article Tree

```text
articles/<slug>/
├── essay.md                         # Canonical Markdown prose (READ-ONLY for analysis skills)
├── essay.json                       # Canonical structured manifest (schema/essay-ingest.schema.json)
├── extracted.txt                    # Plain-text extraction
├── ingest-meta.json                 # Ingest provenance
├── index.html                       # Generated static SEO page (scripts/generate-seo-pages.mjs)
├── quiz.html                        # Single-file interactive quiz facet (optional)
├── quiz.json                        # Source quiz payload (optional, paired with quiz.html)
├── argument-analysis/               # Multi-file facet directory
│   ├── argument-analysis.json       # Canonical structured data
│   ├── argument-analysis.md         # Human-readable Markdown report
│   ├── index.html                   # Self-contained interactive viewer
│   └── suggested-edits.md           # Optional revision handoff (when actionable gaps exist)
├── multiperspective-analysis/
│   ├── manifest.json
│   ├── summary.md
│   ├── perspectives/<lens>.md
│   ├── index.html                   # Self-contained multi-lens reader
│   └── suggested-edits.md
├── game-theory-analysis/
│   ├── manifest.json
│   ├── model.md
│   ├── game.json                    # Optional quantitative payoff matrices
│   ├── analyses/<module>.md
│   ├── summary.md
│   ├── index.html                   # Self-contained model + battery viewer
│   └── suggested-edits.md
├── deep-research/                   # (or research/)
│   ├── research-agenda.json
│   ├── research-brief.md
│   ├── report.md
│   ├── suggested-edits.md           # (replaces/aliases integration-guide.md)
│   └── index.html                   # Self-contained research & claim-verification viewer
└── presentation/
    ├── manifest.json
    ├── strategy.md
    ├── storyboard.json
    ├── narration.json
    ├── presentation.html            # 1920×1080 WCAG 2.2 slide deck
    ├── <slug>-presentation.mp4      # Final rendered video (optional)
    └── video/                       # Pipeline dir (intermediates ignored by s3-sync.cjs)
```

### 3.3 Deployment & Artifact Hygiene (`scripts/s3-sync.cjs`)

Because `scripts/s3-sync.cjs` recursively uploads `articles/` to S3:
- Keep build harnesses, Playwright test suites, TTS caches, and temporary renders inside ignored paths (`e2e/`, `compositions/`, `report/`, `node_modules/`, `.tts-cache/`, `.*`).
- If a new skill introduces a new intermediate directory name (e.g., `tmp/` or `cache/`), either name it with a leading dot (`.cache/` is ignored by `.*/**`) or register it in `scripts/s3-sync.cjs`.
- Never write absolute filesystem paths (`/home/...`) into published `.html`, `.md`, or `.json` files — always use clean relative paths (`../`, `./perspectives/<slug>.md`).

---

## 4. Facet Detection, Manifest Contract & UI Surfacing

Creating files in `articles/<slug>/` is only half the job. A skill's output is **not finished** until the site can detect it, expose it in `manifest.json`, render it in a commensurate viewer, and surface it across the UI.

### 4.1 Build-Time Detection (`scripts/build-manifest.mjs`)

Currently, `scripts/build-manifest.mjs` only checks `presentation` and `video` via `resolveCompanionMedia()`. As the number of skills grows, detection should follow a **generalized, declarative facet registry** inside `scripts/build-manifest.mjs`:

1. **Detect by canonical path** inside `articles/<slug>/` (e.g., `argument-analysis/index.html`, `quiz.html`, `multiperspective-analysis/index.html` or `summary.md`, `game-theory-analysis/index.html` or `summary.md`, `deep-research/index.html` or `report.md`, `presentation/presentation.html`, `presentation/*.mp4`).
2. **Emit a structured `facets` object** on each manifest entry (retaining top-level `presentation` and `video` aliases for backward compatibility):
   ```json
   "facets": {
     "argumentAnalysis": {
       "label": "Argument Analysis",
       "shortLabel": "Claims",
       "icon": "⚖",
       "href": "articles/<slug>/argument-analysis/",
       "data": "articles/<slug>/argument-analysis/argument-analysis.json",
       "markdown": "articles/<slug>/argument-analysis/argument-analysis.md",
       "suggestedEdits": "articles/<slug>/argument-analysis/suggested-edits.md",
       "summary": { "claims": 18, "needsSource": 2 }
     },
     "quiz": {
       "label": "Interactive Quiz",
       "shortLabel": "Quiz",
       "icon": "✓",
       "href": "articles/<slug>/quiz.html",
       "data": "articles/<slug>/quiz.json",
       "summary": { "questions": 10, "points": 14 }
     }
   }
   ```
3. **Track site-wide facet totals** in `manifest.stats.facets` (e.g., `{ argumentAnalysis: 251, presentation: 3, video: 1, quiz: 1, ... }`) so the Catalog drawer and Archive Hub can render accurate filter counts without hardcoding each facet individually.

### 4.2 Commensurate Viewer Facilities

Every facet's viewer should match the **modality and information structure** of its output rather than dumping raw Markdown or JSON at the user:

| Facet Type | Commensurate Viewer Pattern | Examples & Required Capabilities |
| :--- | :--- | :--- |
| **Structured Ledger / Audit** | Self-contained interactive `index.html` | Filter by epistemic status (`fact`, `hypothesis`, `needs-source`, etc.), full-text search, expandable `basis`/`check` details, summary counts, and direct links to source sections (`argument-analysis/index.html`). |
| **Multi-Document Synthesis** | Self-contained tabbed/sidebar `index.html` (or `viewer.html` multi-doc mode) | Unified navigation across `summary.md`, `model.md`, individual `perspectives/*.md` or `analyses/*.md`, rendered Markdown tables and Mermaid diagrams, plus a dedicated tab/link for `suggested-edits.md` (`multiperspective-analysis/`, `game-theory-analysis/`, `deep-research/`). |
| **Interactive Assessment** | Self-contained `<cognotik-interview>` HTML | Immediate or exam-mode scoring, option shuffling, per-question explanations citing essay sections (`quiz.html`). |
| **Visual Narrative / Slides** | Fixed-aspect `1920×1080` progressive-reveal deck | Step-aware keyboard navigation, presenter notes drawer, overview grid, inline themed SVGs, print/PDF export (`presentation/presentation.html`). |
| **Narrated Media** | Inline `<video>` player + modal player | Synced `.vtt` captions, poster/metadata preload, download/open link (`presentation/*.mp4`). |

#### Mandatory Viewer UX Standards
All generated HTML viewers (`index.html`, `quiz.html`, `presentation.html`) MUST obey these site-wide contracts:
- **Theme Persistence:** Read and sync with `localStorage.getItem('cognotik:theme')` and `?theme=<name>`, supporting at minimum `dark`, `light`, `warm`, and `highContrast` (matching `css/themes.css`).
- **Two-Way Navigation:** Include a prominent top-bar back link (`← Back to Essay` pointing to `../` or `../../viewer.html?slug=<slug>`) and a link to the 3D Library (`../../index.html`).
- **Static & Offline Friendly:** Zero runtime backend requirements; work cleanly on both `https://essays.cognotik.com/` (CloudFront) and local static servers (`npm run serve`).
- **Accessibility:** Semantic landmarks (`<header>`, `<main>`, `<nav>`), keyboard navigation, WCAG 2.2 AA contrast across themes, and `<title>` / `aria-label` on inline SVGs.
- **No Raw-Only Dead Ends:** If a skill writes Markdown files (like `summary.md` and `perspectives/*.md`), either compile an `index.html` viewer via a deterministic Node.js `render` script (as `cognotik-essay-argument-analysis` does) or ensure `viewer.html` can load and navigate them cleanly.

### 4.3 Surfacing Facets Across All Four UI Surfaces

When adding a new facet type (or generalizing the UI to be facet-driven), wire it into all four surfaces:

1. **Interactive Markdown Reader (`viewer.html` + `js/md2-reader.js`)**:
   - Replace the hardcoded presentation/video-only `#companion-media` block with a data-driven **Article Facets** bar/card that renders buttons/pills for every entry in `entry.facets` (e.g., *Argument Analysis*, *Quiz*, *Game Theory*, *Multiperspective*, *Deep Research*, *Presentation*, *Video*).
   - Keep high-priority facets accessible in the sticky `.reader-bar` (or a compact `Facets ▾` popout menu when an article has 3+ facets so the header never overflows on mobile).
2. **3D Library Gateway (`js/essays-gateway.js`)**:
   - **Inspector Dock:** Show compact facet badges and primary launch actions when a book is pulled from the shelf.
   - **Catalog Drawer:** Generate filter chips dynamically from `manifest.stats.facets` (any facet with count > 0 gets a filter chip) and display facet tags on catalog cards.
   - **Essay Dossier Modal:** Render a structured *Companion Analyses & Facets* grid showing each available facet's summary stats (e.g., `18 claims · 2 needs-source`, `6 perspectives`, `10 questions`) and direct launch link.
3. **Static SEO Pages & Archive Hub (`scripts/generate-seo-pages.mjs`)**:
   - Pre-render the same facet links on `articles/<slug>/index.html` and facet badges on `articles/index.html` so search engines and no-JS readers discover them.
   - Emit appropriate Schema.org JSON-LD `hasPart` / `VideoObject` / `Quiz` entries where applicable.
4. **Sitemap & Validation (`scripts/generate-sitemap.js`, `validate.sh`)**:
   - Include public facet HTML pages (e.g., `argument-analysis/`, `presentation/presentation.html`, `quiz.html`) in `sitemap.xml` when indexable.
   - Ensure `npm run build` and `./validate.sh` catch manifest drift immediately after running any skill.

---

## 5. Subagent Architecture: Cognitive Management & Epistemic Siloing

Subagents (`define_subagent` + `invoke_subagent`) are often treated merely as a way to run tasks concurrently. For essay analysis skills, **cognitive management and epistemic siloing are even more important than speed**.

### 5.1 Why Siloing Matters

| Benefit | Failure Mode in a Single Monolithic Agent | How Subagents Solve It |
| :--- | :--- | :--- |
| **Epistemic Siloing (Anti-Premature-Consensus)** | An agent asked to play 5 stakeholders or both proponent and adversary in one context window leaks earlier framing into later lenses, producing polite, hedged, middle-ground consensus. | Each subagent runs in a fresh, isolated context that sees **only** the source essay (and shared formal model, if any) plus its strict lens instructions. It never sees sibling drafts. Independent agreement across siloed agents becomes genuine convergence; sharp conflicts remain sharp. |
| **Cognitive Load & Context Hygiene** | Reading a 6,000-word essay, a schema guide, 5 detailed reports, and drafting a synthesis in one context causes "lost-in-the-middle" degradation and superficial late sections. | Worker subagents absorb the heavy line-by-line analysis and write full reports to disk, returning only a **compact structured brief** (headline verdict, 3–5 grounded findings, primary objection, open questions) to the coordinator. |
| **Role Separation (Analyzer vs. Critic vs. Editor)** | The same context that wrote a thesis or strategy unconsciously defends its own framing when asked to critique it. | A dedicated adversarial/red-team subagent (seeing only the source essay + draft artifact) hunts for counterexamples, unstated assumptions, and overclaims without sunk-cost bias. |
| **Bounded Failure & Targeted Retry** | A weak section in a monolithic pass requires re-running or awkwardly patching the whole analysis. | Any individual subagent whose output is thin or ungrounded can be messaged via `send_message` to revise its specific file without disturbing sibling reports. |

### 5.2 Standard Subagent Patterns for Essay Skills

1. **Fan-Out / Fan-In Siloed Lenses** *(used by `multiperspective-analysis` and `game-theory-analysis`)*:
   - **Step 1 (Coordinator):** Run deterministic scaffolding script (`init-*.mjs`) to create `manifest.json` and exact `outputPath`s. If the analysis requires a shared formal substrate (such as `model.md` + solver-verified `game.json`), author and verify it before fan-out.
   - **Step 2 (Coordinator):** Call `define_subagent` once with strict grounding rules (cite verbatim quotes/sections, stay strictly faithful to the assigned lens, never modify the source essay, write full report to `outputPath`, return a concise structured brief).
   - **Step 3 (Coordinator):** Launch all lens subagents in parallel in a single turn with distinct `Role` names (`Perspective: Skeptical Empiricist`, `Battery: Mechanism Design`). End the turn and wait reactively — **never poll**.
   - **Step 4 (Coordinator):** Synthesize `summary.md` (convergence, tensions, blind spots) and `suggested-edits.md` from the returned briefs, spot-checking individual report files for exact quotes when needed.
   - **Step 5 (Coordinator):** Run deterministic verification script (`verify-*.mjs`) to check file existence, required headings, and zero broken relative links.

2. **Adversarial Red-Team Gate** *(recommended for high-stakes presentations, argument analyses, and research syntheses)*:
   - Spawn one read-only or bounded `critic` subagent after drafting `strategy.md` or `argument-analysis.json` to identify the single sharpest unaddressed objection, misclassified epistemic status, or hidden assumption.

3. **When *Not* to Use Subagents**:
   - Deterministic file parsing, JSON schema validation, HTML compilation, matrix math, or manifest rebuilding → **always use a Node.js `.mjs` script**.
   - Single-pass, single-lens tasks where context is small and there is no cross-lens contamination risk (e.g., generating a 10-question quiz for a short essay).

---

## 6. Non-Destructive Analysis & Suggested Edits Handoff

### 6.1 The Immutability Default

By default, **analysis skills MUST NOT modify `articles/<slug>/essay.md`, `articles/<slug>/extracted.txt`, or `articles/<slug>/essay.json`**.

Why this rule is non-negotiable:
- **Preserves Authorial Voice & Consent:** Essays are authored works; analytical critiques, research findings, and game-theoretic models are *perspectives on* the work, not automatic overrides of it.
- **Enables Parallel Facet Generation:** Multiple analysis skills (e.g., deep research + game theory + multiperspective) can run concurrently on the same article without merge conflicts or race conditions.
- **Clean Git Diffs & Auditability:** Adding a facet adds files inside `articles/<slug>/<facet>/` (plus `manifest.json` rebuild), cleanly separated from editorial prose revisions.

> **Exception:** Explicitly mutating skills (`cognotik-essay-ingest`, `cognotik-essay-standards`, or `cognotik-essay-argument-analysis` Mode A when extracting an embedded appendix) may edit the article *only* because mutation is the user's explicit request — and they must provide `--dry-run` (and `--no-clean` where applicable) for safe previewing.

### 6.2 The `suggested-edits.md` Handoff Contract

Whenever an analysis uncovers actionable ways to improve the source article (unverified `needs-source` claims, contradicted facts, triggered falsifiers, unaddressed strong objections, broken analogies, missing citations, or unclear definitions), the skill SHOULD emit `<facet-dir>/suggested-edits.md` (and optionally a machine-readable `suggested-edits.json`).

Design `suggested-edits.md` so a **follow-up revision agent** (or human editor) can review, cherry-pick, and apply edits cleanly with minimal ambiguity:

```markdown
# Suggested Edits — <Essay Title>

- **Source Article:** [`../essay.md`](../essay.md)
- **Source Analysis:** [`./summary.md`](./summary.md) (or `./report.md`)
- **Analysis Facet:** `<facet-name>`
- **Generated:** `<YYYY-MM-DD>`
- **Status:** Proposed (not yet applied to `essay.md`)

## Summary of Proposed Changes
1–2 paragraph overview of the highest-leverage improvements and overall editorial risk.

## Priority Queue
| ID | Priority | Type | Target Section | Summary |
| :--- | :--- | :--- | :--- | :--- |
| `E1` | `P0` | Factual Correction | `## II. Institutional Incentives` | Update outdated statistic and add primary citation |
| `E2` | `P1` | Epistemic Status | `## III. The Blame Proxy` | Downgrade `C4` from `fact` to `hypothesis` or add empirical check |
| `E3` | `P1` | Counterpoint | `## IV. Limits` | Address rival account surfaced by Institutional Economist lens |
| `E4` | `P2` | Clarity | `## V. Conclusion` | Disambiguate "entropy" metaphor before concluding |

---

## Detailed Edit Proposals

### E1 (`P0` — Factual Correction): <Short Title>
- **Target File:** `../essay.md` (Section: `## II. Institutional Incentives`)
- **Source Evidence:** [`./report.md`](./report.md) §2.1; Claim `C2`
- **Anchor Quote (verbatim from `essay.md`):**
  > "Exact verbatim sentence or paragraph from essay.md so a follow-up agent can locate it unambiguously."
- **Issue:** Concise explanation of what is wrong, unsupported, or missing.
- **Proposed Replacement / Addition:**
  > Concrete, voice-matched replacement prose ready to apply.
- **Metadata / Companion Sync:** Update `essay.json` `claims[C2]` and `citations[]`; add `[@key]` to `## References`.

---

## Intentional Tensions (Do Not Smooth Away)
List analytical objections or stylistic tensions that reflect deliberate authorial choices rather than errors, so a follow-up revision agent does not over-sanitize the essay's voice.
```

### 6.3 Two-Stage Agentic Revision Workflow

1. **Stage 1 — Analysis (Read-Only):** Run one or more analysis skills on `articles/<slug>/`. Each writes its own facet directory (including `index.html` and `suggested-edits.md`) without touching `essay.md`.
2. **Stage 2 — Follow-Up Revision (Explicit & Selective):** The user (or a dedicated revision session) reviews `suggested-edits.md` across one or more facets, selects approved Edit IDs (e.g., *"Apply E1, E2, and E4 from deep-research and E3 from game-theory-analysis"*), applies them cleanly to `essay.md` / `essay.json`, regenerates `extracted.txt` if needed, and runs `npm run build && ./validate.sh`.

---

## 7. Skill Packaging & Script Standards

Every skill in `essays/.agents/skills/<skill-name>/` should follow a consistent layout:

```text
essays/.agents/skills/<skill-name>/
├── SKILL.md                  # Concise workflow, inputs/outputs, verification steps (front matter: name, description)
├── references/               # Detailed schemas, templates, rubrics, research rationale (loaded on demand)
│   ├── schema.md             # (or templates.md)
└── scripts/                  # Zero-dependency Node.js ESM (.mjs) helpers
    ├── init-*.mjs            # Deterministic scaffolding & source extraction from articles/<slug>/
    ├── build-*.mjs           # Deterministic compilation (e.g. JSON/MD -> standalone themed index.html)
    └── verify-*.mjs          # Deterministic validation (schema, links, stats, non-empty outputs, exit 0/1)
```

### Packaging Rules
- **Naming:** Use `cognotik-essay-<capability>` for essay-specific skills.
- **Workspace Discovery Symlink:** When adding a new skill to `essays/.agents/skills/<skill-name>`, symlink it from the parent workspace's `.agents/skills/<skill-name>` (`../../essays/.agents/skills/<skill-name>`) if it should be discoverable from the monorepo root.
- **Node.js ESM First:** Write helper scripts in Node.js (`>= 20.11`, `.mjs`, zero npm dependencies where practical) per `.agents/rules/prefer-nodejs.md`.
- **Current Architecture References Only:** Reference `articles/<slug>/essay.md`, `articles/<slug>/essay.json`, `npm run build` (`scripts/build-manifest.mjs`), and `viewer.html?slug=<slug>` — do **not** reference legacy `markdown/<slug>.md` or `manifest.js` paths.
- **End-to-End Verification:** Every skill's final step must run its `verify-*.mjs` script AND remind the agent to run `npm run build` (or `npm run manifest:build`) when a new UI-surfaced facet is created.

---

## 8. Current Skills Audit & Status

The table below tracks all existing skills in `essays/.agents/skills/` against these best practices:

| Skill | Per-Article Default | Read-Only Default | Subagent Siloing | `suggested-edits.md` | Standalone HTML Viewer | Detected in `manifest.json` & UI | Notes |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `cognotik-essay-argument-analysis` | Yes (`articles/<slug>/argument-analysis/`) | Mode B: Yes<br>Mode A: Mutates (explicit) | Optional | Optional (Mode B) | **Yes** (`index.html`, themed, filterable) | **Yes** *(251 articles surfaced)* | Detected as `facets.argumentAnalysis` with claim/needs-source summary stats. |
| `cognotik-essay-persuasive-essay-presentation` | Yes (`articles/<slug>/presentation/`) | Yes | Optional red-team | N/A | **Yes** (`presentation.html`, 1920×1080) | **Yes** | Detected as `presentation` and `facets.presentation`. |
| `cognotik-essay-presentation-to-video` | Yes (`articles/<slug>/presentation/`) | Yes | N/A | N/A | **Yes** (`*.mp4` + inline/modal player) | **Yes** | Detected as `video` and `facets.video`; intermediates ignored in `s3-sync.cjs`. |
| `cognotik-essay-quiz` | Yes (`articles/<slug>/quiz.html` + `quiz.json`) | Yes | N/A | N/A | **Yes** (`quiz.html`) | **Yes** | Detected as `facets.quiz` with question/point summary stats. |
| `cognotik-essay-deep-research` | Yes (`articles/<slug>/research/` or `deep-research/`) | **Yes** (explicit rule) | External Deep Research agent | **Yes** (`suggested-edits.md` / `integration-guide.md`) | **Yes** (`render-research-pack.mjs` → `index.html`) | **Yes** | Detected as `facets.deepResearch`; viewer renders report, brief, and suggested edits. |
| `cognotik-essay-game-theory-analysis` | Yes (`articles/<slug>/game-theory-analysis/`) | Yes | **Yes** (6-module parallel battery) | Optional (`suggested-edits.md`) | **Yes** (`render-game-analysis.mjs` → `index.html`) | **Yes** | Detected as `facets.gameTheory` with module count; falls back to `analyses/` only for non-article inline inputs. |
| `cognotik-essay-multiperspective-analysis` | Yes (`articles/<slug>/multiperspective-analysis/`) | Yes | **Yes** (4–6 siloed lenses) | Optional (`suggested-edits.md`) | **Yes** (`render-analysis.mjs` → `index.html`) | **Yes** | Detected as `facets.multiperspective` with perspective count; falls back to `analyses/` only for non-article inline inputs. |
| `cognotik-essay-steelman-debate` | Yes (`articles/<slug>/steelman-debate/`) | Yes | **Yes** (Advocate / Adversary / Arbiter) | **Yes** (`suggested-edits.md`) | **Yes** (`render-debate.mjs` → `index.html`) | **Yes** | Detected as `facets.steelmanDebate` with round count; split-pane side-by-side viewer. |
| `cognotik-essay-causal-systems` | Yes (`articles/<slug>/causal-systems/`) | Yes | **Yes** (4-module systems battery) | Optional (`suggested-edits.md`) | **Yes** (`render-causal-systems.mjs` → `index.html`) | **Yes** | Detected as `facets.causalSystems` with loop count; inline SVG causal loop diagram. |
| `cognotik-essay-intellectual-lineage` | Yes (`articles/<slug>/intellectual-lineage/`) | Yes | **Yes** (3–5 tradition historians) | **Yes** (`suggested-edits.md`) | **Yes** (`render-lineage.mjs` → `index.html`) | **Yes** | Detected as `facets.intellectualLineage` with precursor count; chronological timeline viewer. |
| `cognotik-essay-interactive-lab` | Yes (`articles/<slug>/lab.html`) | Yes | **Yes** (siloed Pedagogical Critic) | Optional (`lab-suggested-edits.md`) | **Yes** (`lab.html`, single-file) | **Yes** | Detected as `facets.interactiveLab` with preset count; self-contained interactive toy model. |
| `cognotik-essay-concept-map` | Yes (`articles/<slug>/concept-map/`) | Yes | **Yes** (3 siloed subagents) | **Yes** (`suggested-edits.md`) | **Yes** (`render-concept-map.mjs` → `index.html`) | **Yes** | Detected as `facets.conceptMap` with item/dimension counts; rotatable `<rotor-view>` cube. |
| `cognotik-essay-markdown2-report` | Yes (`articles/<slug>/rich-report/`) | Yes | Optional (3 modality specialists) | Optional (`suggested-edits.md`) | **Yes** (`render-report.mjs` → `index.html`) | **Yes** | Detected as `facets.richReport` with component counts; Markdown2 diagrams, plots, tables, and calculators. |
| `cognotik-essay-revision-applier` | Yes (`articles/<slug>/`) | Mutates (approval-gated) | **Yes** (Conflict & Voice Guard) | Consumes all `suggested-edits.md` | N/A | N/A | Meta-skill completing the two-stage non-destructive revision loop. |
| `cognotik-essay-ingest` | Yes (`articles/<slug>/`) | Mutates (by design) | N/A | N/A (logs schema feedback) | N/A (creates core article) | Yes (core `essay.json`) | Uses `npm run build` for manifest/SEO publishing. |
| `cognotik-essay-standards` | Yes (`articles/<slug>/essay.md`) | Mutates (by design) | N/A | N/A | N/A | N/A | Updated to `articles/<slug>/` + `npm run build` + `ledger: external` conventions. |
| `cognotik-essay-svg-icon` | Yes (`articles/<slug>/emblem.svg`) | **Yes** (read-only for emblems; inline `images/` figures opt-in only) | N/A | N/A | SVG emblem asset | **Yes** (`entry.emblem`) | Auto-detected in `manifest.json` and surfaced in Catalog Drawer, Archive Hub, 3D book covers, Inspector, Dossier, and Essay Header. |
| `hyperframes` | N/A (shared video engine) | Yes | N/A | N/A | N/A | N/A | Utility skill consumed by `cognotik-essay-presentation-to-video`. |

---

## 9. New Skill Readiness Checklist

Before shipping a new per-article skill in `essays/.agents/skills/`:

- [ ] **Per-Article Output:** Defaults to `articles/<slug>/<facet>/` (multi-file) or `articles/<slug>/<facet>.<ext>` (single-file) when given an article path or slug.
- [ ] **Non-Destructive:** Does not edit `essay.md`, `extracted.txt`, or `essay.json` during analysis.
- [ ] **Suggested Edits:** Produces `<facet>/suggested-edits.md` (with Priority Queue, verbatim anchors, evidence links, and metadata sync notes) whenever actionable improvements to the article are found.
- [ ] **Cognitive & Epistemic Siloing:** Uses isolated subagents with structured briefs whenever multiple perspectives, analytical modules, or adversarial critiques are needed.
- [ ] **Deterministic Tooling:** Provides zero-dependency Node.js `.mjs` scripts for scaffolding, rendering, and verification (exiting `0` on pass, non-zero on failure).
- [ ] **Commensurate Viewer:** Generates a static-hostable, accessible, `cognotik:theme`-synced HTML viewer with a clear back-link to the source essay.
- [ ] **Manifest & UI Integration:** Detected by `scripts/build-manifest.mjs` (updating `manifest.json`), surfaced in `viewer.html`/`js/md2-reader.js`, `js/essays-gateway.js`, and `scripts/generate-seo-pages.mjs`, with intermediates excluded from `scripts/s3-sync.cjs`.
- [ ] **Discovery & Validation:** Symlinked in root `.agents/skills/` (if monorepo-visible) and verified with `npm run build && ./validate.sh`.
