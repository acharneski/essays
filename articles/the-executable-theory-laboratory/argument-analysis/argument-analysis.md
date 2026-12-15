# Argument Analysis: The Executable Theory Laboratory

*A Project Plan for a Geopolitical Scenario Mapper Built on Competing, Calibrated, Agent-Authored Models*

> Companion epistemic audit for [The Executable Theory Laboratory](../essay.md) · 17 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `derived` | 4 | 24% | Formal |
| `interpretation` | 3 | 18% | Analytical |
| `normative` | 3 | 18% | Prescriptive |
| `model` | 2 | 12% | Formal |
| `hypothesis` | 2 | 12% | Speculative |
| `guess` | 1 | 6% | Speculative |
| `estimate` | 1 | 6% | Empirical |
| `needs-source` | 1 | 6% | Editorial |

---

## Thesis

**Central Claim (`normative`):** Geopolitical and strategic simulation should shift LLMs from runtime role-players to offline model compilers and critics that produce inspectable, differentiable probabilistic programs executed by an unintelligent engine, enabling empirical calibration, structural competition, and robust counterfactual mapping.

### Qualifiers & Scope

- Presented as a project plan and architectural specification; no empirical implementation or benchmark results yet exist.
- Explicitly acknowledges the small-data, high-parameter overfitting hazard in rare historical crises, requiring hierarchical priors, explicit measurement models, and synthetic ground-truth recovery before historical claims.
- Leaves ten architectural and methodological questions open, including ontology stopping rules, smoothness vs. discrete-decision fidelity, and residual hindsight leakage through recognizable trajectory shapes.

### Underlying Assumptions

- Strategic dynamics can be usefully approximated as a partially observed, differentiable dynamical system over an evolving entity-component world state.
- Smooth differentiable relaxations (sigmoids, softmax) preserve the essential qualitative behavior of discrete geopolitical decisions like mobilization or war.
- Separating world physics, sensing, belief filtering, goals, and policies is tractable enough to be compiled and cross-validated across historical crises.

---

## Limits

> This is an unbuilt architectural blueprint whose central promises—reliable LLM-authored probabilistic programs, gradient calibration on sparse historical crises, and hindsight-free anonymization—are untested hypotheses.

The document is a design proposal rather than an empirical report, so every claim about calibration accuracy, computational throughput (10^8 rollout steps), and automated ontology discovery is a projection rather than a measured result. In particular, compiling rich historiographical theories into a restricted, smooth, differentiable DSL (sigmoids and softmaxes) may strip away discontinuous regime shifts—such as alliances snapping or declarations of war—where threshold non-linearities are the essence of the event.

Second, the 'small-data, high-parameter trap' identified in Section 6.2 is far more severe than the proposed mitigations may resolve. Even with hierarchical priors and explicit measurement models, historical crises are heterogeneous and sparse; fitting nested theory-of-mind parameters (M_ij), noisy sensing functions (S_i), and transition physics (F) across a handful of episodes risks producing vast flat posterior ridges where almost any theory can be made to fit.

Third, both the symbolic anonymization firewall and the defensive-only solver guardrails face structural limits. Stripping entity names and dates cannot disguise iconic trajectory shapes (like the 1914 mobilization cascade or the 1962 quarantine), allowing frontier LLMs to leak memorized outcomes. Meanwhile, the line between 'defensive vulnerability analysis' and 'offensive deception optimization' over sensing functions is mathematically thin and difficult to enforce purely at the solver level.

### Rival Accounts

- Qualitative-historical irreducibility: Geopolitical crises turn on unique, path-dependent, non-ergodic institutional details and linguistic/cultural meanings that cannot be usefully compressed into a low-dimensional differentiable state vector W_t.
- Hybrid or bounded LLM-in-the-loop simulation: Purely mechanical differentiable DSLs may be too brittle to represent novel strategic actions, whereas structured LLM role-play constrained by formal game-state rules could capture semantic nuance that smooth DSLs miss.
- Classical econometrics and game theory without LLM model-synthesis: Domain experts hand-authoring parsimonious formal models avoid LLM hindsight leakage and opaque residual-fitting, even if they explore fewer structural hypotheses.

### Falsifiers

