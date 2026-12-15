# Essay Ingest Schema — Research & Evolution Log

This document records the standards researched for `schema/essay-ingest.schema.json`
and tracks schema revisions driven by empirical `catalog/schema-deficiencies.jsonl` feedback.

## 1. Standards Evaluated (v1.0.0)

| Standard | Domain | What We Adopted | What It Lacks Alone |
| :--- | :--- | :--- | :--- |
| **Schema.org (`ScholarlyArticle` / `Article`) + JSON-LD** | Web discovery & bibliographic metadata | `title`, `subtitle`, `abstract`, `authors`, `in_language`, `date_created`, `date_updated`, `topics` (`about`), `tags` (`keywords`) | No internal argument structure (thesis, points, counterpoints, falsifiers) or epistemic claim status |
| **Dublin Core (`DC`)** | Archival & library cataloging | Clear provenance/source metadata (`source`, `identifier`/`slug`, `type`, `language`) | Flat metadata only; no rhetorical or logical decomposition |
| **Toulmin Model + AIF (Argument Interchange Format)** | Computational argumentation | Separation of `thesis` (claim + qualifiers), `points` (premises/warrants/mechanisms), `counterpoints` (rebuttals/undercutters/rival accounts/concessions), `examples` (grounds/illustrations), and optional typed `argument_graph` edges | Verbose node/edge boilerplate; does not cover literary/narrative essays or bibliographic fields |
| **CSL-JSON (Citation Style Language)** | Bibliography & references | Structured `citations` objects (`key`, `title`, `authors`, `year`, `publisher`, `url`, `accessed`) compatible with Pandoc `[@key]` citations | Citations only |
| **Cognotik `STYLE_GUIDE.md`** | Site-native editorial & epistemic standard | Exact `type`, `mode`, `voice`, `content_flags`, 14-tag `epistemic_status` vocabulary, `claims` (Claim Ledger rows `C1..Cn`), `limits`, and `cross_references` | Markdown-oriented; needs a machine-queryable JSON representation for cataloging and discovery |

## 2. Schema Evolution: v1.0.0 → v1.1.0

Informed by **52 deficiencies** logged across the initial 20-essay ingest batch
(spanning argumentative essays, fiction, persona replies, HTML guides, and
formal math/database technical specs):

- **Narrative & fiction support:** Added optional `narrative` (`setting`, `pov`, `characters`, `themes`, `motifs`, `plot_beats`), nullable `sections[].heading` with `heading_inferred`, per-section `voice` and `frame` overrides, `points[].attributed_to`, and `examples[].transcript`.
- **Formal & technical extensions:** Added optional `formal_results` (`F1..`), `symbols`, `artifacts` (code/SQL/API/simulation/pseudocode/diagram/rubric/checklist), `tables`, `timelines`, `open_problems` (`O1..`), and `procedures`.
- **Epistemic & editorial nuance:** Relaxed `claims[].id` to `^(?:C|U)\d+$` with `ledgered`, `inner_frame_status`, `evidence_kind`, and `attributed_to`; added `falsifiers[].outcome_status` and `evidence`; added `points[].epistemic_layer`; added `classification.secondary_types`, `audience`, `framing_device`, and `guide`/`manifesto` piece types; added `ai-author`/`prompter` author roles; added `mixed`/`partially_conceded` counterpoint resolutions and `self_retraction` counterpoint kind.
- **Structured cross-references:** `cross_references` arrays now accept either plain strings or `{ slug, label, relation, section_ref, linked_ids }` objects.
- **Hierarchy in `sections[]`:** Added optional `parent_index` for nested level-3 subsections.
