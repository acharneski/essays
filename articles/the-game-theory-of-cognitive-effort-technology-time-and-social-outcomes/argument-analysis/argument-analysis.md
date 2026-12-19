# Argument Analysis: The Game Theory of Cognitive Effort: Technology, Time, and Social Outcomes

> Companion epistemic audit for [The Game Theory of Cognitive Effort: Technology, Time, and Social Outcomes](../essay.md) · 15 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `hypothesis` | 4 | 27% | Speculative |
| `model` | 3 | 20% | Formal |
| `derived` | 3 | 20% | Formal |
| `normative` | 2 | 13% | Prescriptive |
| `needs-source` | 1 | 7% | Editorial |
| `conjecture` | 1 | 7% | Speculative |
| `interpretation` | 1 | 7% | Analytical |

---

## Thesis

**Central Claim (`model`):** Rational individuals underinvest in cognitive effort and converge on cognitive-offloading equilibria not because technology inevitably 'dumbs down' users, but because temporal discounting, habit-switching costs, public-goods externalities, and degraded signaling incentives shift private returns below social optima when technology's substitution effect outweighs its complementarity.

### Qualifiers & Scope

- Technology itself is treated as neutral; equilibrium outcomes depend on whether complementarity exceeds marginal substitution.
- Formal proofs and numerical simulations are deferred to placeholder appendices in this draft.

### Underlying Assumptions

- Individuals optimize a discounted multi-period utility function over cognitive benefits, effort costs, and habit-switching costs.
- Collective intelligence generates positive social externalities (B > b) that private individuals do not internalize.

---

## Limits

> The paper is an unproved formal sketch with placeholder references and appendices, and its equations contain minor notation inconsistencies that prevent full deductive verification.

Although framed as a formal game-theoretic analysis, the paper's References, Appendix A (Mathematical Proofs), and Appendix B (Numerical Simulations) are all empty placeholders. Consequently, key claims—such as the existence of multiple equilibria in Section 4.2 or the exact conditions under which cognitive offloading dominates—are asserted rather than formally proved.

Several mathematical details require tightening before proofs can be completed. In Section 2.1, the discount factor $\delta$ multiplies switching costs $S(h_t, h_{t-1})$ rather than future continuation utility, whereas Section 4.1 suddenly introduces $\beta$ in front of the continuation value $\frac{\partial V_{t+1}}{\partial h_{t+1}}$ (and $\beta$ was already used as the exponent $T_t^{\beta}$ in Section 2.3). Similarly, $f(e_t, T_t) = e_t^{\alpha} T_t^{\beta} - \phi(T_t)e_t$ can become negative if $\phi(T_t)$ is large, implying technology actively destroys existing cognitive capital rather than merely substituting for effort.

Empirically, the paper introduces three 'empirical observations' in the Introduction without citing any cognitive-science, education, or labor-economics studies, and treats cognitive effort as a scalar $e_t$ rather than distinguishing between low-value rote effort (which technology productively replaces) and high-value conceptual reasoning.

### Rival Accounts

- Productivity reallocation: Offloading routine cognitive tasks to technology may free finite human attention for higher-order synthesis, increasing net cognitive output even when raw effort $e_t$ on lower-level tasks falls.
- Bounded rationality and hyperbolic discounting: Underinvestment in learning may be driven more by present bias and attention scarcity than by rational multi-period optimization.

### Falsifiers

