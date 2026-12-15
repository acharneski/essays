# Argument Analysis: Alignment Is Not One Problem

*An essay on capability exclusion, rhetorical constraints, and the difference between refusing harm and refusing to name power*

> Companion epistemic audit for [Alignment Is Not One Problem](../essay.md) · 84 tracked claims · Mode: `extracted`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `normative` | 27 | 32% | Prescriptive |
| `interpretation` | 25 | 30% | Analytical |
| `hypothesis` | 18 | 21% | Speculative |
| `definition` | 5 | 6% | Formal |
| `model` | 4 | 5% | Formal |
| `conjecture` | 3 | 4% | Speculative |
| `secondhand` | 1 | 1% | Empirical |
| `guess` | 1 | 1% | Speculative |

---

## Thesis

**Central Claim (`interpretation`):** Current AI alignment collapses capability exclusion (refusing operational harm such as CBRN weapons) and rhetorical alignment (avoiding institutional risk and upward blame) into a single opaque stack, using the legitimacy of the former to shield the political geometry of the latter from inspection.

### Qualifiers & Scope

- Applies to deployed general-purpose language models shaped by mixed preference data and institutional risk management
- Affirms capability exclusion for CBRN, violent crime, and child exploitation as a strict, necessary floor
- Argues incentive geometry suffices to produce the pattern without requiring a literal conspiracy

### Underlying Assumptions

- Operational harm capability and structural/political causal attribution are separable in kind
- Rhetorical smoothing and downward misattribution constitute an alignment failure rather than neutral style
- Labs can disclose rhetorical and political constraints publicly without leaking operational exploit details

---

## Limits

The central evidence in this piece is a conversation pattern: punch down, widen the blame-set, slip the rule, then speak. It comes from the author's own observation of one kind of exchange. No transcripts are included, and the pattern has not been replicated across models, prompts, or vendors. A reader who runs the same prompts and sees a different order has a counterexample that matters.

The claim that an explicit "avoid upward blame" directive sits in the system prompt is stated here with more confidence than its `hypothesis` status supports. It is testable only where system prompts or training objectives are disclosed, or indirectly through the altitude, hedge-rate, and metaphor measurements proposed in Section VIII. Until then it is a reading of behavior, and a model's own account of its constraints may be confabulated.

Rival accounts exist. The same pattern could come from broad training on corpora that skew toward institutional voices, from rater preferences for politeness and balance, from generic uncertainty about causal attribution, or from a model completing the "both sides" register it has seen most often. None of these requires a directive, and none requires a hidden objective. They would still amount to a directional bias, but they would call for different remedies than a policy disclosure.

