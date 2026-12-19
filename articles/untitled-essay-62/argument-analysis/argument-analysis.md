# Argument Analysis: Perverse Incentives and Institutional Capture: A Game-Theoretic Analysis of Systemic Misalignment in End-of-Life Care and Family Law

> Companion epistemic audit for [Perverse Incentives and Institutional Capture: A Game-Theoretic Analysis of Systemic Misalignment in End-of-Life Care and Family Law](../essay.md) · 16 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `needs-source` | 9 | 56% | Editorial |
| `interpretation` | 4 | 25% | Analytical |
| `model` | 1 | 6% | Formal |
| `derived` | 1 | 6% | Formal |
| `normative` | 1 | 6% | Prescriptive |

---

## Thesis

**Central Claim (`interpretation`):** Institutions in healthcare, family law, higher education, enterprise IT, and criminal justice systematically evolve into 'malevolent equilibria'—driven by scarcity-based economics and professional capture—which AI capabilities will rapidly collapse through competitive pressure.

### Qualifiers & Scope

- International counter-examples (Netherlands, Norway) show institutional capture is contingent on incentive design rather than inevitable.
- Quantitative experiments and case-study metrics in the text are presented without external citations or dataset provenance.

### Underlying Assumptions

- Scarcity-based wage labor is the primary driver of manufactured complexity across both human-care and technical domains.
- Competitive market pressure will overpower regulatory capture and professional association mandates to preserve human-in-the-loop employment.
- Post-scarcity decoupling of survival from labor will align institutions with human flourishing rather than concentrating rents in AI platform owners.

---

## Limits

> The essay presents numerous specific quantitative 'experiments' and case-study statistics without any bibliographic citations, dataset provenance, or methodology, and relies on a hand-crafted evolutionary payoff matrix that abstracts away regulatory and liability barriers.

The most severe epistemic weakness is that the essay reports highly specific quantitative 'experiments' and 'empirical evidence'—such as 50 microservice transformations (94% increasing complexity, 340% latency jump), 100 CI/CD pipelines, 25 enterprises' security spend, 1,000 contract reviews, 1,000 calculus students, and three named AI adopter case studies—without a single bibliographic citation, dataset link, or methodology appendix. The References section explicitly notes this is a placeholder ('In an actual academic paper, this would include extensive citations...'). Readers must treat these numbers as illustrative/synthetic estimates rather than verified empirical findings.

The theoretical model reduces complex institutional behavior to a single root cause: 'wage slavery' and employment preservation under scarcity economics. While principal-agent conflicts and fee-for-service distortions are well-documented in economics, this monocausal framing underweights genuine technical/clinical uncertainty, liability law, asymmetric consumer risk aversion (e.g., families demanding 'everything be done' in an ICU), and compliance mandates that persist even in non-profit or public-sector bureaucracies.

Finally, the 'AIAdoptionGame' predicts a sudden phase transition to 98% full-AI replacement around generation 26 based on a hard-coded payoff table where 'full_ai' always dominates 'hybrid' and 'human_preserve.' Because the simulation assumes away regulatory prohibitions, malpractice liability, and union/licensing vetoes, the predicted overnight collapse is built into the assumptions rather than derived from real-world institutional constraints.

### Rival Accounts

- Defensive-medicine and risk-aversion account: aggressive end-of-life care and enterprise security/IT complexity are driven as much by catastrophic tail-risk aversion and legal liability as by revenue or employment preservation.
- Baumol / irreducible-coordination account: rising administrative and technical overhead reflects genuine scale, interoperability, and compliance demands in modern institutions.
- Regulatory-persistence / hybrid equilibrium: licensing, liability, and democratic accountability keep human professionals in supervisory loops indefinitely, preventing the pure 'full_ai' cascade.

### Falsifiers

