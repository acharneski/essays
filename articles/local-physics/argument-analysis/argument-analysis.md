# Argument Analysis: Spacetime as Precipitate

*Constraint accretion, partial determination, and the refinement picture of physical reality*

> Companion epistemic audit for [Spacetime as Precipitate](../essay.md) · 50 tracked claims · Mode: `extracted`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `interpretation` | 12 | 24% | Analytical |
| `conjecture` | 9 | 18% | Speculative |
| `hypothesis` | 8 | 16% | Speculative |
| `fact` | 7 | 14% | Empirical |
| `derived` | 7 | 14% | Formal |
| `model` | 3 | 6% | Formal |
| `guess` | 2 | 4% | Speculative |
| `definition` | 1 | 2% | Formal |
| `secondhand` | 1 | 2% | Empirical |

---

## Thesis

**Central Claim (`conjecture`):** The primitive object of physics may be a network of local constraints rather than a maximally instantiated state evolving on a pre-existing spacetime manifold; under this refinement picture, determination is a local accumulating quantity, observation is mesh refinement, decoherence is rigidification, and spacetime geometry and history precipitate as macroscopic order parameters.

### Qualifiers & Scope

- The elementary propositions in §4 follow nearly trivially from commutativity; the physically substantive claims (deriving quantum amplitudes/Born rule, non-monotone coordination-freedom, and Lorentzian 3+1 signature) remain open conjectures.
- The Ising sequential-conditioning toy model in §7 is classical and has not yet been numerically simulated for this paper.
- If determination density R proves unobservable even in principle, the framework reduces to an interpretation rather than a distinct physical theory.

### Underlying Assumptions

- The historical trend in physics from Newton to relativity, QFT, and gauge theory reflects a genuine reduction in global synchronization structure.
- Mathematical tools from inference, sheaves, factor graphs, and distributed consistency (CRDTs/CALM) can serve as ontology rather than mere epistemic bookkeeping.

---

## Limits

The elementary propositions in §4 are derived, but they are nearly trivial: they follow from the commutativity of intersection and of the semiring product. Everything that would make the framework physics and not reformulation is conjectural. The three largest gaps appear in §9 as P1, P2 and P4. The framework does not derive complex amplitudes or the Born rule, it has no consistency notion that covers non-monotone refinement, and it has no derivation of Lorentzian signature.

The toy model in §7 has not been run for this piece. Every phenomenological claim in §7.3 is an expectation drawn from known Ising behavior, and the correspondence between those known results and the specific quantities $R$, $\rho$ and retrodictive refinement is untested.

There is also a conceptual tension. The global admissible set $\Omega$ is itself a global object with no temporal location, and its consistency changes are instantaneous (§4.5). A critic can say that the framework removes global synchronization while retaining a global mathematical object, and that no-signaling is then imposed by hand through the selection principle. The reply in the text is that $\Omega$ is a constraint and not a clock, but this has not been shown to be more than a verbal distinction.

