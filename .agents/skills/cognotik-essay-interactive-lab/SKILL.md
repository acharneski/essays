---
name: cognotik-essay-interactive-lab
description: >-
  Design, build, critique, and verify a self-contained single-file interactive
  micro-simulation or toy model (articles/<slug>/lab.html) that lets readers
  manipulate the core mechanism of an essay (e.g., proxy drift, feedback loops,
  B-tree aggregates, Lorentzian cones, or incentive equilibria). Uses a siloed
  Pedagogical Critic subagent to verify the simulation honestly reflects both
  the essay's mechanism and its failure modes. Use when the user asks for an
  interactive lab, toy model, sandbox, or playable simulation for an essay.
---

# Cognotik Essay Interactive Lab

Turn an essay's core dynamical, algorithmic, or incentive mechanism into a **self-contained, single-file interactive sandbox** at `articles/<slug>/lab.html` (paired optionally with `articles/<slug>/lab-spec.json`).

Treat `articles/<slug>/essay.md`, `extracted.txt`, and `essay.json` as **read-only inputs**. If making the mechanism executable exposes an underspecified assumption or edge case in the prose, capture it in `articles/<slug>/lab-suggested-edits.md` rather than silently editing `essay.md`.

## Resources & Scripts

| File | Purpose |
| :--- | :--- |
| [`scripts/scaffold-lab.mjs`](./scripts/scaffold-lab.mjs) | Scaffolds a themed, accessible `articles/<slug>/lab.html` shell (with `cognotik:theme` sync, `← Back to Essay` link, presets bar, control panel, canvas/SVG stage, and "What This Toy Model Leaves Out" disclosure) + `lab-spec.json`. |
| [`scripts/verify-lab.mjs`](./scripts/verify-lab.mjs) | Audits `articles/<slug>/lab.html` for self-containment (zero external runtime deps), theme sync, back-link, interactive controls, presets, and model-limits disclosure. |
| [`references/lab-contract.md`](./references/lab-contract.md) | Design & verification contract for essay micro-simulations. |

---

## Step 1: Extract the Minimal Toy Model (`lab-spec.json`)

Read `articles/<slug>/essay.md` (and `essay.json` if present) and design the **smallest honest model** that makes the essay's mechanism tangible:
- **2–5 controllable parameters** (sliders or toggles mapped directly to concepts in the essay).
- **2–4 named presets** corresponding to scenarios in the essay (e.g., *Healthy Equilibrium*, *Goodhart Collapse*, *Delayed Feedback Overshoot*).
- **Live visual stage** (inline `<svg>` or `<canvas>` using CSS theme tokens so dark/light/warm/high-contrast themes all look crisp).
- **Explicit Limits Disclosure:** A dedicated *"What This Toy Model Leaves Out"* section stating what the toy simplifies or omits (*Lens, not doctrine*).

Scaffold the starter shell:

```bash
node .agents/skills/cognotik-essay-interactive-lab/scripts/scaffold-lab.mjs \
  --article "articles/<slug>" \
  --title "<Essay Title>"
```

---

## Step 2: Implement the Simulation in `articles/<slug>/lab.html`

Replace the placeholder simulation logic in `articles/<slug>/lab.html` following [`references/lab-contract.md`](./references/lab-contract.md):
- Zero external JS/CSS/font dependencies (works offline and on CloudFront).
- Deterministic or seedable simulation so presets reliably illustrate the intended regime.
- Keyboard-accessible controls with live numeric readouts and ARIA labels.

---

## Step 3: Siloed Pedagogical Critic Subagent

Before finishing, spawn one siloed `research` (or read-only `lab-critic`) subagent that reads `articles/<slug>/essay.md` and `articles/<slug>/lab.html` cold:
- Checks whether the simulation **honestly reflects the essay's mechanism** rather than rigging parameters to force a predetermined conclusion.
- Checks whether the *"What This Toy Model Leaves Out"* disclosure accurately states the toy's simplifications.
- Surfaces any underspecified assumption in the essay exposed by formalizing the simulation (which you can record in `articles/<slug>/lab-suggested-edits.md` following [BEST_PRACTICES.md](../BEST_PRACTICES.md) §6.2).

Address any concrete flaws reported by the critic.

---

## Step 4: Verify & Register Facet

```bash
node .agents/skills/cognotik-essay-interactive-lab/scripts/verify-lab.mjs \
  --file "articles/<slug>/lab.html"

npm run build
```

Present clickable `file://` links to `articles/<slug>/lab.html` (and `lab-spec.json` / `lab-suggested-edits.md` if created), plus a brief summary of the controls and presets.
