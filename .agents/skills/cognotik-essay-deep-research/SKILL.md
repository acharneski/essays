---
name: cognotik-essay-deep-research
description: >-
  Extract claims, epistemic gaps, falsifiers, counterpoints, and open questions
  from an essay (essay.json, markdown, and optional companion analyses),
  generate a structured research brief, dispatch a background Deep Research
  agent via the gemini-api CLI (deep-research-preview-04-2026), retrieve the
  finished report, and synthesize an actionable re-integration guide to
  strengthen and fact-check the essay. Use when the user asks to research,
  fact-check, gather citations for, or run deep research on an essay.
---

# Essay Deep Research Action

Extract what an essay **claims**, **assumes**, **leaves open**, and **stakes its credibility on**, dispatch a targeted Deep Research agent via `gemini-api`, capture the full research report, and produce a claim-mapped **re-integration guide** (`integration-guide.md`) that can be applied back to the essay.

## Resources & Scripts

| File | Purpose |
| :--- | :--- |
| [`scripts/extract-research-agenda.mjs`](./scripts/extract-research-agenda.mjs) | Extracts prioritized claims, falsifiers, counterpoints, assumptions, open questions, and existing citations from `essay.json` / Markdown / companion analyses into `research-agenda.json`, `research-brief.md`, and `prompt.txt`. |
| [`scripts/dispatch-deep-research.mjs`](./scripts/dispatch-deep-research.mjs) | Dispatches `gemini-api agent run --agent deep-research-preview-04-2026 --background --stream=false --jq '.id'`, polls `gemini-api agent status` until `completed`, retrieves the report text, and writes `report.md` + `dispatch-meta.json`. |
| [`scripts/render-research-pack.mjs`](./scripts/render-research-pack.mjs) | Compiles `research-agenda.json`, `research-brief.md`, `report.md`, and `suggested-edits.md` (or `integration-guide.md`) into a self-contained, themed interactive HTML viewer (`index.html`). |
| [`scripts/verify-research-pack.mjs`](./scripts/verify-research-pack.mjs) | Validates `research-agenda.json`, `research-brief.md`, `report.md`, `suggested-edits.md` (or `integration-guide.md`), and `index.html` (non-empty, required sections, relative Markdown links, and claim-ID coverage). |
| [`references/templates.md`](./references/templates.md) | Canonical templates for `research-brief.md` and `integration-guide.md`. |

---

## Step 1: Extract Claims, Falsifiers & Open Questions

Locate the essay source — prefer `articles/<slug>/essay.json` (or `articles/<slug>/`), or fall back to `markdown/<slug>.md`. Optionally pass companion analyses (`cognotik-essay-multiperspective-analysis` or `cognotik-essay-game-theory-analysis` `summary.md`) via `--analysis` so their open questions and blind spots are included.

Run the zero-dependency Node.js extractor (runs offline inside the sandbox):

```bash
node .agents/skills/cognotik-essay-deep-research/scripts/extract-research-agenda.mjs \
  --essay "<path/to/articles/<slug>/essay.json or markdown/<slug>.md>" \
  --out "<output-dir>"
```

- **Default `--out`**: `articles/<slug>/research/` if the essay lives under `articles/<slug>/`, otherwise `research/<slug>/`.
- **Optional flags**:
  - `--analysis <path>` (repeatable) — pulls `## Open Questions` / `## Blind Spots` items from companion analysis reports.
  - `--question "<custom question>"` (repeatable) — adds user-specified research questions.
  - `--focus "<guidance>"` — narrows or steers the research emphasis.
- **Outputs created**:
  - `<out>/research-agenda.json` — machine-readable extraction (prioritized claims, falsifiers, counterpoints, assumptions, open questions, existing citations).
  - `<out>/research-brief.md` — human-readable research agenda.
  - `<out>/prompt.txt` — structured prompt ready to dispatch to the Deep Research agent.

### Refine the Prompt (Recommended)
Read `<out>/research-brief.md` and `<out>/prompt.txt`. If the essay was raw Markdown without `essay.json` (or if you spot subtle empirical claims, historical references, or literature gaps the automated extractor missed), enrich `<out>/prompt.txt` before dispatching so the Deep Research agent's time is spent on the highest-leverage questions.

---

## Step 2: Dispatch the Deep Research Agent (`gemini-api`)

First preview the command with `--dry-run` if desired, then dispatch via `dispatch-deep-research.mjs`:

