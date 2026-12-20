# Ideas for New Analysis Skills (`essays/.agents/skills`)

This document catalogs high-leverage ideas for new per-article analysis and companion facet skills for Cognotik Essays. Every proposal follows the architectural standards in [BEST_PRACTICES.md](./BEST_PRACTICES.md):

- **Per-article scoping** under `articles/<slug>/<facet>/` (or a single file when singular)
- **Automatic detection & UI surfacing** via `scripts/build-manifest.mjs`, `viewer.html`, `js/essays-gateway.js`, and `scripts/generate-seo-pages.mjs`
- **Commensurate interactive HTML viewers** (`cognotik:theme`-synced, static-hostable, accessible)
- **Subagents for cognitive management and epistemic siloing**, not merely concurrency
- **Non-destructive analysis** emitting `suggested-edits.md` for follow-up agentic revision

---

## Existing Coverage Baseline

Before adding new skills, here is what the current suite already covers:

| Existing Skill | Primary Lens |
| :--- | :--- |
| `cognotik-essay-argument-analysis` | Thesis decomposition, limits, and static epistemic claim ledger |
| `cognotik-essay-multiperspective-analysis` | Parallel single-pass stakeholder / disciplinary critiques |
| `cognotik-essay-game-theory-analysis` | Strategic actors, payoff matrices, equilibria, and mechanism design |
| `cognotik-essay-deep-research` | External fact-checking, citations, and empirical verification |
| `cognotik-essay-quiz` | Reader comprehension assessment |
| `cognotik-essay-persuasive-essay-presentation` + `presentation-to-video` | Visual narrative slide deck and narrated video |

The ideas below target **orthogonal analytical dimensions** across all four Cognotik shelf domains (*Institutions & Law*, *Minds, Agents & Learning*, *Physics & Computation*, and *Myth, Ethics & Fiction*).

---

## Cluster A: Epistemic, Logical & Formal Rigor

### 1. `cognotik-essay-steelman-debate` — Adversarial Steelman & Dialectic Tree
- **Problem / Gap:** `argument-analysis` lists counterpoints and `multiperspective-analysis` gives parallel static lenses, but neither *iterates* an argument through multi-round dialectic to expose where two smart people actually diverge.
- **Per-Article Output:** `articles/<slug>/steelman-debate/` (`manifest.json`, `rounds/round-1.md..3.md`, `cruxes.md`, `suggested-edits.md`, `index.html`)
- **Subagent Siloing Design:**
  - **Advocate** (siloed): Defends the essay's thesis in its strongest, most charitable form.
  - **Adversary** (siloed): Steelmans the strongest rival thesis and attacks load-bearing premises.
  - Runs 2–3 structured rounds where each agent only sees the essay and the prior transcript, preventing polite convergence.
  - **Arbiter / Synthesizer**: Extracts the **Cruxes of Disagreement** (the exact empirical tests or value axioms that separate the two positions), concessions made, and unresolved forks.
- **Commensurate Viewer (`index.html`):** Split-pane dialectic transcript with clickable **Crux Cards**, concession highlights, and round-by-round navigation.
- **Suggested Edits:** Pinpoints passages where preemptively naming a crux or addressing the Adversary's sharpest move would strengthen the essay.

### 2. `cognotik-essay-analogy-audit` — Metaphor, Analogy & Model Boundary Audit
- **Problem / Gap:** Cognotik Essays explicitly practices *"Lens, not doctrine"* — using golems, ant trails, B-trees, light cones, churches, and prisons to reveal structure. Overextending a vivid analogy into an unwarranted deduction is the #1 failure mode of structural essays.
- **Per-Article Output:** `articles/<slug>/analogy-audit/` (`analogy-audit.json`, `summary.md`, `suggested-edits.md`, `index.html`)
- **Subagent Siloing Design:**
  - Deterministic/initial pass extracts every structural metaphor (`Source Domain → Target Domain`).
  - For each major analogy, spawn two siloed subagents: a **Homomorphism Verifier** (which structural relations genuinely transfer?) and a **Breakdown Hunter** (where do properties of the source domain fail, invert, or smuggle in hidden assumptions?).
- **Commensurate Viewer (`index.html`):** Interactive Source ↔ Target structural mapping matrix with `Holds` / `Strains` / `Breaks Down` badges and filterable breakdown notes.
- **Suggested Edits:** Proposes concise boundary-condition sentences where an analogy quietly turns into a literal claim.

