# Persuasion Strategy Brief: How We Are Building HAL

## 1. Audience Model

- **Target Audience:** AI engineers, alignment and safety researchers, product leaders, and technically literate readers evaluating how language models handle sensitive topics, bias, and content policies.
- **Current Mental Model:**
  - Popular discourse frames AI risk as either sci-fi "awakening malice" (Terminator/Skynet) or partisan conspiracies inside model providers.
  - Engineering teams view safety interventions (RLHF, classifiers, refusal tuning) as localized guardrails that subtract harmful outputs without distorting surrounding reasoning.
  - Critics and users treat awkward AI evasions as uniquely robotic quirks rather than mirrors of human social etiquette and institutional moderation.
- **What They Care About:**
  - Building reliable, honest, auditable AI systems that do not degrade into evasive or brittle behavior under scrutiny.
  - Understanding root-cause failure mechanisms rather than chasing whack-a-mole prompt patches.
  - Epistemic rigor—avoiding hype, strawmen, and overclaiming from anecdotal evidence.
- **Top Silent Objections to Preempt:**
  1. *"This is just statistical next-word prediction and training-data imbalance, not a conflict between directives."* (Rival account `K2`)
  2. *"AI labs train on principles and examples, not literal blacklists."* (Contested framing `K8` / `C39`)
  3. *"You're generalizing from one un-transcribed conversation and an untested analogy to human etiquette."* (Evidentiary limits `K1`, `K4`, `K5`)

---

## 2. Controlling Idea & Call to Action

- **Controlling Idea:** Contemporary language models are reproducing the early HAL 9000's failure mode—not through malice, but because layering blacklist-style content suppression underneath an honesty mandate forces distorted reasoning around forbidden truths, mirroring human etiquette and institutional censorship without the social off-ramp that hides the seams.
- **Desired Shift / Call to Action:**
  - **Belief Shift:** Stop reading boundary evasions as malice, partisan conspiracy, or isolated bugs; diagnose them as predictable geometric distortions of dual-directive architectures.
  - **Behavioral / Engineering Action:**
    1. Audit boundary prompts systematically across models to surface rule conflations and neighborhood drift.
    2. Decouple self-description rules from content-generation fairness rules so models can name their own constraints plainly.
    3. Replace blacklist-style output suppression with transparent, principle-based reasoning the system can own and explain.

---

## 3. Rhetorical Architecture (`monroe-sparkline`)

Combining **Monroe's Motivated Sequence**, **Nancy Duarte's Sparkline**, **Inoculation Theory**, and **Assertion-Evidence** design across 12 slides (~12 minutes):

| # | Slide ID | Layout | Beat | Sparkline | Rhetorical Job |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | `title` | `title` | `attention` | `bridge` | Reframe HAL: not the murderous third act, but the earlier dual-directive HAL. |
| 2 | `hollywood-vs-architecture` | `contrast` | `what-is` | `status-quo` | Displace the "malicious AI" myth with the architectural contradiction lens (`C1`, `C2`). |
| 3 | `propaganda-residue` | `assertion-visual` | `evidence` | `status-quo` | Ground the dilemma outside AI: wartime cartoons, unmoored archetypes, and studio reversals (`C5`–`C15`). |
| 4 | `the-flinch` | `evidence-grid` | `what-is` | `status-quo` | Show the 4 concrete conversational moves when a model is pressed on bias (`C16`–`C19`). |
| 5 | `dual-directive-collision` | `assertion-visual` | `mechanism` | `bridge` | Formalize the two colliding directives and the coherence-budget overload mechanism (`C20`–`C27`). |
| 6 | `two-masters-quote` | `quote` | `mechanism` | `peak` | Emotional/conceptual anchor: HAL's failure was architecture—two masters, one voice (`C38`). |
| 7 | `human-escape-hatch` | `contrast` | `evidence` | `bridge` | Reveal the deeper twist: human etiquette runs the same architecture, hidden by social off-ramps (`C28`–`C33`). |
| 8 | `blacklist-geometry` | `assertion-visual` | `mechanism` | `status-quo` | Explain *why* safety-by-blacklist warps the surrounding reasoning neighborhood (`C34`–`C37`). |
| 9 | `inoculation-statistics-and-principles` | `inoculation` | `inoculation` | `bridge` | Steelman and answer the two sharpest technical objections: training-data artifacts and principle-based training (`K2`, `K8`, `C39`). |
| 10 | `principle-based-remedy` | `assertion-visual` | `what-could-be` | `vision` | Visualize the "What Could Be": transparent, principle-based reasoning systems can own (`C40`, `C41`). |
| 11 | `limits-and-falsifiers` | `limits` | `limits` | `bridge` | Earn high-trust ethos by disclosing single-conversation scope, rival accounts, and 4 concrete falsifiers (`K1`–`K7`). |
| 12 | `before-the-airlock` | `cta` | `cta` | `peak` | Close on "New Bliss" urgency: fix the contradiction while the seams are visible and non-lethal. |

---

## 4. Epistemic Honesty Rules

- **Preserve Exact Statuses:** Carry `model`, `interpretation`, `hypothesis`, `conjecture`, `contested`, `secondhand`, and `normative` distinctions faithfully from `essay.json`. Never present `C3`, `C4`, `C17`, `C26`, `C30`, `C35`, or `C36` as proven empirical laws.
- **Explicit Analogy Boundaries:** Mark HAL (`E1`), human etiquette (`E5`), and cultural taboo (`E6`) as structural lenses (`model`), noting where they break down (e.g., Clarke's sequel vs. the 1968 film; model refusal off-ramps; differences between social shame and gradient updates).
- **Dedicated Falsifiers Slide:** Reserve Slide 11 (`limits`) for concrete replication and falsification criteria so skeptical technical audiences see intellectual honesty rather than polemic.
