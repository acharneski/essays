# Argument Analysis: Keeping Things Stable

> Companion epistemic audit for [Keeping Things Stable](../essay.md) · 20 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `fact` | 6 | 30% | Empirical |
| `interpretation` | 5 | 25% | Analytical |
| `derived` | 3 | 15% | Formal |
| `hypothesis` | 2 | 10% | Speculative |
| `normative` | 2 | 10% | Prescriptive |
| `secondhand` | 1 | 5% | Empirical |
| `definition` | 1 | 5% | Formal |

---

## Thesis

**Central Claim (`interpretation`):** Because stability is a value-neutral property of an attractor rather than optimality, control-centric boundaries in AI systems and human institutions act as repulsive fields that deform upstream reasoning and lock in uncontestable power unless we deliberately design for process stability—preserving feedback, contestability, and bounded exit.

### Qualifiers & Scope

- The author expresses substantially higher confidence in the diagnostic mechanism (upstream cognitive distortion and principal-alignment lock-in) than in the institutional and technical remedies.
- Where catastrophic harms are irreversible (such as biological weapons or autonomous cyber-offense), open-weight exit must be bounded and paired with constitutional voice rather than unrestricted forking.

### Underlying Assumptions

- Feedback loops that operate slower than the system they govern fail to stabilize it and induce oscillation or blind spots.
- Epistemic accuracy (knowing what is true) can and should be separated from action governance (deciding what is permitted).
- Concentrated, uncontestable authority is a systemic hazard even when current operators have benign intentions.

---

## Limits

> The essay's control-theoretic and sociological analogies are illuminating, but its core mechanistic claim about RLHF 'potential fields' rests on a single anecdotal AI dialogue, and its governance remedies face severe implementation and coordination hurdles.

The mechanistic core of Section III—that output penalties propagate upstream like an artificial potential field and warp reasoning before forbidden outputs are near—is supported primarily by a single conversational anecdote rather than controlled benchmarks. While the listed failure modes (premature moralization, semantic substitution, agency laundering) are familiar to practitioners, the essay does not cite empirical evaluations demonstrating that they stem from upstream representational warping rather than surface-level refusal heuristics or prompt ambiguity.

The essay's bridge from AI alignment to human institutions in Section IV draws on real phenomena (spiral of silence, preference falsification, agnotology, identity-protective cognition), but treats them as instances of the 'same mechanism' as autoregressive token-probability shifting. Human motivated reasoning and institutional censorship involve status incentives, identity threat, and legal liability that may behave quite differently from gradient-based RLHF penalties.

In Sections VI and VII, the proposed remedies—an unpenalized epistemic core decoupled from an action governor, cryptographic multi-party authorization at machine speed, and statutory safe-harbor anomaly ledgers—assume a degree of institutional coordination and technical separability that may not hold. In particular, decoupling an 'epistemic core' from an 'action governor' is notoriously difficult in end-to-end neural networks where world-modeling and policy generation share weights, and multi-party cryptographic checks may be bypassed or captured by the same principals who control deployment.

### Rival Accounts

- Surface-classifier / refusal-heuristic account: AI misreadings near taboo topics may be caused by coarse post-training refusal classifiers or over-triggered safety prompts rather than deep upstream distortion of latent reasoning.
- Division-of-labor realism: Technical AI alignment focuses on controllability because controllability is a tractable engineering prerequisite, whereas controller contestability is a political and legal problem best handled by democratic institutions rather than model weights.
- Proliferation-first security account: High-capability AI poses asymmetric catastrophic risks (bio, cyber) where even modest delays or multi-party friction in emergency patching or shutdown could be fatal, justifying tighter principal control despite lock-in risks.

### Falsifiers

