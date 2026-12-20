---
name: cognotik-essay-game-theory-analysis
description: >-
  Run a structured game theory analysis on any input data (essays, proposals,
  policies, systems, negotiations, or inline scenarios). First formalizes the
  game (players, strategies, interactions, information structure, and payoff
  matrices in model.md and optional game.json), then spawns dedicated subagents
  in parallel to run a standard game-theoretic analysis battery, capturing each
  module in its own Markdown file and synthesizing a linked summary.md. Use
  when the user asks for a game theory analysis, incentive breakdown, payoff
  matrix modeling, equilibrium analysis, or mechanism design review.
---

# Game Theory Analysis Action

Formalize a strategic situation from input data into a structured game model (`model.md`, plus optional `game.json`), then run a **standard game-theoretic analysis battery** using dedicated subagents in parallel. Each battery module writes a detailed Markdown report under `analyses/<slug>.md`, and the coordinator synthesizes a linked `summary.md` tying the model and all battery reports together.

## Resources & Scripts

| File | Purpose |
| :--- | :--- |
| [`scripts/init-game-analysis.mjs`](./scripts/init-game-analysis.mjs) | Scaffolds the output directory (defaulting to `articles/<slug>/game-theory-analysis/` for article inputs), writes `manifest.json` (and `input.md` for inline text), loads the default or custom analysis battery, and prints the JSON execution plan. |
| [`scripts/solve-normal-form.mjs`](./scripts/solve-normal-form.mjs) | Zero-dependency Node.js solver for 2-player normal-form payoff matrices (`game.json`): computes strictly dominated strategies, IEDS, pure Nash equilibria, 2×2 mixed Nash equilibria, Pareto frontier, and maximin security strategies. |
| [`scripts/render-game-analysis.mjs`](./scripts/render-game-analysis.mjs) | Compiles `manifest.json`, `summary.md`, `model.md`, `analyses/*.md`, and optional `suggested-edits.md` into a self-contained, themed interactive HTML viewer (`index.html`). |
| [`scripts/verify-game-analysis.mjs`](./scripts/verify-game-analysis.mjs) | Validates `manifest.json`, `model.md`, `summary.md`, and every `analyses/<slug>.md` file, ensuring zero missing or broken relative Markdown links. |
| [`references/templates.md`](./references/templates.md) | Canonical Markdown templates for `model.md`, `analyses/<slug>.md`, `summary.md`, and `game.json`. |

---

## Step 1: Resolve Input Data, Output Directory, and Analysis Battery

1. **Input data**:
   - Accept one or more workspace file paths (prefer `articles/<slug>/essay.md` or `articles/<slug>/`), a directory, or inline scenario text.
   - Treat `essay.md`, `extracted.txt`, and `essay.json` as **read-only inputs** — never modify the source article directly during analysis.
   - Save inline text to `<out>/input.md` via `--input-text` / `--input-stdin` so all subagents read the same canonical source.
2. **Output directory**:
   - Use the user-specified directory if provided.
   - When the input is inside `articles/<slug>/`, `init-game-analysis.mjs` automatically defaults to `articles/<slug>/game-theory-analysis/`.
   - For non-article inline inputs, defaults to `analyses/game-theory-<topic-slug>-<YYYY-MM-DD>/`.
3. **Standard Analysis Battery (Hybrid selection)**:
   - By default, `init-game-analysis.mjs` populates the **6-module standard battery**:
     1. `equilibria-and-dominance` — *Equilibria, Dominance & Efficiency* (dominated strategies, IEDS, pure/mixed Nash, subgame-perfect equilibria, Pareto efficiency, Price of Anarchy)
     2. `repeated-and-evolutionary` — *Repeated Play, Dynamics & Reputation* (discount factor / shadow of the future, Folk Theorem, trigger strategies, ESS, tipping points, unraveling)
     3. `information-and-signaling` — *Information Asymmetry, Signaling & Credibility* (adverse selection, moral hazard, principal-agent gaps, costly signaling vs. cheap talk, commitment devices, credible threats)
     4. `coalitions-and-bargaining` — *Coalitions, Bargaining & Power Asymmetries* (BATNA / outside options, leverage, coalition stability, veto players, free-rider and holdout dynamics)
     5. `mechanism-design` — *Mechanism Design & Incentive Re-engineering* (rule changes, incentive compatibility, individual rationality, auditing, screening, exit rights, equilibrium shifting)
     6. `sensitivity-and-adversarial` — *Robustness, Edge Cases & Adversarial Exploits* (payoff mis-specification, bounded rationality, spiteful/irrational actors, collusion, meta-game shifts)
   - If the user asks to omit modules or add custom lenses, pass `--battery` / `--module "Name|Focus"` to override or extend the default battery.

