# Argument Analysis: DataCalculator: Design

*A typed, relational, reactive workbook with forms and grids as views*

> Companion epistemic audit for [DataCalculator: Design](../essay.md) · 16 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `derived` | 6 | 38% | Formal |
| `normative` | 3 | 19% | Prescriptive |
| `interpretation` | 2 | 13% | Analytical |
| `hypothesis` | 2 | 13% | Speculative |
| `definition` | 1 | 6% | Formal |
| `estimate` | 1 | 6% | Empirical |
| `needs-source` | 1 | 6% | Editorial |

---

## Thesis

**Central Claim (`normative`):** Separating spreadsheet computation from 2D grid coordinates into a typed, relational, pure-expression workbook model—with HTML forms, grids, and a minimal fixed view vocabulary as projections—yields an embeddable, zero-trust runtime that prevents silent spreadsheet bugs and serves as a high-leverage target for AI-assisted authoring.

### Qualifiers & Scope

- Presented as a v1 design specification; actual implementation benchmarks, A1 migration accuracy, and adoption remain to be built and measured.
- Restricts v1 to directional evaluation (inputs -> formulas -> outputs) and linear multiplicative units, deferring relational solving, affine/logarithmic units, and CRDT collaboration to later versions.
- Keeps A1 spreadsheet migration outside the runtime via an external LLM-assisted conversion tool rather than supporting a hybrid A1 compatibility mode.

### Underlying Assumptions

- Most interactive web calculators and micro-apps are pure deterministic functions y = f(x) better expressed declaratively than as imperative React/JS apps.
- Language models and human authors reason more reliably over semantic names, typed schemas, and relational collections than over spatial A1 cell coordinates.
- A neutered, non-evaled JavaScript-syntax subset with gas metering and whitelisted DOM bindings can safely execute untrusted or AI-generated workbooks without an iframe.

---

## Limits

> This is an unimplemented design specification whose performance targets, security guarantees, A1 migration reliability, and fixed-vocabulary sufficiency are projected rather than empirically tested.

Because DataCalculator is presented as a design specification without a benchmarked implementation, its performance claim—sub-frame recalculation on workbooks with thousands of rows—and its zero-trust claim—iframe-free execution of untrusted workbooks—are architectural projections rather than battle-tested results. Bytecode interpreters, hash-indexed reverse relations, and null-prototype sandboxes routinely expose subtle edge cases under adversarial inputs.

Second, the hard boundary against A1 compatibility inside the runtime (Section 7.8) and against growing the fixed three-element view vocabulary (`form`, `table`, `value`, Section 9.5) creates a real adoption risk. Real-world spreadsheets rely heavily on irregular horizontal financial time series and spatial layout cues; if the external LLM-assisted migration tool struggles on messy workbooks or if Markdown/chat users repeatedly demand richer layout primitives, pressure to compromise those boundaries will be intense.

Finally, the claim that AI agents author DataCalculator workbooks far more reliably than React micro-apps (Section 13.1) is a plausible hypothesis that depends on models actually respecting DataCalculator's strict schema syntax, unit annotations, and predicate disambiguation rules without frequent compile-repair loops.

### Rival Accounts

- Reactive UI frameworks with LLM codegen: Modern frontier models already generate self-contained React/HTML+JS micro-apps reliably and can run them inside standard sandboxed iframes without inventing a new workbook DSL.
- Grid-first relational spreadsheets (Airtable/Coda/Observable): Existing tools already combine typed tables, reactive formulas, and views; a new embeddable runtime may struggle to justify ecosystem switching costs.
- Spatial-coordinate expressiveness: Ad-hoc 2D spreadsheet grids persist precisely because users frequently need irregular layouts, mixed-type scratchpads, and horizontal time series before they know what their schema is.

### Falsifiers