- Auditing the claimed IT/medical/legal benchmarks against independent empirical datasets and finding substantially smaller or reversed AI-vs-human performance and cost gaps.
- Observing non-profit or capitated health/IT systems exhibiting comparable complexity inflation due to defensive liability or coordination overhead.
- Multi-decade persistence of mandatory human-in-the-loop oversight in radiology, law, and enterprise operations despite superior standalone AI accuracy.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Healthcare, justice, education, family welfare, and IT institutions systematically evolve into 'malevolent equilibria' maximizing professional employment and revenue rather than beneficiary welfare. | interpretation | Core structural interpretation synthesizing principal-agent failures across five domains. | Compare stated institutional missions against empirical outcome vs. expenditure trends across the five sectors. |
| C2 | Institutional capture operates through gatekeeping with information asymmetries, manufactured procedural complexity, and moral-authority shielding. | interpretation | Analytical framework generalizing rent-seeking and professional monopoly mechanisms. | Test whether reducing information asymmetry (e.g., price/outcome transparency) reduces procedural complexity. |
| C3 | Well-intentioned professionals perpetuate harmful systems through progressive moral accommodation, rationalization narratives, identity lock-in, whistleblower retaliation, and a moral selection ratchet. | interpretation | Psychological synthesis consistent with moral-injury and organizational-socialization literature, though uncited here. | Compare against empirical studies of moral injury in healthcare and whistleblower outcomes. |
| C4 | US end-of-life care averages over $50,000, with most spending in the final month, and 80% of patients dying in institutional settings despite preferring home death. | needs-source | Specific quantitative claims stated without primary citations. | Verify against Medicare end-of-life expenditure data and Kaiser/CDC place-of-death surveys. |
| C5 | Average US divorce duration exceeds 18 months, and legal costs often consume 20-30% of marital assets. | needs-source | Specific quantitative claims stated without primary citations. | Verify against empirical family-court duration and legal-fee studies. |
| C6 | Average US student debt exceeds $30,000 and graduates spend 10-30 years repaying loans. | needs-source | Specific quantitative claims stated without primary citations. | Verify against NCES / Federal Reserve student loan statistics. |
| C7 | In an analysis of 50 enterprise microservice transformations (2018-2023), 94% increased operational complexity without improving functionality, average latency rose 340%, and debugging time rose 600%. | needs-source | Presented as a completed empirical study without dataset, sample list, or methodology. | Confirm whether an underlying dataset exists; otherwise treat as illustrative estimate. |
| C8 | Across 25 analyzed enterprises, a 13x increase in security spending ($180k to $2.4M) correlated with only an 8% decrease in security incidents (12 to 11). | needs-source | Presented as an empirical study without dataset provenance or methodology. | Verify against published enterprise cybersecurity spending vs. breach-rate benchmarks. |
| C9 | In a 10-year complexity simulation model, complexity grows exponentially from 1.0 to 47.3 and simplification efforts succeed less than 5% of the time. | model | Toy Python simulation with hand-picked drift parameters; illustrates the author's thesis rather than measuring real firms. | Inspect ComplexitySimulation.simulate_year parameters for positive drift bias. |
| C10 | The US incarcerates 2.3 million people with recidivism rates exceeding 60%. | needs-source | Widely cited ballpark US incarceration/recidivism figures, but uncited here (and US incarcerated total has fluctuated around ~1.8-2.3M). | Verify against Bureau of Justice Statistics (BJS) incarceration and recidivism reports. |
| C11 | Norway's mandatory divorce mediation resolves 70% of divorces without court involvement, and its rehabilitation model yields a 20% recidivism rate vs. 68% in the US. | needs-source | Cross-national comparison statistics stated without primary citations. | Verify against Norwegian Directorate of Correctional Service and BJS cross-national recidivism definitions. |
| C12 | Current AI deployment is constrained to 'AI Theater'—an unstable employment-preservation equilibrium using human-in-the-loop mandates and complexity bias. | interpretation | Game-theoretic interpretation of enterprise AI augmentation vs. replacement. | Test whether human-in-the-loop mandates persist primarily for liability/accuracy reasons or employment protection. |
| C13 | In controlled experiments, AI outperformed specialists in medical diagnosis (92-97% vs. 85-91%), junior/senior attorneys in contract review (94% vs. 83%/91%), human DevOps (99.99% vs. 99.7% availability), and traditional calculus lectures (87.3 vs. 73.1 mean score). | needs-source | Specific benchmark numbers presented as controlled experiments without protocols, citations, or datasets. | Verify against peer-reviewed clinical AI, legal-NLP, AIOps, and AI-tutoring RCTs. |
| C14 | In the AIAdoptionGame simulation, employment preservation collapses in a rapid phase transition around generation 25-26, reaching 98% full-AI adoption by generation 50. | derived | Follows from the hard-coded payoff matrix in AIAdoptionGame where full_ai strictly dominates other strategies. | Inspect AIAdoptionGame.payoff_matrix in the essay; test sensitivity to regulatory/liability penalties. |
| C15 | A major hospital radiology AI reduced workload 60% (with radiologists rubber-stamping in 5 seconds), a tech legal dept shrank from 45 to 8 attorneys ($12M saved), and a streaming service replaced its DevOps team with 1 engineer per 50,000 servers. | needs-source | Presented as empirical early-adopter case studies without organization names or citations. | Identify verifiable public case studies or mark as hypothetical vignettes. |
| C16 | Institutions should remove profit motives from vulnerable-population services, enforce simplicity audits, and decouple human survival from wage labor. | normative | Policy prescriptions following from the scarcity-economics diagnosis. | Evaluate fiscal, political, and incentive trade-offs of non-profit/universal-income institutional designs. |
