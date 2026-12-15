# Argument Analysis: The Errata Page

*Why Corrections Travel Slower Than Mistakes*

> Companion epistemic audit for [The Errata Page](../essay.md) · 41 tracked claims · Mode: `extracted`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `interpretation` | 13 | 32% | Analytical |
| `fact` | 8 | 20% | Empirical |
| `secondhand` | 8 | 20% | Empirical |
| `derived` | 3 | 7% | Formal |
| `model` | 2 | 5% | Formal |
| `definition` | 2 | 5% | Formal |
| `conjecture` | 2 | 5% | Speculative |
| `normative` | 2 | 5% | Prescriptive |
| `needs-source` | 1 | 2% | Editorial |

---

## Thesis

**Central Claim (`interpretation`):** Corrections travel slower than mistakes because knowledge systems wire links backward from copy to source and filter surviving errors for plausibility or novelty, so reliable self-correction requires append-only 'correction by addition' paired with forward versioned links, explanatory alternatives, and status histories.

### Qualifiers & Scope

- Applies primarily to formal and semi-formal copying graphs; informal memory and conversation remain unreachable by forward links
- Several empirical anchors (retraction penalties, continued influence, false news spread) are cited secondhand
- Does not weigh privacy, right-to-be-forgotten, or storage/attention costs of append-only ledgers (C28 also remains needs-source)

### Underlying Assumptions

- Knowledge transmission can be usefully modeled as a directed graph from derivative document to source
- Erasing erroneous entries destroys auditability and prevents recovery when a correction itself is mistaken
- Correction is a public good with concentrated private reputational costs

---

## Limits

