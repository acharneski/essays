# Argument Analysis: Born Again: Software Freedom After Cheap Reconstruction

*Genetics, Ego, and the Migration of Value from Implementation to Knowledge*

> Companion epistemic audit for [Born Again: Software Freedom After Cheap Reconstruction](../essay.md) · 18 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `interpretation` | 5 | 28% | Analytical |
| `normative` | 3 | 17% | Prescriptive |
| `needs-source` | 2 | 11% | Editorial |
| `fact` | 2 | 11% | Empirical |
| `hypothesis` | 2 | 11% | Speculative |
| `secondhand` | 1 | 6% | Empirical |
| `model` | 1 | 6% | Formal |
| `conjecture` | 1 | 6% | Speculative |
| `contested` | 1 | 6% | Analytical |

---

## Thesis

**Central Claim (`interpretation`):** AI-assisted reconstruction collapses the cost of producing working code from a known functional target, shifting value from the implementation (phenotype) to the knowledge artifacts that regenerate it (genotype), making provenance remediable and grounding software freedom in cheap exit rather than hereditary copyleft or cryptographic irreversibility.

### Qualifiers & Scope

- Explicitly scopes the thesis to the implementation layer governed by copyright and copyleft; patents, EULAs/DMCA anti-circumvention, trademarks/trade dress, and unobservable server-side assets remain untouched.
- Concedes that exit via regeneration does not defeat hardware locks (anti-Tivoization) where GPLv3 legal guarantees remain irreplaceable.
- Leaves open the complexity ceiling beyond which specification-to-code synthesis breaks down (Hyrum's Law, Brooks's essential complexity) and notes that funding the specification commons remains an unsolved economic problem.

### Underlying Assumptions

- The cost of generating and verifying modular code from a rigorous specification and conformance suite is falling relative to the cost of maintaining or litigating legacy implementations.
- Functional ideas and behavioral specifications can be cleanly separated from protected literal expression through black-box observation and modular IR boundaries.
- Long-lived human institutions and software ecosystems benefit from revisability and exit options more than irrevocable commitments.

---

## Limits

> The essay extrapolates from a small algebraic music runtime (Tartlet) and an early-stage AI rewrite (PhotoCraft) to broad claims about software freedom, while leaving the specification-complexity ceiling, legal doctrine on latent-access weights, and commons funding unresolved.

The central empirical vulnerability is the scaling gap between Tartlet and production software. Tartlet is a bounded, largely algebraic domain with an openly documented, open-source upstream (Strudel). As Section 10 acknowledges, complex applications governed by Hyrum's Law, undocumented GPU quirks, and tacit UX taste may require specifications and conformance suites as complex as the code itself—turning 'cheap regeneration' into a costly specification-maintenance burden.

Legally, the 'remediable provenance' thesis rests on an untested assumption that courts will treat multi-model regeneration from a clean specification as sufficient evidence of merger/scènes à faire despite frontier models having been trained on upstream code ('latent access' / tainted weights). Similarly, PhotoCraft is cited as an economic signal without resolving whether its output is legally independent or practically maintainable.

Normatively, framing strong copyleft and cryptocurrency maximalism as twin expressions of 'ego' understates copyleft's defensive role in preventing SaaS/platform enclosure of the genotype itself ('Embrace, Extend, Extinguish 2.0') and leaves the tragedy-of-the-commons funding problem for open specification stewardship largely unsolved.

### Rival Accounts

- Bifurcated or genome-level copyleft: If value has migrated to the genotype (specifications, conformance suites, corpora), then reciprocal licensing (GPLv3/AGPLv3) must move up to protect the genotype from proprietary enclosure rather than being abandoned.
- Brooks's essential complexity / Hyrum's Law ceiling: For non-algebraic production systems, specifying intent completely enough to regenerate modules without regressions is itself the hard part, so implementation and specification cannot be cleanly decoupled at scale.
- Non-copyright moat dominance: In commercial software, patents, EULA anti-reverse-engineering terms, trademarks, network effects, and cloud state—not implementation labor—are the binding barriers to exit.

### Falsifiers

