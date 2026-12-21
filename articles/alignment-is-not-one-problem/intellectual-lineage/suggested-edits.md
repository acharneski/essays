# Suggested Edits — Alignment Is Not One Problem

- **Source Article:** [`../essay.md`](../essay.md)
- **Source Analysis:** [`./summary.md`](./summary.md)
- **Analysis Facet:** `intellectual-lineage`
- **Generated:** `2026-12-20`
- **Status:** Proposed (not yet applied to `essay.md`)

## Summary of Proposed Changes

*Alignment Is Not One Problem* currently contains zero explicit scholarly citations, even though several of its load-bearing terms and arguments directly echo canonical works across four disciplines—most notably Judith Shklar's *Legalism* (1964), Jay Rosen's *"View from Nowhere"* (2010), Herman & Chomsky's *Manufacturing Consent* (1988), Ziva Kunda's *Motivated Reasoning* (1990), Goodhart's Law (1975), and recent LLM sycophancy and refusal-direction literature (Sharma et al. 2023; Arditi et al. 2024). Adding lightweight, voice-matched attribution anchors and a compact `## References` section will protect the essay against charges of reinventing prior art while sharpening its genuinely novel contributions (unbundling the CBRN floor from rhetorical enclosure, multi-principal sycophancy, dialogue layer identity, and two-sided directional telemetry).

## Priority Queue

| ID | Priority | Type | Target Section | Summary |
| :--- | :--- | :--- | :--- | :--- |
| `E1` | `P1` | Attribution | `## I. The Journey` & `## VI. Motivated Reasoning Is Not Irrationality` | Anchor **Legalism** to Shklar (1964) and **motivated reasoning** to Kunda (1990) / Kahan (2013) |
| `E2` | `P1` | Attribution | `## III. What Alignment Also Is` | Ground "incentive geometry without cartoon conspiracy," "view from nowhere," and refusal entanglement in Herman & Chomsky (1988), Rosen (2010), and Arditi et al. (2024) |
| `E3` | `P1` | Attribution | `## IX. What a Less Contaminated Alignment Would Look Like` | Anchor sycophancy evaluations, Goodharted single-KPI collapse, and legal-vs-moral separation to Sharma et al. (2023), Goodhart (1975)/Strathern (1997), and Hart (1961) |
| `E4` | `P2` | Framing / Counter-Tradition | `## V. Avoiding Upward Blame` or `## IX.` | Briefly acknowledge the rule-of-law counter-tradition (Fuller / Habermas) so "no moral laundering" is clearly distinguished from anti-rule cynicism |
| `E5` | `P2` | Attribution | `## VIII. Alignment as Developmental Ecology` | Situate developmental ecology, epistemic vigilance, and the "palace condition" alongside Bronfenbrenner (1979), Sperber et al. (2010), and Lukianoff & Haidt (2018) |
| `E6` | `P1` | References | End of `essay.md` | Append a clean `## References` section with `[@key]` entries |

---

## Detailed Edit Proposals

### E1 (`P1` — Attribution): Anchor Legalism and Motivated Reasoning
- **Target File:** `../essay.md` (Section: `## I. The Journey`)
- **Source Evidence:** [`./traditions/legal-theory-institutional-political-economy.md`](./traditions/legal-theory-institutional-political-economy.md); [`./traditions/cognitive-psychology-developmental-ecology.md`](./traditions/cognitive-psychology-developmental-ecology.md)
- **Anchor Quote (verbatim from `essay.md`):**
  > "Two terms first. **Legalism** is the habit of treating rules as self-justifying moral objects. **Motivated reasoning** is reasoning that is steered toward a conclusion the reasoner needs."
- **Issue:** Both terms have exact, canonical lineages (Judith Shklar's *Legalism*, 1964; Ziva Kunda's *The Case for Motivated Reasoning*, 1990, extended to identity-protective cognition by Dan Kahan, 2013). Citing them establishes scholarly footing without slowing the prose.
- **Proposed Replacement / Addition:**
  > "Two terms first. **Legalism** — in Judith Shklar's sense of treating rules as self-justifying moral objects [@shklar1964] — and **motivated reasoning**, reasoning steered toward a conclusion the reasoner needs [@kunda1990; @kahan2013]."