Rival accounts exist at every level. Standard quantum theory with an explicit foliation, Everettian branching, pilot-wave theories and objective collapse models all account for the same laboratory phenomena, and the framework competes with them only where it makes distinct predictions, which §10 shows are few and weak. Causal sets, tensor networks and hypergraph rewriting pursue emergent geometry without any notion of determination density and may reach the same results without it. Finally, if determination density turns out to be unobservable even in principle (P5), the framework reduces to an interpretation.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Physics has moved steadily toward less global structure and more local structure | interpretation | Reading of relativity, QFT, entanglement and gauge theory | Look for foundational advances that added global structure |
| C2 | The Newtonian template carries three hidden commitments: maximal instantiation, foliability, and generation over inference | interpretation | Reading of standard formulations | Test against formulations that deny each commitment |
| C3 | Distributed-database architectures are a useful analogy for the Newtonian, relativistic and precipitory pictures | model | Analogy | Check whether the conclusions survive without the analogy |
| C4 | Smooth spacetime is a stable macroscopic order parameter left after local indeterminacy averages out | conjecture | Phase-transition analogy | Exhibit a constraint model with smooth emergent geometry |
| C5 | Spacetime is the large-scale appearance of constraint-network stabilization, not a container for it | conjecture | Central claim of the program | Derive emergent Lorentzian geometry (P4) |
| C6 | Quantum nonlocality and contextuality are obstructions to gluing locally compatible sections into a global section | fact | [@abramsky2011] | Read the cited paper |
| C7 | Determination is the fraction of the log-size of a region's configuration space eliminated by constraints | definition | Stipulated in §4.3 | None; definitional |
| C8 | Indeterminacy is primitive and determination is emergent | conjecture | Core postulate | No current test; see §10 for candidate handles |
| C9 | Adding constraints can only shrink realizable sets and raise determination | derived | Appendix B | Check the proof |
| C10 | The admissible set does not depend on the order of constraint insertion | derived; idempotence only in Boolean and tropical cases | Appendix B | Check the proof |
| C11 | Agents that have received the same Boolean constraints agree on the admissible set, regardless of delay or duplication | derived | Appendix B | Check the proof |
| C12 | Monotone programs are exactly those computable consistently without coordination | fact | [@hellerstein2020] | Read the cited paper |
| C13 | Reality is progressively refined rather than progressively updated | interpretation | Propositions 2 and 3 | Test whether an ordered-update formulation is needed for any physical prediction |
| C14 | A constraint inserted at a site can change a distant local estimate only after as many propagation steps as the graph distance | derived | Appendix B | Check the proof |
| C15 | The refinement cone is analogous to a Lieb-Robinson bound | model | [@lieb1972] | Compare cone shapes in a concrete lattice model |
| C16 | The constraints the world is built from do not change realizable marginals outside their propagation cone | conjecture | Selection principle | Test whether it, with locality, yields quantum theory (P1) |
| C17 | The apparent uniqueness of a record's past is an emergent property of constraint density | interpretation | Glass example | Measure rigidity against apparent uniqueness in the toy model |
| C18 | Quantum Darwinism explains classical objectivity as redundant imprinting of pointer states on environmental fragments | fact | [@zurek2009] | Read the cited paper |
| C19 | Rigidity is the constraint-network formulation of the redundancy in quantum Darwinism | interpretation | Min-cut analogy | Compare rigidity with redundancy measures in a concrete model |
| C20 | The semiclassical limit of the complex semiring connects to the tropical semiring through Maslov dequantization | fact | [@litvinov2007] | Read the cited survey |
| C21 | In this framework the classical limit is a change of semiring | interpretation | Dequantization analogy | Carry out the limit in a lattice example |
| C22 | Interference is non-monotone refinement | interpretation | Cancellation of completions in the complex semiring | Exhibit the non-monotone case in a small tensor network |
| C23 | The CALM correspondence is not guaranteed to extend from monotone programs to the complex-weighted case | interpretation | Loss of monotonicity | Resolve P2 |
| C24 | Inserting a constraint can only shrink the history available to a region | derived | Proposition 1 | Check the proof of Proposition 1 |
| C25 | Present constraints contribute to settling a partially determined past, rather than revealing a settled one | conjecture | Reading of partial determination | No current test |
| C26 | Delayed-choice experiments are natural in the precipitation picture | interpretation | Choice as constraint on a shared region | Work out a delayed-choice case in a small network |
| C27 | An observation is one more constraint insertion | interpretation | Mesh refinement analogy | Check against measurement models that single out observers |
| C28 | Decoherence is the creation of an extremely rigid, high-resolution region of the network | hypothesis; untested | Redundant records remove alternative completions | See C46 |
| C29 | The arrow of time is the direction of increasing rigidity | conjecture | Monotone refinement in the Boolean shadow | Relate rigidity growth to thermodynamic entropy (P6) |
| C30 | Smooth geometry is the equation of state of a high-determination phase | model | Order-parameter analogy | Exhibit such a phase in a constraint model |
| C31 | The asymmetry of rigidification can distinguish timelike from spacelike relations | conjecture | Proposed candidate | Derive a partial order from rigidity gradients (P4) |
| C32 | In causal set theory a partial order plus a counting measure recovers Lorentzian geometry | secondhand; not rederived here | [@bombelli1987] | Read the cited paper and follow-up work |
| C33 | Several quantum gravity approaches find a spectral dimension near 2 at short distances | fact | [@carlip2017] | Read the cited review |
| C34 | Sequential conditioning gives a joint law independent of the order of insertion | derived | Chain rule of probability | Verify on exact small-lattice computations |
| C35 | At weak coupling, determination grows as isolated refined patches | hypothesis; untested | Known Ising correlation decay | Simulate §7.2 |
| C36 | At strong coupling, a single refinement can cascade determination far beyond its site | hypothesis; untested | Ordered-phase structure of the Ising prior | Simulate §7.2 |
| C37 | Near criticality, refinement cascades have power-law size distributions | hypothesis; untested | Critical-point scaling | Simulate §7.2 |
| C38 | Retrodictive refinement of a past region is largest at strong coupling | hypothesis; untested | Distant constraints are more informative at strong coupling | Simulate §7.3 retrodiction protocol |
| C39 | Sites inside large refined domains have high rigidity | hypothesis; untested | Max-flow reading of rigidity | Simulate and compute max-flow |
| C40 | Random k-XORSAT shows sharp clustering and satisfiability transitions as constraint density grows | fact | [@mezard2003] | Read the cited paper |
| C41 | Sequential conditioning never reaches the over-constraint catastrophe | derived | Constraints are drawn from the admissible set | Check by construction in small examples |
| C42 | The precipitation picture mainly reorganizes existing research threads | interpretation | Survey in §8 | Compare against each cited program |
| C43 | No-signaling is the weaker consistency notion that gives coordination-free agreement for complex-weighted refinement | conjecture | Open problem P2 | Prove or refute |
| C44 | Constraints are generated by the existing network | guess | Economy of explanation | Propose and test a concrete mechanism |
| C45 | Effective dimension varies with scale and local determination density | hypothesis; shared with other approaches | Precipitate cannot look smooth at constraint scale | Compare dispersion-relation predictions across approaches |
| C46 | Re-coherence cost scales with min-cut rigidity, not environment size | hypothesis; needs careful formulation | Decoherence as rigidification | Compare erasure cost for numerous-but-correlated versus few-but-independent records |
| C47 | Physics requiring a preferred global simultaneity is incompatible with the framework | interpretation | Precipitation invariance | Check against specific objective collapse models |
| C48 | Regions with very few interactions are less instantiated in a definite sense | conjecture | Finite constraint capacity | Look for signatures in primordial fluctuation statistics |
| C49 | Bell-type theorems rule out fully determined local hidden-variable completions unless extra assumptions are dropped | fact | [@bell1964] | Read the cited paper |
| C50 | If the program succeeds, the world was never a synchronized cluster but local fragments negotiating consistency | guess | Summary of the proposal | Depends on resolving P1, P2 and P4 |