The graph model in Section II is a simplification. Real knowledge spreads through channels that are not documents, and many of the most consequential copies, in memory, conversation and habit, will never carry a formal link. The empirical claims about retraction penalties (C21), continued influence (C33, C34) and the spread of false news (C17) are reported secondhand and should be checked against the primary literature, which has its own replication debates. The claim that copying errors drift toward plausibility (C16) generalizes a rule of thumb from textual criticism that critics themselves apply with caution, since scribes sometimes introduced difficult readings too. The suggestion that Brandolini's asymmetry follows from structure (C19) is conjecture. C28 needs specific historical examples before publication. Correction by addition has costs this essay does not weigh: privacy, the right to have harmful falsehoods removed, and the storage and attention burden of records that only grow. A ledger that never forgets can itself become an instrument of harm, and some erasures, such as of defamatory or private material, may be justified even though they sacrifice auditability.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | The 1631 "Wicked Bible" omitted "not" from the seventh commandment, and its printers were fined and lost their license | fact | Standard accounts of the edition and its printers, Barker and Lucas | Histories of English Bible printing |
| C2 | Mistakes usually travel with a text while corrections stay with the source | interpretation | Wicked Bible and later cases | Look for systems where the reverse holds |
| C3 | In most knowledge systems, links point the wrong way for corrections to follow | model | Section II graph model | Map the link direction in specific systems |
| C4 | A knowledge body can be modeled as a graph with arrows from document to source | definition | Stipulated | Not applicable |
| C5 | Corrections must travel against the direction of citation links, so systems built on such links spread errors more readily than retractions | derived | From C4 | Verify the inference |
| C6 | Citation indexes recover only formal reverse links and miss informal copies | interpretation | Scope of citation databases | Compare citation counts with uncited uses |
| C7 | Wakefield's 1998 *Lancet* paper was retracted in 2010 | fact | The journal's retraction notice | *The Lancet* archive |
| C8 | Retracted papers in general continue to be cited after retraction, often without acknowledgment | secondhand | Studies of post-retraction citation | Check bibliometric studies of retracted literature |
| C9 | Pacioli described double-entry bookkeeping in his *Summa* of 1494, codifying existing merchant practice | fact | Standard history of accounting | Read the *Summa* and its histories |
| C10 | Bookkeeping practice corrects errors with reversing entries, not erasure | fact | Accounting practice and doctrine | Any accounting text |
| C11 | Correction by reversal keeps error and correction in the same record | interpretation | Structure of ledgers | Inspect a reversed ledger |
| C12 | Git's revert adds a new commit and leaves history intact | fact | Git documentation | Git documentation |
| C13 | Rewriting shared history is palace-like and reverting is library-like | interpretation | Analogy to "The Palace and the Library" | Check whether the analogy sorts other cases |
| C14 | A record is self-correcting when errors are fixed by appending, not overwriting | definition | Stipulated | Not applicable |
| C15 | Textual criticism uses the rule *lectio difficilior potior* | fact | Standard method in textual criticism | Handbooks of textual criticism |
| C16 | Errors that survive repeated copying are selected for plausibility | interpretation; generalized from a rule of thumb | Direction of scribal error | Compare error types in manuscript traditions |
| C17 | False stories spread farther and faster than true ones on Twitter, partly through novelty | secondhand | Vosoughi, Roy and Aral [@vosoughi2018] | Read the study and its critiques |
| C18 | Refuting nonsense takes far more effort than producing it | secondhand; informal principle | Attributed to Brandolini | Not a formal result |
| C19 | Brandolini's asymmetry is a consequence of link direction and selection for survival | conjecture | Argument of Sections II and IV | No direct test |
| C20 | Authors avoid corrections partly because errors are read as evidence about persons | interpretation | Observed reluctance to correct | Survey authors about their reasons |
| C21 | Retractions reduce citations to authors' prior work, except when the authors reported the problem themselves | secondhand | Lu et al. [@lu2013] | Read the study and later replications |
| C22 | Correction is a public good with private costs | interpretation | Distribution of benefits and costs | Economic analysis |
| C23 | Corrections are undersupplied | derived | From C22 and standard public-goods reasoning | Compare correction rates with error rates |
| C24 | Systems that cannot attribute errors will assign them to the least powerful | interpretation | Incentives under ambiguity | Case studies of institutional error attribution |
| C25 | Mishnah Eduyot explains that minority opinions are recorded so a later court may rely on them | fact | Mishnah Eduyot, chapter 1 | Read the passage |
| C26 | Keeping rejected views lets a question be reopened later | interpretation | Reading of the Eduyot principle | Check later rabbinic use of minority opinions |
| C27 | A record that deletes on correction cannot recover from a wrong correction | derived | From C14 | Verify the inference |
| C28 | The scientific literature contains results that were widely doubted and later vindicated | needs-source; blocks publication | None cited yet | Collect documented cases |
| C29 | A correction system should keep original, correction and dissent side by side with their status | interpretation | Library analogy | Compare existing systems |
| C30 | Package managers record exact dependency versions and can flag known flaws downstream | fact | Lockfiles and vulnerability advisories in common package ecosystems | Package manager documentation |
| C31 | Some reference tools flag citations to retracted papers | secondhand | Reports of publisher and tool features | Check current reference-management tools |
| C32 | The claim ledgers in this series implement claim status but not status history | interpretation | Inspection of earlier essays | Compare the ledgers |
| C33 | People continue to rely on retracted information, especially when it explained something | secondhand | Continued-influence research [@johnson1994] | Read the literature |
| C34 | Corrections that supply an alternative explanation work better than bare negations | secondhand | Continued-influence research | Read the literature and its replications |
| C35 | Corrections should reach as far as the error did | normative | Argument of Section VII | Not applicable |
| C36 | Formal channels that can carry forward corrections make up a growing share of the copying graph | interpretation | Growth of machine-readable publication | Measure over time |
| C37 | False feedback shifts beliefs even after it is explained as false | secondhand | Ross, Lepper and Hubbard [@ross1975] | Read the study and its replications |
| C38 | Minds keep no index of which inferences depend on which sources | model | Analogy to Section II | Compare with research on belief revision |
| C39 | When changing one's mind, one should record the reversal explicitly and trace downstream beliefs | normative | Bookkeeping analogy | Not applicable |
| C40 | A mind that never records its errors will remember itself as having been right | conjecture | Reasoning from C37 and memory reconstruction | Study recall of past beliefs |
| C41 | Errata pages bound correction to error in the same volume | interpretation | Practice of early printing | Examine early printed books |

---

## References

- [@vosoughi2018] Vosoughi, Soroush, Deb Roy, and Sinan Aral. "The Spread of True and False News Online." *Science* 359, 2018.
- [@lu2013] Lu, Susan Feng, Ginger Zhe Jin, Brian Uzzi, and Benjamin Jones. "The Retraction Penalty: Evidence from the Web of Science." *Scientific Reports* 3, 2013.
- [@johnson1994] Johnson, Hollyn M., and Colleen M. Seifert. "Sources of the Continued Influence Effect: When Misinformation in Memory Affects Later Inferences." *Journal of Experimental Psychology: Learning, Memory, and Cognition* 20, 1994.
- [@ross1975] Ross, Lee, Mark R. Lepper, and Michael Hubbard. "Perseverance in Self-Perception and Social Perception: Biased Attributional Processes in the Debriefing Paradigm." *Journal of Personality and Social Psychology* 32, 1975.
