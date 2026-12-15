# Argument Analysis: The Right to Be Recomputed

*Reputation, Records, and the Algebra of Who You Are Allowed to Become*

> Companion epistemic audit for [The Right to Be Recomputed](../essay.md) · 35 tracked claims · Mode: `extracted`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `model` | 9 | 26% | Formal |
| `normative` | 7 | 20% | Prescriptive |
| `interpretation` | 6 | 17% | Analytical |
| `fact` | 4 | 11% | Empirical |
| `guess` | 3 | 9% | Speculative |
| `derived` | 3 | 9% | Formal |
| `secondhand` | 1 | 3% | Empirical |
| `contested` | 1 | 3% | Analytical |
| `hypothesis` | 1 | 3% | Speculative |

---

## Thesis

**Central Claim (`model`):** The engineering invariants of aggregated database indexes expose structural moral failures in how institutions summarize living people, implying that institutions must choose explicit and ideally invertible or windowed aggregation algebras, reconcile stale records automatically, fall back to present-tense evidence for consequential decisions, and let living subjects inspect and contest their own summaries.

### Qualifiers & Scope

- Offered as a lens, not a doctrine; where the database analogy claims too much, its limits are stated explicitly.
- Applies to institutions that must judge people at scale using cached summaries rather than full-history scans.
- Does not eliminate legitimate cases where persistent summaries (even MAX) are retained deliberately for the protection of victims or communities, provided retention has explicit reasons and a review date.

### Underlying Assumptions

- No large institution can function without summaries; the moral question is how summaries are constructed and maintained, not whether they exist.
- A living person is continuously capable of change—a write in progress whose history is not yet committed.
- Correctness in judgment should take precedence over institutional speed when stakes are high.

---

## Limits

A lens that never fails should not be trusted. Here are the leaks.

**Some summaries must persist, for the sake of others.** The right to be recomputed collides directly with the right of the injured to be remembered. A person who was harmed has a legitimate interest in the harm staying visible. A community has a legitimate interest in knowing who has repeatedly endangered children. The MAX monoid is not always a bug. Sometimes it is the only honest summary of an ongoing danger. The model does not resolve this tension. What it can do is make the tension explicit: *which* events stay in the aggregate, under *which* algebra, for *whose* protection, and reviewed *how often*. A stale cache kept on purpose, with reasons and a review date, is a policy; one kept by default is negligence. [normative:C32]

**Recomputing is not forgiving.** *The Conservation of Blame* argues that forgiveness is the one operation that truly removes blame, and that only the injured can perform it. Vacuuming a record is not forgiveness. It is housekeeping. [interpretation:C33] It makes the summary accurate, and it does not make anyone whole. An institution that automatically clears records has done something valuable, but it has not done the thing only a victim can do, and it should never claim that it has.

**People are not rows.** A row has no inner life and does not experience being summarized. A person does, and being judged by a stale aggregate changes the person, through despair, through exclusion, through the self-fulfilling pressure of being treated as your worst moment. [interpretation:C34] In an index, a stale total does not alter the leaves. In a human life, it does. This makes the human version of the bug strictly worse than the database version, and it means the analogy understates the problem.