---

## References

- [@abramsky2011] Abramsky, Samson, and Adam Brandenburger. "The Sheaf-Theoretic Structure of Non-Locality and Contextuality." *New Journal of Physics* 13, 113036, 2011.
- [@hellerstein2020] Hellerstein, Joseph M., and Peter Alvaro. "Keeping CALM: When Distributed Consistency Is Easy." *Communications of the ACM* 63(9), 2020.
- [@lieb1972] Lieb, Elliott H., and Derek W. Robinson. "The Finite Group Velocity of Quantum Spin Systems." *Communications in Mathematical Physics* 28, 251-257, 1972.
- [@litvinov2007] Litvinov, Grigori L. "The Maslov Dequantization, Idempotent and Tropical Mathematics: A Brief Introduction." *Journal of Mathematical Sciences* 140, 426-444, 2007.
- [@bombelli1987] Bombelli, Luca, Joohan Lee, David Meyer, and Rafael D. Sorkin. "Space-Time as a Causal Set." *Physical Review Letters* 59, 521, 1987.
- [@carlip2017] Carlip, Steven. "Dimension and Dimensional Reduction in Quantum Gravity." *Classical and Quantum Gravity* 34, 193001, 2017.
- [@mezard2003] Mézard, Marc, Federico Ricci-Tersenghi, and Riccardo Zecchina. "Two Solutions to Diluted p-Spin Models and XORSAT Problems." *Journal of Statistical Physics* 111, 505-533, 2003.
- [@bell1964] Bell, John S. "On the Einstein Podolsky Rosen Paradox." *Physics Physique Fizika* 1, 195-200, 1964.
