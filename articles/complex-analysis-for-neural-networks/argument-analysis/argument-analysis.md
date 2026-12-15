# Argument Analysis: Complex Analysis for Neural Networks

*A Closure-Based Derivation of the Generating Algebra of Neural Signal Transformations*

> Companion epistemic audit for [Complex Analysis for Neural Networks](../essay.md) · 20 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `fact` | 6 | 30% | Empirical |
| `hypothesis` | 4 | 20% | Speculative |
| `interpretation` | 3 | 15% | Analytical |
| `derived` | 3 | 15% | Formal |
| `normative` | 2 | 10% | Prescriptive |
| `model` | 1 | 5% | Formal |
| `conjecture` | 1 | 5% | Speculative |

---

## Thesis

**Central Claim (`hypothesis`):** Deriving the minimal generating algebra of neural signal transformations from operational closure over a recursively function-valued Hilbert continuum—using Ore extensions, degree-truncated noncommutative completion, and an event projection–lift adjunction—will unify analog, spiking, operator, and hypercomplex networks and test whether algebraic closure requires an undiscovered computational primitive.

### Qualifiers & Scope

- The proposal is a 24-month research programme whose central hypotheses (H1–H3) remain untested.
- The memristor table is used strictly as a methodological template; a blank cell counts as a prediction only if graded algebraic closure requires a generator.
- To avoid universal-approximation collapse and free-algebra explosion, closure is computed algebraically inside a fixed degree-k filtration rather than topologically.

### Underlying Assumptions

- A graded projective limit of vector-valued RKHSs or Sobolev spaces with decaying weights is isometrically isomorphic to H(X; C) and supports Fréchet differentiation.
- Nonlinear neural primitives can be projected onto a graded associative quotient via Carleman, jet, or Volterra truncation within pre-registered spectral-norm error bounds.
- Order-invariant noncommutative Gröbner-basis completion under 100+ randomized monomial orderings eliminates researcher confirmation bias in identifying primitive generators.

---

## Limits

> As an unexecuted research proposal, the programme's core mathematical existence theorem, associative-quotient tractability, and empirical utility remain unproven, and its central Ore-extension framing relies on linearizing intrinsically nonlinear neural operations.

The proposal's primary structural vulnerability is the gap between its exact mathematical setting and its trainable engineering quotient. Nonlinear neural operations (rectification, thresholding, saturation) do not distribute over addition and form a composition near-ring or coloured operad rather than an Ore extension. Linearizing them via Carleman or Volterra truncation up to degree k = 2, 3, 4 risks either losing essential non-polynomial behavior or introducing Gibbs-like oscillations near sharp thresholds, even with temperature-relaxed eventization.

Second, automated noncommutative Gröbner-basis completion is undecidable in general and doubly exponential in worst-case complexity. While degree-k truncation guarantees termination in principle, the compute budget may still be exhausted for realistic operator catalogues at k >= 3, leaving the invariant generating core undetermined or biased toward low-degree fragments.

Third, the overarching hypothesis H3—that algebraic closure will reveal a missing neural primitive analogous to Chua's memristor—depends sensitively on how the initial overcomplete catalogue and rewriting rules are formalized at Gate 1. Even with pre-registration and 100+ randomized monomial orderings, the choice of primitive operational definitions and filtration degree still shapes which commutators appear irreducible.

Finally, the proposal explicitly defers empirical validation to two domains (neuromorphic event perception and 1D/2D PDEs with discontinuities) and has not yet demonstrated that iso-FLOP and iso-latency Pareto improvements materialize over strong continuous-time baselines such as Mamba and Neural CDEs.

### Rival Accounts

- Universal-approximation / architectural pragmatism account: Neural expressivity and inductive bias are governed primarily by architectural topology, normalization, and optimization dynamics rather than an underlying algebraic number system.
- Operadic / categorical composition account: Neural computation is fundamentally a typed nonlinear composition operad or monoidal category; forcing it into a graded associative Ore-extension quotient discards the very nonlinearities that matter most.
- Closed-catalogue account: The existing repertoire of linear maps, pointwise nonlinearities, delays, integration, and threshold-reset already closes algebraically up to equivalence, meaning H3 is false and no missing primitive exists.

### Falsifiers

