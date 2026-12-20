---
name: cognotik-essay-revision-applier
description: >-
  Reconcile, deduplicate, voice-check, and selectively apply suggested-edits.md
  (and integration-guide.md) proposals generated across multiple analysis facets
  for an article under articles/<slug>/. Never applies unapproved edits
  silently; uses a siloed Conflict & Voice Guard subagent before presenting a
  unified approval queue and cleanly patching essay.md and essay.json. Use when
  the user wants to review, triage, or apply suggested edits from one or more
  essay analyses.
---

# Cognotik Essay Revision Applier (Multi-Facet Triage Meta-Skill)

Complete the two-stage revision workflow defined in [BEST_PRACTICES.md](../BEST_PRACTICES.md) §6.3: aggregate all `suggested-edits.md` (and legacy `integration-guide.md`) files across an article's companion facets, detect overlapping or voice-flattening proposals, get explicit user approval on specific Edit IDs, and cleanly apply **only** the approved edits to `articles/<slug>/essay.md` and `essay.json`.

> **Safety Rule:** This is an explicitly mutating editorial skill. **Never** apply edits without explicit user approval of either specific Edit IDs (e.g., `"Apply P0s"` or `"Apply deep-research:E1, steelman-debate:E3"`) or interactive sign-off on the triage table.

## Resources & Scripts

| File | Purpose |
| :--- | :--- |
| [`scripts/triage-edits.mjs`](./scripts/triage-edits.mjs) | Zero-dependency Node.js scanner that discovers all `suggested-edits.md` / `integration-guide.md` files under `articles/<slug>/`, parses Edit IDs, priorities, and anchor quotes, verifies anchor matches against `essay.md`, and prints a unified JSON or Markdown triage report. |

---

## Step 1: Discover & Parse All Facet Edit Proposals

Run the deterministic triage scanner on the target article:

```bash
node .agents/skills/cognotik-essay-revision-applier/scripts/triage-edits.mjs \
  --article "articles/<slug>" \
  --markdown
```

- Pass `--json` for machine-readable output.
- Review:
  - Which facets contributed edit proposals (`deep-research`, `steelman-debate`, `causal-systems`, `game-theory-analysis`, `multiperspective-analysis`, `intellectual-lineage`, `argument-analysis`, `lab-suggested-edits.md`).
  - Whether every proposal's **Anchor Quote** still matches `articles/<slug>/essay.md` verbatim (stale anchors are flagged immediately).

---

## Step 2: Siloed Conflict & Voice Guard Subagent

When proposals come from **2 or more facets** (or include > 3 substantive prose rewrites), spawn a siloed read-only `research` (or `voice-guard`) subagent that reads `articles/<slug>/essay.md` and the aggregated triage report:
- **Conflict Detection:** Identify edits targeting the same passage or making contradictory recommendations (e.g., one facet asks to soften a claim while another asks to sharpen it).
- **Voice Preservation:** Flag any edit that risks smoothing away intentional authorial voice, rhetorical cadence, or items listed under `## Intentional Tensions (Do Not Smooth Away)`.
- Return a concise **Triage Recommendation** grouping proposals into: `Safe Factual / Citation Fixes (P0)`, `Substantive Improvements (P1)`, `Conflicts Requiring Choice`, and `Recommend Skip (Voice Risk)`.

---

## Step 3: Present Unified Approval Queue (Unless Pre-Approved)

If the user has not already specified which Edit IDs to apply:
- Present the prioritized triage table with `Facet:ID`, `Priority`, `Target Section`, `Anchor Status`, `Conflict / Voice Flag`, and a 1-line summary.
- Ask the user which Edit IDs to apply (e.g., *"Apply all P0s"*, *"Apply steelman-debate:E1 and deep-research:E2"*, or *"Skip all"*).
- Wait for explicit confirmation before modifying any article files.

---

## Step 4: Apply Approved Edits & Sync Metadata

For each approved Edit ID:
1. Apply the targeted edit to `articles/<slug>/essay.md` using `edit_file` (matching the exact anchor passage and preserving the author's prose style and `STYLE_GUIDE.md` formatting).
2. Apply any paired metadata updates to `articles/<slug>/essay.json` (e.g., `claims[]`, `citations[]`, `cross_references`, `date_updated`).
3. If `articles/<slug>/argument-analysis/argument-analysis.json` exists and claim statuses changed, re-validate and re-render it (`build-argument-analysis.mjs validate --fix-stats` + `render`).
4. Mark applied Edit IDs as `[APPLIED YYYY-MM-DD]` in their source `suggested-edits.md` (optional, if the user wants audit tracking).

---

## Step 5: Rebuild & Verify

```bash
npm run build
./validate.sh
```

Inspect `git diff articles/<slug>/essay.md` and present a concise summary of every applied edit ID, skipped/deferred edits, and confirmation that `npm run build` and `./validate.sh` passed.