- The flat-instruction interpreter fails to achieve sub-16ms incremental recalculation on realistic multi-sheet workbooks of several thousand rows.
- An external LLM-assisted A1 migration tool fails to convert a majority of real-world financial/operational spreadsheets cleanly without manual schema rewrites.
- Security auditing of the expression lexer, bytecode VM, or DOM binding layer uncovers host-escape or XSS vectors requiring iframe isolation anyway.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Traditional spreadsheets merge six separate concerns into one surface: data model, UI layout, coordinate/addressing system, formula language, computation graph, and persistence. | interpretation | Architectural decomposition of classic grid spreadsheets. | Compare against spreadsheet-engineering literature on how A1 grids conflate presentation, schema, and formula addressing. |
| C2 | DataCalculator's five-layer architecture enforces downward-only dependencies (Model <- Language <- Engine <- Views <- Hosts), keeping the model and engine completely independent of HTML and the DOM. | definition | Declared architectural layering in Section 4. | Verify module import graph in any implementation to confirm zero upward dependencies. |
| C3 | Identity-based row references (`ref Sheet`) prevent sort-misalignment corruption and surface deleted targets as typed `NotFound` errors rather than silent data loss. | derived | Relational key/ID semantics vs. positional cell references. | Test row deletion and grid sorting behavior in the runtime. |
| C4 | Preserving unparseable draft values (like 'TBD') as typed `InvalidInput` error values retains user work while keeping the column strictly typed. | normative | Design rule for handling messy imported or draft data without aborting imports or losing type safety. | Verify error propagation and UI flagging for `InvalidInput` cells. |
| C5 | Exact scaled-integer `decimal(p, s)` money arithmetic, linear dimensional analysis, and identity-based references eliminate floating-point drift, unit-mismatch errors, and VLOOKUP misalignment. | derived | Static type-checking and scaled-integer arithmetic properties. | Verify type-checker rejection of `km + hour` and exactness of `0.1 + 0.2` under `decimal`. |
| C6 | Rejecting `__proto__`, `prototype`, and `constructor` at the lexer level and forbidding loops, mutation, globals, and `eval` makes every expression pure, terminating, and safe. | derived | Static language restriction + gas-metered bytecode execution. | Audit the lexer, parser, and bytecode VM against prototype-pollution and infinite-loop test cases. |
| C7 | Making colliding bare names inside filter predicates (`Sheet[pred]`) a compile error rather than guessing between `it` and `this` prevents silent scope-resolution bugs. | normative | Language-design rule for unambiguous predicate scoping. | Confirm compiler rejects ambiguous bare names when both outer and candidate sheets share a column name. |
| C8 | Keeping A1 coordinate support outside the runtime in an external LLM-assisted migration tool avoids unmaintainable hybrid workbooks. | normative | Architectural boundary against runtime A1 compatibility mode. | Evaluate real-world spreadsheet migration success rates using the external converter. |
| C9 | Maintaining incremental hash indexes (`Map<RowId, Set<RowId>>`) for equality predicates on `ref` and `key` columns turns O(N × M) reverse-relation scans into constant-time lookups per row. | derived | Standard hash-join / reverse-index algorithmic complexity. | Benchmark indexed vs. unindexed reverse-relation evaluation on multi-thousand-row sheets. |
| C10 | Counting deterministic instruction steps (gas metering) rather than wall-clock time ensures hostile or runaway workbooks halt at the exact same point on every machine. | derived | Deterministic VM step-budgeting. | Verify identical halt points across different hardware/browsers for gas-exhausting workbooks. |
| C11 | v1 targets workbooks with thousands of rows across a handful of sheets, recalculating in well under a frame for typical edits. | estimate | Projected engineering performance target based on flat bytecode compilation and hash indexes. | Run frame-time benchmarks on a 5,000-row multi-sheet workbook once implemented. |
| C12 | The fixed view vocabulary (`form`, `table`, `value`) uses far fewer tokens than HTML for AI agents and eliminates template-injection/XSS surfaces in untrusted documents. | interpretation | Token-efficiency and AST-based trusted-template rendering analysis. | Compare token counts and XSS audit results between fixed view declarations and raw HTML templates. |
| C13 | A workbook from an untrusted source is safe to evaluate without an iframe because of language restrictions, null-prototype records, bytecode interpretation, gas metering, whitelisted DOM writes, and escaped projections. | hypothesis | Six-layer defense-in-depth security model; requires adversarial security audit once implemented. | Conduct independent penetration testing against the lexer, VM, DOM binder, and projection escapers. |
| C14 | Refusing to encode 'formulas are always acyclic' into the storage format allows v1 to stay directional while keeping the same document format ready for a future relational solver. | derived | Separation of v1 evaluator constraints from persistent document schema. | Verify that cyclic `constraint`/`variable`/`goal` documents parse and validate cleanly in v1. |
| C15 | AI-assisted authoring may be DataCalculator's highest-leverage use because semantic names match how LLMs represent problems, pure execution needs no iframe, and `wb.diagnostics` acts as a fast compiler reward signal. | hypothesis | Architectural fit argument for LLM tool-calling loops. | Benchmark LLM task-completion rates and defect rates authoring DataCalculator blocks vs. React micro-apps. |
| C16 | An independent six-perspective review found the reactive relational model sound with ~0.91 agreement against a 0.70 threshold. | needs-source | Reported internal design-review score without linked review artifacts in the document. | Inspect the six-perspective review reports and agreement scoring. |