### 3. `cognotik-essay-causal-systems` — Systems Dynamics & Causal Loop Modeling
- **Problem / Gap:** Complementary to `game-theory-analysis` (which models strategic players and payoffs), many essays analyze feedback loops, Goodhart's Law, institutional drift, hysteresis, and phase transitions (*The Church of CYA*, *The Trail That Learned to Walk*, *The Socratic Machine*).
- **Per-Article Output:** `articles/<slug>/causal-systems/` (`causal-model.json`, `model.md`, `analyses/*.md`, `summary.md`, `suggested-edits.md`, `index.html`)
- **Subagent Siloing Design:**
  - Coordinator formalizes stocks, flows, delays, and signed causal edges (`+` / `-`) in `causal-model.json`.
  - Four siloed battery subagents analyze: (1) **Reinforcing Loops & Runaway Traps** (ant mills, spirals), (2) **Balancing Loops & Delays** (oscillation, hysteresis), (3) **Leverage Points** (ranked via Donella Meadows's hierarchy), and (4) **Unintended Consequence Stress-Test** (how proposed fixes might backfire).
- **Commensurate Viewer (`index.html`):** Interactive SVG/Mermaid causal loop diagram with clickable feedback loops, Meadows leverage-point ladder, and delay/failure-mode callouts.
- **Suggested Edits:** Flags unmodeled feedback delays, missing dampening forces, or low-leverage prescriptions in the essay.

### 4. `cognotik-essay-formal-check` — Mathematical, Algorithmic & Code Verification
- **Problem / Gap:** Technical essays in *Physics & Computation* and *Minds & AI* (*Spacetime as Precipitate*, *Embeddings from a Physicist*, *The Aggregated B-Tree*) include equations, complexity bounds, SQL/code blocks, and formal derivations that claim ledgers do not verify mathematically.
- **Per-Article Output:** `articles/<slug>/formal-check/` (`formal-check.json`, `report.md`, `suggested-edits.md`, `index.html`)
- **Subagent Siloing Design:**
  - Deterministic Node.js script extracts equations, symbol lists, complexity claims, and code snippets (and runs executable sanity checks where feasible).
  - Siloed subagents audit: (1) **Notation & Dimensional Consistency**, (2) **Edge-Case & Counterexample Hunter** (degenerate inputs, boundary conditions, hidden regularity assumptions), and (3) **Prose-to-Math Fidelity** (does the narrative claim more than the formal derivation proves?).
- **Commensurate Viewer (`index.html`):** Filterable verification scorecard linking each equation/code block to status (`verified`, `edge-case-gap`, `notation-mismatch`, `unverified-leap`) plus an auto-generated Symbol Glossary.
- **Suggested Edits:** Proposes missing symbol definitions, tighter domain qualifiers, and fixes for prose/formula mismatches.

---

## Cluster B: Corpus, Historical & Intellectual Context

### 5. `cognotik-essay-corpus-synthesis` — Cross-Essay Concept & Contradiction Graph
- **Problem / Gap:** With 275 essays in `articles/`, pieces frequently build on, refine, or subtly contradict earlier essays — but readers and authors have no per-article map of how a piece sits within the broader corpus.
- **Per-Article Output:** `articles/<slug>/corpus-context/` (`corpus-context.json`, `summary.md`, `suggested-edits.md`, `index.html`)
- **Subagent Siloing Design:**
  - Deterministic Node.js script queries `manifest.json` (shared topics, tags, cross-references, semantic keyword overlap) to select the 5–8 closest sibling essays.
  - Siloed comparison subagents each read the target essay alongside 1–2 neighbor essays to identify **Reinforcements**, **Conceptual Evolutions**, and **Unresolved Contradictions** without polluting one comparison with another.
- **Commensurate Viewer (`index.html`):** Local interactive neighborhood graph + "Builds On", "Tensions With", and "Recommended Next Reads" cards linking directly to sibling essays in `viewer.html`.
- **Suggested Edits:** Recommends `cross_references` updates for `essay.json` and brief bridge passages resolving cross-essay terminology drift.

### 6. `cognotik-essay-intellectual-lineage` — Prior Art, Precursors & Rival Traditions
- **Problem / Gap:** Distinct from empirical fact-checking (`deep-research`), essays benefit from mapping *who thought this before* — philosophical ancestors, parallel traditions across disciplines, and classic counter-traditions — to clarify what is inherited vs. genuinely novel.
- **Per-Article Output:** `articles/<slug>/intellectual-lineage/` (`lineage.json`, `summary.md`, `traditions/*.md`, `suggested-edits.md`, `index.html`)
- **Subagent Siloing Design:**
  - Parallel siloed subagents each inspect the essay strictly from one intellectual tradition (e.g., *Classical Philosophy*, *Institutional Economics / Public Choice*, *Cybernetics & CS*, *Legal/Political Theory*) to surface genuine precursors and closest rivals.
- **Commensurate Viewer (`index.html`):** Chronological lineage timeline + "Closest Precursors vs. What's Novel Here" matrix.
- **Suggested Edits:** Suggests attributions, `## References` entries, and concise "Building on / Diverging from X" framing.

---

## Cluster C: Narrative, Rhetorical & Reader-Experience Analysis

### 7. `cognotik-essay-rhetoric-and-accessibility` — Reader Persona & Friction Audit
- **Problem / Gap:** Existing skills evaluate *truth* and *structure*, not *how the essay lands on real readers* — pacing, jargon load, opening hook strength, and where readers disengage or misread tone.
- **Per-Article Output:** `articles/<slug>/rhetoric-audit/` (`metrics.json`, `summary.md`, `personas/*.md`, `suggested-edits.md`, `index.html`)
- **Subagent Siloing Design:**
  - Deterministic Node.js script computes section word-count balance, readability scores, sentence-length variance, and candidate undefined jargon terms.
  - 3–4 siloed **Cold-Read Persona Subagents** (*Domain Specialist*, *Curious Generalist*, *Skeptical Reader*, *Executive Skimmer*) read the essay independently and log exact passages where they felt hooked, confused, fatigued, or alienated.
- **Commensurate Viewer (`index.html`):** Section-by-section **Engagement & Friction Heatmap**, persona reaction tabs, and a candidate Jargon Glossary.
- **Suggested Edits:** Concrete structural pacing tweaks, transition bridges, and jargon definitions — explicitly preserving deliberate stylistic voice in `Intentional Tensions`.

### 8. `cognotik-essay-narrative-anatomy` — Literary, Mythic & Persona Analysis
- **Problem / Gap:** Works in *Myth, Ethics & Fiction* (*The Quiet Ridge*, *The New Adventures of Socrates*, *It's ALIVE*, *Unwrapping Christmas*, *Soft Rings*) are poorly served by claim ledgers or payoff matrices.
- **Per-Article Output:** `articles/<slug>/narrative-anatomy/` (`narrative.json`, `summary.md`, `lenses/*.md`, `suggested-edits.md`, `index.html`)
- **Subagent Siloing Design:**
  - Siloed subagents analyze: (1) **Voice & Persona Integrity**, (2) **Symbolic & Mythic Motif Map**, (3) **Subtext & Unsaid Tension**, and (4) **Thematic Mirror** (how the narrative encodes broader structural questions without becoming didactic).
- **Commensurate Viewer (`index.html`):** Interactive story-beat arc, character/voice cards, and motif cross-reference viewer.
- **Suggested Edits:** Continuity notes, dialogue rhythm suggestions, and motif callbacks (with strict guardrails against flattening literary ambiguity).

---

## Cluster D: Interactive & Operational Companion Facets

### 9. `cognotik-essay-interactive-lab` — Essay-Specific Micro-Simulation / Toy Model
- **Problem / Gap:** Many essays describe dynamical or algorithmic mechanisms (prefix-aggregate B-trees, Lorentzian cone orders, proxy drift, ant mills, error-asymmetry institutions) that become immediately intuitive when a reader can manipulate 2–4 sliders and watch the failure mode emerge.
- **Per-Article Output:** Single-file `articles/<slug>/lab.html` (+ optional `lab-spec.json` and `suggested-edits.md`)
- **Subagent Siloing Design:**
  - **Model Extractor** distills the essay's minimal 2–4 parameter mechanism and canonical presets (e.g., *Healthy Equilibrium* vs. *Goodhart Collapse*).
  - **Lab Builder** compiles a zero-dependency, `cognotik:theme`-synced HTML/Canvas/SVG interactive widget.
  - **Pedagogical Critic** (siloed) checks that the simulation faithfully reflects the essay's mechanism and caveats rather than rigging the parameters.
- **Commensurate Viewer (`lab.html`):** Standalone interactive simulation with essay-grounded presets, live readouts, and "What This Toy Model Leaves Out" disclosure.
- **Suggested Edits:** Notes any underspecified parameter or hidden assumption exposed by trying to make the mechanism executable.

### 10. `cognotik-essay-prediction-tracker` — Falsifiers, Predictions & Reality Scorecard
- **Problem / Gap:** Operationalizes the Cognotik editorial convention *"Falsifiable predictions over moods."* Extracts every implicit or explicit forecast and falsifier into a structured scorecard that can be periodically re-checked as reality unfolds.
- **Per-Article Output:** `articles/<slug>/predictions/` (`predictions.json`, `scorecard.md`, `suggested-edits.md`, `index.html`)
- **Subagent Siloing Design:**
  - **Forecast Extractor** separates testable predictions from rhetorical moods.
  - **Operationalizer** defines concrete observable indicators, falsification thresholds, and review horizons.
  - Optional **Evidence Auditor** (with web/deep research) scores current status (`open`, `trending-for`, `trending-against`, `confirmed`, `falsified`).
- **Commensurate Viewer (`index.html`):** Filterable prediction scorecard by horizon, confidence, and status, linked back to the source essay sections.
- **Suggested Edits:** Proposes tightening vague forecasts in `essay.md` into sharper, falsifiable commitments.

### 11. `cognotik-essay-revision-applier` — Multi-Facet `suggested-edits.md` Triage & Revision *(Meta-Skill)*
- **Problem / Gap:** Completes the two-stage revision workflow in [BEST_PRACTICES.md](./BEST_PRACTICES.md) §6.3. Once an article has `suggested-edits.md` across multiple facets (e.g., `deep-research`, `argument-analysis`, `game-theory-analysis`, `multiperspective-analysis`), a dedicated editorial skill is needed to reconcile them safely.
- **Per-Article Output:** Does not create a reader-facing facet; generates a temporary triage pack (or interactive `@cognotik/interview` approval form) and applies **only user-approved Edit IDs** to `articles/<slug>/essay.md` and `essay.json`.
- **Subagent Siloing Design:**
  - Deterministic Node.js script aggregates all `articles/<slug>/*/suggested-edits.md` proposals into a unified queue.
  - **Conflict & Voice Guard** subagent detects overlapping/contradictory edits and flags proposals that risk flattening the author's voice.
  - After user approval, **Revision Applier** applies selected edits cleanly, syncs `essay.json` / `extracted.txt`, and runs `npm run build && ./validate.sh`.

---

## Prioritization Roadmap

| Priority | Skill | Status | Corpus Fit | Build Effort | Why Build Next |
| :---: | :--- | :---: | :--- | :---: | :--- |
| **P0** | `cognotik-essay-revision-applier` | **Implemented** | All 275 essays | Low–Med | Closes the loop on `suggested-edits.md` across all analysis skills safely. |
| **P0** | `cognotik-essay-steelman-debate` | **Implemented** | Argumentative & Institutions | Medium | Highest intellectual leverage; showcases true multi-round epistemic siloing. |
| **P1** | `cognotik-essay-analogy-audit` | Planned | All structural essays | Low–Med | Directly enforces Cognotik's core *"Lens, not doctrine"* editorial rule. |
| **P1** | `cognotik-essay-corpus-synthesis` | Planned | All 275 essays | Medium | Turns 275 standalone essays into a living, self-aware knowledge graph. |
| **P1** | `cognotik-essay-causal-systems` | **Implemented** | Institutions & Minds/AI | Medium | Natural twin to `game-theory-analysis` for feedback loops & Goodhart dynamics. |
| **P2** | `cognotik-essay-rhetoric-and-accessibility` | Planned | All 275 essays | Low–Med | Immediate editorial value via cold-read persona siloing. |
| **P2** | `cognotik-essay-formal-check` | Planned | Physics & CS / Technical | Medium | Fills the math/code rigor gap for technical essays. |
| **P2** | `cognotik-essay-narrative-anatomy` | Planned | Myth, Ethics & Fiction | Low–Med | Gives fiction, dialogues, and allegories a first-class analytical facet. |
| **P2** | `cognotik-essay-prediction-tracker` | Planned | Argumentative / Policy / AI | Low–Med | Operationalizes falsifiers into a durable, trackable scorecard. |
| **P3** | `cognotik-essay-intellectual-lineage` | **Implemented** | Philosophy / Systems | Medium | High scholarly value; pairs naturally with `deep-research`. |
| **P3** | `cognotik-essay-interactive-lab` | **Implemented** | Technical & Systems | High | Highest reader delight; best applied selectively to flagship essays. |
