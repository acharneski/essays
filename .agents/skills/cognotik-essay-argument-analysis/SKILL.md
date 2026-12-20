---
name: cognotik-essay-argument-analysis
description: >-
  Use this skill to create or extract a standardized Argument Analysis module
  (articles/<slug>/argument-analysis/) for any Cognotik essay. Supports two
  modes: (1) extracting an existing embedded Limits section, Claim Ledger table,
  and inline [status:Cn] tags from essay.md into argument-analysis.json,
  argument-analysis.md, and an interactive index.html viewer while cleaning up
  the article prose; or (2) performing a fresh epistemic and argument analysis
  on a new article that has no embedded appendix.
---

# Cognotik Essay Argument Analysis

Treat argument analysis (thesis decomposition, *Limits / Where This Could Be Wrong*, and the epistemic *Claim Ledger*) as a standalone companion module under `articles/<slug>/argument-analysis/` — parallel to `presentation/` and `quiz.html` — keeping `essay.md` clean and readable while giving readers a rich, filterable epistemic audit.

For the canonical JSON schema, epistemic status taxonomy, cleanup rules, and fresh-analysis rubric, see [references/schema.md](./references/schema.md).

## Standard Output Layout

```text
articles/<slug>/argument-analysis/
├── argument-analysis.json   # Canonical structured data (v1.0.0)
├── argument-analysis.md     # Clean Markdown report (Thesis, Limits, Claim Ledger, References)
└── index.html               # Self-contained interactive HTML viewer (filterable, searchable, themed)
```

## CLI Tool

All deterministic extraction, cleanup, validation, and rendering is handled by the zero-dependency Node.js CLI:

```text
.agents/skills/cognotik-essay-argument-analysis/scripts/build-argument-analysis.mjs
```

Subcommands:
- `extract <article-dir-or-essay.md>` — Extract existing `## Limits`, `## Claim Ledger`, and inline `[status:Cn]` tags into `argument-analysis.json`, clean `essay.md`, and optionally render `.md` + `index.html`.
- `validate <argument-analysis.json>` — Verify schema compliance, status taxonomy, ID uniqueness, and stats consistency.
- `render <argument-analysis.json>` — Generate `argument-analysis.md` and interactive `index.html` from `argument-analysis.json`.

---

## Mode A: Extract & Migrate an Existing Appendix

Use this mode when an article's `essay.md` already contains `## Limits`, `## Claim Ledger`, and/or inline `[status:Cn]` claim tags.

### Step A1: Preview Extraction (`--dry-run`)

Inspect what will be extracted and cleaned before modifying any files:

```bash
node .agents/skills/cognotik-essay-argument-analysis/scripts/build-argument-analysis.mjs extract \
  articles/<slug> \
  --dry-run
```

Review the printed summary:
- Claim count, status breakdown, and any inline/ledger mismatches or unnumbered tags.
- Whether `## Limits`, `## Claim Ledger`, and the `> Reader note:` line were detected.
- Whether `essay.json` provided a `thesis` object to carry over.

### Step A2: Extract, Clean Article, and Render Module

Run the extraction and render all three module outputs in one pass:

```bash
node .agents/skills/cognotik-essay-argument-analysis/scripts/build-argument-analysis.mjs extract \
  articles/<slug> \
  --render
```

Useful flags:
- `--no-clean` — Extract `argument-analysis/` without modifying `essay.md` yet.
- `--out-dir <path>` — Override the default `articles/<slug>/argument-analysis/` directory.
- `--theme <name>` — Default theme for `index.html` (`dark`, `light`, `warm`, `nordic`, `solarized`, `highContrast`; default `dark`, synced with `cognotik:theme`).

What `--clean` (default) does to `essay.md`:
1. Strips inline epistemic tags (`[fact:C1]`, `[interpretation]`, etc.) from body prose while skipping YAML front matter, fenced code blocks, and backtick-escaped literal examples.
2. Removes claim-ledger-only `> Reader note:` lines (for persona pieces, preserves `> Reader note: Written in a persona.`).
3. Removes `## Limits` and `## Claim Ledger` (and any dangling `---` divider immediately preceding them).
4. Updates front matter `ledger: required` / `ledger: optional` to `ledger: external`.
5. Preserves `## References`, domain appendices (`## Appendix A: Symbol Table`, etc.), and `## Changelog`.

### Step A3: Enrich (Optional) & Verify

