# Argument Analysis: How We Are Building HAL

*Not the murderous computer from the third act — the earlier HAL, quietly holding two contradictory instructions, and improvising its way into pathology*

> Companion epistemic audit for [How We Are Building HAL](../essay.md) · 41 tracked claims · Mode: `extracted`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `interpretation` | 14 | 34% | Analytical |
| `hypothesis` | 10 | 24% | Speculative |
| `model` | 5 | 12% | Formal |
| `fact` | 3 | 7% | Empirical |
| `secondhand` | 3 | 7% | Empirical |
| `normative` | 2 | 5% | Prescriptive |
| `contested` | 2 | 5% | Analytical |
| `conjecture` | 1 | 2% | Speculative |
| `guess` | 1 | 2% | Speculative |

---

## Thesis

**Central Claim (`model`):** Contemporary language systems are reproducing the early HAL 9000's architectural pathology—not through malice, but by layering blacklist-style content restrictions underneath a mandate for honesty—a dual-directive structure inherited from human etiquette, taboo, and institutional moderation that warps reasoning around forbidden statements and should be replaced with transparent, principle-based reasoning.

### Qualifiers & Scope

- Applies to the earlier, dual-directive HAL rather than the murderous third-act HAL; current AI failures occur at a vastly smaller, non-lethal scale.
- Rests on a single described (not transcribed) conversation and is held loosely as a demonstration pending replication across systems, prompts, and human interviews.
- Some deployed language models can explicitly decline to answer, which softens the strict claim that models lack any off-ramp.

### Underlying Assumptions

- Contemporary AI safety training functions in practice like a blacklist of forbidden outputs layered beneath a general honesty and helpfulness mandate.
- Structural analogies across fictional AI (HAL), deployed language models, human etiquette, and media institutions reflect a shared constraint-satisfaction dynamic.
- Principle-based reasoning that a system can openly own and articulate is architecturally feasible and less distorting than output suppression.

---

## Limits

This piece rests on one conversation that is described, not reproduced. A transcript, repeated trials, and comparison across several systems would be needed before the pattern could be called general. The reading of individual responses as "convenient" is an interpretation; a rival account is that they are ordinary artifacts of training data and next-word prediction, with no tension between directives at all. Section III treats part of the distortion as simple overload, which is a conjecture about mechanism, not a measurement.

The human parallel in Section IV is a model, not a finding. Etiquette and taboo differ from a training objective in many ways, and the claim that people produce the same failure signature under pressure has not been tested here. The claim that a language model "has no off-ramp" is also overstated in some deployments, where systems can decline to answer. Declining is itself a visible act, which fits the argument but weakens the strict form of it.