```bash
node .agents/skills/cognotik-essay-deep-research/scripts/dispatch-deep-research.mjs \
  --dir "<output-dir>"
```

- **Under the hood**, the script executes the exact `gemini-api` workflow:
  1. `gemini-api agent run "<prompt>" --agent deep-research-preview-04-2026 --background --stream=false --jq '.id'`
  2. Polls `gemini-api agent status "<INTERACTION_ID>" --jq '.status'` until `completed` (handling exit code `1` cleanly if `failed` or `cancelled`).
  3. Extracts the finished report with:
     `gemini-api agent status "<INTERACTION_ID>" --jq '[.steps[]? | select(.type == "model_output") | .content[]? | select(.type == "text") | .text] | join("")'`
  4. Saves the report to `<output-dir>/report.md` and metadata to `<output-dir>/dispatch-meta.json`.
- **Execution notes**:
  - Because `gemini-api` requires network access, run `dispatch-deep-research.mjs` with `BypassSandbox: true` if sandboxed execution blocks network calls.
  - Deep Research runs typically take several minutes. Use `--submit-only` to get the `INTERACTION_ID` immediately, then resume polling later with `--poll-id <INTERACTION_ID>` — or run with default polling in a background task (`WaitMsBeforeAsync: 5000`, `NotificationTimeoutSeconds: 600`).
  - Pass `--agent <name>` to override the default `deep-research-preview-04-2026`.

---

## Step 3: Synthesize Suggested Edits (`<output-dir>/suggested-edits.md`)

Once `<output-dir>/report.md` is retrieved, read both `<output-dir>/research-agenda.json` and `<output-dir>/report.md`, and write `<output-dir>/suggested-edits.md` (legacy alias `integration-guide.md` is also supported by the verifier) following [`references/templates.md`](./references/templates.md) and [BEST_PRACTICES.md](../BEST_PRACTICES.md) §6.2:

1. **Executive Summary of Findings**: What the research confirmed, what it challenged or complicated, and the highest-value additions for the essay.
2. **Claim Verification & Epistemic Ledger Updates**: Table mapping each researched claim ID (`C1`, `C2`, …) → current status → research verdict (`confirmed`, `nuanced`, `contradicted`, `inconclusive`) → recommended status update + source citation.
3. **Falsifier & Counterpoint Stress-Test**: Explicit check of whether empirical evidence triggered any stated falsifier or resolved/strengthened any counterpoint (`K1`, …).
4. **Open Questions Answered**: Direct answers to the essay's central question and extracted open questions, citing specific sections of `[report.md](./report.md)`.
5. **Prioritized Essay Patch Plan (`E1`, `E2`, …)**: Concrete, anchor-quoted editorial recommendations (`P0`/`P1`/`P2`) with verbatim quotes from `../essay.md`, proposed replacements, ready-to-paste `## References` entries, and `essay.json` / `argument-analysis.json` metadata sync notes.
   - Do **not** modify `essay.md` or `essay.json` directly during research — keep `suggested-edits.md` as a clean, reviewable handoff for follow-up agentic or human revision.

---

## Step 4: Render the Interactive Viewer, Verify & Register Facet

1. **Compile the interactive HTML viewer (`<output-dir>/index.html`):**
   ```bash
   node .agents/skills/cognotik-essay-deep-research/scripts/render-research-pack.mjs --dir "<output-dir>"
   ```
2. **Run the verification script** (offline inside the sandbox):
   ```bash
   node .agents/skills/cognotik-essay-deep-research/scripts/verify-research-pack.mjs --dir "<output-dir>"
   ```
   - Verifies `research-agenda.json`, `research-brief.md`, `report.md`, and `suggested-edits.md` (or `integration-guide.md`) exist and are non-empty.
   - Verifies links to `[research-brief.md](./research-brief.md)` and `[report.md](./report.md)` with zero broken relative Markdown links, and checks for `index.html`.
   - Checks that high-priority claim IDs from `research-agenda.json` are accounted for.
3. **Register the article facet in the site UI** (when output lives under `articles/<slug>/research/` or `articles/<slug>/deep-research/`):
   ```bash
   npm run build
   ```

Finally, present clickable `file://` links to `index.html`, `suggested-edits.md`, `report.md`, and `research-brief.md`, along with a brief summary of the top confirmed/challenged claims and recommended essay updates.