**A falsifiable claim.** Systems that summarize people with invertible or windowed algebras, reconcile automatically, and let people inspect their own summaries show better long-run outcomes than systems that aggregate under MAX, never vacuum, and keep summaries hidden. [hypothesis:C35] That holds for reoffense, employment, and the conduct that summaries are supposed to predict. If careful comparisons show the opposite, that permanent hidden summaries produce better outcomes for everyone including the summarized, then this essay was wrong, and the stale cache was doing work it was not given credit for.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Every failure mode the aggregated B-tree guards against has a human counterpart in how institutions summarize people | model | Analogy between index maintenance and record-keeping | Look for a failure mode with no counterpart |
| C2 | No institution can function without summaries | interpretation | Scale of the records institutions must judge | Find a large institution that operates without summaries |
| C3 | Human institutions rarely choose how they summarize people deliberately or openly | guess; thin support | Author's observation | Survey the published record-keeping policies of institutions |
| C4 | Most negative items in United States credit reports age off after about seven years | fact | Fair Credit Reporting Act [@fcra1970] | Read Section 1681c of the Act |
| C5 | Registries, permanent labels, viral videos, and "high conflict" court files act as MAX aggregates of a person | interpretation | Reading of how such records persist | Test whether later conduct changes how these records are used |
| C6 | No element combined with a maximum under MAX can lower it | derived | Definition of a maximum: the result is never less than the original value | Check the definition of the max operation |
| C7 | Under the MAX monoid, redemption is not expressible | model | Follows from C6 applied to a person's history as a lens | Find a MAX-based system that registers later conduct |
| C8 | Arguments about second chances often stall because the sides use different algebras of history | guess | Author's observation | Code real debates by the implicit aggregation rule each side uses |
| C9 | Institutions should choose, publish, and defend the monoid used to summarize people | normative | Moral weight of the choice | Not empirically checkable; argue the premises |
| C10 | The `INCLUDE` clause decides which parts of a person appear, as membership decides who appears | model | Analogy to the membership argument in a sibling essay | Compare with the sibling essay's argument |
| C11 | US child support enforcement tracks payments to the cent and enforces arrears through license suspension and passport denial | fact | Federal and state enforcement rules | Read federal and state child support statutes |
| C12 | What is not in the payload is invisible at every level above the leaves | derived | Internal nodes store only the aggregated column | Read the design document's node layout |
| C13 | Records are copied into broker files, caches, screening vendors, and archives that are not linked back to the source | interpretation | Reading of data broker and archive practice | Trace one record across vendors after a correction |
| C14 | The Conservation Invariant is permanently violated for records with unlinked replicas | model | Analogy between replicas and stale internal nodes | Check whether corrections reach replicas |
| C15 | Michigan expungement recipients reoffended at low rates and gained wages, and few eligible people applied | fact | [@prescott2020] | Read the study |
| C16 | Automatic reconciliation of records should be the default | normative | Correctness argument from the index analogy | Not empirically checkable; argue the premises |
| C17 | Pennsylvania and other jurisdictions have begun automatic record clearance | fact | Pennsylvania Clean Slate Act (2018) and later state laws | Read the state statutes |
| C18 | A living person is never frozen | model | Premise of the lens: lives remain open to change | Not applicable to a lens; test the conclusions instead |
| C19 | Only the dead can be fully and safely judged by a cached summary | derived; conditional on C18 | Follows from the Visibility Map rule and C18 | Check the derivation from C18 |
| C20 | Herodotus reports Solon telling Croesus to call no man happy until he is dead | secondhand | Herodotus, *Histories*, Book 1 | Read the passage |
| C21 | Solon's remark is, read through the Visibility Map, a remark about concurrency control | interpretation | Author's reading | Compare with other readings of the passage |
| C22 | When a decision about a person matters, decision makers should consult recent evidence and not only the cached total | normative | Fallback rule from the design document | Not empirically checkable; argue the premises |
| C23 | Institutions should be required to match the design's guarantee of losing speed and never correctness | normative | Guarantee stated in the design document | Not empirically checkable; argue the premises |
| C24 | Human systems usually keep speed and give up correctness | guess | Author's observation | Audit error rates against turnaround times in screening systems |
| C25 | A divorce is a page split, and courts run something like the Split Invariant | model | Analogy between asset partition and page split | Compare with how divorce property rules work |
| C26 | The child is the one entry a clean-partition algorithm was not designed for | model | Analogy to a tuple that must live on exactly one page | Compare with joint-custody arrangements |
| C27 | Family law was built as a tree, not a graph | model | Analogy to single-parent entries per page | Compare with legal treatment of two-parent custody |
| C28 | No summary of a living person should be hidden from the person it summarizes | normative | Dialogue in Section VII | Not empirically checkable; argue the premises |
| C29 | The current state of a physical system is a sufficient statistic for its future | model | Idealization from classical dynamics | Compare with physical systems that show memory effects |
| C30 | Microscopic physics preserves information | contested; Hawking 1976 vs. unitarity view | Black hole information debate | Review the literature on the black hole information paradox |
| C31 | The most just ledger lets the present state carry the past only as far as the past is still present in it | normative | Reframe drawn from the physics contrast | Not empirically checkable; argue the premises |
| C32 | A stale cache kept on purpose, with reasons and a review date, is a policy, and one kept by default is negligence | normative | Distinction between deliberate and default retention | Not empirically checkable; argue the premises |
| C33 | Vacuuming a record is housekeeping and not forgiveness | interpretation | Link to forgiveness argument in a sibling essay | Compare with the forgiveness argument in the sibling essay |
| C34 | Being judged by a stale aggregate changes the person judged | interpretation | Reading of exclusion and labeling effects | Study the effect of labels on later conduct |
| C35 | Systems with invertible or windowed algebras, automatic reconciliation, and visible summaries produce better long-run outcomes than MAX, never-vacuumed, hidden systems | hypothesis; untested | Prediction of the model | Compare outcomes across jurisdictions with different record policies |

---

## References

- [@fcra1970] Fair Credit Reporting Act, 15 U.S.C. Section 1681c, 1970.
- [@prescott2020] Prescott, J. J., and Sonja B. Starr. "Expungement of Criminal Convictions: An Empirical Study." *Harvard Law Review* 133 (2020).