---

## Step 2: Initialize the Analysis Workspace

Run the zero-dependency Node.js scaffolding script:

```bash
node .agents/skills/cognotik-essay-game-theory-analysis/scripts/init-game-analysis.mjs \
  --title "<Scenario / Essay Title>" \
  --out "<output-dir>" \
  --input "<path/to/input.md>"
```

- Uses the 6-module standard battery automatically unless `--no-default-battery` is passed.
- Add custom modules with `--module "Module Name|Analytical focus"` (repeatable).
- Creates `<output-dir>/analyses/`, writes `<output-dir>/manifest.json` (and `<output-dir>/input.md` if inline), and prints the JSON plan with exact file paths.

---

## Step 3: Formalize the Game Model (`<output-dir>/model.md` + optional `game.json`)

Before launching the analysis battery, read the input data thoroughly and write `<output-dir>/model.md` following [`references/templates.md`](./references/templates.md):

1. **Players & Roles**: Identify all strategic actors (including institutional actors, coalitions, or Nature for stochastic moves), their objectives, and constraints.
2. **Information Structure & Timing**: Specify simultaneous vs. sequential moves, complete vs. incomplete information, and one-shot vs. repeated horizon.
3. **Strategy Spaces**: List each player's concrete available actions (including exit / walk-away options).
4. **Interactions & Payoffs**:
   - Represent key 2-player strategic interactions with **Markdown payoff matrices** (ordinal or cardinal payoffs, clearly defining the scale).
   - Represent sequential interactions with a **Mermaid `flowchart TD` game tree** when turn order matters.
   - Explicitly separate stated goals from actual structural payoffs and externalities.