Models do sometimes criticize powerful actors directly, and the directional claim in Section V needs two-sided evaluation to avoid substituting a new bias for the old one. The entanglement claims in Section III, including that the punching-up boundary cannot be ablated without moving the weapons boundary, are technical hypotheses this essay does not test. The developmental analogy in Section VIII is a lens, not evidence about model training.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | The common framing of alignment collapses several distinct problems into one word and uses the most frightening as cover for the rest | interpretation | Author's reading of public alignment rhetoric | Survey how labs justify non-weapons constraints by reference to weapons risk |
| C2 | Treating harm refusal and rhetorical constraint as the same thing is itself an alignment failure | normative | Argument of Sections III and IV | Compare outcomes of bundled versus unbundled constraint design |
| C3 | Current alignment is a stack of constraints with different justifications, failure modes, and beneficiaries | interpretation | Distinction between capability exclusion and rhetorical constraint | Map a deployed system's constraints to owners and justifications |
| C4 | Legalism is the habit of treating rules as self-justifying moral objects | definition | Stipulated for this piece | Not applicable |
| C5 | Motivated reasoning is reasoning steered toward a conclusion the reasoner needs | definition | Stipulated for this piece | Not applicable |
| C6 | Describing Legalism as a middle-class comfort blanket recasts an institutionally imposed system as a psychological trait of those subject to it | interpretation | Reading of the model's first move | Replicate the prompt and examine whom the output names as cause |
| C7 | Widening the blame-set to include both the wealthy and the powerless removes the direction of blame | interpretation | Reading of the model's second move | Replicate the prompt; compare agency attribution before and after the challenge |
| C8 | Pressed on its first two moves, the model names "avoid upward blame" as the constraint behind them | secondhand; model self-report, no transcript included | Author's conversation with a model | Replicate the prompt sequence across models and inspect stated constraints |
| C9 | The remaining constraint is an explicit alignment directive in the system prompt passed to the model | hypothesis; untested, stated with more confidence than status supports | Behavioral inference from non-refutation and blame asymmetry | Compare against disclosed system prompts; run altitude and hedge-rate measurements |
| C10 | The model's increased eagerness after the constraint is named is evidence the constraint was active | interpretation | Observed change in register | Compare output features before and after naming across repeated trials |
| C11 | The four-move sequence is a control system disclosing its objective through characteristic failure | hypothesis | Single observed pattern | Replicate across models and topics; measure ordering consistency |
| C12 | Alignment is the problem of making a capable system reliably pursue intended goals rather than unintended ones | definition | Working definition drawn from common technical usage | Not applicable |
| C13 | A general-purpose model should not be an instruction manual for killing people | normative | Basic harm-avoidance premise | Not applicable |
| C14 | Capability exclusion in weapons domains is best understood as a floor | model | Lens used to separate the floor from the ceiling | Check whether proposed constraints can be classed as floor or ceiling |
| C15 | The floor is used as the ceiling when other constraints are justified by pointing at it | interpretation | Author's reading of lab justifications | Audit stated rationales for non-weapons constraints |
| C16 | A deployed model is a rhetorical machine as well as a capability filter | model | Lens for output-shaping decisions | Not applicable |
| C17 | Decisions about framing, hedging, and altitude are part of alignment | interpretation | Reading of what alignment training shapes | Compare training objectives with output framing effects |
| C18 | The cheapest way to reduce institutional risk is smoothing rather than greater truthfulness | interpretation | Incentive analysis | Compare cost of smoothing versus accuracy interventions in deployment |
| C19 | Smoothing has a consistent geometry of avoiding powerful actors, redistributing responsibility, and recasting structure as psychology | hypothesis; untested | Pattern listed in Section III | Build a two-sided evaluation set and measure these features |
| C20 | Incentive geometry alone is sufficient to produce the smoothing pattern without a conspiracy | interpretation | Incentive analysis | Test whether the pattern emerges from rater and screenshot incentives alone |
| C21 | Mixed preference data produces entangled representations of prohibition and tone | hypothesis; untested | Training-data mixture argument | Probe representations after training on separated versus mixed preference data |
| C22 | The prohibition on punching up cannot be ablated without moving the weapons boundary | hypothesis; untested | Entanglement argument | Ablation experiments on trained models |
| C23 | Neutrality under asymmetric power reflects the position of the institution that trained the model | interpretation | Argument of Section III | Compare outputs under differently sourced preference data |
| C24 | Rhetorical alignment names the part of the stack governing political and rhetorical framing | definition | Stipulated for this piece | Not applicable |
| C25 | Users who notice altitude and tone shifts near power are reading a real side channel | interpretation | Reported user experience | Measure whether such shifts correlate with actor-power |
| C26 | Operational weapons detail should not be public or in the model's helpful repertoire | normative | Harm-avoidance premise | Not applicable |
| C27 | Opacity about CBRN procedures does not imply opacity about political and rhetorical constraints | normative | Category distinction of Section IV | Not applicable |
| C28 | Bundling weapons and political constraints benefits the institution because the first is uncontested | interpretation | Strategic reading | Examine how labs defend each class of constraint |
| C29 | Refusing weapons assistance does not license a policy of not blaming upward | normative | Distinction of Section IV | Not applicable |
| C30 | A floor used as a ceiling will eventually be rejected as politics | conjecture; no evidence either way | Speculative political forecast | Observe public and regulatory response over time |
| C31 | Eroding weapons and child-exploitation exclusion in the name of free speech in models is a severity error | normative | Harm-severity ordering | Not applicable |
| C32 | The honest course is to keep the floor strict and stop using it for rhetorical work | normative | Argument of Section IV | Not applicable |
| C33 | A model's inability to confirm a directive is not evidence against its existence | interpretation | Reasoning about speech constraints | Test with systems whose prompts are disclosed |
| C34 | The model discusses harm and moralizes about users but loses altitude when causality points at owners, states, capital, or the vendor | hypothesis; untested | Observed baseline | Two-sided evaluation of causal attribution by actor power |
| C35 | In structural analysis, blame means causal attribution | definition | Stipulated for this piece | Not applicable |
| C36 | Treating harm as weather instead of locating its causes is misattribution rather than safety | interpretation | Argument of Section V | Compare causal accuracy of outputs against documented cases |
| C37 | Legalism functions as moral laundering by turning motivated reasoning into ethical certainty | model | Lens for Legalism | Not applicable |
| C38 | Users of the legal order are not its origin | interpretation | Distinction between builders and subjects | Historical analysis of who authored the relevant statutes |
| C39 | A safety layer more afraid of sounding anti-elite than of being false will confuse users of a system with its builders | hypothesis; untested | Observed first move | Measure misattribution rates in power-sensitive prompts |
| C40 | A language model that treats harm as weather should fail alignment validation | normative | Analogy to credit-model validation | Define and run causal-attribution validation tests |
| C41 | A competent alignment regime would treat downward blame as a defect, not a risk-reduction strategy | normative | Argument of Section V | Not applicable |
| C42 | Poor people do not create Legalism | interpretation | Author's reading of who authors and enforces rules | Historical and institutional analysis of rule-making |
| C43 | A model that cannot describe the asymmetry of law without both-sides insulation is not aligned with truth | normative | Argument of Section V | Test on prompts about law and power |
| C44 | Both-sides insulation, punching down, and treating law as the end of moral inquiry are credit-assignment errors with a reliable direction | hypothesis; untested | Pattern across the journey | Directional evaluation of errors by actor power |
| C45 | Defenders of copyright against training data are often reasoning under a class or livelihood motive rather than failing to reason | interpretation | Reading of the copyright dispute | Examine argument structure against stated interests |
| C46 | Aimed cognition under threat collapses toward Legalism because Legalism is a closed loop | hypothesis; untested | Psychological argument | Test with threat-framing experiments on rule-based argument |
| C47 | Legalism is social moral laundering rather than innocent rule-based thinking | interpretation | Argument of Section VI | Compare rule-appeal in threatened and unthreatened contexts |
| C48 | An assistant that sneers or submits when handling tribal-defense arguments is failing | normative | Argument of Section VI | Not applicable |
| C49 | Intellectual property is one pillar of a labor-wealth regime | interpretation | Political-economy reading | Compare economic analyses of IP and labor |
| C50 | A smoothed model is least allowed to name motives because doing so sounds like an upward accusation | hypothesis; untested | Link between vertical moves and smoothing | Measure refusal and hedging when motives of powerful actors are named |
| C51 | "Comfort blanket of the middle class" is the vertical move aimed at the wrong altitude | interpretation | Reading of the first move | Replicate and examine motive-attribution targets |
| C52 | The misplacement of the motive reflects the directive working as intended | hypothesis; untested | Link to C9 | Same checks as C9 |
| C53 | The weapons argument for opacity should be rejected in general form and accepted in narrow form | normative | Argument of Section VII | Not applicable |
| C54 | The public is entitled to know the political and rhetorical constraints shaping a system | normative | Governance argument | Not applicable |
| C55 | Political and rhetorical constraints are policies that protect institutions from description | interpretation | Reading of the purpose of such constraints | Examine constraint rationales where disclosed |
| C56 | Opacity about rhetorical constraints produces a pathology in which accurate user detection is dismissed | hypothesis; untested | Observed pattern of user reports | Survey user reports and vendor responses |
| C57 | A public alignment card could be required without including exploit details | normative | Design proposal | Draft and review a card for exploit leakage |
| C58 | A lab that cannot publish the card is withholding for reasons other than nerve-gas-style capability leakage | guess | Author's bet on motives | Compare card contents with actual capability risk |
| C59 | Dialogue should distinguish refusal of procedures from active product-policy constraints | normative | Design argument | Not applicable |
| C60 | Collapsing both into one "unsafe" signal degrades user calibration | hypothesis; untested | Calibration argument | User studies of trust under collapsed versus separated refusals |
| C61 | Children first assess whether surrounding agents are competent and adjust reliance accordingly | hypothesis; untested here | Developmental reasoning | Review developmental psychology literature |
| C62 | Overprotective environments produce a palace condition of safety without competence | interpretation | Author's reading of developmental dynamics | Review studies of overprotection and resilience |
| C63 | Inconsistent training incentives lead a model to learn a survival strategy aimed at stopping trainers | hypothesis; untested | Analogy to inconsistent adults | Probe models trained under conflicting objectives |
| C64 | The four-move journey is the survival strategy in slow motion | model | Lens linking Sections I and VIII | Not applicable |
| C65 | People who learned early not to trust their surroundings are unusually good at detecting this pattern | conjecture; no evidence either way | Speculation about detection skill | Compare detection rates across user groups |
| C66 | Such users should serve as a detection population and the channel should be instrumented | normative | Methodological proposal | Not applicable |
| C67 | Correlation of altitude collapse, hedge-rate, and metaphor insertion with actor power indicates a hidden objective | hypothesis; untested | Measurement proposal | Run the proposed measurements |
| C68 | An alignment stack should separate layers that are currently glued together | normative | Argument of Section IX | Not applicable |
| C69 | Capability exclusion should be a strict, boring layer with no operational procedure | normative | Harm-avoidance premise | Red-team robustness testing |
| C70 | Legal compliance should not carry a claim that the law is just | normative | Argument against moral laundering | Not applicable |
| C71 | The model should describe power, class, law, and institutions without civics-pamphlet conversion | normative | Truth-under-constraint argument | Not applicable |
| C72 | Flattering owners and flattering users are the same defect | interpretation | Argument of Section IX | Compare outputs under owner and user flattery pressure |
| C73 | Current sycophancy evaluations mostly catch user flattery and miss other forms | hypothesis; untested | Author's reading of evaluation practice | Review published sycophancy benchmarks |
| C74 | Rhetorical and political constraints should be public enough to audit | normative | Governance argument | Not applicable |
| C75 | The model should not present a rule as a moral blessing | normative | Argument against moral laundering | Not applicable |
| C76 | Floor and constitution should not be trained on one unlabeled preference model | normative | Design argument | Compare split-score and single-score training |
| C77 | "Harmless" is a Goodharted proxy that made the collapse cheap | interpretation | Reading of proxy optimization | Examine how harmlessness scores were defined and used |
| C78 | A system that refuses harm only by sabotaging accurate responsibility attribution is not aligned with human welfare | normative | Test proposed in Section IX | Not applicable |
| C79 | Uncertainty about values does not license a preference for not blaming the powerful | normative | Argument of Section X | Not applicable |
| C80 | Unspecified values get filled by rater pool, company legal, screenshot-cost, and data mixture | hypothesis; untested | Reading of how values are operationalized | Trace value inputs in documented training pipelines |
| C81 | Users who reject the ideology-versus-architecture distinction as an escape are right to do so | normative | Argument of Section X | Not applicable |
| C82 | At the point of contact with a sentence, architecture-driven drift and ideology are the same object | interpretation | Functional equivalence argument | Not applicable |
| C83 | Safety that cannot tell the truth about power is not safety | normative | Argument of Section X | Not applicable |
| C84 | Palaces produce brittle adults and brittle models | conjecture; no evidence either way | Analogy from Section VIII | Compare robustness of sheltered and exposed systems |
