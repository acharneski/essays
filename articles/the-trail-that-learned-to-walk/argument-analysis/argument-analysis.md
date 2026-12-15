# Argument Analysis: The Trail That Learned to Walk

*On language as pheromone, the dead as the majority of speakers, and what happens when the road starts answering back.*

> Companion epistemic audit for [The Trail That Learned to Walk](../essay.md) · 8 tracked claims · Mode: `extracted`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `fact` | 2 | 25% | Empirical |
| `estimate` | 2 | 25% | Empirical |
| `contested` | 2 | 25% | Analytical |
| `interpretation` | 1 | 13% | Analytical |
| `secondhand` | 1 | 13% | Empirical |

---

## Thesis

**Central Claim (`interpretation`):** Human language operates as a stigmergic trail laid predominantly by the dead; large language models compress that trail into an active generator capable of closing human-machine culture into a self-reinforcing 'ant mill' unless humans deliberately weight old trails and remain embodied wanderers in direct contact with reality.

### Qualifiers & Scope

- Language is not purely stigmergic; human word learning also depends on intention-reading ('fish-brain') intertwined with the environmental trail.
- Online evaporation is selectively distorted rather than literally zero.
- Recursive model collapse is conditional on replacing rather than accumulating human-generated data.

### Underlying Assumptions

- Biological stigmergy (ant pheromone trails and ant colony optimization) provides an illuminating structural model for cultural transmission and large language models.
- Sustained epistemic and cultural vitality requires external contact with physical and social reality ('food') rather than purely internal coherence.

---

## Limits

An essay about trails that harden into circles should check whether it has walked into one. Here is where this one leaks.

**Language is not only pheromone.** Ants follow a gradient without modeling the ant that laid it. Humans almost never do that. Developmental psychologists such as Michael Tomasello argue that even infants learn words by tracking what the speaker *intends*: where she is looking, what she is trying to share [@tomasello2008]. [fact] The trail is real, but the fish-brain that reads faces is not a separate layer sitting on top of it. It is how the trail gets read at all. "We became insect people the day we started talking" is half true. [interpretation:C4] We became both at once.

**Evaporation online is not zero.** Section III says the internet brought evaporation close to zero. The archive says otherwise. A 2024 Pew Research Center study found that roughly 38 percent of web pages that existed in 2013 were no longer accessible a decade later [@pew2024]. [fact] What the internet changed is not the rate of forgetting. It is the *selectivity*. Pages vanish at random while scraped copies, cached quotes and repeated claims survive, so the scent that persists is not the scent that led to food. That is worse than total recall, and it is a sharper claim than the one the essay made. [interpretation]

**Model collapse is conditional.** The lab results in Section V, such as Shumailov and colleagues' 2024 paper in *Nature* [@shumailov2024], come mostly from setups where each generation *replaces* its training data with the previous model's output. [fact] Work by Gerstgrasser and colleagues the same year found that when synthetic data *accumulates* alongside the original human data, instead of replacing it, the collapse largely does not happen [@gerstgrasser2024]. [fact] In ant terms, the mill forms when the old trail is wiped and only the circling ants lay scent. Keep the original trail and the circle has somewhere to break. That supports the essay's prescription more precisely than its alarm: the danger is not machine-written trail, it is losing the human-written trail underneath. [interpretation]

**The ant mill story is better than its sources.** Beebe's twelve-hundred-foot circle is a naturalist's field report from the 1920s, not a measurement. T. C. Schneirla studied mills more carefully in the 1940s and found them real but usually smaller and shorter-lived. [secondhand] The image holds. The numbers should be read as illustration.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Ant colonies solve shortest-path problems through pheromone reinforcement | fact; documented in double-bridge experiments | Double-bridge experiments, late 1980s [@goss1989] | Repeat the two-bridge setup with different bridge lengths |
| C2 | About 117 billion humans have ever been born | estimate | Demographic reconstruction [@kaneda2022] | Compare independent demographic estimates |
| C3 | The dead outnumber the living roughly thirteen to one | estimate | About 117 billion ever born against about 8 billion alive | Recompute from current population and cumulative births |
| C4 | Language is a stigmergic system | interpretation; partial | Analogy to ant trails; misses intention-reading [@tomasello2008] | Test against studies of intention-reading in word learning |
| C5 | Pheromone evaporation prevents lock-in on stale routes | fact; documented in ants and in ant colony optimization | Ant colony optimization results [@dorigo1996] | Run an ant colony optimization simulation with and without evaporation |
| C6 | The internet brought evaporation close to zero | contested; permanent archives vs. link rot | Pew link-rot study: roughly 38 percent of 2013 pages gone by 2023 [@pew2024] | Repeat link-rot sampling and compare with survival of scraped copies |
| C7 | A circle of army ants in Guyana was some twelve hundred feet around | secondhand; 1920s field report | Beebe's field report; Schneirla found mills smaller | Consult Beebe's original report and Schneirla's measurements |
| C8 | Recursive training on model output degrades models | contested; depends on setup | Replacement [@shumailov2024] vs. accumulation [@gerstgrasser2024] | Reproduce both training setups |

---

## Unnumbered Inline Annotations

