# Argument Analysis: Expanse: A Workbench for Sculpting Backronyms

*Design document — product, interaction, data, algorithms, and system shape*

> Companion epistemic audit for [Expanse: A Workbench for Sculpting Backronyms](../essay.md) · 17 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `derived` | 5 | 29% | Formal |
| `interpretation` | 3 | 18% | Analytical |
| `estimate` | 3 | 18% | Empirical |
| `needs-source` | 2 | 12% | Editorial |
| `hypothesis` | 2 | 12% | Speculative |
| `secondhand` | 1 | 6% | Empirical |
| `fact` | 1 | 6% | Empirical |

---

## Thesis

**Central Claim (`normative`):** Backronym generation is better architected as human-in-the-loop semantic culling over an exhaustive, offline-first lexical state space followed by deterministic combinatorial search—using an optional LLM strictly as a validated compositional guest—than as opaque end-to-end LLM prompting.

### Qualifiers & Scope

- Targets a modern offline-capable web PWA with no implementation code specified yet.
- Explicitly concedes that the core bet—that full-column culling outperforms ranked suggestion lists—is untested and requires empirical A/B studies.
- Concedes that in a 50,000-word column where users inspect 300-500 items, ranking acts as de facto membership despite formal exhaustiveness.

### Underlying Assumptions

- LLMs excel at compositional search over bounded shortlists but suffer from mode collapse and poor lexical recall over rare/constrained words.
- 128-d int8 quantized letter-sharded embeddings plus compact global guide and bigram-PMI artifacts fit within a ~20 MB per-project PWA budget.
- Users naming confidential or high-stakes projects value offline privacy, zero-latency re-ranking (<20 ms), and transparent score provenance.

---

## Limits

> The design document is unusually candid about its own empirical risks—explicitly stating that its central culling thesis is untested—but relies on unbenchmarked storage/latency projections, hand-set scoring weights, and a slot-model assumption that excludes non-contiguous or reordered acronym patterns.

First, as Section 13 explicitly concedes, the product's core HCI bet—that culling full 30k-50k word columns beats selecting from a ranked suggestion list—is an untested hypothesis. Even with pass markers, context strips, and a serendipity row, users may experience severe culling fatigue before collapsing a 10^19 space, or rely almost entirely on the top few hundred ranks where embedding bias dictates exposure.

Second, all performance targets (<20 ms re-rank, <5 ms expected, ~20 MB working set, <3 s beam search over 10^7 space) and scoring defaults (α/β/γ/δ and ω₁..ω₅ in Φ(x)) are pre-implementation projections rather than measured benchmarks. Similarly, the bigram-PMI artifact (~4.5 MB for 2.5M lemma bigrams) may have sparse coverage on domain-specific technical compounds, falling back frequently to coarse POS-transition priors.

Third, the slot-per-letter model (even with spanning collocations) cannot represent backronyms that skip letters, reorder letters, or split multiple letters inside a single word, and licensing constraints on open corpora/embeddings remain unverified against specific legal texts.

### Rival Accounts

- A two-stage LLM workflow (LLM brainstorming diverse candidate words per slot followed by constrained LLM composition) might match or exceed manual column culling in next-day user satisfaction at a fraction of the cognitive effort.
- Interactive ranked suggestion lists with lock-and-regenerate controls may capture most of the creative control users actually want without requiring 100+ manual star/hide judgments.
- Server-side or local small-LLM beam decoding constrained by a trie of valid words could enforce lexical constraints without maintaining custom 20 MB binary shard pipelines.

### Falsifiers

