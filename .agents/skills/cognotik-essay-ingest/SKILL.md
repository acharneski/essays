---
name: cognotik-essay-ingest
description: >-
  Use this skill to parse and ingest an essay file or directory (.md, .html,
  .txt, .pdf, .docx, .rtf) into the Cognotik Essays knowledge base. Extracts
  clean unformatted prose, auto-names a canonical kebab-case slug, scaffolds
  the standard articles/<slug>/ workspace, parses the essay into structured
  JSON (thesis, points, counterpoints, examples, falsifiers, claims, topics,
  tags) conforming to schema/essay-ingest.schema.json, logs any apparent schema
  deficiencies, and updates catalog/index.json for discovery and cataloging.
---

# Cognotik Essay Parsing & Ingest Action

Ingest any raw essay file or directory into a standardized, discoverable
article directory under `articles/<slug>/`, extract its unformatted prose,
parse its structure into validated JSON conforming to
[`schema/essay-ingest.schema.json`](../../../schema/essay-ingest.schema.json),
record any apparent schema deficiencies, and register it in `catalog/index.json`.

Consult:
- [`references/schema-guide.md`](./references/schema-guide.md) for field-by-field
  parsing rules, Toulmin/AIF argument mapping, and schema deficiency reporting.
- [`../../../schema/RESEARCH.md`](../../../schema/RESEARCH.md) for the standards
  rationale (Schema.org `ScholarlyArticle`, Toulmin/AIF, CSL-JSON, `STYLE_GUIDE.md`).

---

## Standard Directory Layout

Every ingested essay gets an auto-named directory under `articles/<slug>/`,
indexed centrally under `catalog/`:

```text
schema/
├── essay-ingest.schema.json        # Canonical JSON Schema (Draft 2020-12, v1.1.0)
└── RESEARCH.md                     # Standards rationale & version changelog

catalog/
├── index.json                      # Master catalog + topic_index + tag_index
└── schema-deficiencies.jsonl       # Append-only log of schema friction across ingests

articles/
└── <slug>/                         # Auto-named lowercase ASCII kebab-case
    ├── essay.md                    # Verbatim copy when input is Markdown (or source.<ext> / source-manifest.json otherwise)
    ├── extracted.txt               # Clean, non-formatted plain-text essay (UTF-8, LF)
    ├── ingest-meta.json            # Extraction provenance (path, SHA-256, word count, auto-name source)
    └── essay.json                  # Structured JSON validated against schema/essay-ingest.schema.json
```

---

## Step 1: Extract Plain Text, Auto-Name & Scaffold

Run [`scripts/ingest.mjs`](./scripts/ingest.mjs) on the target file or
directory:

```bash
# Single file (.md, .html, .txt, .pdf, .docx, .rtf, .odt, .epub)
node .agents/skills/cognotik-essay-ingest/scripts/ingest.mjs \
  --input <path-to-file>

# Directory of multiple essays (batch mode — default for directories)
node .agents/skills/cognotik-essay-ingest/scripts/ingest.mjs \
  --input <path-to-dir> --mode batch

# Directory containing parts of a single multi-file essay (bundle mode)
node .agents/skills/cognotik-essay-ingest/scripts/ingest.mjs \
  --input <path-to-dir> --mode bundle
```

Optional flags:
- `--slug <kebab-slug>` — override the auto-generated slug.
- `--out-root <dir>` — override `articles/`.
- `--overwrite` — overwrite an existing `articles/<slug>/`.
- `--dry-run` — preview auto-naming and word counts without writing files.

Inspect the JSON output to note each created `slug`, `title`, `article_dir`,
and `word_count`.

---

## Step 2: Read `extracted.txt` and Parse into `essay.json`

Read `articles/<slug>/extracted.txt` in full (chunking with `StartLine`/`EndLine`
if long) and replace the skeleton placeholders in `articles/<slug>/essay.json`
following [`references/schema-guide.md`](./references/schema-guide.md):

1. **Identity & Classification:**
   - Verify `title`, `subtitle`, `authors` (include AI co-author disclosures if
     stated in the essay), `date_created`, `date_updated`, and `classification`
     (`type`, `mode`, `voice`, `persona`, `numbering`, `ledger`, `math`,
     `code_languages`, `content_flags`, `lifecycle: "ingested"`).
   - If the auto-generated `slug` is poor (e.g., from an untitled file or noisy
     first line), rename the `articles/<slug>` directory to a clean kebab-case
     slug and update `slug` in `essay.json` and `ingest-meta.json`.
