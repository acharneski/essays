# Argument Analysis: Abstract Computational Architectures on Quantum Graph Substrates: A Mathematical Framework for Non-Local Information Processing

> Companion epistemic audit for [Abstract Computational Architectures on Quantum Graph Substrates: A Mathematical Framework for Non-Local Information Processing](../essay.md) · 15 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `derived` | 7 | 47% | Formal |
| `conjecture` | 2 | 13% | Speculative |
| `hypothesis` | 2 | 13% | Speculative |
| `needs-source` | 1 | 7% | Editorial |
| `contested` | 1 | 7% | Analytical |
| `interpretation` | 1 | 7% | Analytical |
| `secondhand` | 1 | 7% | Empirical |

---

## Thesis

**Central Claim (`model`):** Allowing dynamic topology transformations on quantum graph substrates defines a computational model (QGP) that contains BQP within PSPACE—with oracle evidence for strict containment BQP < QGP—while polynomial non-local shortcuts yield at most polynomial speedup and the same formalism models social dynamics and emergent spacetime.

### Qualifiers & Scope

- Strict containment BQP != QGP != PSPACE is explicitly framed as an open conjecture (Conjecture 1) supported by oracle arguments.
- Substrate shortcuts are mathematical abstractions for complexity analysis, not physically realizable causality-violating wormholes.

### Underlying Assumptions

- Dynamic topology operators (add, remove, modify edges) execute in O(1) cost per step while preserving global unitarity.
- Graph size |V| + |E| remains polynomial in input size n.
- Social belief states and spacetime metrics can be meaningfully modeled via Hilbert-space overlaps on dynamic graphs.

---

## Limits

> Several of the paper's formal proofs contain gaps or internal tensions—including an exponential-time example placed inside polynomial QGP, an unproved QGP-completeness reduction, and unverified simulation numbers alongside an appended unexecuted test suite.

Several formal claims in Complexity Analysis and Open Problems conflict with standard complexity-theoretic definitions or with each other. In Section 6.1, the Graph Non-Isomorphism algorithm runs in O((|V|+|E|) sqrt(|V|!)) time—which is super-polynomial—yet the text asserts it lies in QGP ('Total complexity: O((|V|+|E|)sqrt(|V|!)) subseteq QGP'), contradicting QGP's definition as polynomial-size/time computation. Similarly, Theorem 7 asserts QGP subseteq QMA intersect QCMA via a two-sentence sketch, while Section 4.1's oracle separation relies on an oracle O deciding Hamiltonian Path (an NP-complete problem) without clarifying why BQP^O cannot also use binary search / self-reduction to reconstruct the path in polynomial queries.

Other theorems are proof sketches with missing technical steps: Theorem 5's O(sqrt(|V|/Delta)) search bound assumes U approx I on regular graphs and relies on ad-hoc runtime edge additions without proving how topology adaptation preserves the invariant subspace. Theorem 8's bounded-treewidth classical simulation overlooks that dynamic topology operators can increase treewidth mid-computation, and Theorem 10's claim that spacetime synthesis is 'QGP-complete' gives no explicit reduction.

Finally, Section 4.3 reports precise empirical simulation metrics (e.g., tau = (2.31 +/- 0.18) log n / Delta, R^2 = 0.998) pointing to 'github.com/[anonymized]', yet lines 998–1649 append a second, unexecuted experimental specification suite containing syntax-broken Python snippets (e.g., dict key:value pairs inside list brackets) and a stray diff fence. The social-dynamics extensions also apply quantum formalism metaphorically without empirical validation against classical agent-based models.

### Rival Accounts

- Quantum circuits (BQP) with classical control feedback (measurement-based or adaptive quantum circuits) already capture dynamic connectivity updates without requiring a new complexity class strictly above BQP.
- Classical stochastic agent-based models, Ising/voter models, and graph neural networks explain opinion formation, echo chambers, and influence cascades without invoking quantum entanglement or Hilbert spaces.
- Loop quantum gravity and causal dynamical triangulations derive continuum spacetime via spin-foam / Regge-calculus path integrals without needing dynamic complexity-theoretic shortcuts.

### Falsifiers