- The Workflow A/B study in Section 13 showing that a ranked suggestion list ties or beats full-column culling on blind next-day satisfaction.
- The Attention study showing deep-ranked words spliced into the visible window are starred at a meaningful fraction of top-ranked acceptance rates, proving the ranking hides viable candidates.
- A blind preference comparison showing an LLM consistently beats Φ(x)'s top 10 expansions on whole-phrase coherence from the same shortlist.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Existing acronym tools do not combine persistent exhaustive per-slot vocabularies, ± guide poles, ordering-only ranking, four-state curation, explicit Cartesian space meters, and fully offline local execution. | secondhand; Feature comparison of OneLook, Datamuse, MiniWebtool, NameAcronym, Webuify, and Musely without dated test logs | Product landscape survey in Section 2. | Audit current feature sets of OneLook, Datamuse, MiniWebtool, NameAcronym, Webuify, and Musely. |
| C2 | Because users realistically inspect only the top 300-500 ranks of a 50,000-word column, ranking acts as de facto membership and shapes which words get starred. | interpretation | Human-attention constraint applied to ranked retrieval lists. | Measure user scroll depth and rank-at-star distributions during Phase 0 user testing. |
| C3 | A single binary 'offensive' flag produces both missed harms and Scunthorpe-style false positives on legitimate technical or reclaimed vocabulary, justifying a two-tier safety taxonomy. | interpretation | Failure-mode analysis of binary profanity filters on words like 'execution' or 'master/slave'. | Test binary word blocklists against technical and general-English lexicons to measure false-positive rates. |
| C4 | Frequency lists derived from SUBTLEX and COCA are non-commercial or proprietary and cannot be redistributed in a client-side PWA bundle, whereas FastText and Kaikki Wiktionary extracts are CC-BY-SA. | needs-source; Dataset license terms stated without citations | Supply-chain licensing summary for redistributable PWA shards. | Verify official license terms for SUBTLEX, COCA, FastText, Kaikki, Dolma, and FineWeb. |
| C5 | Common letters (S, C, P) have 30,000-60,000 entries including inflections and atoms, while the Y slot has about 8,400 entries. | estimate | Approximate English lexicon size estimates prior to running the build pipeline. | Run the Phase 0/1 lexicon build pipeline and inspect reported per-letter counts. |
| C6 | Inside a single-letter column, character n-gram subwords cause orthographic contamination, so in-vocabulary vectors must strip or heavily down-weight subwords. | hypothesis | Deduction from FastText subword averaging when all words share opening characters. | Evaluate within-letter semantic ranking precision with and without prefix subwords. |
| C7 | Removing the top two or three principal components ('All-but-the-Top') before quantization mitigates frequency hubs and corpus biases better than plain PCA. | needs-source; References 'All-but-the-Top' method without citing Mu & Viswanath | Known embedding post-processing technique. | Verify Mu & Viswanath (2018) and test isotropy/hubness before and after PC removal on the lexicon. |
| C8 | 250k 128-d int8 vectors take ~32 MB total (5-9 MB per 6-letter project), plus ~6 MB for the global guide index and ~4.5 MB for the bigram-PMI artifact (~20 MB working set). | estimate | Projected byte-size arithmetic for quantized arrays and compact hash/XOR filters. | Measure actual shard and global artifact sizes after building the Phase 0/1 data pipeline. |
| C9 | Scoring a 50k-entry slot against guides using int8 SIMD dot products in a WebAssembly worker with Welford z-normalization takes ~5 ms (under the 20 ms budget). | estimate | Projected compute cost (~50k × 128 × \|G\| multiply-adds) in WASM SIMD. | Benchmark the implemented WASM ranking worker on desktop and mobile browsers. |
| C10 | Per-slot z-normalization is required because raw cosine distributions vary by letter, so unnormalized scores would weight terms inconsistently across columns. | derived | Statistical property of comparing cosine similarity distributions across differently sized and tailed letter sets. | Compare mean and standard deviation of raw guide cosines across rare (Y, Z) vs. common (S, M) slots. |
| C11 | Maintaining running vector sums for starred and hidden sets makes Rocchio relevance feedback a constant-cost update per curation action. | derived | Linearity of vector sums allows O(d) incremental updates without rescanning. | Verify constant-time update complexity in the ranking worker implementation. |
| C12 | Judging ~110 words in the MAYHEM example collapses the Cartesian search space from ~6.4×10^19 (at 2,000 words/slot) to 4,640,328 expansions (~13 orders of magnitude). | derived | Direct multiplication: 14 × 31 × 18 × 1 × 22 × 27 = 4,640,328 vs. 2000^6 = 6.4×10^19. | Verify arithmetic: 14×31×18×1×22×27 = 4,640,328. |
| C13 | Expanding the most-constrained slot first is incompatible with Φ(x) because bigram-PMI adjacency and POS-automaton transitions require neighboring words to exist. | derived | Dependency structure of Markovian adjacency and left-to-right FSA transitions. | Verify that bigram PMI and FSA state transitions depend on adjacent slot assignments. |
| C14 | A backward dynamic-programming (Viterbi) pass over Markovian terms provides an admissible bound for A* / branch-and-bound top-K search. | derived | Exact DP over additive Markovian terms yields an upper bound on achievable completion score. | Verify admissibility of the backward Viterbi bound against the Markovian subset of Φ(x) (noting non-Markovian terms are rescored on top-2,000 paths). |
| C15 | Relying solely on Tinder-style swipe gestures for mobile culling causes thumb strain and violates WCAG 2.1 SC 2.5.1 (Pointer Gestures). | fact | WCAG 2.1 SC 2.5.1 requires single-pointer tap/click alternatives for path-based gestures. | Verify W3C WCAG 2.1 Success Criterion 2.5.1. |
| C16 | Using the public Datamuse API for Phase 0 violates the exhaustiveness invariant (capping at ~1,000 words), adds 100-300 ms latency, forbids offline caching, and leaks project codenames. | interpretation | Architectural evaluation of Datamuse API limits and terms against Expanse's core invariants. | Verify Datamuse API result caps, typical latency, and terms of service. |
| C17 | Culling full columns outperforms picking from a ranked suggestion list on blind next-day satisfaction with the final backronym. | hypothesis | Core untested product thesis of the design document. | Execute the three-arm Workflow A/B study defined in Section 13. |
