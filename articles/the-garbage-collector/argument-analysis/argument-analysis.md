# Argument Analysis: The Garbage Collector

*Forgetting, reachability, and who decides what is unreachable*

> Companion epistemic audit for [The Garbage Collector](../essay.md) · 49 tracked claims · Mode: `extracted`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `fact` | 17 | 35% | Empirical |
| `interpretation` | 9 | 18% | Analytical |
| `model` | 8 | 16% | Formal |
| `hypothesis` | 5 | 10% | Speculative |
| `normative` | 3 | 6% | Prescriptive |
| `secondhand` | 2 | 4% | Empirical |
| `derived` | 2 | 4% | Formal |
| `definition` | 1 | 2% | Formal |
| `needs-source` | 1 | 2% | Editorial |
| `conjecture` | 1 | 2% | Speculative |

---

## Thesis

**Central Claim (`model`):** Forgetting is the governance of memory rather than its failure, and because what survives depends mechanically on reachability from a root set, the central ethical and political question about memory is who chooses the roots and whether institutional references should expire via leases.

### Qualifiers & Scope

- The reference-graph formalism is a structural lens rather than a literal model of reconstructive, emotional human memory.
- Historical cases like Geta's erasure and South Africa's TRC have political explanations independent of collector design.
- Expiring leases on records carry unresolved costs: they can protect wrongdoers as easily as the vulnerable and shift renewal burdens onto the least resourced.

### Underlying Assumptions

- Human and institutional memory faces a structural trade-off between unbounded retention (leaks/thrashing) and premature erasure (dangling pointers).
- Social roots—such as canons, curricula, laws, and search indexes—are declared and contested rather than naturally given.
- Formal analogies from memory management yield testable predictions about feud cycles, thrashing, and social mobility.

---

## Limits

The essay treats social memory as a reference graph with roots. Real memory is reconstructive, partial and emotional, and references between memories are not discrete pointers. The formalism is a lens, and it is useful only where it predicts something that was not already believed.

The historical cases were chosen because their structure is clear. The Geta erasure and the Truth and Reconciliation Commission have political explanations that owe nothing to collector design, and fitting a pattern does not explain why the cases happened. The reading of murder statutes as protecting victims as roots is one interpretation among several, and severity alone may explain the exemption.

The claim that many feuding cultures developed formal mediators (C14) needs a source before publication, and the statute-repeal practice (C18) should be checked against specific jurisdictions.