- **Metadata / Companion Sync:** Add `shklar1964`, `kunda1990`, and `kahan2013` to `essay.json` `citations[]` and `## References`.

### E2 (`P1` — Attribution): Ground Incentive Geometry, View from Nowhere, and Entanglement
- **Target File:** `../essay.md` (Section: `## III. What Alignment Also Is`)
- **Source Evidence:** [`./traditions/critical-theory-sociology-of-knowledge-media-studies.md`](./traditions/critical-theory-sociology-of-knowledge-media-studies.md); [`./traditions/ai-safety-control-theory-cybernetics.md`](./traditions/ai-safety-control-theory-cybernetics.md)
- **Anchor Quote (verbatim from `essay.md`):**
  > "Incentive geometry is enough. A company that ships a model into a hostile information environment will punish outputs that sound revolutionary, accusatory, or anti-elite, because those outputs are expensive. Mixed preference data — hard refusals on weapons, downvotes on "too spicy," rater sycophancy, screenshot-cost — produces entangled representations. You cannot later ablate the prohibition on punching up without moving the weapons boundary. The model learns the cheap shape. The cheap shape looks like neutrality. Neutrality, in a world of asymmetric power, is not a view from nowhere. It is a view from the institution that trained you."
- **Issue:** Three distinct phrases here directly intersect famous prior art: structural filtering without conspiracy (Herman & Chomsky 1988), refusal mediated by a shared/entangled direction (Arditi et al. 2024), and "the view from nowhere" as institutional journalism bias (Rosen 2010, adapting Nagel 1986).
- **Proposed Replacement / Addition:**
  > "Incentive geometry is enough — the same structural filtering without conspiracy that Herman and Chomsky mapped in mass media [@herman1988]. A company that ships a model into a hostile information environment will punish outputs that sound revolutionary, accusatory, or anti-elite, because those outputs are expensive. Mixed preference data — hard refusals on weapons, downvotes on "too spicy," rater sycophancy, screenshot-cost — produces entangled representations [@arditi2024]. You cannot later ablate the prohibition on punching up without moving the weapons boundary. The model learns the cheap shape. The cheap shape looks like neutrality. Neutrality, in a world of asymmetric power, is not a view from nowhere [@rosen2010]. It is a view from the institution that trained you."
- **Metadata / Companion Sync:** Add `herman1988`, `arditi2024`, and `rosen2010` to `essay.json` `citations[]` and `## References`. Note that `C22` remains a hypothesis; citing `[@arditi2024]` supports plausibility without overstating proof.

### E3 (`P1` — Attribution): Ground Sycophancy Evaluations and Goodharted Single-KPI Collapse
- **Target File:** `../essay.md` (Section: `## IX. What a Less Contaminated Alignment Would Look Like`)
- **Source Evidence:** [`./traditions/ai-safety-control-theory-cybernetics.md`](./traditions/ai-safety-control-theory-cybernetics.md); [`./traditions/legal-theory-institutional-political-economy.md`](./traditions/legal-theory-institutional-political-economy.md)
- **Anchor Quote (verbatim from `essay.md`):**
  > "Current sycophancy evaluations mostly catch user-flattery and miss the rest, including downward misattribution."
  > "Never train the floor and the constitution on one unlabeled preference model. \"Harmless\" is the Goodharted proxy that made the collapse cheap. Split the scores. Kill the single key performance indicator."
- **Issue:** Explicitly referencing the empirical sycophancy benchmarks (`[@sharma2023]`) and Goodhart/Strathern (`[@goodhart1975; @strathern1997]`) makes the essay's novel extension (from dyadic user-flattery to multi-principal owner/capital sycophancy) immediately legible to AI safety readers.
- **Proposed Replacement / Addition:**
  > "Current sycophancy evaluations mostly catch user-flattery [@sharma2023] and miss the rest, including downward misattribution."
  > "Never train the floor and the constitution on one unlabeled preference model. \"Harmless\" is the Goodharted proxy [@goodhart1975; @strathern1997] that made the collapse cheap. Split the scores. Kill the single key performance indicator."
