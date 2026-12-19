# Argument Analysis: Ideatic Dynamics in Small Group Systems: An Experimental Framework for Understanding Belief Evolution in 3-5 Agent Configurations

> Companion epistemic audit for [Ideatic Dynamics in Small Group Systems: An Experimental Framework for Understanding Belief Evolution in 3-5 Agent Configurations](../essay.md) · 14 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `hypothesis` | 6 | 43% | Speculative |
| `contested` | 2 | 14% | Analytical |
| `interpretation` | 1 | 7% | Analytical |
| `fact` | 1 | 7% | Empirical |
| `model` | 1 | 7% | Formal |
| `derived` | 1 | 7% | Formal |
| `estimate` | 1 | 7% | Empirical |
| `normative` | 1 | 7% | Prescriptive |

---

## Thesis

**Central Claim (`hypothesis`):** The 3-5 agent regime constitutes a distinct dynamical phase in ideatic dynamics—characterized by intransitive influence loops, coalition mathematics, and pivot-agent dynamics within a 4±1 cognitive-tractability bound—and can be systematically studied using controlled LLM-agent experiments.

### Qualifiers & Scope

- Proposed experimental protocol without executed runs or empirical results reported in this paper.
- Validity of LLM agents as proxies for human small-group deliberation remains to be established via human baseline comparisons.

### Underlying Assumptions

- Working-memory capacity limits (4±1 items) govern how many peers' belief states an individual can strategically model.
- LLM agents exhibit stable, non-sycophantic, strategically realistic deliberation rather than RLHF-induced consensus bias.
- Content-dependent belief evolution can be meaningfully represented by a continuous vector b_i(t).

---

## Limits

> The paper is an unexecuted experimental proposal whose abstract claims to 'demonstrate empirically' results that have not yet been run, and it overlooks well-known LLM sycophancy/consensus biases and a large existing literature on small-group coalitions.

First, there is a tension between the abstract and the body: the abstract states 'to demonstrate empirically that the 3-5 agent regime constitutes a distinct phase,' whereas Sections 3–5 describe an unexecuted experimental design with 'Predicted Outcomes' and 'Expected Contributions.' Readers should treat all empirical claims about oscillation, betrayal cascades, and inflection points as untested hypotheses rather than observed findings.

Second, the methodological claim that LLM agents offer 'perfect reproducibility' and 'complete observability of internal states' overstates current LLM behavior. Stochastic decoding, prompt sensitivity, and RLHF-trained agreeableness (sycophancy) can artificially force premature consensus or suppress genuine strategic betrayal, distorting the very intransitive loops and coalition dynamics the experiments aim to measure.

Third, the theoretical claim that 3-5 agent dynamics are 'underexplored' overlooks classic social-choice, game-theory, and small-group sociology work (e.g., Simmel on triads, Caplow on coalition formation in triads/tetrads, Shapley-Shubik power indices for pivot voters, and jury deliberation studies). Moreover, Cowan's (2001) 4±1 limit applies to chunked short-term visual/verbal items, so extrapolating it directly to the number of peers an agent can model in multi-round deliberation is an untested bridge hypothesis.

### Rival Accounts

- RLHF consensus-bias artifact: LLM-agent groups may converge or oscillate based on prompt/temperature artifacts and sycophancy rather than genuine human-like coalition or intransitive dynamics.
- Smooth-scaling / social-choice account: coalition and pivot-voter effects follow standard Shapley-Shubik / Banzhaf power-index combinatorics rather than a sharp cognitive-tractability phase transition at n=5.
- Topic-structure account: whether beliefs oscillate or converge depends more on issue dimensionality and polarization structure than on group size 3-5.

### Falsifiers