The lease proposal has costs the essay does not resolve. Expiring records can protect the powerful as easily as the vulnerable, since a wrongdoer's record lapses too unless someone renews it, and the burden of renewal may fall on those with the least time and money. A rival account holds that durable public records are themselves an accountability tool, and that the right response to the leak is better norms of interpretation, not more forgetting.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | McCarthy's 1960 Lisp paper described automatically reclaiming storage the program could no longer reach | fact | [@mccarthy1960] | Read the section on free storage in the paper |
| C2 | Forgetting is the governance of memory, and every forgetting policy is a choice of roots | model | Analogy to tracing garbage collection | Test whether root choice predicts what communities remember |
| C3 | The ethical question about memory is from where we trace and who chose the roots, not whether to remember | normative | Author's framing | Compare with frameworks centered on a duty to remember |
| C4 | Borges's "Funes the Memorious" (1942) depicts a man who forgets nothing and cannot think | fact | [@borges1942] | Read the story |
| C5 | Nietzsche argued in 1874 that the capacity to forget is necessary for life and action | fact | [@nietzsche1874] | Read the second Untimely Meditation |
| C6 | Ebbinghaus measured the decay of memorized material in 1885 | fact | [@ebbinghaus1885] | Read the original study |
| C7 | Digital technology inverted the default from forgetting to remembering | secondhand | [@mayerschonberger2009] | Read the argument and check storage-cost data |
| C8 | The live set is everything reachable from the roots; the rest is garbage | definition | Standard tracing-collector definition | None needed |
| C9 | Liveness depends on reachability, not on value, and social memory works the same way | model | Analogy to tracing collection | Find cases where important material was lost while trivia survived via a root |
| C10 | Social roots are declared and contested, not discovered | interpretation | Canons, curricula, indexes as examples | Study disputes over canons and curricula |
| C11 | Reference counting cannot reclaim cycles | fact | Standard result in memory management | Construct a two-object cycle and observe the counts |
| C12 | A blood feud is a reference cycle that local accounting cannot collect | model | Analogy to reference counting | Compare feud duration with presence of outside interveners |
| C13 | Feuds seem rarely to end from inside and usually end through third parties with a wider view | interpretation | Structural argument | Survey ethnographies and histories of feud resolution |
| C14 | Many cultures with endemic feuding developed formal mediating roles | needs-source | None yet | Consult anthropological literature on feud mediation |
| C15 | Most allocated objects die young and survivors tend to live long (generational hypothesis) | fact | [@ungar1984] | Read the paper and later allocation studies |
| C16 | Culture runs a generational collector: ephemeral media die young, survivors are promoted to canon and rarely re-examined | model | Analogy to generational collection | Measure the survival curve of news items into reference works |
| C17 | The cultural old generation accumulates its own garbage, such as obsolete laws and honors | interpretation | Structural argument | Count obsolete statutes found in repeal reviews |
| C18 | Some legislatures pass bills whose purpose is to repeal obsolete statutes | secondhand | Reports of statute-law revision programs | Check specific jurisdictions' revision acts |
| C19 | Replicated systems record deletions as tombstones so that deletions survive merges | fact | [@shapiro2011] | Model a delete racing a merge with and without tombstones |
| C20 | In a distributed system, forgetting requires remembering that you forgot | derived | Follows from C19 | Verify against the merge argument |
| C21 | The Google Spain ruling (2014) requires delisting from name searches in some cases, not deletion of the source | fact | [@googlespain2014] | Read the judgment |
| C22 | The Streisand effect is a tombstone that becomes a reference | interpretation | Reading of suppression backfires | Compare attention to items before and after suppression attempts |
| C23 | Safely removing tombstones requires all replicas to have seen the deletion; systems approximate with grace periods | fact | Standard practice in replicated databases | Read documentation of tombstone grace periods |
| C24 | Permanent social forgetting, as opposed to suppression, needs something like a shared now | derived; given the model | C23 applied to social memory | Check whether durable forgetting coincides with synchronized events |
| C25 | Early tracing collectors paused the whole program while collecting | fact | Standard history of garbage collection | Any memory-management textbook |
| C26 | Dijkstra et al. described an on-the-fly collector that requires the program to notify the collector of reference changes | fact | [@dijkstra1978] | Read the paper |
| C27 | Restorative practices are concurrent collectors that need a barrier surfacing new references | model | Analogy to concurrent collection | Compare processes with and without disclosure requirements |
| C28 | South Africa's TRC, established under a 1995 act, granted amnesty conditional on full disclosure | fact | Promotion of National Unity and Reconciliation Act 34 of 1995 | Read the act |
| C29 | The TRC disclosure condition functions as a barrier | interpretation | C27 applied to C28 | Compare with political accounts of the design |
| C30 | Freeing a still-referenced object leaves dangling pointers, and use-after-free is a serious class of bug | fact | Standard systems-security knowledge | Consult vulnerability databases |
| C31 | Geta's name and images were removed across the empire after his killing in 211 | fact | [@varner2004] | Examine the cited study of erased portraits |
| C32 | Damnatio memoriae is manual freeing of a live object, and propaganda reuses the slot | model | Analogy to use-after-free | Compare erased figures' later visibility with that of unerased peers |
| C33 | A forgetting is legitimate only if nothing living still reaches it or its holders release it | normative | Analogy to collector safety | Compare with competing accounts of the ethics of memory |
| C34 | Victims act as roots, which is one reading of why murder often has no limitation period | interpretation | C33 applied to law | Compare with legislative histories of limitation exemptions |
| C35 | Many legal systems impose no limitation period on murder | fact | Limitation statutes in many jurisdictions | Survey criminal codes |
| C36 | Finalizers run unpredictably, unordered, can resurrect objects, and Java deprecated finalization in version 9 | fact | Java SE 9 documentation | Read the deprecation notice |
| C37 | Funerals and eulogies are finalizers that can re-root the dead | model | Analogy to finalization | Compare posthumous with lifetime citation or mention rates |
| C38 | In the networked world almost everything is reachable from some root, so almost nothing is garbage | interpretation | Density of indexes and copies | Measure decay rates of online content |
| C39 | A society without effective collection spends a rising share of attention re-traversing old material | hypothesis; untested | Analogy to thrashing | Track the share of public discourse devoted to resurfaced past material |
| C40 | Permanent reachable records can freeze social mobility like constraint backbones | hypothesis; untested | Link to the frozen phase in the promising essay | Compare mobility with record accessibility across jurisdictions |
| C41 | The politics of memory lives mainly in the root set and the power to add edges | interpretation | Argument of Sections II to IX | Look for memory disputes not reducible to root choice |
| C42 | What survives as the past is disproportionately what institutions could afford to keep reachable | interpretation | Archives of states versus oral memory | Compare archival coverage across social classes |
| C43 | Much interpersonal knowledge ought to work like weak references | model | Analogy to weak references | Check whether the distinction can be made operational in policy |
| C44 | Strong institutional references to a person's past should be leases that lapse unless renewed for a stated need | normative | Analogy to lease-based collection | Compare with existing record-expiry regimes |
| C45 | Distributed collectors such as Java RMI's use leases that expire unless renewed | fact | Java RMI distributed garbage collection specification | Read the specification |
| C46 | With dense index roots and no leases, traversal cost grows faster than the live set | hypothesis; untested | Simulation design in Section XI | Run the simulation sweeping index density |
| C47 | Mobility falls sharply past a threshold fraction of agents with reachable disqualifying records | hypothesis; untested | Simulation design in Section XI | Sweep the fraction and look for a transition |
| C48 | Reference counting lets grievance cycles persist, and occasional global traces collapse their lifetime | hypothesis; untested | Simulation design in Section XI | Compare cycle lifetimes with and without global traces |
| C49 | A civilization's character is better read from what it lets become unreachable, and who decides, than from what it stores | conjecture | Argument of the whole essay | No direct test |

