---
name: cognotik-essay-causal-systems
description: >-
  Run a structured systems-dynamics and causal-loop analysis on an essay under
  articles/<slug>/causal-systems/. Formalizes stocks, flows, delays, and signed
  causal loops (causal-model.json + model.md), spawns 4 siloed subagents for
  reinforcing loops, balancing loops & delays, Meadows leverage points, and
  unintended-consequence stress-tests, renders an interactive HTML viewer
  (index.html), and emits non-destructive suggested-edits.md. Use when the user
  asks for causal loop diagrams, feedback loop analysis, Goodhart/runaway
  dynamics, or systems-thinking review of an essay.
---

# Cognotik Essay Causal Systems Analysis

Formalize the feedback loops, delays, stocks, flows, and institutional drift described in an essay into a structured causal model (`causal-model.json` + `model.md`), run a **4-module siloed systems-dynamics battery** in parallel, compile an interactive viewer (`index.html`), and produce a non-destructive `suggested-edits.md` handoff under `articles/<slug>/causal-systems/`.

Treat `articles/<slug>/essay.md`, `extracted.txt`, and `essay.json` as **read-only inputs**.

## Resources & Scripts

| File | Purpose |
| :--- | :--- |
| [`scripts/init-causal-systems.mjs`](./scripts/init-causal-systems.mjs) | Scaffolds `articles/<slug>/causal-systems/` (`analyses/`), writes `manifest.json` with the 4-module battery, and prints exact paths. |
| [`scripts/render-causal-systems.mjs`](./scripts/render-causal-systems.mjs) | Compiles `causal-model.json` (interactive causal-loop map & loop cards), `summary.md`, `model.md`, `analyses/*.md`, and optional `suggested-edits.md` into `index.html`. |
| [`scripts/verify-causal-systems.mjs`](./scripts/verify-causal-systems.mjs) | Validates `manifest.json`, `causal-model.json`, `model.md`, `summary.md`, `analyses/*.md`, and `index.html`. |
| [`references/templates.md`](./references/templates.md) | Canonical schemas for `causal-model.json`, `model.md`, battery reports, and `summary.md`. |

---

## Step 1: Initialize Workspace

```bash
node .agents/skills/cognotik-essay-causal-systems/scripts/init-causal-systems.mjs \
  --title "<Essay Title>" \
  --input "articles/<slug>/essay.md"
```

Defaults `--out` to `articles/<slug>/causal-systems/` when `--input` is inside `articles/<slug>/`.

---

## Step 2: Formalize the Causal Model (`causal-model.json` + `model.md`)

Read the full essay (and `essay.json` if present) and author both:
1. `<out>/causal-model.json` (conforming to [`references/templates.md`](./references/templates.md)):
   - `variables[]`: `{ id, label, kind: "stock" | "flow" | "auxiliary" | "metric", description }`
   - `edges[]`: `{ from, to, polarity: "+" | "-", delay: true | false, mechanism }`
   - `loops[]`: `{ id, name, type: "R" | "B", variables: [...], summary }`
2. `<out>/model.md`: Human-readable causal narrative, Mermaid `flowchart LR` diagram, explicit distinction between *measured proxies* and *unmeasured realities*, and time-horizon boundaries.

---

## Step 3: Run 4 Siloed Systems-Dynamics Subagents in Parallel

Use isolated subagents for **cognitive management and epistemic siloing** — each subagent sees only the essay, `causal-model.json`, and `model.md`, never sibling drafts:

1. Define `causal-systems-analyst` (`EnableWriteTools: true`) via `define_subagent`.
2. Launch all 4 battery modules in parallel via `invoke_subagent`:
   - `reinforcing-loops` — *Reinforcing Loops, Runaway Spirals & Ant Mills* (positive feedback traps, Goodhart escalation, lock-in, tipping points)
   - `balancing-and-delays` — *Balancing Loops, Delays & Hysteresis* (goal-seeking dampeners, perception/action lag, overshoot, oscillation, path dependence)
   - `leverage-points` — *Meadows Leverage Points Hierarchy* (ranking interventions from parameter tweaks up to feedback rules, information flows, goals, and paradigms)
   - `unintended-consequences` — *Policy Resistance & Unintended Consequences* (cobra effects, metric gaming, shifting-the-burden, Fixes That Fail)
3. Wait reactively for all 4 subagents to finish.

---

## Step 4: Synthesize `summary.md` & `suggested-edits.md`

1. Write `<out>/summary.md` tying together `model.md` and all 4 `./analyses/<slug>.md` reports: dominant loop archetype, system failure mode, highest-leverage interventions, and model limits.
2. When the systems model reveals unmodeled delays, missing dampening loops, or naive interventions in the essay, write `<out>/suggested-edits.md` following [BEST_PRACTICES.md](../BEST_PRACTICES.md) §6.2. Do **not** edit `essay.md` directly.

---

## Step 5: Render Viewer, Verify & Register Facet

```bash
node .agents/skills/cognotik-essay-causal-systems/scripts/render-causal-systems.mjs --dir "<out>"
node .agents/skills/cognotik-essay-causal-systems/scripts/verify-causal-systems.mjs --dir "<out>"
npm run build
```

Present clickable `file://` links to `index.html`, `summary.md`, `model.md`, `suggested-edits.md`, and the 4 battery reports.