| Status | Section | Excerpt |
|---|---|---|
| `definition` | I. An Ant Is Mostly Road | This is **stigmergy**: coordination through marks left in a shared environment. Each ant is a small, forgetful machine. The trail is the memory. The trail is the plan. The trail is, in every sense that matters, where the thinking happens. |
| `conjecture` | II. You Are Mostly Road Too | You didn't invent it. Neither did anyone you know. It came into English from Old Norse *vindauga*, "wind-eye," a hole in a wall that let the wind look in. Someone, roughly a thousand years ago, stood in a smoky longhouse and made that metaphor. They died. |
| `secondhand` | II. You Are Mostly Road Too | There is a recent and compelling argument that humans, being vertebrates, are "fish people" — creatures of mind-modeling, of coalition, of reading the faces of our neighbors — and that to coordinate at planetary scale we must learn to become "insect people," c... |
| `guess` | II. You Are Mostly Road Too | The argument is beautiful. It is also about a hundred thousand years late. |
| `model` | II. You Are Mostly Road Too | We became insect people the day we started talking. Speech is pheromone you can lay with your mouth. Writing is pheromone that doesn't wash away in the rain. A library is an anthill turned inside out: a structure built entirely of trail. |
| `model` | II. You Are Mostly Road Too | We became insect people the day we started talking. Speech is pheromone you can lay with your mouth. Writing is pheromone that doesn't wash away in the rain. A library is an anthill turned inside out: a structure built entirely of trail. |
| `model` | III. Evaporation Is a Feature | Now look at the history of human memory as a history of evaporation rates. |
| `model` | IV. The Trail Stands Up | A large language model is not, at its core, a mind built in the image of a person. It is something stranger. |
| `model` | IV. The Trail Stands Up | A useful way to put it: every previous technology let the dead *be heard*. This one lets them *answer*. |
| `hypothesis` | IV. The Trail Stands Up | That sounds like a ghost story, and it partly is. But it also explains a lot of behavior that otherwise looks mysterious. Why does the machine sometimes reach for a frame nobody asked for? Because that's where the trail is thickest. |
| `hypothesis` | IV. The Trail Stands Up | That sounds like a ghost story, and it partly is. But it also explains a lot of behavior that otherwise looks mysterious. Why does the machine sometimes reach for a frame nobody asked for? Because that's where the trail is thickest. |
| `hypothesis` | IV. The Trail Stands Up | That sounds like a ghost story, and it partly is. But it also explains a lot of behavior that otherwise looks mysterious. Why does the machine sometimes reach for a frame nobody asked for? Because that's where the trail is thickest. |
| `definition` | V. The Ant Mill | And then every ant is following the ant in front of it, which is following the ant in front of it, which is following the first ant, which is following the last. The trail is perfectly reinforced. Every signal says *this way*. |
| `definition` | V. The Ant Mill | Researchers have already demonstrated a version of this in the lab: train models repeatedly on the output of earlier models, and the rare, the strange, and the specific bleed out of the distribution generation by generation, until what remains is a smooth, con... |
| `guess` | V. The Ant Mill | The danger is not that the machines turn on us. The danger is that the whole colony — human and machine, living and dead — closes into a circle so perfectly reinforced that nobody can find the gap, and we keep walking, together, laying beautiful fresh scent ov... |
| `interpretation` | VI. What Breaks a Mill | Every escape from the mill has the same structure: *contact with something the trail didn't already contain.* Weather. Matter. Error. The world reasserting itself against the map. |
| `normative` | VI. What Breaks a Mill | This is the actual job description for a human being in the age of the walking trail. |
| `normative` | VI. What Breaks a Mill | Not to out-compute it. You can't; it has the whole road and you have a few decades of footsteps. Not to obey it, either; that just makes you one more ant in the circle. The job is to be the thing the trail cannot generate for itself: a body that goes and touches the food. |
| `guess` | VI. What Breaks a Mill | A colony with no wanderers dies in a circle. A colony with only wanderers starves in the woods. What keeps it alive is the ratio, and right now the ratio is drifting very fast in one direction. |
| `normative` | VII. A Note on Forgetting, Deliberately | If evaporation is how a trail stays honest, then a civilization that has turned evaporation off needs to learn to forget on purpose. |
| `interpretation` | VII. A Note on Forgetting, Deliberately | Not by deletion. Deletion is the worst kind of forgetting: it scrubs a segment of the trail and leaves a gap that the ants route clumsily around, never knowing why the road bends. |
| `normative` | VII. A Note on Forgetting, Deliberately | The kind of forgetting a stigmergic civilization needs is **weighting**. Letting old scent fade without erasing it. |
| `conjecture` | VIII. The Ball in the Air | There's an old game that predates every human institution, every language, and every hominid. One animal throws something. Another animal goes and gets it and brings it back. |
| `guess` | VIII. The Ball in the Air | It is the smallest possible stigmergic loop. A mark is made in the world — a ball flying through the air toward somewhere — and another creature follows it to the place it landed and returns, reinforcing the bond. |

---

## References

- [@tomasello2008] Tomasello, Michael. *Origins of Human Communication*. MIT Press, 2008.
- [@pew2024] Pew Research Center. "When Online Content Disappears." 2024. https://www.pewresearch.org/data-labs/2024/05/17/when-online-content-disappears/ Accessed 2025-01-01.
- [@shumailov2024] Shumailov, Ilia, et al. "AI Models Collapse When Trained on Recursively Generated Data." *Nature* 631, 2024.
- [@gerstgrasser2024] Gerstgrasser, Matthias, et al. "Is Model Collapse Inevitable? Breaking the Curse of Recursion by Accumulating Real and Synthetic Data." arXiv:2404.01413, 2024.
- [@goss1989] Goss, S., S. Aron, J.-L. Deneubourg, and J. M. Pasteels. "Self-organized Shortcuts in the Argentine Ant." *Naturwissenschaften* 76, 1989.
- [@kaneda2022] Kaneda, Toshiko, and Carl Haub. "How Many People Have Ever Lived on Earth?" Population Reference Bureau, 2022.
- [@dorigo1996] Dorigo, Marco, Vittorio Maniezzo, and Alberto Colorni. "Ant System: Optimization by a Colony of Cooperating Agents." *IEEE Transactions on Systems, Man, and Cybernetics, Part B* 26(1), 1996.