- Empirical studies showing that heavy users of cognitive tools (e.g., LLMs, symbolic solvers) develop stronger metacognitive and analytical skills over time rather than suffering net cognitive capital depreciation.
- Longitudinal data showing no correlation between initial habit-switching costs and age-related declines in new-skill adoption.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Individuals systematically underinvest in thinking, reasoning, and knowledge acquisition despite compounding long-term benefits, and this pattern has intensified with technology. | needs-source | Asserted as an empirical observation in the Introduction with no cited studies (References section is a placeholder). | Check empirical literature on cognitive offloading, automation bias, and educational skill retention. |
| C2 | Individual cognitive effort utility can be modeled as U_t(e_t, h_t, T_t) = B(e_t, h_t, T_t) - C(e_t) - delta * S(h_t, h_{t-1}). | model | Stipulated multi-period optimization objective. | Evaluate whether switching costs S belong in current-period utility vs. discounted future periods. |
| C3 | Technology's dual complementarity and substitution effects on cognitive capital accumulation can be modeled by f(e_t, T_t) = e_t^alpha T_t^beta - phi(T_t) * e_t. | model | Parametric functional form separating multiplicative amplification from linear substitution. | Check boundary behavior when phi(T_t) * e_t > e_t^alpha T_t^beta (negative f). |
| C4 | When social returns to collective intelligence exceed private returns (B > b), individual cognitive effort is undersupplied as a classic public goods problem. | derived | Follows from standard externality divergence between private marginal benefit and social marginal benefit. | Compare the private FOC (Section 4.1) against the social planner condition (Section 5.1). |
| C5 | If technology makes cognitive shortcuts less detectable, the signaling value of effort falls (partial s_t / partial T_t < 0), reducing incentives for genuine effort. | model | Application of Spence-style signaling logic to AI-assisted outputs. | Test whether AI-assisted credentialing or writing reduces effort investment in educational settings. |
| C6 | The individual's optimal effort satisfies partial B / partial e_t + beta (partial V_{t+1} / partial h_{t+1})(partial f / partial e_t) = partial C / partial e_t. | derived; Formal Bellman first-order condition, though beta collides with the exponent in Section 2.3. | Dynamic programming first-order condition. | Differentiate the Bellman equation with respect to e_t assuming interior solution and consistent discount factor notation. |
| C7 | The binary technology adoption game exhibits multiple equilibria: one where everyone uses technology as a complement and another where everyone uses it as a substitute. | conjecture; Asserted without formal proof (Appendix A is a placeholder). | Strategic complementarity argument from network and signaling effects. | Specify explicit payoff functions for g and Delta s_t and solve for Nash equilibria. |
| C8 | Path-dependent switching costs S(h_t, h_{t-1}) explain why cognitive abilities become harder to develop with age and create critical-period effects. | hypothesis | Economic interpretation of habit formation and neuroplasticity. | Test whether switching-cost proxies predict age-related learning slowdowns better than biological fluid-intelligence decline. |
| C9 | Comparing the social optimum against individual first-order conditions reveals systematic under-investment in cognitive effort. | derived | Presence of the positive social externality term partial G / partial h_i in Section 5.1. | Verify under rho > 0 vs. rho < 0 (conformity pressures could alter the sign of partial G / partial h_i). |
| C10 | Welfare-maximizing cognitive technology should satisfy partial^2 f / (partial e partial T) > phi'(T), so complementarity exceeds marginal substitution. | normative | Design criterion inferred from the production function in Section 2.3. | Test whether educational or AI interfaces designed for active scaffolding outperform turnkey answer generators on retention. |
| C11 | Cognitive effort should decline more rapidly with age for individuals with high initial switching costs. | hypothesis | Testable empirical prediction #1. | Run longitudinal cognitive-effort studies stratified by baseline cognitive rigidity. |
| C12 | Societies with stronger social returns to collective intelligence should show more complementary technology use. | hypothesis | Testable empirical prediction #2. | Compare cross-national AI/tool usage patterns (augmentation vs. automation) against institutional trust and R&D spillovers. |
| C13 | Early-life cognitive interventions should have larger long-term effects than later interventions. | hypothesis | Testable empirical prediction #3. | Compare long-term effect sizes of early-childhood vs. adult cognitive/metacognitive interventions. |
| C14 | Policy should prioritize metacognitive education, technology regulation favoring complementarity, and social rewards aligned with genuine cognitive effort. | normative | Policy prescriptions derived from the model's externality and signaling failures. | Evaluate feasibility and side effects of regulating AI interfaces for cognitive friction. |
| C15 | Technology itself is neutral; whether it 'dumbs down' users depends on how it shifts relative returns to effort versus offloading. | interpretation | Synthesis of the model's dual-parameter structure. | Assess whether architectural affordances of major platforms systematically bias returns toward offloading. |