---

## References

- [@mccarthy1960] McCarthy, John. "Recursive Functions of Symbolic Expressions and Their Computation by Machine, Part I." *Communications of the ACM* 3(4), 1960.
- [@borges1942] Borges, Jorge Luis. "Funes el memorioso." 1942. Collected in *Ficciones*, 1944.
- [@nietzsche1874] Nietzsche, Friedrich. "On the Uses and Disadvantages of History for Life." *Untimely Meditations*, 1874.
- [@ebbinghaus1885] Ebbinghaus, Hermann. *Über das Gedächtnis*. Duncker & Humblot, 1885.
- [@mayerschonberger2009] Mayer-Schönberger, Viktor. *Delete: The Virtue of Forgetting in the Digital Age*. Princeton University Press, 2009.
- [@ungar1984] Ungar, David. "Generation Scavenging: A Non-disruptive High Performance Storage Reclamation Algorithm." *ACM SIGSOFT/SIGPLAN Software Engineering Symposium on Practical Software Development Environments*, 1984.
- [@shapiro2011] Shapiro, Marc, Nuno Preguiça, Carlos Baquero, and Marek Zawirski. "Conflict-Free Replicated Data Types." *Stabilization, Safety, and Security of Distributed Systems (SSS)*, 2011.
- [@googlespain2014] Court of Justice of the European Union. *Google Spain SL and Google Inc. v Agencia Española de Protección de Datos and Mario Costeja González*, Case C-131/12, 2014.
- [@dijkstra1978] Dijkstra, Edsger W., Leslie Lamport, A. J. Martin, C. S. Scholten, and E. F. M. Steffens. "On-the-Fly Garbage Collection: An Exercise in Cooperation." *Communications of the ACM* 21(11), 1978.
- [@varner2004] Varner, Eric R. *Mutilation and Transformation: Damnatio Memoriae and Roman Imperial Portraiture*. Brill, 2004.