- Phase 2 Gröbner-basis reduction collapses the catalogue to generators of an existing finite-dimensional algebra with scalar coefficients.
- No graded associative quotient approximates the exact nonlinear/history-dependent composition structure within the pre-registered Gate 2 spectral-norm tolerance.
- Spiking networks (including LIF with reset) cannot be recovered as a projection (Pi, R) of the derived structure (falsifying H1), or [Pi, M] vanishes / lacks STDP-like timing asymmetry (falsifying H2).
- Degree-k algebraic closure requires no new generator outside the initial catalogue (falsifying H3), or a predicted generator fails to beat a blinded sham primitive at matched compute.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Most useful loss functions for complex-valued neural networks are real-valued and therefore non-holomorphic, requiring Wirtinger (CR) calculus for backpropagation. | fact | Standard result in complex-valued neural network literature (Kreutz-Delgado 2009; Trabelsi et al. 2018). | Verify Cauchy-Riemann conditions on real-valued scalar losses of complex arguments. |
| C2 | By Liouville's theorem, no activation function can be both bounded and everywhere holomorphic over the complex numbers. | fact | Classical theorem of complex analysis. | Consult any standard complex analysis text for Liouville's theorem. |
| C3 | Chua predicted the memristor in 1971 from an empty cell in the pairwise constitutive relation table of voltage, current, charge, and flux linkage. | fact | Cited to Chua (1971) IEEE Transactions on Circuit Theory. | Verify Chua (1971) and Strukov et al. (2008) Nature. |
| C4 | Neural signal variables (amplitude, event, phase, state, transport) are not bound by conservation laws or dimensional analysis, so an empty cell in their table is not automatically a physical prediction. | interpretation | Methodological critique distinguishing circuit theory's physical constraints from neural taxonomy. | Compare dimensional constraints in Maxwell/circuit equations with neural signal representations. |
| C5 | No existing literature combines recursively function-valued coefficients, operational neural generators, and a closure-derived multiplication table. | interpretation | Literature survey across hypercomplex NNs, neural operators, SNNs, rough paths/SSMs, and VSAs. | Survey recent ML theory papers for intersections of Ore extensions, RKHS neural operators, and Gröbner-basis closure. |
| C6 | Time-encoding machines show that a bandlimited signal can be perfectly recovered from its spike times if spike density exceeds a Nyquist-type bound. | fact | Cited to Lazar & Tóth (2004) IEEE Transactions on Circuits and Systems I. | Verify Theorem 1 of Lazar & Tóth (2004). |
| C7 | Parameterised hypercomplex multiplication (PHM) layers learn the structure tensor for performance rather than deriving it from operational closure, leaving the result uninterpretable as an operator algebra. | interpretation | Assessment of Zhang et al. (2021) PHM layers relative to the proposal's algebraic goals. | Inspect Zhang et al. (2021) ICLR to confirm structure tensors are unconstrained learned parameters. |
| C8 | Vector symbolic architectures choose their binding, bundling, and permutation operations for symbolic composition over scalar coefficients rather than deriving them from neural operations over function-valued coefficients. | fact | Standard definition of HRR (Plate 1995) and HDC (Kanerva 2009). | Verify Plate (1995) and Kanerva (2009). |
| C9 | Naive set-theoretic solutions to C ~ F(X, C) fail by Cantor's theorem whenever \|X\| >= 2, and Scott domains lack subtraction and Fréchet or Gateaux derivatives. | derived | Cantor's cardinality theorem and topological/order-theoretic properties of T_0 Scott domains. | Verify Cantor's theorem and standard domain theory (Scott 1976; Smyth & Plotkin 1982). |
| C10 | A projective limit of vector-valued RKHSs or Sobolev spaces with decaying weights satisfies C ~ H(X; C) isometrically and supports Fréchet differentiation and graceful finite truncation. | hypothesis | Proposed as the first theorem to be proved in Phase 0 for a stated kernel family. | Verify the Phase 0 proof of projective-limit existence, isometric isomorphism, and weight-decay convergence. |
| C11 | Because neural generators like differentiation and delay act on coefficient functions and do not commute with them, the signal space is an Ore-type skew extension rather than a bilinear scalar algebra. | derived | Follows from Leibniz rule (d f = f' + f d) and time-shift action (tau_s f = f(. - s) tau_s). | Check Ore extension axioms (alpha_i endomorphism, delta_i alpha_i-derivation) for linear neural operators. |
| C12 | Nonlinear primitives such as rectification and saturation form a composition near-ring or coloured operad, requiring Carleman/Volterra linearisation into a graded associative quotient for GPU execution. | model | Right-distributivity of nonlinear composition and Carleman linearization on monomial vectors up to degree k. | Verify Carleman linearization error bounds and spectral-norm convergence for smooth vs. sharp nonlinearities. |
| C13 | Spiking is the image of a stateful projection-reset operator (Pi, R) paired with a continuous lift Lambda forming an adjunction or Galois connection. | hypothesis | Working hypothesis H1 unifying analog, spiking, and operator networks. | Test whether LIF and graded-spike models are recovered as projections of the derived structure in Phase 6. |
| C14 | Surrogate gradients and eligibility traces for spiking networks arise as the formal adjoint of the temperature-smoothed projection-lift system (Pi_tau, Lambda). | conjecture | Centrepiece conjecture of Phase 5, not yet proved. | Derive the formal adjoint of (Pi_tau, Lambda) and test whether it reproduces standard surrogate gradient forms (Neftci et al. 2019). |
| C15 | Separating algebraic closure inside a degree-k graded filtration from topological closure avoids both universal-approximation collapse and free-algebra explosion. | derived | Universal approximation collapses topological closures to {+, scaling, sigma}, whereas unquotiented algebraic composition yields an infinite free monoid. | Verify finite-dimensionality of the degree-k quotient at fixed k. |
| C16 | Running automated noncommutative Gröbner-basis completion across 100+ randomized monomial orderings and taking the intersection isolates an order-invariant minimal generating core. | normative | Methodological safeguard against path-dependent reduction order and researcher confirmation bias. | Inspect Gate 1 protocol, ordering-sampling distribution, and compute-budget exclusion rules. |
| C17 | The memory-event commutator [Pi, M] is nonzero and reproduces refractory, adaptation, and STDP-like asymmetric plasticity dynamics. | hypothesis | Working hypothesis H2 with explicit failure criteria if [Pi, M] vanishes or lacks timing asymmetry. | Compute [Pi, M] normal form in Phase 4 and evaluate against pre-registered STDP kernel criteria. |
| C18 | Closure of the neural transformation catalogue inside the degree-k graded filtration requires at least one new generator outside the current architectural catalogue. | hypothesis | Working hypothesis H3—the primary falsifiable prediction of the research programme. | Check whether Phase 4 completion at degree k requires adjoining a new generator across all completed orderings. |
| C19 | Over noncommutative algebras such as the quaternions, the naive difference-quotient definition of holomorphy forces functions to be affine (Fueter's obstruction). | fact | Classical result in quaternionic/Clifford analysis (Fueter 1934; Brackx et al. 1982). | Verify Fueter (1934) and Brackx, Delanghe & Sommen (1982). |
| C20 | Retreating to a bare category or semigroupoid without a graded associative quotient within pre-registered error tolerance would count as evidence against the programme's thesis. | normative | Pre-registered methodological commitment preventing unfalsifiable post-hoc reframing. | Verify Gate 2 projection-error threshold and Phase 3 reporting commitments. |

---

## References

- [@chua1971] Chua, L. O. (1971). Memristor — The missing circuit element. *IEEE Transactions on Circuit Theory*, 18(5), 507–519.
- [@fueter1934] Fueter, R. (1934). Die Funktionentheorie der Differentialgleichungen Δu = 0 und ΔΔu = 0 mit vier reellen Variablen. *Commentarii Mathematici Helvetici*, 7, 307–330.
- [@lazar2004] Lazar, A. A., & Tóth, L. T. (2004). Perfect recovery and sensitivity analysis of time encoded bandlimited signals. *IEEE Transactions on Circuits and Systems I*, 51(10), 2060–2073.
- [@neftci2019] Neftci, E. O., Mostafa, H., & Zenke, F. (2019). Surrogate gradient learning in spiking neural networks. *IEEE Signal Processing Magazine*, 36(6), 51–63.
- [@ore1933] Ore, O. (1933). Theory of non-commutative polynomials. *Annals of Mathematics*, 34(3), 480–508.