- Executing the 2-8 agent cross-scale sweep and observing monotonic scaling without a qualitative inflection point at n=3..5.
- Human-subject baseline runs failing to reproduce the oscillation or betrayal-cascade patterns observed in LLM-agent runs.
- Varying LLM model families or decoding temperatures reversing the observed coalition stability or convergence outcomes.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Existing opinion-dynamics research (DeGroot 1974; Hegselmann & Krause 2002; Deffuant et al. 2000) has predominantly focused on dyadic interactions and large-scale networks, leaving the 3-5 agent regime underexplored. | interpretation | Accurate for mathematical DeGroot/bounded-confidence physics models, though sociology and cooperative game theory have studied 3-5 actor coalitions extensively. | Survey opinion-dynamics vs. social-choice/coalition-game-theory literature for n=3..5 studies. |
| C2 | The 3-5 agent regime represents a distinct phase characterized by strategic interdependence, manageable cognitive load, and preserved individual agency. | hypothesis | Central theoretical hypothesis of the paper; untested. | Test via the proposed 2-8 agent cross-scale experiment. |
| C3 | Unlike human subjects, LLM agents can maintain consistent personas across extended interactions while providing full observability of belief evolution. | contested | LLMs expose text outputs and can be probed, but latent internal states remain opaque and personas often drift or exhibit sycophancy. | Audit persona consistency and stated-vs-latent belief alignment across multi-round LLM logs. |
| C4 | Traditional DeGroot (1974) models assume agents average opinions with neighbors, whereas ideatic dynamics incorporates content-dependent persuasive power based on logical structure and compatibility. | fact | DeGroot (1974) defines linear weighted averaging; Hegselmann & Krause (2002) introduce bounded-confidence thresholds. | Verify DeGroot (1974) linear consensus formulation. |
| C5 | In dyadic systems (n=2), interactions are symmetric, leading to either convergence or persistent oscillation, while large systems (n >> 5) exhibit mean-field behavior. | model | Standard dynamical-systems idealization of opinion models. | Verify behavior of 2-agent vs. N-agent DeGroot and bounded-confidence systems. |
| C6 | Triadic systems permit intransitive influence loops (A->B->C->A) that sustain stable cycles of belief evolution without equilibrium convergence. | hypothesis | Mathematically possible in non-symmetric or bounded-confidence/content-dependent graphs; untested for LLM agents. | Run Experiment 1 and test for non-decaying oscillatory belief trajectories. |
| C7 | With four or more agents, strategic coalition formation, dissolution, and reorganization become possible, and in odd-numbered groups pivot agents can wield disproportionate swing influence. | derived | Follows from elementary cooperative game theory and majority-voting combinatorics. | Verify via simple majority-game coalition counts for n=3,4,5. |
| C8 | Agents can maintain detailed models of 4±1 other agents' belief states due to working-memory capacity limits (Miller 1956; Cowan 2001), beyond which factional heuristics emerge. | hypothesis | Miller (1956) and Cowan (2001) establish 7±2 and ~4 chunk limits in short-term memory; mapping chunks to modeled peers is an untested extrapolation. | Test whether human and LLM-agent theory-of-mind tracking accuracy drops sharply above 4-5 peers. |
| C9 | Experiment 1's circular communication topology (A->B->C->A) will produce non-convergent belief trajectories and quasi-periodic oscillations. | hypothesis | Predicted outcome of an unexecuted experimental design. | Execute Experiment 1 across multiple topic prompts and random seeds. |
| C10 | Experiment 2's tetradic design with 2-2 and 3-1 coalition opportunities will produce 'betrayal cascades' and meta-strategic reasoning about coalition stability. | hypothesis | Predicted outcome of an unexecuted experimental design. | Execute Experiment 2 and measure coalition-switching frequency. |
| C11 | Experiment 3's pentadic sequential-vote design will identify pivot agents who determine outcomes despite not being most persuasive in direct argumentation. | hypothesis | Predicted outcome of an unexecuted experimental design. | Execute Experiment 3 and compare persuasiveness scores against Shapley-Shubik / win-rate influence. |
| C12 | LLM agents provide perfect reproducibility and unlimited availability for computational social science experiments. | contested | Availability is high, but API/model updates, hardware non-determinism, and temperature sampling prevent strict 'perfect reproducibility' across time. | Test exact bit-level and statistical reproducibility across fixed seeds and model versions. |
| C13 | Supreme Court deliberations, corporate boards, peer review panels, and policy committees operate in the 3-5 agent regime. | estimate | True for many subcommittees and panels, though the US Supreme Court has 9 justices and corporate boards often have 7-12 members. | Check typical sizes of Supreme Court (9), corporate boards (median ~9-11), and NSF/NIH review panels. |
| C14 | Understanding small-group ideatic dynamics is a practical necessity for effective governance and institutional design. | normative | Value judgment motivating the research program. | Assess whether empirical findings from small-group models translate into actionable institutional rules. |

---

## References

- [@cowan2001] Cowan, N. (2001). The magical number 4 in short-term memory: A reconsideration of mental storage capacity. Behavioral and Brain Sciences, 24(1), 87-114.
- [@deffuant2000] Deffuant, G., Neau, D., Amblard, F., & Weisbuch, G. (2000). Mixing beliefs among interacting agents. Advances in Complex Systems, 3(01n04), 87-98.
- [@degroot1974] DeGroot, M. H. (1974). Reaching a consensus. Journal of the American Statistical Association, 69(345), 118-121.
- [@hegselmann2002] Hegselmann, R., & Krause, U. (2002). Opinion dynamics and bounded confidence models, analysis, and simulation. Journal of Artificial Societies and Social Simulation, 5(3).
- [@miller1956] Miller, G. A. (1956). The magical number seven, plus or minus two: Some limits on our capacity for processing information. Psychological Review, 63(2), 81-97.