- Attempts to apply modular burn-drills and specification-driven regeneration to large, stateful applications fail because specification complexity equals or exceeds code complexity and regressions persist.
- Courts reject multi-model specification-convergence arguments and hold that training on copyleft or proprietary code ('latent access') taints AI-generated outputs.
- Permissively licensed specifications and conformance suites are routinely enclosed via proprietary extensions ('Embrace, Extend, Extinguish 2.0') while compatibility certification marks fail to sustain expert curation.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Tartlet is an Apache-2.0, Strudel-compatible live-coding music runtime built with heavy AI assistance for under a hundred dollars in tokens. | needs-source | Asserted from Tartlet's design documents and author knowledge without a linked repository or cost-log citation in the essay. | Inspect Tartlet's repository, license file, and token-budget logs. |
| C2 | PhotoCraft is an MIT/Apache-2.0 Rust project attempting an AI-assisted recreation of seven Adobe-like workflows from public specifications and observed behavior. | secondhand | Reported from PhotoCraft's repository description and press coverage. | Verify PhotoCraft's repository license, commit history, and stated development methodology. |
| C3 | AI-assisted development collapses the cost of turning a known functional target into a working implementation, shifting scarce value up to knowledge, specifications, tests, interoperability, validation, and taste. | interpretation | Economic and engineering inference from Tartlet and PhotoCraft. | Track empirical cost and defect rates of specification-driven AI reimplementations across non-trivial domains. |
| C4 | Copyright protects literal expression rather than functional ideas or methods of operation, so the practical barrier to a functional clone was historically the law combined with clean-room rewrite expense. | fact | Standard US copyright doctrine (17 U.S.C. § 102(b)) and clean-room precedent. | Verify against US copyright statute and clean-room case law (e.g., Sega v. Accolade, Sony v. Connectix). |
| C5 | Implementation provenance becomes a remediable property when independent reimplementation from clean specifications and conformance suites is cheap. | interpretation | Risk-regime analysis contrasting three-year human rewrites with automated module regeneration. | Test whether disputed modules can actually be deleted and regenerated from specs without breaking downstream dependents. |
| C6 | Demonstrating that structurally distinct models (including permissively trained open-weights models) converge on the same module structure from a clean specification provides an empirical argument for merger and scènes à faire. | hypothesis | Proposed legal-evidentiary strategy to address the tainted-weights ('latent access') objection. | Test legal viability in copyright doctrine and run multi-model convergence experiments on real disputed modules. |
| C7 | Periodic CI 'burn drills'—deleting and regenerating non-critical modules against the conformance suite—verify that knowledge has not leaked out of the specification into the code. | normative | Engineering practice proposed to keep the genotype sufficient for remediation. | Implement CI burn drills on a modular codebase and measure drift detection. |
| C8 | Software separates into three layers: Phenotype (running code), Genotype (specifications, semantic laws, conformance tests, corpora), and Environment (ecosystem and user expectations). | model | Biological analogy used as an analytical framework for software value migration. | Evaluate how cleanly real software artifacts partition into these three layers. |
| C9 | Both strong copyleft and cryptocurrency maximalism distrust an authority, replace discretion with hard-to-undo mechanical rules, and mistake the resulting loss of future options for freedom. | interpretation | Structural comparison of GPL hereditary licensing and blockchain transaction finality. | Evaluate against copyleft and crypto-governance literature on whether irreversibility is framed as freedom or as a narrow security guarantee. |
| C10 | Courts have ordered mistakenly transferred cryptocurrency tokens to be returned, showing that discretion removed from the protocol returns through ordinary law. | needs-source | Cited as an empirical legal pattern without specific case citations. | Cite specific court orders compelling return of misdirected or hacked crypto assets. |
| C11 | Freedom as exit ('I can leave'—forking, replacing, migrating data, picking another implementation) is a sturdier primitive than hereditary covenants or irreversible ledgers. | normative | Philosophical preference for revisability and low switching costs over lock-in. | Compare long-term ecosystem resilience under exit-oriented vs. covenant-oriented governance. |
| C12 | Permissive licensing is the natural equilibrium for disposable phenotypes because restrictive terms on easily regenerated code add friction without protecting anything. | interpretation | Economic reasoning about covenants on non-scarce implementations. | Observe licensing choices and fork dynamics in AI-regenerable software projects over time. |
| C13 | Users and organizations should store creative work in open, human-readable, formally specified notations (e.g., Strudel patterns, XMP sidecars, OpenTimelineIO) rather than tying intent to proprietary binaries. | normative | Application of the genotype-phenotype split to end-user portability. | Assess long-term workflow survival across open-notation vs. proprietary-binary ecosystems. |
| C14 | Automated black-box probing of proprietary software can violate EULA anti-reverse-engineering clauses or DMCA § 1201, while patents, trademarks, trade dress, and unobservable cloud assets remain immune to behavioral cloning. | fact | Established IP and contract law boundaries (patents, Lanham Act, DMCA § 1201, EULAs). | Verify against US/EU interoperability exceptions and patent/trademark statutes. |
| C15 | Where complex media suites are governed by Hyrum's Law and Brooks's essential complexity, the complexity ceiling beyond which specification-to-code synthesis breaks down is genuinely unknown. | conjecture | Explicit acknowledgment of an unresolved empirical boundary. | Measure specification-to-code size and regression rates on large stateful applications. |
| C16 | Exit through regeneration does not defeat hardware locks (Tivoization), where GPLv3 legal guarantees protect user freedom in ways cheap code cannot. | interpretation | Concession regarding signed-firmware hardware restrictions on tractors and medical devices. | Verify GPLv3 § 6 installation-information provisions against hardware-locked ecosystems. |
| C17 | Whether reciprocal licensing should move up to cover the genotype itself (to prevent 'Embrace, Extend, Extinguish 2.0') or whether permissive specs + compatibility marks suffice remains an open normative disagreement. | contested | Presents both the bifurcated-copyleft position and the open-notation/certification-mark reply without claiming closure. | Track empirical enclosure attempts against open specifications and bifurcated-license experiments. |
| C18 | Open-source foundations monetizing compatibility certification marks ('Certified Compatible') while keeping specifications open is the most promising candidate to fund specification stewardship, though it remains an unsolved problem. | hypothesis | Analogized from standards-body conformance and trademark licensing. | Evaluate revenue sustainability of existing standards-body certification programs. |

---

## References

- [@photocraft_legal] PhotoCraft and Adobe: Legal Questions for an AI Rewrite (cited in Section 1 for separating research process, implementation independence, and lawful distribution).
