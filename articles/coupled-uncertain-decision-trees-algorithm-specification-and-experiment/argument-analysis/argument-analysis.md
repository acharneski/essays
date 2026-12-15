# Argument Analysis: Coupled Uncertain Decision Trees: Algorithm Specification and Experiment Plan

> Companion epistemic audit for [Coupled Uncertain Decision Trees: Algorithm Specification and Experiment Plan](../essay.md) · 19 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `derived` | 10 | 53% | Formal |
| `hypothesis` | 5 | 26% | Speculative |
| `fact` | 2 | 11% | Empirical |
| `needs-source` | 1 | 5% | Editorial |
| `interpretation` | 1 | 5% | Analytical |

---

## Thesis

**Central Claim (`hypothesis`):** Compiling box-uncertain observations into persistent point-trees coupled with a strict epistemic firewall between hard anchor-based support contraction and soft leave-one-out variational inference enables joint partition learning, backward uncertainty tightening, and honest characterization of competing latent Rashomon theories without self-consumption or false certainty.

### Qualifiers & Scope

- First prototype scope is restricted to bounded numeric features, axis-aligned box uncertainty, categorical/partial labels, and fixed-topology core operations before structural learning.
- Explicitly concedes that uncertain decision trees themselves are not novel; novelty claims are restricted to the persistent coupled point-tree, joint anchor contraction with partial-label disambiguation, the hard/soft firewall, and the latent Rashomon set.
- Acknowledges that BOUNDS envelopes are inner or conditional approximations rather than certified global outer bounds for the non-convex coupled problem.

### Underlying Assumptions

- Independent axis-aligned box uncertainty is a useful first-approximation representation, though E5 tests its breakdown under correlated diagonal uncertainty.
- Sufficient singleton-label anchors exist (10-20% anchor floor in experiments, or subtree anchors) for Clopper-Pearson exclusion tests to operate without becoming inert in high dimensions.
- The free-energy objective F(θ) accurately captures the trade-off between label explanation and divergence from the geometric prior π.

---

## Limits

> This is a pre-implementation specification and experiment plan whose empirical hypotheses are entirely untested; its hardest architectural risks are anchor scarcity in high dimensions, non-convexity of BOUNDS envelopes, fragment blowup near curved boundaries, and unverified novelty against credal/Rashomon tree literature.

First, because no experiments have been executed yet, every performance, calibration, and latent-recovery claim (H1.1 through H11) is a hypothesis awaiting the 6-gate experimental suite. In particular, the hard layer's reliance on singleton-label anchors inside single leaves may become nearly inert in moderate-to-high dimensions (such as d=30 in Breast Cancer Wisconsin) unless subtree anchors or wide-interval floors are present.

Second, the coupled problem is non-convex because leaf semantics Φ depend on fragment masses W. As Section 5.6 candidly states, neither the ensemble envelope nor the local convex envelope is a certified global outer bound, meaning BOUNDS can still underestimate true model-space uncertainty even after CHALLENGE saturates.

Third, the axis-aligned box representation cannot express correlated feature uncertainty (tested in E5), and fixed-topology CHALLENGE cannot discover explanations requiring splits absent from the master tree without topology-union extensions. Finally, Section 9 notes that novelty claims across eight related literatures (uncertain, credal, soft, partial-label, and Rashomon trees) have not yet been verified against specific citations.

### Rival Accounts

- Conventional probabilistic-routing uncertain trees or bootstrap ensembles (B3/B7) may achieve comparable predictive accuracy with far lower implementation and fragment-management complexity if latent reconstruction is not required.
- Polytope or union-of-boxes representations may be necessary from the outset in real-world sensor or medical domains where feature measurement errors are strongly correlated.
- Existing credal decision tree or Rashomon-set algorithms in the literature may already address substantial portions of the uncertainty-quantification goals without persistent point-tree compilation.

### Falsifiers

