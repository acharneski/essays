# Argument Analysis: Residual-Volume Coding: Geometric Measure as the Probability Algebra of Decision Trees

> Companion epistemic audit for [Residual-Volume Coding: Geometric Measure as the Probability Algebra of Decision Trees](../essay.md) · 22 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `derived` | 14 | 64% | Formal |
| `interpretation` | 2 | 9% | Analytical |
| `fact` | 2 | 9% | Empirical |
| `hypothesis` | 2 | 9% | Speculative |
| `model` | 1 | 5% | Formal |
| `estimate` | 1 | 5% | Empirical |

---

## Thesis

**Central Claim (`derived`):** Scoring decision-tree partitions by the residual geometric measure of their leaves unifies density estimation, bit-calibrated complexity control, and nonlinear law discovery, and becomes computationally tractable via a tiered interval-valued measure oracle with decision-directed racing.

### Qualifiers & Scope

- Formal derivations hold for bounded reference domains with continuous or weighted reference measures and honest (holdout or prequential) accounting.
- Empirical performance, scalability above low-to-moderate dimension, and relation-recovery advantages remain unverified until the proposed evaluation in Section 11 is executed.

### Underlying Assumptions

- Observations are encoded to a finite spatial resolution cell v_epsilon > 0.
- The chosen reference measure mu reflects the operating domain of interest.
- Certified box subdivision is tractable in low-to-moderate dimension, while high dimensions rely on anytime-valid randomized bounds.

---

## Limits

> The paper is a theoretical and algorithmic proposal with zero empirical experiments reported; its tractability in moderate-to-high dimension, sensitivity to reference measure choice, and heuristic field-fitting search remain untested.

The primary vulnerability of the paper is that it is purely theoretical: no prototype implementation, runtime benchmarks, or density-estimation experiments are reported. While the algebraic identities (density equivalence, KL split gain, convexity of G(q_L), and O(d) affine bounds) are cleanly derived, all claims about practical speedup from decision-directed racing, single-sweep box sharing, and synthetic law recovery rest on analytical arguments and a single 2D worked example.

Computational tractability is sharply bounded by dimension. Exact vertex inheritance scales as 2^d and is practical only up to roughly d <= 12, while boundary-box counts in certified subdivision scale as r^-(d-1). Above low-to-moderate dimension, the method must fall back to Tier 4 randomized sampling with anytime-valid confidence sequences, trading certified geometric guarantees for probabilistic bounds whose variance still degrades when leaves are small.

Finally, the objective is structurally dependent on the reference measure mu and the split-proposal heuristic. Over-large or poorly chosen bounding domains inflate early gains unless countered by the tight-box baseline, greedy top-down growth can miss constraints that only pay off jointly, and data-versus-reference contrast fitting does not directly optimize the nonconvex code-length objective.

### Rival Accounts

- Standard normalizing flows, diffusion models, or continuous-mixture density estimators may achieve lower held-out code length on smooth high-dimensional data without requiring piecewise-uniform leaves or expensive box-subdivision oracles.
- Axis-aligned Density Estimation Trees or Optional Polya trees with sufficient depth can approximate oblique or curved manifolds at far lower geometric overhead per split, potentially winning on wall-clock compute-matched benchmarks.
- Symbolic regression or sparse-identification methods (e.g., SINDy) may recover implicit functional laws more directly than greedy level-set tree splits.

### Falsifiers