2. **Summary & Discovery Metadata:**
   - Write a crisp `abstract` (2–4 sentences), `one_line_summary`, and
     `central_question`.
   - Assign normalized kebab-case `topics` (3–7 high-level subjects) and
     free-form `tags` (specific motifs, metaphors, thinkers, frameworks).
3. **Argument & Content Decomposition (Toulmin / AIF):**
   - `thesis`: primary claim, `epistemic_status` (from `STYLE_GUIDE.md` Table 4),
     `qualifiers`, and `underlying_assumptions`. Set `thesis: null` only for
     pure non-argumentative works (`fiction`, `poem`, `reference`).
   - `points` (`P1`, `P2`, ...): supporting arguments, premises, warrants,
     mechanisms, inferences, definitions, or prescriptions, linked via
     `supports` and `evidence_ids`.
   - `counterpoints` (`K1`, `K2`, ...): objections, rebuttals, undercutters,
     rival accounts, acknowledged limits, and concessions, with
     `author_response` and `resolution`.
   - `examples` (`E1`, `E2`, ...): concrete case studies, analogies/lenses,
     historical events, thought experiments, empirical findings, or derivations,
     noting `limitations` where analogies break down.
   - `falsifiers`: concrete observations or tests that would count against the
     essay's claims.
   - `definitions`: key terms stipulated or defined in the text.
   - `claims` (`C1`, `C2`, ...): existing Claim Ledger entries if present, or
     the essay's key load-bearing claims mapped to `STYLE_GUIDE.md` Table 4.
   - `argument_graph`: lightweight directed edges (`supports`, `attacks`,
     `undercuts`, `illustrates`, `defines`, `qualifies`, `falsifies`) linking
     `THESIS`, `P*`, `K*`, `E*`, and `C*`.
   - **Optional specialized blocks (v1.1.0):** Populate `narrative` (fiction/dialogue), `formal_results` (`F1..`), `symbols`, `artifacts` (code/SQL/diagrams/simulations), `tables`, `timelines`, `open_problems` (`O1..`), or `procedures` whenever the piece contains them.
   - `sections`, `citations`, and `cross_references` (`responds_to`,
     `see_also`, `mentions_missing_works` — strings or structured objects).

---

## Step 3: Critique Schema Fit & Note Deficiencies

**Never silently force-fit or discard essay structure.** While populating
`essay.json`, actively evaluate `schema/essay-ingest.schema.json` and fill out
`schema_feedback`:

1. Set `fit_rating` honestly: `"clean"`, `"minor_gaps"`, `"significant_gaps"`,
   or `"poor_fit"`.
2. For every friction point, add an entry to `schema_feedback.deficiencies` with:
   - `category`: `missing_field` | `rigid_enum` | `structural_mismatch` |
     `ambiguity` | `redundancy` | `taxonomy_gap` | `non_argumentative_form`
   - `field_path`: exact JSONPath (e.g. `$.examples[].kind` or `$.thesis`)
   - `description`: what the essay did that the schema could not cleanly capture
   - `evidence_in_text`: brief excerpt or structural description
   - `proposed_change`: concrete schema evolution proposal
   - `severity`: `low` | `medium` | `high`
3. Record any unmapped structures (e.g., Socratic dialogue turns, nested
   fables, formal proofs, interactive widgets, timelines) in
   `schema_feedback.unmapped_elements`.

---

## Step 4: Validate & Update Catalog

Run [`scripts/validate-and-catalog.mjs`](./scripts/validate-and-catalog.mjs):

```bash
node .agents/skills/cognotik-essay-ingest/scripts/validate-and-catalog.mjs \
  --article articles/<slug>
```

Verify:
1. Command exits `0` with `"ok": true` and zero validation errors (and zero
   `TODO` warnings).
2. `catalog/index.json` includes the newly ingested article under `articles`,
   `topic_index`, and `tag_index`.
3. Any recorded `schema_feedback.deficiencies` were appended cleanly to
   `catalog/schema-deficiencies.jsonl`.
4. _(Optional next step)_ If the user wants the ingested essay normalized and
   published to the site, follow
   [`cognotik-essay-standards`](../cognotik-essay-standards/SKILL.md) to edit
   `articles/<slug>/essay.md`, then run `npm run build` (which runs
   `scripts/build-manifest.mjs`, generates SEO pages/feeds, and updates
   `sitemap.xml`).
