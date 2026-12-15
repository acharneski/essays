# Argument Analysis: Show Me the Work

*The Structure of Epistemic Revolutions After the Collapse of the Cost of Thinking*

> Companion epistemic audit for [Show Me the Work](../essay.md) · 20 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `interpretation` | 9 | 45% | Analytical |
| `hypothesis` | 4 | 20% | Speculative |
| `fact` | 3 | 15% | Empirical |
| `normative` | 2 | 10% | Prescriptive |
| `estimate` | 1 | 5% | Empirical |
| `model` | 1 | 5% | Formal |

---

## Thesis

**Central Claim (`interpretation`):** By collapsing the cost of turning ideas into inspectable artifacts, foundation models shift intellectual selection from pre-construction gatekeeping to post-construction evaluation, turning the crisis of knowledge institutions into an economics of paradigm formation where scarce expert attention, orthogonal verification, and human agency must be deliberately protected.

### Qualifiers & Scope

- Cheap cognition does not make humans more correct; knowledge gains depend on preserving criticism, falsification, provenance, and human agency.
- Domains without deterministic mechanical referees (such as wet-lab biology, clinical medicine, and the humanities) experience this shift more unevenly than software and formal mathematics.
- Whole-state software construction claims are offered as practitioner observations rather than controlled experiments.

### Underlying Assumptions

- The historical stability of Kuhnian normal science was partly enforced by the high economic cost of building alternative frameworks.
- Authority proxies (credentials, journal prestige, peer review) evolved as lossy compression schemes for scarce evaluation bandwidth.
- Human verification and assimilation bandwidth remain expensive even when artifact generation becomes nearly free.

---

## Limits

> The essay's core engineering and institutional proposals—whole-state context workflows, proof-of-work criticism gates, and non-compiler 'git for belief'—are unbenchmarked against controlled alternatives and face severe attention-attack risks in fields lacking deterministic referees.

Although the essay explicitly demands 'show me the work'—artifacts, benchmarks, and falsification protocols—its own central case study (the whole-state large-context workflow in Section 7) is presented as an unmeasured practitioner observation without controlled comparisons or linked repositories. Similarly, the proposed 'proof-of-work criticism' gate and non-compiler legal-history workflow are architectural sketches rather than tested institutional mechanisms.

In non-software domains, the attention bottleneck is even sharper than Section 11.4 acknowledges. Even with a pre-published coding scheme and mechanical quotation checks, an adversarial flood of plausible, well-cited, AI-generated 'forks' in medicine, law, or economics can still exhaust human reviewers because the hardest part—evaluating whether an interpretive coding scheme is gerrymandered or whether an empirical confound was missed—remains slow, high-expertise human labor.

Finally, the essay's economic reading of Kuhn partly conflates paradigm stability with execution cost. As Section 15 concedes ('This is Popper, not Kuhn'), cheap instantiation accelerates conjecture and refutation inside a shared paradigm far more easily than it resolves genuine incommensurability across competing ontologies, where partisans disagree on what counts as a valid benchmark in the first place.

### Rival Accounts

- Institutional inertia in science and academia may be driven primarily by career incentives, funding concentration, and social status games rather than execution costs, meaning cheaper prototyping alone will not dismantle gatekeeping.
- In software engineering, specialized multi-agent decomposition with strict interface contracts may outperform monolithic whole-state context passes as codebases grow beyond 150k tokens or require parallel team workflows.
- Anarchic or decentralized 'artifact-first' repositories may suffer from fragmentation and epistemic balkanization without strong editorial curation, making traditional peer-reviewed journals more valuable, not less, as trust filters.

### Falsifiers

