# Argument Analysis: Embeddings from a Physicist

*Signature, Causality, and the Case Against Distance as a Primitive*

> Companion epistemic audit for [Embeddings from a Physicist](../essay.md) · 40 tracked claims · Mode: `extracted`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `derived` | 14 | 35% | Formal |
| `hypothesis` | 8 | 20% | Speculative |
| `interpretation` | 6 | 15% | Analytical |
| `guess` | 4 | 10% | Speculative |
| `fact` | 3 | 8% | Empirical |
| `normative` | 2 | 5% | Prescriptive |
| `model` | 1 | 3% | Formal |
| `secondhand` | 1 | 3% | Empirical |
| `conjecture` | 1 | 3% | Speculative |

---

## Thesis

**Central Claim (`interpretation`):** For causal and dependency data, machine learning should shift from distance-based resemblance embeddings to flat indefinite-signature spaces whose convex cones make scale-free reachability—rather than metric proximity or hyperbolic curvature—the representational primitive.

### Qualifiers & Scope

- Applies specifically to causal, dependency, and reachability-governed data—not pure resemblance tasks (near-duplicate images, paraphrases), where metric embeddings remain appropriate.
- Learned causal geometry is justified primarily under partial observability, implicit dependencies, or predictive tasks—not as a replacement for exact graph traversal on fully observed deterministic DAGs.
- The literature-gap claim rests on an informal search, and all proposed empirical gains (scale transfer, null-boundary calibration, scale-invariant training) remain untested hypotheses.

### Underlying Assumptions

- A broad class of practically important ML data is organized by asymmetric, transitive reachability (influence/constraints) rather than symmetric similarity.
- Geometric inductive biases that match the invariant structure of the data (scale-free cone orders) will generalize better across scales than mis-specified curved or metric priors.

---

## Limits

