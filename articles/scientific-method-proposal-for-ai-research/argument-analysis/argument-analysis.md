# Argument Analysis: Scientific Method Proposal for AI Research

> Companion epistemic audit for [Scientific Method Proposal for AI Research](../essay.md) · 15 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `hypothesis` | 4 | 27% | Speculative |
| `estimate` | 3 | 20% | Empirical |
| `interpretation` | 2 | 13% | Analytical |
| `contested` | 2 | 13% | Analytical |
| `definition` | 1 | 7% | Formal |
| `guess` | 1 | 7% | Speculative |
| `fact` | 1 | 7% | Empirical |
| `normative` | 1 | 7% | Prescriptive |

---

## Thesis

**Central Claim (`hypothesis`):** A distributed system of specialized AI agents for research, modeling, experimentation, verification, and reporting—Scientific Method 2.0—can accelerate discovery in economics and sociology from years to months while improving reproducibility and reducing bias.

### Qualifiers & Scope

- Scoped to economics and sociology where randomized experiments are often impractical or unethical.
- Assumes human domain experts remain involved in model interpretation and ethical oversight.

### Underlying Assumptions

- Automated causal discovery and instrumental-variable mining can reliably distinguish causation from confounding in noisy observational social data.
- Multi-agent automation will not generate false discoveries faster than automated verification can catch them.

---

## Limits

> The proposal treats hard methodological bottlenecks in social science—causal identification, reflexivity, and false discovery—as solvable by unspecified 'automated algorithms' without empirical benchmarks or a formal cost-methodology.

The core bottleneck in empirical economics and sociology is rarely raw compute or data ingestion; it is causal identification under unobserved confounding, measurement error, and strategic human adaptation (Goodhart's Law / Lucas critique). While the proposal invokes 'automated causal discovery algorithms' and 'instrumental variable mining,' valid instruments require domain-specific institutional knowledge that cannot be reliably mined from correlations alone without high false-positive rates.

Automating hypothesis generation, testing, and paper drafting in a continuous loop creates an acute multiple-testing and data-dredging hazard. Even with Bonferroni or false-discovery-rate adjustments, reusing the same observational datasets (such as BLS or corporate earnings) across thousands of agent-generated hypotheses undermines out-of-sample validity.

Finally, the resource and timeline estimates ($3.5M over 24 months, 1000+ cores, accelerating discovery 'from years to months') are unanchored projections with no baseline benchmarks, no comparison to existing computational social science platforms, and no discussion of the failure modes of LLM-generated peer review and automated paper writing.

### Rival Accounts

- Social science progress is constrained primarily by data access restrictions, privacy laws, and weak natural-experiment identification rather than lack of automated agent pipelines.
- Human-in-the-loop tooling (better data documentation, pre-registration registries, and open replication packages) yields higher epistemic reliability per dollar than autonomous hypothesis-and-paper-generating agents.

### Falsifiers

- In the proposed labor-market pilot, autonomous agents produce a higher rate of non-replicable or confounded claims than human-designed econometric studies.
- Out-of-sample forecasting accuracy of the multi-agent pipeline fails to outperform simple baseline econometric models on held-out BLS time periods.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Traditional scientific methods in economics and sociology face data fragmentation, slow hypothesis-testing cycles, and difficulty establishing causal relationships. | interpretation | Widely held diagnosis of observational social science challenges, though presented without citations. | Review methodological literature in econometrics and sociology (e.g., Angrist & Pischke on the credibility revolution). |
| C2 | Social sciences generate enormous amounts of observational data but lack the computational infrastructure to synthesize insights at scale. | contested | Many subfields already use large-scale administrative data and HPC; others are constrained by legal privacy barriers rather than compute. | Compare infrastructure at Opportunity Insights, Census RDCs, and academic econometrics labs. |
| C3 | Scientific Method 2.0 is a distributed AI-agent system employing specialized Research, Model, Experiment, Verification, and Reporting agents. | definition | Author's architectural specification for the proposed system. | Verify internal consistency of the five agent roles across Section 2. |
| C4 | Research Agents can perform source reliability scoring, data validation, and bias detection across government, financial, social media, and academic sources. | hypothesis | Proposed system capability; automated cross-domain bias detection remains an open research problem. | Test existing NLP/data-curation pipelines on heterogeneous economic and social media feeds. |
| C5 | Experiment Agents can automatically identify quasi-experimental opportunities and discover valid instrumental variables. | hypothesis | Speculative capability; instrument validity (exclusion restriction) is fundamentally untestable from observational data alone. | Evaluate automated IV discovery tools against domain-expert-vetted natural experiments. |
| C6 | Automated peer review and literature comparison by Reporting Agents can validate methodology and interpret results. | guess | Asserted capability without evidence that LLM-based review reliably catches subtle econometric identification flaws. | Benchmark LLM peer-review systems on detecting known identification errors in published papers. |
| C7 | A formal specification language for economic and sociological theories enables automated continuous validation against historical data. | hypothesis | Proposed verification mechanism; no formal specification language is defined or cited here. | Assess whether sociological theories can be formalized without losing essential interpretive content. |
| C8 | Causal inference in observational social data can be solved via automated causal discovery algorithms and instrumental variable mining. | contested | Causal discovery algorithms rely on strong untestable assumptions (e.g., causal sufficiency, faithfulness) frequently violated in social systems. | Consult Pearl (2009) and Imbens (2020) on limits of automated causal discovery in economics. |
| C9 | Social theories can influence the phenomena they study (reflexivity). | fact | Well-documented phenomenon in economics and sociology (Goodhart's Law, Lucas critique, Merton's self-fulfilling prophecy). | Verify against Lucas (1976) and Merton (1948). |
| C10 | Scientific Method 2.0 will accelerate discovery cycles from years to months. | estimate; unsubstantiated projection without stated method | Expected outcome projected by the author without a quantitative baseline model. | Measure cycle times in the proposed 24-month pilot study. |
| C11 | The proposed system can be built and piloted in 24 months across four 6-month phases. | estimate | Author's project roadmap. | Compare scope (5 agent types, Kafka data lake, formal theory language, labor pilot) against typical multi-year research engineering timelines. |
| C12 | The 24-month project requires 9 FTEs, a 1000+ core cluster, 100+ TB storage, and $3.5M total budget ($2.5M personnel, $800K compute, $200K data). | estimate | Author's itemized resource estimate. | Check fully loaded US engineering salaries for 9 FTEs over 2 years (typically >$2.5M) and cloud GPU/data licensing costs. |
| C13 | Multiple-testing corrections and replication requirements mitigate false discovery proliferation in automated research. | interpretation | Standard statistical principle, though dataset reuse across iterative agent loops still poses overfitting risks. | Evaluate whether holdout/time-split protocols are sufficient when agents repeatedly query shared public datasets. |
| C14 | The framework's emphasis on computational verification and open science ensures that increased speed does not come at the expense of scientific quality. | hypothesis | Normative and predictive claim that verification mechanisms will keep pace with automated generation. | Test whether automated verification catches conceptual, measurement, and external-validity errors in pilot outputs. |
| C15 | Automated research on human subjects requires embedded ethics protocols and human oversight. | normative | Prescriptive ethical standard for social-science research. | Compare against IRB standards and Belmont Report principles. |