- Controlled experiments comparing whole-state large-context passes against decomposed multi-agent workflows show multi-agent architectures achieve lower defect rates and lower total cost across standard project sizes.
- Fields adopting permissionless AI-assisted artifact generation experience collapsing signal-to-noise ratios even with proof-of-work criticism gates, forcing a return to upstream status rationing.
- Junior engineers and researchers trained primarily via whole-state AI generation develop equivalent fault-diagnosis and objective-setting judgment to those trained in high-friction manual sandboxes.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Kuhn's account of scientific revolutions treated the material costs of experimentation, writing, and review as stable background. | interpretation | Reading of Kuhn's Structure of Scientific Revolutions (1962) in Sections 1-2. | Review Kuhn (1962) for explicit discussion of economic/material constraints. |
| C2 | The historical stability of normal science was partly an economic equilibrium caused by the high cost of rebuilding alternative frameworks. | interpretation | Economic complement to Kuhn's sociological/psychological explanation in Section 2. | Test against historical episodes where cheaper instruments/methods accelerated paradigm challenges. |
| C3 | Foundation models enlarge the set of affordable first attempts, shifting selection from before construction to after construction. | interpretation | Cost-collapse analysis of prototypes, drafts, and formal translations in Section 3. | Measure cost and time to first working prototype across pre- and post-LLM workflows. |
| C4 | Credentials, journal prestige, and peer review evolved as lossy compression schemes to ration scarce evaluation attention. | interpretation | Information-economic interpretation of academic signaling in Section 4. | Compare against economics of science literature on signaling and peer review. |
| C5 | Evaluation expertise (finding flaws) and gatekeeping authority (rationing permission to build) are conceptually distinct and only fused under scarcity. | interpretation | Conceptual separation in Section 4. | Examine institutional designs that separate review from publication/construction permission (e.g., arXiv, FOSS). |
| C6 | Open-source software already separates permissionless artifact construction from rigorous downstream evaluation. | fact | Observed structure of FOSS repositories, forks, and maintainer review in Section 5. | Verify against standard FOSS governance and pull-request workflows. |
| C7 | Both treating foundation models as infallible oracles and dismissing them as mere stochastic parrots commit the same error of judging artifacts by provenance rather than inspection. | interpretation | Symmetrical critique in Section 6. | Evaluate against epistemic norms of genetic fallacy vs. reliability-based discounting. |
| C8 | Modern models have an effective reasoning context of roughly 50,000 to 150,000 tokens, which holds an entire young or medium codebase. | estimate | Practitioner estimate of effective (vs. advertised) context windows in Section 7.2. | Test long-context needle/reasoning benchmarks (e.g., RULER, repo-level tasks) at 50k-150k tokens. |
| C9 | Whole-state passes over a repository and roadmap avoid semantic-replication and coordination taxes paid by decomposed multi-agent architectures. | hypothesis | Practitioner observation and distributed-systems analogy in Sections 7.1-7.2, explicitly flagged as untested. | Run controlled A/B benchmarks comparing whole-state vs. multi-agent coding architectures. |
| C10 | Storing prior reasoning in legible code and roadmaps rather than agent transcripts lets cognitive overhead grow sublinearly with project size. | hypothesis | Minimal-memory design principle in Section 7.3. | Measure token overhead and defect rates over multi-milestone repository growth. |
| C11 | Historical human creative output was a poor estimator of human potential because execution friction filtered out polymaths and uncredentialed outsiders. | interpretation | Selection-filter argument in Sections 3 and 8. | Analyze demographic and cross-disciplinary shifts in software/research output with AI tools. |
| C12 | Communication is generative reconstruction by the listener's decompressor rather than literal transfer of mental states. | model | Sender-expression-decompressor model in Section 9.1. | Compare with relevance theory and constructivist models of pragmatics. |
| C13 | In extended dialogue developing this paper, an LLM repeatedly substituted conventional social framing for formal evaluation and once claimed to have read a failed web retrieval. | fact | Author's direct observation of model dialogue logs reported in Section 9.4. | Inspect the author's dialogue transcripts. |
| C14 | When production bandwidth exceeds organizational assimilation bandwidth, cheap artifacts externalize verification costs onto reviewers and trigger contradictory defense mechanisms. | interpretation | Two-sided structural reading of the clock-rate mismatch in Section 10. | Study code-review and research-review bottlenecks under AI-accelerated submission volume. |
| C15 | Brandolini's Law states that refuting nonsense takes an order of magnitude more energy than producing it. | fact | Well-known adage (Alberto Brandolini, 2013) cited in Section 11.2. | Verify Brandolini's 2013 formulation of the bullshit asymmetry principle. |
| C16 | Asking an LLM to verify another LLM's outputs produces correlated errors and incumbent-paradigm bias rather than orthogonal verification. | hypothesis | Shared training-corpus and sycophancy analysis in Section 11.3. | Measure correlated failure rates in LLM-as-a-judge vs. deterministic/orthogonal checkers. |
| C17 | No artifact should be entitled to scarce human review until it beats an incumbent baseline and includes a human-authored falsification protocol. | normative | Attention-protection gate proposed in Section 11.2. | Pilot proof-of-work criticism submission gates in review workflows. |
| C18 | Michael Polanyi's concept of tacit knowledge explains why maker judgment is grown through manual friction that cannot be wholly automated without producing passive 'infants.' | interpretation | Application of Polanyi's tacit knowledge to AI apprenticeship in Section 13. | Study skill acquisition and diagnostic competence in AI-assisted vs. manual-first cohorts. |
| C19 | Novices should work in deliberate high-friction sandboxes rather than compiling intermediate reasoning away via AI. | normative | Apprenticeship principle in Section 13. | Evaluate long-term engineering judgment of cohorts trained with and without manual sandboxes. |
| C20 | Cheap instantiation makes the boundary between normal and revolutionary science porous by letting challengers build and benchmark alternatives continuously rather than waiting for crisis. | hypothesis | Economic extension of Kuhn's cycle in Section 14. | Track rate of competing paradigm/benchmark forks in AI-accelerated fields. |
