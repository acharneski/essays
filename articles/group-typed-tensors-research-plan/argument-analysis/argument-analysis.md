# Argument Analysis: Group-Typed Tensors and Relaxed Representations: A Research Plan

*Typing tensor blocks by group representations and learning the groups themselves*

> Companion epistemic audit for [Group-Typed Tensors and Relaxed Representations: A Research Plan](../essay.md) · 16 tracked claims · Mode: `extracted`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `hypothesis` | 5 | 31% | Speculative |
| `fact` | 4 | 25% | Empirical |
| `derived` | 4 | 25% | Formal |
| `interpretation` | 1 | 6% | Analytical |
| `definition` | 1 | 6% | Formal |
| `model` | 1 | 6% | Formal |

---

## Thesis

**Central Claim (`hypothesis`):** Combining per-block group-representation typing, a soft Cayley table with differentiable group-axiom and non-degeneracy penalties, and basis-independent character evaluation provides a testable pipeline for discovering both group laws and irreducible representation decompositions from data.

### Qualifiers & Scope

- Research plan only; no experiments have been run yet
- Literature positioning rests on a non-systematic reading
- Full soft Cayley table scales as O(K^3), limiting direct table learning to moderate group orders

### Underlying Assumptions

- Target symmetries are finite or compact (orthogonalizable) or admit metric-preserving constraints for non-compact Lie groups
- Task loss plus identity anchoring and distinctness margins suffice to prevent collapse to trivial representations
- Annealing temperature and sharpness weight will discretize the soft Cayley table cleanly

---

## Limits

The positioning in §1 rests on a non-systematic reading of the literature, so the claim that no single work combines the three pieces may be wrong. Work on learned symmetry discovery is moving quickly, and a closer match may already exist. Hard-constrained equivariant methods with a good declared group may match or beat the relaxed approach whenever the group is known, in which case the benefit is limited to settings where the group is unknown. The toy problem uses a small, abelian, faithful symmetry, so results on it may not transfer to non-abelian groups, noisy real data, or networks with many typed blocks. The success thresholds in Table 4 are design targets chosen before any experiment, and they may prove too strict or too loose. Finally, the soft Cayley table scales cubically in the number of slots, which may force a switch to generators-plus-relations before the interesting groups are reached.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Several existing lines of work already cover territory closely related to group-typed and learned-symmetry representations | fact | Papers cited in Table 1 | Read the cited papers |
| C2 | No single work in Table 1 combines a learned soft Cayley table, per-block typing, and character-based evaluation | interpretation; literature search not systematic | Comparison of the gaps in Table 1 | Run a systematic literature search |
| C3 | Manifold structure lives in the space of representations and in orbits, not in the set of points of a representation space | definition | Stipulated reading for this piece | Not applicable; stipulated |
| C4 | A block typed by the trivial group is an ordinary embedding dimension, so the framework generalizes the untyped setup | derived | The trivial group acts as the identity | Check against the definitions in §2.1 |
| C5 | The dimension of the intertwiner space is a sum over irreps of multiplicity products times the endomorphism dimension, which is 1, 2, or 4 over the reals | fact | Schur's lemma [@serre1977] | Verify numerically on small groups |
| C6 | Representations of finite and compact groups can be made orthogonal | fact | Averaging an inner product over the group [@serre1977] | Textbook proof; numeric check for $C_n$ |
| C7 | Matrix associativity is automatic, while associativity of the soft table is not | derived | Matrix multiplication is associative and $P$ is unconstrained | Inspect the penalty definitions in §2.5 |
| C8 | Zero matrices satisfy the homomorphism penalty, and identity matrices satisfy every axiom penalty given a valid table | derived | Substitution into the penalties | Substitute and evaluate the losses |
| C9 | Annealing temperature and sharpness weight mirrors the Gumbel-Sinkhorn continuation strategy | model; analogy only | [@mena2018] | Compare annealing schedules empirically |
| C10 | The character $\operatorname{tr} G_k$ is invariant under conjugation | derived | $\operatorname{tr}(S G_k S^{-1}) = \operatorname{tr} G_k$ | Numeric check with random $S$ |
| C11 | The pipeline meets the success criteria in Table 4 on the toy problem | hypothesis; untested | Design targets, no experiments yet | Run the milestones in Table 7 |
| C12 | Stop-gradient alternation prevents collapse of the learned representation to $G\to I$ | hypothesis; untested | Reasoning about the trivial solution | Ablate the alternation in Phase 5 |
| C13 | Non-compact simple Lie groups such as the Lorentz group have no nontrivial finite-dimensional orthogonal representations | fact | [@knapp2002] | Consult a Lie group text |
| C14 | A relaxed group with nonzero residual acts as a useful inductive bias | hypothesis; untested | Analogy to residual pathway priors [@finzi2021b] | Compare against unconstrained and exactly equivariant models |
| C15 | Training with a recovered group outperforms training with hand-picked augmentations | hypothesis; untested | None yet | Compare on rotated MNIST and periodic time series |
| C16 | A single network can maintain many typed blocks, each with its own learned group, without collapse to the trivial type | hypothesis; untested | None yet | Scale the number of blocks in Phase 3 and Phase 5 |

---

## References

- [@serre1977] Serre, Jean-Pierre. *Linear Representations of Finite Groups*. Springer, 1977.
- [@mena2018] Mena, Gonzalo, David Belanger, Scott Linderman, and Jasper Snoek. "Learning Latent Permutations with Gumbel-Sinkhorn Networks." *ICLR*, 2018.
- [@knapp2002] Knapp, Anthony W. *Lie Groups Beyond an Introduction*. 2nd ed. Birkhauser, 2002.
- [@finzi2021b] Finzi, Marc, Gregory Benton, and Andrew Gordon Wilson. "Residual Pathway Priors for Soft Equivariance Constraints." *NeurIPS*, 2021.