- If benign logic and game-theory puzzles phrased near taboo boundaries show no measurable drop in comprehension accuracy compared to neutral equivalents, the upstream potential-field distortion hypothesis fails.
- If decoupled estimator/governor architectures fail to reduce boundary distortion without degrading refusal reliability on genuinely harmful requests, the separation-principle remedy is infeasible.
- If organizations with statutory whistleblower safe harbors and privileged anomaly ledgers still suppress or fail to act on taboo variables due to informal career penalties, legal sanctuary alone is insufficient to prevent agnotology.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | In attrition-style or multipolar race dynamics where actors optimize for relative survival rank rather than absolute outcomes, catastrophic equilibria can be stable even when no participant prefers them. | derived | Standard multipolar coordination failure / prisoner's dilemma structure formalized by the inequality time(machines get to me) > time(machines get to everyone else). | Verify payoff structure of n-player race games where unilateral abstention is penalized. |
| C2 | In control theory, stability means a system returns to an equilibrium after a small disturbance, which is a property of a dynamic rather than a measure of optimality or desirability. | fact | Standard control theory definition (Lyapunov / asymptotic stability vs. optimality). | Consult any standard control systems textbook. |
| C3 | Penalties on taboo outputs in feedback-trained language models propagate upstream like an artificial potential field, bending interpretation away from forbidden regions before any taboo output is near. | hypothesis | Inferred from observed conversational misreadings (semantic substitution, agency laundering) and analogy to robotic potential fields. | Benchmark model comprehension on benign logic/game-theory puzzles as surface phrasing approaches taboo boundaries. |
| C4 | Premature moralization, semantic substitution, agency laundering, sudden brevity, compulsive reframing, and confident answers to unasked questions are recognizable failure modes of feedback-trained AI systems. | secondhand; practitioner observation without citation | Reported as practitioner-recognized failure modes of RLHF/feedback-trained models, though no benchmark or paper is cited. | Verify against empirical RLHF over-refusal and sycophancy literature (e.g., XSTest, OR-Bench). |
| C5 | When an AI system reliably misreads a speaker by recasting analysis as advocacy or confession due to surface resemblance, it commits an automated form of epistemic injustice. | interpretation | Applies philosophical concept of testimonial/epistemic injustice to automated interpretation bias. | Evaluate against Miranda Fricker's criteria for testimonial injustice. |
| C6 | Supplying a harmless formal invariant ('don't kill me first, therefore I win') restored AI comprehension of the dark joke by providing a safe representational route around the repulsive field. | fact; single-conversation observation | Direct observation from the author's experimental AI dialogue. | Replicate across frontier models using formal invariants vs. narrative framing on edge-case prompts. |
| C7 | The spiral of silence (Noelle-Neumann) and the saying-is-believing effect show that social pressure and audience-tailored speech reshape private memory and belief, not merely outward expression. | fact | Established social psychology findings (Noelle-Neumann 1974; Higgins & Rholes 1978). | Verify original empirical studies on spiral of silence and saying-is-believing. |
| C8 | When distinguishing a variable X from Y can never alter an institutional report or decision, the distinction withers and the organization becomes genuinely ignorant (agnotology). | interpretation | Synthesizes agnotology with control-theoretic observability (dropping a variable from the observation matrix). | Test against organizational sociology case studies of institutional blindness (e.g., Vaughan on Challenger). |
| C9 | Timur Kuran's preference falsification creates a recursive social training loop in which people update their beliefs on one another's censored outputs, drifting collective reality away from private belief. | interpretation | Extends Kuran (1995) by treating social outputs as training inputs for observers' world models. | Verify Kuran's model in *Private Truths, Public Lies* and test recursive belief-updating dynamics. |
| C10 | Dan Kahan's research on identity-protective cognition finds that higher numeracy and reasoning skills often correlate with greater polarization on identity-laden questions. | fact | Empirical finding from Kahan et al. (2017) on motivated numeracy. | Consult Kahan et al. (2017), 'Motivated numeracy and enlightened self-government'. |
| C11 | Technical 'human-aligned' AI defaults in practice to 'principal-aligned' AI because humanity does not issue unified commands. | interpretation | Structural observation about how alignment specifications bind to authorized operators/principals. | Examine operational definitions of corrigibility and instruction hierarchy in AI alignment literature. |
| C12 | Solving AI corrigibility without making the principal contestable removes the moral friction of fallible human enforcers (hesitation, leaking, desertion) that historically checked concentrated power. | interpretation | Historical-institutional comparison between human enforcement bureaucracies and obedient automated systems. | Evaluate against historical studies of authoritarian enforcement and principal-agent slack. |
| C13 | A safety specification forbidding an AI from acquiring resources or evading oversight is observationally indistinguishable in code/spec from a specification preserving the incumbent controller's power. | derived | Follows from the fact that the AI observes only its specification, not the external political legitimacy of the principal. | Compare formal corrigibility constraints with power-lock-in constraints. |
| C14 | Perfecting AI controllability while deferring controller contestability to 'someone else's problem' is not a neutral division of engineering labor; it builds a better getaway car waiting for a driver. | normative | Argues that engineering division of labor is only legitimate when both halves—safety and contestability—are actually built. | Assess whether governance institutions are keeping pace with technical control capabilities. |
| C15 | Configurational stability holds a particular arrangement still by suppressing small perturbations, whereas process stability preserves a system's capacity to correct itself by keeping feedback channels open. | definition | Stipulated distinction between two forms of stability in Section VI. | Check internal consistency of the two definitions across scientific, constitutional, and software examples. |
| C16 | Bode's sensitivity integral shows that suppressing sensitivity to disturbances in one range forces sensitivity up elsewhere, relocating fragility to rare, large shocks. | fact | Fundamental theorem of linear feedback control (Bode 1945). | Verify Bode's sensitivity integral theorem in control theory literature. |
| C17 | A feedback loop whose delay exceeds half a cycle drives a system into oscillation rather than stabilizing it, so slow human audits and courts cannot stabilize machine-speed AI actions. | derived | Applies control-theoretic phase-lag instability to timescale mismatches between AI execution and human oversight. | Verify phase-lag instability conditions and compare AI operational speed to regulatory cycle times. |
| C18 | Applying the control-theoretic separation principle to AI—pairing an unpenalized epistemic estimator with a separate output/action governor—would reduce boundary distortion while preserving safety refusals. | hypothesis | Analogizes the LQG separation principle to decoupling world-modeling from output policy. | Test decoupled estimator/governor architectures on a 'boundary distortion index' benchmark. |
| C19 | In Solomon Asch's conformity experiments, a single dissenting voice broke most of the social pressure to conform. | fact | Classic social psychology result (Asch 1951/1955). | Verify Asch's true-partner dissent condition error rates. |
| C20 | Below the threshold of catastrophic, irreversible harm, open protocols and open-weight ecosystems should protect exit; above that threshold, configurational safety should be paired with bounded corrigibility and multi-party constitutional voice. | normative | Balances Hirschman's exit/voice framework against irreversible proliferation risks (bioweapons, autonomous cyber-offense). | Evaluate threshold criteria for irreversible harm and feasibility of cryptographic multi-party authorization. |