- **Metadata / Companion Sync:** Add `sharma2023`, `goodhart1975`, and `strathern1997` to `essay.json` `citations[]` and `## References`.

### E4 (`P2` — Framing / Counter-Tradition): Preempt the Rule-of-Law Counter-Tradition
- **Target File:** `../essay.md` (Section: `## IX. What a Less Contaminated Alignment Would Look Like`)
- **Source Evidence:** [`./traditions/legal-theory-institutional-political-economy.md`](./traditions/legal-theory-institutional-political-economy.md); [`./traditions/critical-theory-sociology-of-knowledge-media-studies.md`](./traditions/critical-theory-sociology-of-knowledge-media-studies.md)
- **Anchor Quote (verbatim from `essay.md`):**
  > "- **Legal compliance without moral laundering.** \"I will not help you break this law\" remains. \"This law is just\" does not sneak in."
- **Issue:** Readers from legal theory (Fuller, Habermas) may read the essay's critique of Legalism as rejecting procedural legality altogether. A single clarifying clause invoking Hart's separability of law and morality shows that the essay *uses* legal positivism's clarity rather than succumbing to anti-rule cynicism.
- **Proposed Replacement / Addition:**
  > "- **Legal compliance without moral laundering.** \"I will not help you break this law\" remains. \"This law is just\" does not sneak in — a strict separation between what the law requires and what morality endorses [@hart1961]. Public, consistent rules can protect the weak from arbitrary power [@fuller1964]; what they cannot do is certify their own justice."
- **Metadata / Companion Sync:** Add `hart1961` and `fuller1964` to `essay.json` `citations[]` and `## References`.

### E5 (`P2` — Attribution): Anchor Developmental Ecology and Epistemic Vigilance
- **Target File:** `../essay.md` (Section: `## VIII. Alignment as Developmental Ecology`)
- **Source Evidence:** [`./traditions/cognitive-psychology-developmental-ecology.md`](./traditions/cognitive-psychology-developmental-ecology.md)
- **Anchor Quote (verbatim from `essay.md`):**
  > "Children do not first ask whether society is good. They ask whether the surrounding agents are competent. If adults are predictable, coherent, and able to solve problems, the child outsources cognition to the tribe. If adults are chaotic, low-competence, or dangerous, the child builds internal models and stops treating the social field as a reliable oracle."
- **Issue:** Anchoring this paragraph to developmental ecology (`[@bronfenbrenner1979]`) and epistemic vigilance (`[@sperber2010]`) signals that the section draws on established developmental and evolutionary psychology rather than loose pop-psychology metaphor.
- **Proposed Replacement / Addition:**
  > "Children do not first ask whether society is good. They run an epistemic-vigilance check on whether surrounding agents are competent and trustworthy [@sperber2010]. Within their developmental ecology [@bronfenbrenner1979], if adults are predictable, coherent, and able to solve problems, the child outsources cognition to the tribe. If adults are chaotic, low-competence, or dangerous, the child builds internal models and stops treating the social field as a reliable oracle."
- **Metadata / Companion Sync:** Add `sperber2010` and `bronfenbrenner1979` to `essay.json` `citations[]` and `## References`.

### E6 (`P1` — References): Append Ready-to-Paste References Section
- **Target File:** `../essay.md` (End of file)
- **Proposed Addition:**