- Proof that polynomial-size dynamic quantum graph evolutions with classical topology control are efficiently simulable in BQP (collapsing QGP = BQP).
- Demonstration that Hamiltonian-path self-reduction allows BQP^O to match QGP^O on ORACLE-HAMILTONIAN-PATH in polynomial queries.
- Benchmarks on real social network datasets showing quantum social graph models offer no accuracy or sampling advantage over classical baselines.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | For any polynomial p(n), QGP[p(n)] = QGP[0], meaning polynomial non-local shortcuts provide at most polynomial speedup. | derived | Theorem 3 proof simulating each shortcut via O(n) quantum-walk path traversal | Verify that path-simulation phases match the direct shortcut Hamiltonian for arbitrary edge weights. |
| C2 | The topology complexity class TCQ equals QGP for polynomial-size graphs. | derived | Theorem 4 mutual simulation between topology operators and QGP evolution | Verify that discrete edge-modify steps accurately approximate continuous-time Hamiltonian evolution. |
| C3 | GENERALIZED-QG-SEARCH finds a marked vertex with high probability in O(sqrt(\|V\|/Delta)) iterations for connected graphs with spectral gap Delta. | derived; proof assumes regular-graph mixing | Theorem 5 invariant-subspace amplitude amplification analysis | Check whether sin(theta/2) = sqrt(k/\|V\|) sqrt(Delta) holds on irregular graphs with adaptive edge additions. |
| C4 | For influence maximization on social graphs with c communities, QGP achieves O(sqrt(n)/sqrt(c)) speedup. | conjecture | Asserted theorem without proof in Section 3.2.1 | Compare with combinatorial k-subset search complexity O(sqrt(n choose k)) via Grover search. |
| C5 | BQP <= QGP <= PSPACE, with both containments conjectured to be proper. | derived; containment proved; properness conjectured | Theorem 1 circuit-to-graph and 2^n state-vector simulation proofs plus Conjecture 1 | Audit the oracle separation argument in Section 4.1 against standard self-reduction in BQP^O. |
| C6 | The information gain from k shortcuts in an n-vertex graph is bounded by O(k log n) bits. | derived | Theorem 6 endpoint-specification bit count combined with Holevo's bound | Verify whether constant-precision amplitude encoding suffices for arbitrary edge Hamiltonians. |
| C7 | Preliminary Qiskit/NetworkX simulations show dynamic walk mixing time tau = (2.31 +/- 0.18) log n / Delta and 2.1x query reduction with adaptive shortcuts. | needs-source | Reported in Section 4.3 with anonymized/unlinked repository | Inspect the simulation source code, random seeds, and raw output logs. |
| C8 | BQP <= QGP <= QMA intersect QCMA. | hypothesis | Two-sentence proof sketch in Section 4.4 | Verify whether a classical verifier can check a sequence of dynamic quantum graph evolutions in QCMA. |
| C9 | A QGP computation on an n-vertex graph with treewidth tw can be classically simulated in O(2^{O(tw)} poly(n)) time. | derived; holds if treewidth stays bounded | Theorem 8 tensor network contraction on tree decomposition | Verify that dynamic topology modifications do not increase treewidth beyond tw. |
| C10 | Simulating social dynamics on scale-free networks with preferential attachment is #P-hard even for classical models. | hypothesis | 4-step reduction sketch from #SAT in Section 5.0.1 | Verify that preferential-attachment degree distributions can embed arbitrary #SAT gadgets. |
| C11 | The category QGS of quantum graph substrates has all small limits and colimits (complete and cocomplete). | derived | Theorem 9 construction of products, coproducts, equalizers, and coequalizers | Verify Hamiltonian compatibility H_2(f_E(e)) = f_psi o H_1(e) o f_psi^dagger under coequalizer quotients. |
| C12 | Determining whether an n-vertex quantum graph substrate synthesizes into a smooth d-dimensional spacetime is QGP-complete. | conjecture | Informal proof sketch in Theorem 10 without explicit reduction | Construct an explicit polynomial-time reduction from an arbitrary QGP language to spacetime synthesis. |
| C13 | Dynamic topology morphing solves Graph Non-Isomorphism in O((\|V\|+\|E\|)sqrt(\|V\|!)) time, which is claimed to be in QGP. | contested; super-polynomial complexity contradicts QGP definition | Complexity analysis in Section 6.1 | Note that sqrt(\|V\|!) is super-polynomial and therefore not in polynomial-time QGP. |
| C14 | Substrate shortcuts are mathematical abstractions and cannot be physically implemented as instantaneous connections without violating causality. | interpretation | Explicit physical disclaimer in Section 5.4 | Consistent with relativistic no-signaling and photonic waveguide constraints. |
| C15 | Social networks often embed naturally in hyperbolic space with effective dimension d_eff ~ log n / log log n for scale-free networks. | secondhand | Standard network-geometry claim stated in Section 5.5.6 without specific citation | Check Krioukov et al. (2010) on hyperbolic geometry of complex networks. |

---

## References

- [@childs2009] Childs, A. M. (2009). "Universal computation by quantum walk." Physical Review Letters, 102(18), 180501.
- [@aharonov1993] Aharonov, Y., Davidovich, L., & Zagury, N. (1993). "Quantum random walks." Physical Review A, 48(2), 1687.
- [@kempe2003] Kempe, J. (2003). "Quantum random walks: an introductory overview." Contemporary Physics, 44(4), 307-327.
- [@aaronson2013] Aaronson, S. (2013). "Quantum computing since Democritus." Cambridge University Press.
- [@castellano2009] Castellano, C., Fortunato, S., & Loreto, V. (2009). "Statistical physics of social dynamics." Reviews of Modern Physics, 81(2), 591.