This essay could be wrong in several places. The survey in Section VI rests on an informal search, so the claimed gap may simply reflect work I did not find. Every claim tagged `hypothesis` or `conjecture` is untested here, and the central empirical bet, that flat cone embeddings transfer across scales where curved ones do not, could fail for reasons that have nothing to do with signature, such as optimization difficulty or noise in real graphs. A rival account is that hyperbolic entailment cones, box embeddings, or well-tuned asymmetric heads already capture most of the available benefit, and that the gain from Lorentz-invariant cones is small once models are trained on noisy data. Another is that exact graph indices (two-hop cover labeling, transitive-closure compression) leave little room for an approximate geometric index except under partial observation. The Penrose-diamond proposal has not been checked against the angular-ratio loss, and the compactifying map does not commute with dilations of the original coordinates, so scale invariance may survive only approximately. Finally, the optimization paradox is stated, not resolved: a loss that is exactly scale-invariant may still be hard to train.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Machine learning has borrowed indefinite signature only narrowly and mostly as scaffolding for curvature | interpretation | Reading of the literature in Section VI | Survey ML uses of pseudo-Riemannian geometry and classify their stated motivations |
| C2 | Signature entered ML as a computational convenience for implementing hyperbolic curvature, not as an object in its own right | interpretation | Use of the hyperboloid model in hyperbolic embedding papers | Check stated motivations in Lorentz-model papers |
| C3 | The sign of Q applied to a displacement is exactly invariant under positive rescaling | derived | Q(lambda v) = lambda^2 Q(v) | Direct algebra |
| C4 | The closed future cone of a Lorentzian form defines a partial order on points | derived | Convex cone containing no line gives reflexivity, transitivity, antisymmetry | Verify the three properties |
| C5 | Coordinate proximity and causal accessibility can come apart | derived | Spacelike pairs can be close; timelike pairs can be far | Exhibit explicit point pairs |
| C6 | Tight or saturated transitions concentrate on the null cone | hypothesis; untested | Null cone is the symmetry-preserved limit of reachability | Boundary-calibration test on PERT/CPM DAGs (Section VIII) |
| C7 | For well-behaved spacetimes the causal relation determines topology and conformal geometry | fact | [@hawking1976] [@malament1977] | Read the theorems and their regularity conditions |
| C8 | Data fundamentally about reachability should be represented with reachability as the primitive | normative | Physics precedent (Section III) | Compare against metric-first baselines on reachability tasks |
| C9 | Happens-before is a partial order on events in a distributed system | fact | [@lamport1978] | Read the paper |
| C10 | The light cone generalizes dependency structures that engineers rebuild by hand | model; lens, not literal | Analogy across Section IV examples | Test whether cone embeddings recover real DAG reachability |
| C11 | Learned causal geometry pays off mainly when dependency structure is partially observed, implicit, or predictive | hypothesis; untested | Exact traversal beats approximation on fully observed DAGs | Held-out-edge reachability experiments |
| C12 | Causal failures in real systems are usually blocked by constraints, not by large distance | interpretation | Examples: missing resource, permission, invariant | Audit failure causes in real traces |
| C13 | A built-in curvature scale is a mis-specified prior for scale-free causal systems | hypothesis; untested | Same motif sees different regimes at different scales | Zero-shot scale-transfer experiment |
| C14 | A flat signed space has a cone partition and no preferred scale | derived | Flatness and homogeneity of Q | Direct algebra |
| C15 | With q at least 2, a single (p,q) form does not by itself define a reachability order | derived | Timelike set is connected and not convex | Exhibit two timelike vectors with a spacelike sum |
| C16 | A product of Lorentzian future cones defines a partial order | derived | Product of convex cones containing no line is such a cone | Verify the three order properties |
| C17 | Fixed Lorentzian blocks with annealed soft-min avoid dead dimensions better than learning signature signs | hypothesis; untested | Signature is a discrete invariant and gradients degenerate at zero | Ablation across training schemes |
| C18 | Systems with several independent constraint kinds fit product cones better than a single time direction | interpretation | Multi-constraint reasoning in Section V | Constraint-disentanglement test (Section VIII) |
| C19 | The causal order of R^{1,1} is the product order on R^2, so it represents exactly posets of order dimension at most two | derived | Light-cone coordinates [@dushnik1941] | Direct algebra |
| C20 | A product of k copies of R^{1,1} equals the product order on R^{2k}, an axis-aligned order embedding | derived | Light-cone coordinates in each block [@vendrov2016] | Direct algebra |
| C21 | Non-polyhedral cone structure requires blocks with spatial dimension at least two | derived | The R^{1,1} cone has two extreme rays; higher n gives infinitely many | Count extreme rays |
| C22 | A compact timelike dimension creates closed timelike curves and destroys antisymmetry | derived | Closed timelike curves imply x precedes y and y precedes x | Direct construction |
| C23 | A compact spacelike dimension of radius R breaks scale invariance and makes constraints vacuous beyond Delta t of pi R | derived | Wrapped paths on the cylinder | Direct construction |
| C24 | Discrete fibers or categorical gates model hidden admissibility sectors better than continuous compact dimensions | hypothesis; untested | Failure modes of compact sectors | Compare gated and compact-sector models |
| C25 | No existing order-embedding method treats the cone of a flat signed space as the primitive | guess; informal search | Survey of Layer 2 methods | Systematic literature search |
| C26 | No prior work combines flat signed spaces, cone orders, null structure, and hidden sectors | guess; informal search | Informal literature search | Systematic literature search |
| C27 | Recent preprints argue hierarchy is encoded by Minkowski causal relations and propose accessibility retrieval | secondhand; not checked | Reported, no source verified | Locate and read the preprints |
| C28 | Indefinite signature as scale-free classification more basic than curvature is almost unexplored in ML | guess | Absence in the surveyed literature | Systematic literature search |
| C29 | Benchmark-oriented incentives explain part of the gap between physics and ML geometry | interpretation | Publication incentives | Survey how geometry papers are evaluated |
| C30 | On self-similar DAGs, curved embeddings need distortion growing with scale range while flat cone embeddings do not | conjecture; no proof yet | Scale argument in Section IV | Construct the separating family and prove bounds |
| C31 | Exact order dimension is NP-hard beyond dimension two, while standard examples give cheap lower bounds | fact | [@yannakakis1982] | Read the paper and the standard-example construction |
| C32 | Benchmarks should avoid homophily-dominated and cyclic graphs | normative | Cyclic graphs violate antisymmetry | Compare benchmark properties against order axioms |
| C33 | MIPS lifting, bounded ranking modes, and foliated retrieval together make accessibility search practical | hypothesis; untested | Systems reasoning in Section VIII | Build and benchmark the index |
| C34 | The proposed lift gives an inner product equal to minus Q(y - x) | derived | Polarization identity | Expand the inner product |
| C35 | An exact cone order collapses a strongly connected component to a point | derived | Antisymmetry of the cone order | Direct argument |
| C36 | Hinge margins, sigmoid temperatures, and weight decay break scale invariance | derived | Each introduces a fixed scale | Direct algebra |
| C37 | A dimensionless angular margin gives smooth gradients while keeping the objective scale-invariant | hypothesis; untested | Degree-zero ratios are invariant | Train and test with rescaled data |
| C38 | A bounded Penrose-style diamond can stop coordinate drift without a scale-breaking penalty | hypothesis; untested | Conformal maps preserve causal structure | Train with and without the compactification |
| C39 | Spacetime's strength for ML is invariant classification of allowed, forbidden, and borderline transitions without a ruler | interpretation | Synthesis of Sections II to V | Evaluate on reachability benchmarks |
| C40 | The embedding literature has explored little of what the available mathematics offers | guess | Informal survey in Section VI | Systematic literature search |

