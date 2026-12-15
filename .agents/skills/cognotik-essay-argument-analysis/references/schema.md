# Argument Analysis Module Schema & Conventions

This reference defines the standardized `argument-analysis` module format for Cognotik Essays (`articles/<slug>/argument-analysis/`), the epistemic status taxonomy, the extraction/cleanup rules for legacy essays, and the analytical rubric for authoring fresh analyses.

---

## 1. Standard Module Layout

Every essay's argument analysis lives in its own module directory alongside the article:

```text
articles/<slug>/
├── essay.md                         # Clean essay prose (no inline [status:Cn] tags, no Limits/Claim Ledger appendix)
├── extracted.txt                    # Plain-text extraction
├── essay.json                       # Ingest manifest
└── argument-analysis/
    ├── argument-analysis.json       # Canonical structured data (schema_version "1.0.0")
    ├── argument-analysis.md         # Human-readable Markdown report (Thesis, Limits, Claim Ledger, References)
    └── index.html                   # Self-contained interactive HTML viewer
```

---

## 2. Epistemic Status Taxonomy

Statuses follow `STYLE_GUIDE.md` §6 (Table 4) verbatim:

| Status | Meaning | Category |
| :--- | :--- | :--- |
| `fact` | Documented in sources the reader can check; cite them | Empirical |
| `estimate` | A quantity with its method or range stated or cited | Empirical |
| `secondhand` | Reported by another party; the author has not checked it | Empirical |
| `interpretation` | A reading of documented facts; the reading itself is not documented | Analytical |
| `contested` | Qualified sources disagree; name at least two positions | Analytical |
| `hypothesis` | Testable and not yet adequately tested | Speculative |
| `conjecture` | Not currently testable, or no evidence either way | Speculative |
| `guess` | The author's bet, with thin support | Speculative |
| `derived` | Follows from premises stated in the piece (proof, calculation) | Formal |
| `definition` | A stipulated meaning of a term for this piece | Formal |
| `model` | An analogy or idealization used as a lens, not claimed as literal | Formal |
| `normative` | A claim about what ought to be done, valued, or preferred | Prescriptive |
| `in-world` | True only inside the fictional or persona frame | Frame |
| `needs-source` | Editorial placeholder; blocks publication until sourced | Editorial |

### Consistency Invariants

1. Every claim `id` must be unique and follow `C<number>` (`C1`, `C2`, ...) in order of first appearance.
2. Every claim `status` must be one of the 14 canonical status words above (lowercase, without brackets).
3. Optional status qualifiers (e.g., `strong form`, `untested here`, `analogy used as a lens`, `not referenced inline`) live in `status_note` (never concatenated into `status`).
4. When extracting from an essay, never upgrade an inline status in the ledger (e.g., an inline `[guess:C7]` must remain `status: "guess"`).
5. `claim` must be a single self-contained sentence.

---

## 3. `argument-analysis.json` Schema (`v1.0.0`)

```json
{
  "schema_version": "1.0.0",
  "slug": "the-ego-manifesto",
  "title": "The Ego Manifesto",
  "subtitle": "A Deconstruction of the Self as Political Artifact",
  "source": {
    "essay_path": "../essay.md",
    "mode": "extracted",
    "generated_at": "2026-12-18T16:30:00Z"
  },
  "thesis": {
    "statement": "One-sentence statement of the essay's central thesis.",
    "epistemic_status": "interpretation",
    "qualifiers": [
      "Explicit scope limits or concessions made by the essay."
    ],
    "underlying_assumptions": [
      "Load-bearing premises the argument depends on."
    ]
  },
  "limits": {
    "summary": "Optional 1-2 sentence overview of the argument's primary vulnerabilities.",
    "paragraphs": [
      "Full prose paragraphs from ## Limits (or newly authored critical limits)."
    ],
    "rival_accounts": [
      "Alternative explanations that fit the same evidence."
    ],
    "falsifiers": [
      "Specific observations or evidence that would weaken or refute the thesis."
    ]
  },
  "claims": [
    {
      "id": "C1",
      "claim": "Self-contained claim sentence.",
      "status": "interpretation",
      "status_note": "optional qualifier",
      "basis": "Source, derivation, or reason",
      "check": "How a third party could confirm or refute it",
      "section": "Introduction",
      "quote": "Clean excerpt from the essay where this claim appears.",
      "inline_occurrences": 1
    }
  ],
  "unnumbered_tags": [
    {
      "status": "normative",
      "section": "VIII. Choose Your Errors",
      "quote": "Clean excerpt where an unnumbered [normative] tag appeared."
    }
  ],
  "references": [
    {
      "key": "weaver1986",
      "citation": "Weaver, R. Kent. *The Politics of Blame Avoidance*. Journal of Public Policy, 1986."
    }
  ],
  "stats": {
    "total_claims": 52,
    "by_status": {
      "interpretation": 24,
      "model": 8
    },
    "needs_source_count": 5,
    "unnumbered_tag_count": 0
  }
}
```