- In the Minimal Demonstration (Section 11), authoring agents fail to recover planted transition structures, parameters, and latent variables from synthetic ground-truth trajectories.
- Authoring agents achieve significantly higher predictive accuracy on anonymized historical episodes than on shape-matched synthetic episodes, showing hindsight leakage defeats the firewall.
- Differentiable relaxations of discrete strategic choices fail to reproduce known threshold escalations, or held-out historical cross-validation shows no improvement over simple baseline models.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | In conventional LLM role-play simulations (such as WarAgent), the model acts as both actor and world physics, leaving no separable causal model to inspect or falsify against history. | interpretation | Structural critique of LLM-as-agent geopolitical simulations [@waragent]. | Inspect WarAgent and similar LLM-agent simulation architectures to verify whether transition physics and actor decisions are separable. |
| C2 | Running thousands of stochastic counterfactual rollouts via runtime LLM calls is economically prohibitive compared to compiling theories ahead of time into a mechanical runtime. | derived | Cost scaling of O(rollouts × steps × actors) LLM API calls vs. vectorized array arithmetic. | Compare token inference cost of 10,000 multi-step multi-actor LLM rollouts against JAX/XLA execution cost. |
| C3 | Representing objective world state W_t as a typed entity-component store allows new latent variables to be proposed without breaking existing actor models that do not reference them. | derived | Software-architecture property of entity-component schemas with declared defaults. | Verify schema compilation behavior when adding new components to an entity-component store. |
| C4 | Separating world truth (W_t), noisy observation (O_{i,t}), and standardized belief filtering (B_{i,t}) allows secrecy, propaganda, espionage, and deception to be modeled as information-topology effects without scripted intrigue. | model | POMDP / state-space formulation of partial observability and sensing functions. | Test whether espionage and deception scenarios can be expressed purely via sensing-function perturbations. |
| C5 | Decomposing each actor into goals (G_i), predictive world model (M_i), and policy (P_i) allows rational-relative-to-a-bad-map behavior without ad-hoc irrationality. | model | Decision-theoretic decomposition separating preferences, beliefs/transition model, and choice rule. | Check whether historical miscalculations can be cleanly represented by varying M_i while holding G_i and P_i fixed. |
| C6 | Bounding recursive theory-of-mind depth at k <= 2 avoids rapid parameter proliferation while capturing first- and second-order strategic misperception. | guess | Heuristic cap chosen because historical evidence rarely constrains k > 2, explicitly flagged for experimental testing. | Compare held-out historical fit and parameter identifiability for k = 1, 2, 3. |
| C7 | Compiling authored artifacts into a restricted, typed, differentiable probabilistic programming language (e.g., JAX/NumPyro or Stan) enables HMC/VI calibration, ~10^8 vectorized rollout steps per phase diagram, and prevents sandbox escape or reward hacking. | estimate | Projected throughput and security properties of closed, XLA-compiled differentiable DSLs. | Benchmark a prototype JAX/NumPyro geopolitical model on commodity accelerators for step throughput and HMC convergence. |
| C8 | A symbolic anonymization firewall (stripping entity names, dates, and identifying details) sharply reduces hindsight leakage, though distinctive trajectory shapes can still leak clues. | hypothesis | Proposed anti-memorization safeguard whose residual leakage rate is explicitly untested. | Execute Section 11's test comparing agent performance on disguised historical episodes vs. shape-matched synthetic episodes. |
| C9 | Pre-compiling actor learning as Bayesian regime switching over a bank of candidate internal models preserves differentiability, batchability, and counterfactual manipulability. | derived | Mixture-model reweighting via Bayes factors avoids mid-run code mutation that breaks autodiff and vectorization. | Verify exact differentiability and reproducibility of regime-switching mixture policies in JAX/NumPyro. |
| C10 | Making parameter provenance (TrackedParam[T]) a mandatory compile-time type and logging discarded models in an append-only manifest makes 'policy-based evidence making' detectable. | normative | Architectural accountability mechanism against cherry-picking and ungrounded equation authority. | Audit whether compile-time TrackedParam[T] and append-only manifests prevent selective reporting in practice. |
| C11 | Geopolitical calibration faces a severe small-data, high-parameter trap that requires linking latent variables to hard empirical proxies via explicit measurement models and using hierarchical priors. | interpretation | Standard Bayesian hierarchical modeling diagnosis applied to sparse historical crises. | Test posterior identifiability and out-of-sample predictive accuracy across multi-crisis datasets. |
| C12 | Enforcing a 'fix two, infer one' discipline over (G_i, F_hat_i, P_i) prevents inverse inference from dissolving silently into non-identifiable equivalence classes. | interpretation | Identification strategy for inverse decision-making under revealed-preference ambiguity. | Test whether rotating which of G_i, F_hat_i, P_i is inferred cleanly surfaces competing historical interpretations. |
| C13 | An adversarially pluralistic scientist panel (pairing realist, institutional, ecological, and subaltern priors) widens the hypothesis space judged by held-out cross-validation. | hypothesis | Proposed multi-agent diversity mechanism to counter single-tradition LLM bias. | Compare held-out residual reduction from an adversarial multi-tradition panel vs. a single scientist agent. |
| C14 | Decomposing counterfactual uncertainty into aleatoric, parameter, and structural uncertainty—and computing Sobol sensitivity indices with adjoint gradients—reveals which assumptions drive divergent outcomes. | derived | Standard variance-based global sensitivity analysis and ensemble Bayesian model averaging. | Verify Sobol index and adjoint gradient computation on a differentiable prototype. |
| C15 | The platform should validate itself on synthetic ground-truth recovery benchmarks before making any claims about historical episodes. | normative | Methodological validation discipline because real history has no known ground-truth generator. | Enforce synthetic recovery benchmark gates prior to historical deployment. |
| C16 | Automated search and gradient-based optimization aimed at crafting deceptive inputs or coercion traps against contemporary actor profiles should be blocked at the solver level. | normative | Dual-use weaponization safeguard embedded in solver architecture rather than usage policies. | Evaluate whether solver-level blocks can reliably separate defensive sensing sweeps from offensive deception synthesis. |
| C17 | Independent reviews from technical, scientific, ethical, commercial, and educational perspectives converged on this design with a consensus level around 0.91. | needs-source | Reported internal review consensus figure without linked review artifacts or scoring rubric in the document. | Provide or inspect the underlying five-perspective review logs and consensus calculation. |

---

## References

- [@waragent] WarAgent (cited in Section 2.1 as a formalization of LLM role-play geopolitical simulation).