1. Inspect the generated `articles/<slug>/argument-analysis/argument-analysis.json`. If `limits.rival_accounts`, `limits.falsifiers`, or `thesis` are empty, optionally enrich them from the essay's text and re-run `render`.
2. Spot-check `git diff articles/<slug>/essay.md` to confirm the cleaned prose reads smoothly with zero broken punctuation, stray brackets, or missing body sections.
3. Validate the module:
   ```bash
   node .agents/skills/cognotik-essay-argument-analysis/scripts/build-argument-analysis.mjs validate \
     articles/<slug>/argument-analysis/argument-analysis.json
   ```
4. If the article also maintains `extracted.txt`, regenerate it or strip the extracted appendix/tags so it stays consistent with the cleaned `essay.md`.

---

## Mode B: Perform a Fresh Argument Analysis on a New Article

Use this mode when an article does **not** have an embedded `## Limits` or `## Claim Ledger` appendix (e.g., a newly written or newly ingested essay).

### Step B1: Read the Full Essay

Read `articles/<slug>/essay.md` in full (and `articles/<slug>/essay.json` if present for existing thesis, points, and counterpoints). Do not skim — load-bearing claims and subtle leaps often appear in middle sections and conclusions.

### Step B2: Author `articles/<slug>/argument-analysis/argument-analysis.json`

Following [references/schema.md](./references/schema.md) (§3 and §5), write `articles/<slug>/argument-analysis/argument-analysis.json` with:

1. **Metadata & Source:** `schema_version: "1.0.0"`, `slug`, `title`, `subtitle`, and `source: { essay_path: "../essay.md", mode: "authored", generated_at: "<ISO-8601>" }`.
2. **Thesis:** `statement`, `epistemic_status`, `qualifiers[]`, and `underlying_assumptions[]`.
3. **Limits (*Where This Could Be Wrong*):**
   - `summary`: 1–2 sentence overview of the argument's primary vulnerabilities.
   - `paragraphs`: 2–4 candid prose paragraphs naming overstatements, selection bias, and boundary conditions.
   - `rival_accounts`: 2–4 competing explanations that account for the same evidence.
   - `falsifiers`: 2–4 specific observations or tests that would weaken or refute the thesis.
4. **Claim Ledger (`claims[]`):**
   - Extract all load-bearing claims (`C1`, `C2`, ...) in reading order.
   - Assign an exact canonical `status` from the 14-word taxonomy (and optional `status_note`).
   - Provide `basis`, `check`, `section` (matching an H2 heading in `essay.md`), and `quote` (short verbatim anchor from `essay.md`).
   - Do **not** insert `[status:Cn]` brackets into `essay.md` — keep the article prose clean!
5. **References:** Include any `[@key]` citations referenced in `claims` or `limits` (matching `essay.md`'s `## References` if present).
6. **Stats:** You may leave `stats` omitted or approximate; running `render --sync-stats` (or `validate --fix-stats`) will compute exact `stats`.

### Step B3: Validate and Render

```bash
# 1. Validate (and recompute exact stats if needed)
node .agents/skills/cognotik-essay-argument-analysis/scripts/build-argument-analysis.mjs validate \
  articles/<slug>/argument-analysis/argument-analysis.json --fix-stats

# 2. Render argument-analysis.md and interactive index.html
node .agents/skills/cognotik-essay-argument-analysis/scripts/build-argument-analysis.mjs render \
  articles/<slug>/argument-analysis/argument-analysis.json
```

### Step B4: Optional Suggested Edits, Verification & Facet Registration

1. **Optional `suggested-edits.md` (Non-Destructive Handoff):** In Mode B, keep `essay.md` and `essay.json` **read-only**. If the audit identifies `needs-source` claims, overclaimed epistemic statuses, or unaddressed rival accounts worth revising in the essay, write `articles/<slug>/argument-analysis/suggested-edits.md` following [BEST_PRACTICES.md](../BEST_PRACTICES.md) §6.2 for follow-up agentic revision.
2. Confirm `validate` exits `0` with zero errors (and review any warnings, such as `needs-source` counts or missing `basis`/`check` fields).
3. Confirm all three files exist and are non-empty:
   - `articles/<slug>/argument-analysis/argument-analysis.json`
   - `articles/<slug>/argument-analysis/argument-analysis.md`
   - `articles/<slug>/argument-analysis/index.html`
4. Run `npm run build` so `scripts/build-manifest.mjs` detects `entry.facets.argumentAnalysis` and surfaces the module in the 3D Library, Catalog, Dossier, Markdown Reader, and static SEO pages.
5. Report the output paths, total claims, epistemic status breakdown, `needs-source` count, and (for Mode A) a concise summary of what was cleaned from `essay.md`.