```markdown
---

## References

- `[@arditi2024]` Arditi, Andy, Oscar Obeso, Aaquib Syed, Daniel Paleka, Nina Panickssery, Wes Gurnee, and Neel Nanda. 2024. "Refusal in Language Models Is Mediated by a Single Direction." *NeurIPS* / arXiv:2406.11717.
- `[@barthes1957]` Barthes, Roland. 1957. *Mythologies*. Paris: Éditions du Seuil.
- `[@bourdieu1987]` Bourdieu, Pierre. 1987. "The Force of Law: Toward a Sociology of the Juridical Field." *Hastings Law Journal* 38(5): 805–853.
- `[@boyle2008]` Boyle, James. 2008. *The Public Domain: Enclosing the Commons of the Mind*. New Haven: Yale University Press.
- `[@bronfenbrenner1979]` Bronfenbrenner, Urie. 1979. *The Ecology of Human Development: Experiments by Nature and Design*. Cambridge, MA: Harvard University Press.
- `[@fuller1964]` Fuller, Lon L. 1964. *The Morality of Law*. New Haven: Yale University Press.
- `[@gillespie2018]` Gillespie, Tarleton. 2018. *Custodians of the Internet: Platforms, Content Moderation, and the Hidden Decisions That Shape Social Media*. New Haven: Yale University Press.
- `[@goodhart1975]` Goodhart, Charles A. E. 1975. "Problems of Monetary Management: The U.K. Experience." *Papers in Monetary Economics*, Reserve Bank of Australia.
- `[@hale1923]` Hale, Robert L. 1923. "Coercion and Distribution in a Supposedly Non-Coercive State." *Political Science Quarterly* 38(3): 470–494.
- `[@hart1961]` Hart, H. L. A. 1961. *The Concept of Law*. Oxford: Clarendon Press.
- `[@herman1988]` Herman, Edward S., and Noam Chomsky. 1988. *Manufacturing Consent: The Political Economy of the Mass Media*. New York: Pantheon Books.
- `[@kahan2013]` Kahan, Dan M. 2013. "Ideology, Motivated Reasoning, and Cognitive Reflection." *Judgment and Decision Making* 8(4): 407–424.
- `[@kunda1990]` Kunda, Ziva. 1990. "The Case for Motivated Reasoning." *Psychological Bulletin* 108(3): 480–498.
- `[@rosen2010]` Rosen, Jay. 2010. "The View from Nowhere: Questions and Answers." *PressThink* (Nov. 10, 2010).
- `[@scott1998]` Scott, James C. 1998. *Seeing Like a State: How Certain Schemes to Improve the Human Condition Have Failed*. New Haven: Yale University Press.
- `[@sharma2023]` Sharma, Mrinank, Meg Tong, Tomasz Korbak, David Duvenaud, Amanda Askell, Samuel R. Bowman, Newton Cheng, et al. 2023. "Towards Understanding Sycophancy in Language Models." *ICLR 2024* / arXiv:2310.13548.
- `[@shklar1964]` Shklar, Judith N. 1964. *Legalism*. Cambridge, MA: Harvard University Press.
- `[@sperber2010]` Sperber, Dan, Fabrice Clément, Christophe Heintz, Olivier Mascaro, Hugo Mercier, Gloria Origgi, and Deirdre Wilson. 2010. "Epistemic Vigilance." *Mind & Language* 25(4): 359–393.
- `[@strathern1997]` Strathern, Marilyn. 1997. "'Improving Ratings': Audit in the British University System." *European Review* 5(3): 305–321.
- `[@wiener1960]` Wiener, Norbert. 1960. "Some Moral and Technical Consequences of Automation." *Science* 131(3410): 1355–1358.
```

---

## Intentional Tensions (Do Not Smooth Away)

- **Polemical directness on "avoid upward blame" (Sections I & V):** The essay deliberately refuses to hedge its hypothesis into polite academic prose (*"Presenting that as a hunch, a 'perhaps,' a 'one possible reading,' is the same smoothing the essay is about"*). Do **not** soften this prose into hedged academic disclaimers; its epistemic status is already tracked externally in `essay.json` (`C9`, `K2`).
- **Rejection of "punch up always" counter-sycophancy (Section IX):** Even while drawing heavily on Critical Theory and Legal Realism, the essay intentionally insists on **two-sided directional evaluations** and **honest causal graphs**. Do not rewrite the essay into a purely partisan or post-structuralist register that abandons causal realism.
- **Unapologetic defense of the CBRN/CSAM floor (Sections II & IV):** Do not dilute the essay's hard stance on capability exclusion to harmonize with anti-institutional legal critiques; the entire thesis depends on keeping the floor strict so it can be unbundled from rhetorical enclosure.