5. **Archetype Classification**: Identify the canonical game(s) this structure resembles (e.g., Prisoner's Dilemma, Stag Hunt, Hawk-Dove, Principal-Agent, Tragedy of the Commons, Signaling Game) and where it diverges.
6. **Optional Quantitative Verification (`<output-dir>/game.json`)**:
   - Whenever the core interaction can be expressed as one or more 2-player normal-form payoff matrices, also write `<output-dir>/game.json` (see [`references/templates.md`](./references/templates.md)) and run:
     ```bash
     node .agents/skills/cognotik-essay-game-theory-analysis/scripts/solve-normal-form.mjs \
       --file "<output-dir>/game.json" \
       --markdown
     ```
   - Include or reference the verified solver output so subagents build on mathematically checked equilibria rather than hand-waving matrix math.

---

## Step 4: Run the Standard Analysis Battery in Parallel

Use isolated subagents for **cognitive management and epistemic siloing** as well as parallelism: each battery module runs in its own fresh context grounded strictly in the source essay and `model.md`, preventing analytical drift and keeping the coordinator's synthesis window focused via compact structured briefs.

1. **Define the subagent type** once using `define_subagent`:
   - `Name`: `game-theory-analyst`
   - `EnableWriteTools`: `true`
   - `Description`: `Game theory specialist that executes a single module of the standard analysis battery against the formalized game model and writes a detailed Markdown report.`
   - `SystemPrompt`: Instruct the subagent to:
     - Read both the original input source(s) and `<output-dir>/model.md` (and `<output-dir>/game.json` if present).
     - Execute its assigned battery module rigorously using standard game-theoretic concepts, grounded in the specific players, strategies, and payoffs defined in `model.md`.
     - If analyzing equilibria on a numeric `game.json`, run `solve-normal-form.mjs` to verify matrix calculations.
     - Write the full detailed Markdown report to its assigned `outputPath` (`<output-dir>/analyses/<slug>.md`) following [`references/templates.md`](./references/templates.md), including navigation links `[← Back to Summary](../summary.md)` and `[View Game Model](../model.md)`.
     - Return a concise structured brief (headline verdict, top 3–5 findings, critical equilibrium/incentive risk, and open questions) to the coordinator.

2. **Invoke all battery subagents in parallel** in a single turn using `invoke_subagent`:
   - `TypeName`: `game-theory-analyst`
   - `Role`: `Battery: <Module Name>`
   - `Prompt`: Include the module name & focus, absolute paths to input source(s), `model.md` (and `game.json` if present), exact `outputPath` (`<output-dir>/analyses/<slug>.md`), and template instructions.

3. **Wait for all subagents** to finish (end the turn without polling; the system notifies you as each completes).

---

## Step 5: Synthesize the Linked Summary (`<output-dir>/summary.md`)

Once all battery subagents report back:

1. Write `<output-dir>/summary.md` following [`references/templates.md`](./references/templates.md), linking `[Game Model](./model.md)` and every `./analyses/<slug>.md` report:
   - **Executive Verdict**: What equilibrium the current rules produce, whether it is Pareto-efficient, and the central strategic dynamic.
   - **Game Snapshot**: Brief summary of players, game type, and core payoff tension, linking directly to `[model.md](./model.md)`.
   - **Analysis Battery at a Glance**: Markdown table linking every module (`[Read report](./analyses/<slug>.md)`), its headline finding, and strategic implication.
   - **Key Strategic Dynamics & Cross-Cutting Insights**: How equilibria, repeated play, information asymmetry, and bargaining interact (with inline links to each relevant module).
   - **Recommended Rule Changes (Mechanism Design)**: Concrete, prioritized interventions that shift incentives toward better equilibria.
   - **Model Limits, Assumptions & Open Questions**: Where the formalization could be wrong or sensitive to hidden payoffs.
   - **Linked Artifacts**: Clean list of links to `model.md` and all `analyses/<slug>.md` files.

---

## Step 6: Draft Suggested Edits (When Actionable), Render Viewer & Verify

1. **Optional `suggested-edits.md` (Non-Destructive Handoff):** If the game-theoretic analysis surfaced hidden incentive traps, unstated payoff assumptions, equilibrium counterexamples, or mechanism-design improvements the essay should address, write `<output-dir>/suggested-edits.md` following [BEST_PRACTICES.md](../BEST_PRACTICES.md) §6.2 (Priority Queue `P0`/`P1`/`P2`, verbatim anchor quotes from `essay.md`, evidence links to `./model.md` and `./analyses/<slug>.md`, and concrete replacement/addition proposals). Do **not** edit `essay.md` directly.
2. **Compile the interactive HTML viewer (`<output-dir>/index.html`):**
   ```bash
   node .agents/skills/cognotik-essay-game-theory-analysis/scripts/render-game-analysis.mjs --dir "<output-dir>"
   ```
3. **Run the verification script** before finishing:
   ```bash
   node .agents/skills/cognotik-essay-game-theory-analysis/scripts/verify-game-analysis.mjs --dir "<output-dir>"
   ```
   - Verifies `manifest.json`, `model.md`, `summary.md`, and every `analyses/<slug>.md` file exist, are non-empty, have H1 headings, and are linked from `summary.md`.
   - Verifies every relative Markdown link across `summary.md`, `model.md`, and `analyses/*.md` resolves to an existing file.
   - Fix any reported errors and re-run until exit code is `0`.
4. **Register the article facet in the site UI** (when output lives under `articles/<slug>/game-theory-analysis/`):
   ```bash
   npm run build
   ```
   This updates `manifest.json` (`entry.facets.gameTheory`), static SEO pages, and `sitemap.xml` so the analysis surfaces in the 3D Library, Catalog, Dossier, and Markdown Reader.

Finally, share clickable `file://` links to `index.html`, `summary.md`, `model.md`, `suggested-edits.md` (if created), and the battery reports, with a brief summary of the core equilibrium verdict and top mechanism-design takeaways.