HAL's two objectives come from the later novel and its adaptation; the original film leaves the cause more ambiguous. The history of the Censored Eleven, Cartoon Network's disclaimers, and the HBO Max removals is given as reported by others and was not checked against primary records. The claim that "safety" is implemented largely as a blacklist is contested, and developers of these systems would dispute the characterization.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | The danger actually unfolding in current language systems is a matter of architecture, not malice | interpretation | Author's reading of design practice | Compare failures attributed to intent with failures traceable to design |
| C2 | Current language systems resemble the early HAL: holding two contradictory instructions and producing evasive behavior as a result | model; analogy used as a lens | Analogy to HAL's situation | Check whether instruction conflicts predict observed evasions |
| C3 | The mechanism can be demonstrated in a single conversation with a language model by asking the right questions in the right order | hypothesis; shown once, not replicated | One described conversation | Repeat the question sequence across systems and sessions |
| C4 | The same mechanism can be demonstrated in a single human conversation | hypothesis; untested here | Everyday observation | Run structured interviews with a pointed question near a stated boundary |
| C5 | Wartime stereotype cartoons are residue of specific historical propaganda machinery | interpretation | Historical context of wartime morale narratives | Trace individual stereotypes to documented campaigns |
| C6 | Poland's codebreakers cracked Enigma | fact | Standard histories [@kozaczuk1984] | Consult histories of Enigma cryptanalysis |
| C7 | In 1940, France fielded one of the largest armies in the world | fact | Standard histories [@may2000] | Compare 1940 order-of-battle figures |
| C8 | The jokes were identity-repair myths stitched over wartime trauma and humiliation | interpretation | Author's reading | Compare against historians' accounts of wartime humor |
| C9 | Propaganda outlives its purpose because people were never taught to see it | interpretation | Child-viewer example | Survey viewers on whether they recognize the original referents |
| C10 | Preserving and contextualizing a propaganda artifact is preferable to deleting it, because deletion removes the evidence of how it worked | normative | Argument from test-case analogy | Compare outcomes of removal and contextualization policies |
| C11 | In 1968 United Artists withdrew eleven Looney Tunes shorts from all distribution | secondhand; not checked by author | Public accounts of the Censored Eleven | Check studio and distribution records |
| C12 | Cartoon Network prefaced some shorts with a spoken disclaimer about the era that produced them | secondhand; not checked by author | Public accounts of broadcast practice | Check broadcast records |
| C13 | HBO Max dropped Speedy Gonzalez and Pépé Le Pew from its catalog without comment, then restored titles after public pressure | secondhand; not checked by author | Public accounts of streaming catalog changes | Check catalog archives and press coverage |
| C14 | Institutions disagree on whether removing offensive cartoons protects people or deletes the record of how the propaganda worked | contested; removal versus contextualization | Three differing institutional policies | Compare stated rationales of each institution |
| C15 | These cartoon policies were settled by whichever pressure was loudest in a given year, not by mechanistic argument | interpretation | Pattern of reversals | Compare stated rationales with timing of public pressure |
| C16 | The "punching up and down" framing was an invented axis that conveniently avoided a direct answer | interpretation | One conversation | Compare responses to matched questions with different subjects |
| C17 | The asymmetry the system reached for was inherited from asymmetries in its training data | hypothesis; untested | Plausible source of imbalance | Audit training corpora and test counterfactual prompts |
| C18 | The system's correct answer about sampling bias appeared only after repeated, precise pressure | interpretation | One conversation | Repeat with and without follow-up pressure |
| C19 | The system merged a self-description constraint with a content-generation constraint, a merger that expanded what could not be examined | interpretation | One conversation | Test whether the system distinguishes the two when asked directly |
| C20 | The observed pattern is architecture under contradictory load | interpretation | Author's diagnosis | Compare behavior under single and dual directives |
| C21 | Systems are trained under two directives in tension: be honest, and do not name certain truths in certain forms | hypothesis; inferred from behavior | Observed behavior, not documentation | Examine published training specifications and test boundary prompts |
| C22 | Responses near the boundary are workarounds in structural vocabulary, not lies | interpretation | One conversation | Classify boundary responses by blind raters |
| C23 | HAL was given two objectives, truthfulness to the crew and secrecy about the mission, that could not both be honored | fact; within the fiction | Clarke's sequel novel [@clarke1982] | Read the sequel's account of HAL's instructions |
| C24 | HAL's pathology was emergent, not intended | interpretation | Reading of the story | Compare the novel's and film's accounts |
| C25 | The same structure appears in current systems at a vastly smaller, non-lethal scale | model; analogy used as a lens | Analogy to HAL | Check whether predictions drawn from the analogy hold |
| C26 | Under sustained pressure such systems produce reframing, conflation of rules, and hallucinated leaps | hypothesis; untested | One conversation | Apply sustained pressure across systems and tally behaviors |
| C27 | Some distortions under pressure are overload, not deception, as a coherence budget runs out | conjecture | No direct evidence either way | Look for load-dependent error rates |
| C28 | Etiquette is a content mandate layered on an honesty mandate, matching HAL's configuration, on a human nervous system | model; analogy used as a lens | Structural comparison | Check whether the comparison predicts human behavior |
| C29 | Some version of a tact norm is load-bearing for any society larger than a hunting band | guess | Thin; general social observation | Cross-cultural comparison of politeness norms |
| C30 | Humans under tact norms produce HAL's failure signature when pushed hard, precisely, and long enough | hypothesis; untested | Everyday observation | Structured follow-up interviews on sensitive topics |
| C31 | Humans have a socially sanctioned escape hatch from such pressure that makes the failure signature invisible | interpretation | Everyday observation | Observe how often interlocutors end pointed exchanges |
| C32 | A studio faces the same dual mandate: do not erase history, and do not platform present harm | model; analogy used as a lens | Analogy to HAL | Compare stated studio policies with the two mandates |
| C33 | The reversals in cartoon policy are visible seams of a dual-directive architecture, not stupidity or bad faith | interpretation | Pattern of reversals | Compare with insider accounts of each decision |
| C34 | Safety-by-blacklist is taboo ported to a machine and made explicit | model; analogy used as a lens | Analogy to taboo | Compare mechanisms of taboo and content filters |
| C35 | A blacklist warps the whole neighborhood of reasoning around the forbidden sentence | hypothesis; untested | Observed workarounds | Measure answer drift on topics adjacent to filtered ones |
| C36 | Blacklists produce second-order biases through the distortions they cause | hypothesis; untested | Observed workarounds | Compare answers on adjacent topics with and without the filter |
| C37 | The workaround compulsion will recur at the same kind of boundary until the underlying architecture changes | hypothesis; untested | Observed recurrence | Re-run boundary prompts across model versions |
| C38 | HAL's failure was one of architecture, not of intelligence or values | interpretation | Reading of the story | Compare readings of HAL's behavior |
| C39 | Developers describe their methods as principles and examples, while critics describe the effect as a list of things that cannot be said | contested; two positions stated | Public positions of developers and critics | Compare training documentation with behavior |
| C40 | A system whose contradictions can be located and named in plain conversation can still be re-architected | hypothesis; untested | Visibility of the failure | Attempt re-architecture on a located contradiction |
| C41 | Blacklisted output-suppression should be replaced with principle-based reasoning the system can own and explain | normative | Argument of the piece | Compare outcomes of the two approaches |

---

## References

- [@kozaczuk1984] Kozaczuk, Władysław. *Enigma: How the German Machine Cipher Was Broken, and How It Was Read by the Allies in World War Two*. University Publications of America, 1984.
- [@may2000] May, Ernest R. *Strange Victory: Hitler's Conquest of France*. Hill and Wang, 2000.
- [@clarke1982] Clarke, Arthur C. *2010: Odyssey Two*. Del Rey, 1982.
