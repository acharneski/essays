# Essay Ingest Schema Parsing Guide

Field-by-field guidance for populating `articles/<slug>/essay.json` from
`articles/<slug>/extracted.txt` in compliance with
`schema/essay-ingest.schema.json`.

## 1. Epistemic Status Mapping (`STYLE_GUIDE.md` Table 4)

Use only these 14 canonical values for `epistemic_status` and `claims[].status`:

| Status | When to Use |
| :--- | :--- |
| `fact` | Documented in verifiable sources or historical record |
| `estimate` | Quantitative figure with stated method or range |
| `secondhand` | Reported via another party without direct verification |
| `interpretation` | A structural reading or synthesis of documented facts |
| `contested` | Qualified sources disagree; multiple positions exist |
| `hypothesis` | Testable prediction not yet adequately tested |
| `conjecture` | Not currently testable or speculative metaphysics |
| `guess` | Author's bet with thin support |
| `derived` | Follows formally/logically from stated premises |
| `definition` | Stipulated meaning of a term for the piece |
| `model` | Analogy, lens, or idealization (not claimed as literal) |
| `normative` | Prescriptive claim about what ought to be valued or done |
| `in-world` | True only inside a fictional or persona frame |
| `needs-source` | Factual claim lacking a citation |

## 2. Toulmin / AIF Mapping Rules

- **`thesis`:** Capture the essay's organizing claim in 1–2 plain sentences.
  Put scope conditions ("within institutional settings", "assuming finite
  bandwidth") in `qualifiers` and unargued starting premises in
  `underlying_assumptions`.
- **`points` (`P1`, `P2`, ...):**
  - `sub_thesis`: major branch claim supporting `THESIS`
  - `premise`: factual or conceptual starting point
  - `warrant`: bridge principle explaining *why* a premise supports a claim
  - `mechanism`: causal or structural process ("reinforcement loops", "selection pressure")
  - `inference`: conclusion drawn from prior points
  - `definition`: conceptual distinction doing load-bearing work
  - `prescription`: normative recommendation
- **`counterpoints` (`K1`, `K2`, ...):**
  - `rebuttal`: directly argues against `THESIS` or a `P*`
  - `undercutter`: attacks the *warrant* or analogy linking evidence to claim
  - `rival_account`: alternative explanation of the same phenomena
  - `limit`: boundary condition acknowledged by the author (`## Limits`)
  - `concession`: objection the author grants as valid
  - `falsifier`: condition under which the argument would fail
- **`examples` (`E1`, `E2`, ...):**
  - Always record `limitations` when the essay explicitly marks where an
    analogy stops applying ("Lens, not doctrine").
- **`argument_graph`:** Keep edges crisp and high-signal (typically 5–25 edges
  connecting `THESIS`, `P*`, `K*`, `E*`, and `C*`). Every `from` and `to` must
  reference `THESIS` or a declared ID in `points`, `counterpoints`, `examples`,
  or `claims`.

## 3. Handling Non-Argumentative, Technical & Hybrid Works (v1.1.0)

- **Fiction, poems & dialogues:** `thesis` may be `null` and `points`/`counterpoints` may be `[]`. Populate `narrative` (`setting`, `pov`, `characters`, `themes`, `motifs`, `plot_beats`). For unheaded scene breaks, set `sections[].heading: null` or `heading_inferred: true`.
- **Technical & mathematical papers:** Populate `formal_results` (`F1..`), `symbols`, `artifacts` (code/SQL/API/simulation/diagram), `tables`, and `open_problems` (`O1..`). Use `claims[].evidence_kind` (`measured` vs `projected` vs `illustrative`) when numbers are design-doc estimates.
- **Guides & diagnostic essays:** Use `classification.type: "guide"` (or `secondary_types`), `classification.audience`, and `procedures` for ordered workflows/checklists.
- **Unnumbered inline epistemic tags:** Use `claims[].id` with `U1`, `U2`, ... and `ledgered: false` (reserving `C1`, `C2`, ... for explicit Claim Ledger rows).
- **Persona replies:** Use `claims[].inner_frame_status` alongside `status: "in-world"` when the persona distinguishes hard vs. soft claims inside its own frame.
- **Always note in `schema_feedback`** if any remaining structure still lacked a clean home.

## 4. Reporting Schema Deficiencies Well

Good deficiency entries are **specific and actionable**, e.g.:

```json
{
  "category": "missing_field",
  "field_path": "$.sections[]",
  "description": "Essay embeds a chronological timeline with dated entries; sections[] has no structured timeline field.",
  "evidence_in_text": "1856 — ... / 1882 — ... timeline in Part Three",
  "proposed_change": "Add optional top-level 'timelines' array of { year, event, section_ref } matching STYLE_GUIDE.md §8.2.",
  "severity": "medium"
}
```