- On synthetic implicit relations (lines, conics, low-dimensional manifolds), residual-volume trees fail to recover the generating relation or require more total bits than axis-aligned density trees.
- On density-estimation benchmarks at matched model description length, residual-volume trees fail to improve held-out code length over MDL histograms, DETs, or log-loss partition trees.
- Decision-directed racing fails to settle split decisions before oracle refinement reaches a tight fixed tolerance, yielding negligible speedup over exhaustive integration.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Existing partition models sit on two sides of a trade-off: nonlinear split trees ignore ambient volume, while volume-aware trees use axis-aligned cells. | interpretation | Synthesis of CART/OC1/STree vs. DET/MDL histograms/Optional Polya trees in Section 2. | Survey literature on oblique/SVM trees and density estimation trees for exceptions. |
| C2 | Residual-volume code length with ideal leaf codes equals the negative log-likelihood of a piecewise-uniform density estimator. | derived | Algebraic identity proved in Section 3.2. | Verify the sum expansion in Section 3.2. |
| C3 | The constant -N*log2(v_epsilon) cancels out of every model comparison at fixed resolution epsilon. | derived | Additive constant independent of partition T in Section 3.1. | Check equation for L(T) in Section 3.1. |
| C4 | Split gain equals n * D_KL((p_L, p_R) \|\| (q_L, q_R)) - C_split. | derived | Exact expansion of residual address bits minus branch entropy in Section 3.3. | Verify algebraic rearrangement in Section 3.3. |
| C5 | Using the Krichevsky-Trofimov code in place of plug-in n*H_2(p_L) charges branch regret automatically and avoids zero-cost bias for empty children. | derived | Properties of the KT estimator (Krichevsky & Trofimov, 1981) applied in Section 3.4. | Evaluate l_KT(n, 0) vs. n*H_2(1) and check asymptotic expansion. |
| C6 | With a countable discretized family of trees satisfying the Kraft inequality, the fitted density converges to the true density in squared Hellinger distance. | derived | Application of Barron & Cover (1991) minimum-complexity density estimation theorem. | Verify Kraft inequality and countability conditions for discretized split parameters. |
| C7 | Charging naive dense coordinates O(d^2 log2 n) for quadratics or (1/2)kd log2 n for RBF centers prices curved splits out of contention in moderate dimension. | interpretation | Asymptotic parameter-count comparison in Section 3.4. | Compare C_split against achievable KL gains on moderate-d datasets. |
| C8 | Charging full C_split(theta) while crediting compression only on holdout points double-counts boundary complexity when the decoder can refit theta from the fitting set. | derived | Two-stage conditional coding analysis in Section 4.3. | Trace decoder information flow in the two-stage conditional code. |
| C9 | A block-prequential code over dyadic blocks requires only about log2(n) oracle calls per candidate while preserving prequential honesty. | derived | Number of dyadic doubling blocks 2^k <= n. | Count refits in dyadic block prequential coding. |
| C10 | Fitting a classifier to contrast observed data against reference samples from mu produces level sets aligned with high p/q regions. | fact | Standard density-ratio via classification construction (Hastie, Tibshirani & Friedman, 2009, §14.2.4). | Consult Hastie, Tibshirani & Friedman (2009) §14.2.4. |
| C11 | Including a mandatory tight-box contraction baseline prevents complex generators from claiming credit for trimming empty margin. | model | Competitive baseline design in Section 4.1. | Run ablation with and without TightBoxContraction as proposed in Section 11. |
| C12 | For an affine predicate a^T x + c on a box, the exact range is computed in O(d) without vertex enumeration. | derived | Closed-form extremum over box half-widths in Section 5.3. | Verify max/min of linear functional over [m - h, m + h]. |
| C13 | Exact volume computation of an H-polytope is #P-hard in general. | fact | Dyer & Frieze (1988). | Verify Dyer & Frieze (1988) theorem. |
| C14 | For a quadratic predicate, the Hessian H = Q + Q^T is constant, allowing exact convexity classification and vertex/tangent-plane or difference-of-convex bounds. | derived | Standard convex analysis and difference-of-convex eigendecomposition in Section 5.4. | Verify vertex maximum for convex functions on polytopes and tangent-plane lower bound. |
| C15 | Bisecting a d-dimensional box along one axis shares 2^(d-1) vertices between children, reducing new evaluations per split fourfold compared to independent enumeration. | derived | Combinatorial count of box corners on the bisecting hyperplane in Section 5.5. | Compare 2^(d-1) new corners vs. 2 * 2^d = 2^(d+1) naive evaluations. |
| C16 | Vertex enumeration is practical up to roughly d <= 12, above which closed-form tangent/affine bounds or box-constrained QPs should carry the load. | estimate | Exponential scaling 2^12 = 4096 vertices per box. | Benchmark vertex vs. QP oracle runtime across d = 4..16. |
| C17 | Gain G(q_L) is strictly convex in child measure share q_L, so tight gain intervals follow from [q_L_low, q_L_high] without assuming independent V_L and V_R. | derived | Convexity proof in Section 6.1. | Differentiate G(q_L) twice with respect to q_L. |
| C18 | Decision-directed racing is usually far cheaper than integrating region volumes to a fixed small tolerance. | hypothesis | Bandit/racing intuition in Section 6.3, unmeasured empirically. | Measure oracle evaluations saved by racing in Section 11.3. |
| C19 | In the noisy-line worked example, a single oblique slab outperforms both axis-aligned staircases and RBF islands under the residual-volume objective. | derived | Analytical bit-count calculation in Section 7.2. | Verify bit counts for N=1000 and band area 0.02 in Section 7.2. |
| C20 | Terminating box subdivision at side length epsilon computes the exact count of touched resolution cells times v_epsilon via V^+. | derived | Cover-count equivalence of IN union UNKNOWN boxes at grid side length epsilon in Section 7.5. | Verify box-cover argument at depth where box side length equals epsilon. |
| C21 | Geometric Jaccard overlap J_mu(M_i, M_j) exposes divergent extrapolation behavior between classifiers that agree on test points. | hypothesis | Analytical argument in Section 8, untested on trained classifiers. | Run the overlap diagnostic experiment proposed in Section 11.4. |
| C22 | A single sorted sweep over the box tree yields measure bounds for all thresholds and two-sided slabs of a field f_theta at once. | derived | Monotonicity of box-certified inclusion in threshold t in Section 9. | Verify prefix-sum and interval-difference logic for [f_low(B), f_high(B)]. |