---

## Unnumbered Inline Annotations

| Status | Section | Excerpt |
|---|---|---|
| `derived` | I. Three Structures That Are Not the Same Thing | Symmetry is the first warning sign for causal data. If $A$ causes $B$, it is generally false that $B$ causes $A$. |
| `definition` | I. Three Structures That Are Not the Same Thing | Every displacement vector falls into exactly one of three classes: in physics language, spacelike, null, or timelike. In this essay a negative value of $Q$ means timelike. The pair $(p,q)$ is the **signature**. |
| `fact` | I. Three Structures That Are Not the Same Thing | Every displacement vector falls into exactly one of three classes: in physics language, spacelike, null, or timelike. In this essay a negative value of $Q$ means timelike. The pair $(p,q)$ is the **signature**. |
| `fact` | I. Three Structures That Are Not the Same Thing | Curvature is what makes hyperbolic embeddings good at trees: volume grows exponentially with radius, just as the number of nodes does in a branching hierarchy. |
| `interpretation` | I. Three Structures That Are Not the Same Thing | Curvature is what makes hyperbolic embeddings good at trees: volume grows exponentially with radius, just as the number of nodes does in a branching hierarchy. |
| `fact` | I. Three Structures That Are Not the Same Thing | The ML literature's path into these ideas has mostly run through hyperbolic space, and the hyperboloid model of hyperbolic space is built *inside* a Lorentzian space. So signature arrived as a computational convenience for implementing curvature. |
| `derived` | II. What a Signed Form Actually Buys You | In Lorentzian signature $(n,1)$ with $n \ge 1$, the timelike vectors $\{\mathbf{v} : Q(\mathbf{v}) < 0\}$ form two disjoint solid cones, a future cone and a past cone. Choose one as "future" (a **time orientation**) and define |
| `interpretation` | II. What a Signed Form Actually Buys You | **Sparsity is native.** Given a point $\mathbf{x}$, the set of points it can reach is not "everything nearby." It is the specific region $\mathbf{x} + \overline{C^+}$. |
| `fact` | III. Order Before Measurement | The **causal set** program, launched by Bombelli, Lee, Meyer, and Sorkin in 1987 [@bombelli1987], takes this to its logical end. Spacetime is modeled as a discrete partially ordered set, and the missing volume information is supplied by *counting elements*. |
| `interpretation` | IV. Why Causal Data Is the Natural Home | Current embeddings mostly encode the first and try to recover the second through asymmetric heads, link-prediction losses, or post-hoc graph reasoning. A causal geometry would encode the second directly and treat the first as secondary, if it needs it at all. |
| `normative` | IV. Why Causal Data Is the Natural Home | A practical caveat belongs here. When an engineer already has the exact, deterministic DAG in memory, as in a clean Git history or a local Bazel build, nobody should replace fast, exact graph traversal or two-hop cover indices with an approximate embedding whe... |
| `interpretation` | IV. Why Causal Data Is the Natural Home | The same pattern of regulation, feedback, or dependency appears at levels separated by many orders of magnitude. A mechanism does not care how big it is. |
| `interpretation` | V. Why the Physical Signature Is Irrelevant | These questions have *completely different answers*, and neither answer has anything to do with representation learning. An embedding space is not subject to the dynamical, stability, or anthropic constraints that select $(3,1)$ in nature. |
| `derived` | V. Why the Physical Signature Is Irrelevant | **Products of Lorentzian blocks.** Take $\mathbb{R}^{n_1,1} \oplus \mathbb{R}^{n_2,1}$ and define $\mathbf{x} \preceq \mathbf{y}$ iff $\mathbf{y} - \mathbf{x}$ lies in the future cone of *both* blocks: $C = \overline{C_1^+} \times \overline{C_2^+}$. |
| `derived` | V. Why the Physical Signature Is Irrelevant | is not a pair of cones over a sphere, as in Lorentzian signature. It is a cone over a torus $S^1 \times S^1$. The symmetry group $SO(2,2)$ is locally isomorphic to $SL(2,\mathbb{R}) \times SL(2,\mathbb{R})$, so it factorizes into two independent pieces. |
| `fact` | V. Why the Physical Signature Is Irrelevant | is not a pair of cones over a sphere, as in Lorentzian signature. It is a cone over a torus $S^1 \times S^1$. The symmetry group $SO(2,2)$ is locally isomorphic to $SL(2,\mathbb{R}) \times SL(2,\mathbb{R})$, so it factorizes into two independent pieces. |
| `derived` | V. Why the Physical Signature Is Irrelevant | is not a pair of cones over a sphere, as in Lorentzian signature. It is a cone over a torus $S^1 \times S^1$. The symmetry group $SO(2,2)$ is locally isomorphic to $SL(2,\mathbb{R}) \times SL(2,\mathbb{R})$, so it factorizes into two independent pieces. |
| `guess` | V. Why the Physical Signature Is Irrelevant | At this point "time" is plainly the wrong word. What $(2,2)$ describes is interacting pairs of constraint directions with a large, structured family of boundary configurations. |
| `derived` | V. Why the Physical Signature Is Irrelevant | There is one more physics-to-combinatorics link that matters for practitioners, and it exposes an algebraic trap. |
| `guess` | V. Why the Physical Signature Is Irrelevant | So the choice of $(p,q)$ and of cone construction is a real capacity question: which partial orders can be embedded faithfully, and in how many dimensions? This is a theoretical lever for choosing signatures, and the embedding literature has mostly left it unused. |
| `fact` | V. Why the Physical Signature Is Irrelevant | Physics offers one more idea: dimensions that exist but are not directly observed. Kaluza-Klein theory and its descendants use compact directions whose geometry shapes what happens in the visible dimensions. |
| `model` | V. Why the Physical Signature Is Irrelevant | For causal embeddings, the analogue is *latent sectors that govern admissibility without appearing in the observed similarity structure*: mechanism class, hidden context, conservation laws, resource budgets. |
| `fact` | VI. What the Field Has Actually Done | **Layer 1: hyperbolic and Lorentzian geometry for hierarchy (well explored).** Poincare embeddings [@nickel2017] and their Lorentz-model successors made hyperbolic space standard for tree-like data. |
| `fact` | VI. What the Field Has Actually Done | **Layer 2: explicit partial-order embeddings (moderately explored).** *Order embeddings* (Vendrov et al., 2016) [@vendrov2016] encode entailment as the reverse product order on the positive orthant. |
| `fact` | VI. What the Field Has Actually Done | **Layer 3: spacetime causal structure for directed graphs (uncommon).** *Spacetime Representation Learning* (Law and Lucas, ICLR 2023) [@law2023] represents directed graphs as events in a spacetime and uses the causal ordering of events to represent edge direc... |
| `fact` | VI. What the Field Has Actually Done | **Layer 3: spacetime causal structure for directed graphs (uncommon).** *Spacetime Representation Learning* (Law and Lucas, ICLR 2023) [@law2023] represents directed graphs as events in a spacetime and uses the causal ordering of events to represent edge direc... |
| `secondhand` | VI. What the Field Has Actually Done | **Layer 3: spacetime causal structure for directed graphs (uncommon).** *Spacetime Representation Learning* (Law and Lucas, ICLR 2023) [@law2023] represents directed graphs as events in a spacetime and uses the causal ordering of events to represent edge direc... |
| `fact` | VI. What the Field Has Actually Done | **Layer 4: signature as a design space (sparse, and still tied to curvature).** Some work does go beyond $(n,1)$. |
| `interpretation` | VI. What the Field Has Actually Done | **Layer 4: signature as a design space (sparse, and still tied to curvature).** Some work does go beyond $(n,1)$. |
| `interpretation` | VI. What the Field Has Actually Done | The overall picture is that the field's center of gravity is still "Lorentzian spaces are good for hierarchies." The stronger hypothesis, that a large class of meaningful data is organized by reachability rather than resemblance, sits on the fringe. |
| `interpretation` | VI. What the Field Has Actually Done | The overall picture is that the field's center of gravity is still "Lorentzian spaces are good for hierarchies." The stronger hypothesis, that a large class of meaningful data is organized by reachability rather than resemblance, sits on the fringe. |
| `interpretation` | VII. Why the Gap Exists | **The entry point shaped the framing.** ML met spacetime geometry through the problem that "trees are hard to embed in Euclidean space." Starting there, Lorentzian geometry looks like a tool for hierarchy, and its cones look like an implementation detail. |
| `fact` | VII. Why the Gap Exists | **Mathematical timescales differ.** Hyperbolic geometry dates from the 19th century. Lorentzian geometry, conformal geometry, and the relevant causal-structure theorems date from the 20th century, the decisive results only from the 1970s and 1980s. |
| `interpretation` | VII. Why the Gap Exists | **Mathematical timescales differ.** Hyperbolic geometry dates from the 19th century. Lorentzian geometry, conformal geometry, and the relevant causal-structure theorems date from the 20th century, the decisive results only from the 1970s and 1980s. |
| `normative` | VII. Why the Gap Exists | The typical paper asks, "How can embeddings use spacetime ideas?" The better question is, "What does signature buy an embedding, independent of spacetime?" |
| `interpretation` | VIII. A Research Program | This requires solving a real systems bottleneck. Standard sub-linear vector indices (HNSW graphs, inverted-file partitions, and similar) are tuned for metric proximity or inner-product ranking, and they prune on that basis. |
| `derived` | VIII. A Research Program | The condition $\langle\phi(\mathbf{x}),\psi(\mathbf{y})\rangle \ge 0$ selects the closed *double* cone, both future and past. The time-orientation filter $t_y \ge t_x$ is therefore not optional. |
| `derived` | VIII. A Research Program | **Product cones need one lift per block.** For $\bigoplus_{i=1}^k \mathbb{R}^{n_i,1}$, membership is a *conjunction* of $k$ sign conditions, and a single inner product does not express a conjunction: the summed score is implied by the conjunction but does not... |
| `interpretation` | IX. Caveats and the Optimization Paradox | **Not all data is causal.** For pure resemblance tasks, such as finding near-duplicate images or paraphrases, metric embeddings are the right tool and signature adds nothing. The claim here is about a specific and important class of data, not all of it. |
| `hypothesis` | IX. Caveats and the Optimization Paradox | **Cone orders are rigid.** A convex cone order is transitive and antisymmetric by construction. Real data has noise, missing edges, and spurious ones. |
| `derived` | IX. Caveats and the Optimization Paradox | To preserve the no-ruler thesis during training, the loss must be invariant under $\mathbf{v} \mapsto \lambda \mathbf{v}$ for $\mathbf{v} = \mathbf{y} - \mathbf{x}$. That means formulating it on a homogeneous degree-zero ratio. |

---

## References

- [@hawking1976] Hawking, S. W., A. R. King, and P. J. McCarthy. "A New Topology for Curved Space-Time Which Incorporates the Causal, Differential, and Conformal Structures." *Journal of Mathematical Physics* 17(2), 1976.
- [@malament1977] Malament, David B. "The Class of Continuous Timelike Curves Determines the Topology of Spacetime." *Journal of Mathematical Physics* 18(7), 1977.
- [@lamport1978] Lamport, Leslie. "Time, Clocks, and the Ordering of Events in a Distributed System." *Communications of the ACM* 21(7), 1978.
- [@dushnik1941] Dushnik, Ben, and E. W. Miller. "Partially Ordered Sets." *American Journal of Mathematics* 63(3), 1941.
- [@vendrov2016] Vendrov, Ivan, Ryan Kiros, Sanja Fidler, and Raquel Urtasun. "Order-Embeddings of Images and Language." *International Conference on Learning Representations*, 2016.
- [@yannakakis1982] Yannakakis, Mihalis. "The Complexity of the Partial Order Dimension Problem." *SIAM Journal on Algebraic and Discrete Methods* 3(3), 1982.