### Field Notes

- **Required top-level fields:** `schema_version` (`"1.0.0"`), `slug`, `title`, `source`, `limits`, `claims`, `stats`.
- **Optional top-level fields:** `subtitle`, `thesis`, `unnumbered_tags`, `references`.
- **`source.mode`:** `"extracted"` (migrated from an existing embedded appendix) or `"authored"` (freshly analyzed from a clean essay).
- **`claims[].section` & `claims[].quote`:** Anchor each claim back to the clean essay prose without polluting the essay with bracketed tags.
- **`stats`:** Computed deterministically by `build-argument-analysis.mjs` and verified during `validate`.

---

## 4. Extraction & Article Cleanup Rules (Mode A)

When migrating an existing essay that has an embedded argument analysis appendix:

1. **Extract before modifying:**
   - Parse YAML front matter (`title`, `subtitle`, `slug`, `ledger`, `voice`).
   - Scan body lines (skipping YAML front matter, fenced code blocks `` ``` `` / `~~~`, and inline backticks `` `...` ``) to locate every inline tag `[(<status>)(:C\d+)?]`. Record each tag's section heading and cleaned sentence/excerpt.
   - Extract the full `## Limits` section (if present) into `limits.paragraphs`.
   - Extract the `## Claim Ledger` 5-column Markdown pipe table (`ID | Claim | Status | Basis | Check`) into `claims[]`, joining each `Cn` row with its inline `section`, `quote`, and `inline_occurrences`.
   - Capture any unnumbered inline tags (e.g. `[normative]` without `:Cn`) in `unnumbered_tags[]` so no epistemic annotations are lost.
   - Resolve any `[@key]` citations appearing in `limits` or `claims` against the essay's `## References` section into `references[]`.
   - If `articles/<slug>/essay.json` exists and contains `thesis`, copy `thesis` into `argument-analysis.json` automatically (unless already provided).

2. **Clean `essay.md` without altering the author's prose:**
   - Remove inline epistemic tags (`[fact:C1]`, `[interpretation]`, etc.) and the single space preceding them, without disturbing punctuation, quotes, code blocks, or backtick-escaped literal examples.
   - Remove the `> Reader note:` line if it only announces inline claim tags / the claim ledger. If it is a persona reader note (`Written in a persona. In-frame claims are tagged...`), preserve `> Reader note: Written in a persona.` and strip only the claim-tagging/ledger sentences.
   - Remove the `## Limits` section and the `## Claim Ledger` section, along with any immediately preceding `---` horizontal rule that only separated the body from those sections.
   - Update YAML front matter `ledger: required` (or `optional`) to `ledger: external`.
   - Preserve `## References`, `## Appendix A: ...` (Symbol Tables, Proofs, Glossaries), `## Changelog`, and all body prose intact.
   - Normalize trailing whitespace and ensure a single trailing newline.

---

## 5. Fresh Analysis Rubric (Mode B)

When performing an argument analysis on a new or clean article that does not yet have an embedded appendix:

1. **Read the entire essay** (`essay.md`, plus `essay.json` if available).
2. **Formulate `thesis`:** State the central claim in one clear sentence, assign its `epistemic_status`, list explicit `qualifiers` (scope boundaries, concessions), and list 2–5 `underlying_assumptions`.
3. **Audit claims (`claims[]`):**
   - Extract every load-bearing claim in reading order (`C1`, `C2`, ...) — typically 15–55 claims depending on essay length.
   - Cover empirical assertions (`fact`, `estimate`, `secondhand`, `needs-source`), structural/analytical readings (`interpretation`, `contested`, `model`, `definition`), testable or untestable leaps (`hypothesis`, `conjecture`, `guess`), formal steps (`derived`), and prescriptions (`normative`).
   - For each claim, populate `section` (exact `##` heading), `quote` (short verbatim anchor from the essay), `basis`, and a concrete `check` (how an independent reader could verify or falsify it).
   - Never inflate certainty: if a factual claim lacks a citation in the essay, mark it `needs-source` or `secondhand` rather than `fact`.
4. **Write `limits` ("Where This Could Be Wrong"):**
   - Write 2–4 candid prose paragraphs in `limits.paragraphs` identifying the weakest links, overstatements, selection bias, and scope boundaries.
   - Populate `limits.rival_accounts` (2–4 competing explanations for the same evidence) and `limits.falsifiers` (2–4 concrete observations that would count against the thesis).
5. **Validate and render** using `build-argument-analysis.mjs validate` and `build-argument-analysis.mjs render`.