- Experiment E0 showing any divergence from standard CART under S1 on exact degenerate-interval data.
- Experiments E1 or E3 showing non-zero false exclusion under clean labels, negative latent information gain, or confident mass (>0.9) on wrong modes.
- Experiment E6 showing that even with leave-one-out, marginalization, and the firewall, mass concentration and false certainty grow monotonically under collective initialization.
- Experiment E7 showing that Level 0 box contraction underperforms relaxed contraction levels on calibration, false certainty, or latent recovery.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Probabilistic routing of uncertain instances through decision trees is established machinery, whereas persistent coupled point-trees, joint anchor contraction with partial-label disambiguation, the hard/soft firewall, and latent Rashomon sets are the proposed novel contributions. | needs-source; Prior literature areas are listed in §9 for future verification without formal citations | Author's novelty scoping in Sections 1 and 9. | Conduct systematic literature review across uncertain, credal, partial-label, and Rashomon decision-tree papers. |
| C2 | Factorizing geometric prior mass π_{in} along tree edges using 1D length ratios avoids forming d-dimensional volumes and prevents floating-point underflow at moderate dimension (d=30). | derived | Product of per-dimension interval ratios equals box volume ratio while keeping intermediate factors in (0, 1]. | Verify numerical precision on d=30 Breast Cancer Wisconsin intervals in E10. |
| C3 | A theory space filtered by a different loss than the one its anchor theory θ_0 minimizes would be incoherent because perturbed theories could appear to fit better than θ_0. | derived | Optimization consistency requirement between θ_0 and the sublevel set T_ε. | Verify that defining T_ε with F(θ) guarantees F(θ_0) is the minimum over discovered restarts. |
| C4 | Leave-one-out statistics remove direct i → ℓ → i self-consumption but do not block collective feedback (i → ℓ → i' → ℓ → i) where symmetric observations herd onto an arbitrary answer. | derived | Graph analysis of symmetric multi-observation coupling in variational updates. | Test collective initialization under E3 and E6. |
| C5 | Strict inequality routing at threshold t prevents non-degenerate intervals touching t from spawning zero-volume fragments while keeping exact point intervals at t consistent with x_j < t. | derived | Case analysis of interval endpoints relative to split test x_j < t. | Verify the 'No degenerate fragments' property in the §7 randomized test suite. |
| C6 | Applying uncorrected Clopper-Pearson exclusion tests across L leaves and C classes makes false exclusions near-certain in deep trees, requiring family-wise correction α'_{excl} = α_{excl} / (L · C). | derived | Multiple-hypothesis testing error inflation across L × C cells. | Verify family-wise error control in E1 and E9. |
| C7 | SUPPORT SOLVE is guaranteed to terminate and is independent of observation order because supports only shrink through finitely many thresholds under synchronous frozen-exclusion sweeps. | derived | Monotone contraction on a finite threshold grid with synchronous sweeps. | Run order-invariance randomized property checks from §7. |
| C8 | Alternating between w_i and q_i on partial labels creates within-point self-consumption invisible to leave-one-out, so partial labels must be marginalized during SOLVE. | derived | Feedback loop between a single observation's latent position and its own soft label estimate. | Compare marginalized vs. alternating updates (A11) in Experiment E6. |
| C9 | Repelling from the nearest previous theory rather than the sum of all previous theories prevents complementary theories on the simplex from summing to a constant and canceling repulsion. | derived | Simplex geometry of complementary probability vectors. | Verify CHALLENGE repulsion behavior on symmetric 2-theory synthetic cases (E2). |
| C10 | With leaf semantics Φ fixed, maximizing or minimizing fragment mass w_{iℓ*} under a per-observation free-energy budget has a monotone exponential-tilt solution found exactly by 1D bisection. | derived | Convexity of KL-regularized linear objective and monotonicity in Lagrange multiplier ν. | Verify bisection convergence and envelope nesting in §7. |
| C11 | Neither the ensemble envelope nor the local convex envelope is a certified global outer bound because Φ depends on W and the coupled problem is non-convex. | fact | Mathematical structure of coupled non-convex optimization. | Confirm non-convexity of F(W, Φ(W)) and enforce UI disclosure requirement. |
| C12 | Using anchor count as a tree-growth stopping criterion would halt growth after two or three splits once boxes straddle multiple dimensions. | interpretation | Geometric scaling of box straddling across orthogonal splits. | Track per-node anchor counts vs. depth in E4 and E10. |
| C13 | Centering corrupted intervals on the true latent point leaks the answer through the midpoint and invalidates latent-recovery metrics. | fact | Statistical artifact of symmetric midpoint leakage. | Verify uniform random truth placement within intervals in §8.1. |
| C14 | Fragment-level metrics are confounded by tree depth because shattering an observation into more fragments mechanically lowers its largest fragment mass. | derived | Normalization of probability mass over increasing partition cardinality. | Compare fragment-level vs. fixed evaluation-cell metrics in E4. |
| C15 | In Experiment E1 (Uncertain XOR), support solve trims straddling observations at small widths with zero false exclusion, and latent recovery exceeds prior baseline B5 while approaching oracles B6-T and B6. | hypothesis | Pre-registered experimental hypothesis H1.1-H1.2. | Execute Experiment E1 at stage gate 2. |
| C16 | In Experiment E2, CHALLENGE discovers at least two near-equally predictive theories leaning on different correlated features (x vs. y) with a flat diversity-fit curve. | hypothesis | Pre-registered experimental hypothesis H2.1-H2.2. | Execute Experiment E2(a) and E2(b) with topology union. |
| C17 | In Experiment E6, removing leave-one-out, alternating partial-label updates, or leaking weights into support causes mass concentration and false certainty to increase monotonically without improving true-cell mass. | hypothesis | Pre-registered self-reinforcement hypothesis H6.2. | Execute Experiment E6 at stage gate 3. |
| C18 | Level 0 box contraction matches or beats relaxed contraction levels (1, 2, free) on false exclusion, false certainty, and calibration in Experiment E7. | hypothesis | Pre-registered hypothesis H7.1 testing the specification's central crispness bet. | Execute Experiment E7 at stage gate 4 with verified active anchor floor. |
| C19 | Ranking observation-feature pairs by expected envelope reduction in Experiment E11 shrinks total envelope width and theory count substantially more per measurement than random or widest-interval selection. | hypothesis | Pre-registered hypothesis for measurement recommendation. | Execute Experiment E11 on E2 and Breast Cancer at stage gate 5. |
