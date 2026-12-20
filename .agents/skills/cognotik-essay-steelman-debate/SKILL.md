---
name: cognotik-essay-steelman-debate
description: >-
  Run a multi-round adversarial steelman dialectic on an essay using strictly
  siloed Advocate, Adversary, and Arbiter subagents. Produces round-by-round
  rebuttals, a Crux of Disagreement map (cruxes.md), an interactive split-pane
  HTML viewer (index.html), and non-destructive suggested-edits.md under
  articles/<slug>/steelman-debate/. Use when the user asks to steelman,
  red-team, debate, or find the cruxes of an essay.
---

# Cognotik Essay Steelman Debate

Test an essay's thesis through a **multi-round adversarial dialectic** using strictly siloed subagents — **Advocate**, **Adversary**, and **Arbiter** — under `articles/<slug>/steelman-debate/`. Unlike a single-pass critique, multi-round iteration forces each side to answer the other's sharpest move, exposing the exact **Cruxes of Disagreement** (empirical observations or value axioms where two informed thinkers genuinely diverge).

Treat `articles/<slug>/essay.md`, `extracted.txt`, and `essay.json` as **read-only inputs**. Never edit the source essay directly during the debate; capture actionable improvements in `suggested-edits.md`.

## Resources & Scripts

| File | Purpose |
| :--- | :--- |
| [`scripts/init-debate.mjs`](./scripts/init-debate.mjs) | Scaffolds `articles/<slug>/steelman-debate/` (with `rounds/`), writes `manifest.json`, and prints exact paths for each round and agent. |
| [`scripts/render-debate.mjs`](./scripts/render-debate.mjs) | Compiles `manifest.json`, `cruxes.md`, `rounds/*.md`, and optional `suggested-edits.md` into a self-contained, themed interactive HTML viewer (`index.html`). |
| [`scripts/verify-debate.mjs`](./scripts/verify-debate.mjs) | Verifies `manifest.json`, all round files, `cruxes.md`, `index.html`, and zero broken relative Markdown links. |
| [`references/templates.md`](./references/templates.md) | Canonical templates for round briefs, `cruxes.md`, and `suggested-edits.md`. |

---

## Step 1: Initialize the Debate Workspace

Run the zero-dependency Node.js scaffolder:

```bash
node .agents/skills/cognotik-essay-steelman-debate/scripts/init-debate.mjs \
  --title "<Essay Title>" \
  --input "articles/<slug>/essay.md" \
  --rounds 3
```

- Automatically defaults `--out` to `articles/<slug>/steelman-debate/` when `--input` is inside `articles/<slug>/`.
- Default `--rounds` is `3` (Opening → Direct Rebuttal → Final Synthesis & Concessions); use `--rounds 2` for shorter pieces.

---

## Step 2: Define Strictly Siloed Subagents

Epistemic siloing is essential here: if one context plays both sides, it hedges toward polite consensus. Define two distinct subagent types with `define_subagent`:

1. **`debate-advocate`** (`EnableWriteTools: true`):
   - Role: Defend the essay's thesis in its **strongest, most charitable steelman form** grounded in `essay.md` (and `essay.json` if present).
   - Rules: Never concede cheaply, never invent claims absent from the essay without labeling them as charitable extensions, directly answer every numbered challenge from the Adversary's previous round, and write to the assigned `rounds/round-<N>-advocate.md`.
2. **`debate-adversary`** (`EnableWriteTools: true`):
   - Role: Construct the **strongest possible rival thesis** and attack the essay's load-bearing premises, hidden assumptions, and empirical leaps.
   - Rules: Attack the *strongest* version of the essay (no strawmen), state your own falsifiable rival model, directly answer the Advocate's previous round, and write to the assigned `rounds/round-<N>-adversary.md`.

---

## Step 3: Run Multi-Round Dialectic

1. **Round 1 (Independent Openings — Run in Parallel):**
   - Launch `debate-advocate` (`rounds/round-1-advocate.md`) and `debate-adversary` (`rounds/round-1-adversary.md`) **in parallel** in a single turn. Neither sees the other's opening.
   - Wait reactively for both to finish (do not poll).
2. **Round 2..K (Iterative Rebuttals — Run in Parallel per Round):**
   - Message the existing Advocate and Adversary subagents via `send_message` (reusing their conversation IDs so each maintains its own siloed memory while reading only the opponent's published round file on disk).
   - Instruct each to read the opponent's previous round file, respond point-by-point to its sharpest challenges, explicitly list any **Concessions**, and name the **Decisive Crux** that would change their mind.
   - Wait reactively for both to finish before advancing to the next round.

---

## Step 4: Arbiter Synthesis (`cruxes.md`) & `suggested-edits.md`

After the final round completes, act as the **Arbiter** (or spawn a fresh read-only `debate-arbiter` subagent for additional neutrality):

1. Write `<out>/cruxes.md` following [`references/templates.md`](./references/templates.md):
   - **Executive Verdict:** Where the essay's thesis held firm, where it bent, and where it broke.
   - **Crux Map Table:** Numbered cruxes (`X1`, `X2`, ...) classifying each as `empirical`, `definitional`, `mechanistic`, or `normative`, with the exact observation or test that resolves it.
   - **Concessions Ledger:** What the Advocate conceded vs. what the Adversary conceded.
   - **Round-by-Round Index:** Relative links to every `./rounds/round-*.md` file.
2. Write `<out>/suggested-edits.md` following [BEST_PRACTICES.md](../BEST_PRACTICES.md) §6.2:
   - Priority Queue (`P0`/`P1`/`P2`) with verbatim anchor quotes from `../essay.md`, linking each proposal to the exact round and crux (`X#`).
   - Include an **Intentional Tensions (Do Not Smooth Away)** section so follow-up revision agents preserve the essay's deliberate thesis rather than diluting it.
   - Do **not** modify `essay.md` directly.

---

## Step 5: Render Viewer, Verify & Register Facet

```bash
# 1. Compile themed interactive viewer (index.html)
node .agents/skills/cognotik-essay-steelman-debate/scripts/render-debate.mjs --dir "<out>"

# 2. Verify structure, rounds, cruxes, and links
node .agents/skills/cognotik-essay-steelman-debate/scripts/verify-debate.mjs --dir "<out>"

# 3. Register facet in manifest.json, UI, and sitemap
npm run build
```

Present clickable `file://` links to `index.html`, `cruxes.md`, `suggested-edits.md`, and the round transcripts, plus a brief summary of the top 2–3 cruxes.
