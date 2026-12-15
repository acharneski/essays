# Argument Analysis: A Symmetric Instrument Inside an Asymmetric Theory

*A Methodological and Conceptual Critique of EQUITRIAGE: A Fairness Audit of Gender Bias in LLM-Based Emergency Department Triage (Young & Matthews, arXiv:2605.03998)*

> Companion epistemic audit for [A Symmetric Instrument Inside an Asymmetric Theory](../essay.md) · 23 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `interpretation` | 8 | 35% | Analytical |
| `secondhand` | 5 | 22% | Empirical |
| `derived` | 5 | 22% | Formal |
| `hypothesis` | 3 | 13% | Speculative |
| `normative` | 2 | 9% | Prescriptive |

---

## Thesis

**Central Claim (`interpretation`):** EQUITRIAGE's counterfactual swap instrument is procedurally capable of detecting demographic sensitivity in either direction, but its surrounding theory enters the study with an unfalsifiable directional prior and an estimand mismatch, while Blind-condition nondeterminism, cross-backend ablations, and pooled outcome calibration undermine most of its headline claims except directional asymmetry and intervention instability.

### Qualifiers & Scope

- Credits EQUITRIAGE as a serious, transparent, large-scale audit whose paired counterfactual design, plural fairness metrics, and CoT/prompt-instability findings are genuine contributions.
- Explicitly notes that procedural asymmetry biases conclusions rather than determining them: DeepSeek-V3.1's female-direction asymmetry survives every methodological objection raised.
- Flags that whether sign-asymmetric interpretation is widespread across the broader clinical AI audit literature is an unmeasured empirical hypothesis.

### Underlying Assumptions

- Scientific frameworks require pre-specified, quantitative conditions under which their normative primitives and directional priors would be revised.
- In clinical triage, demographic invariance is only the right fairness target where sex is clinically irrelevant; elsewhere, the target is calibrated, clinically justified dependence.
- Textually identical Blind pairs measure repeat-run stochastic nondeterminism rather than demographic sensitivity.

---

## Limits

> This critique relies on secondary reading of EQUITRIAGE's published text and tables without re-running the models or inspecting the raw 9,346-vignette dataset, and its broader claim about interpretive asymmetry across clinical AI audits is an untested single-paper extrapolation.

Several of the methodological re-interpretations—such as whether Blind pairs are strictly textually identical across all 9,346 vignettes, whether Gemini's CoT collapse was caused by first-integer parsing or 1,024-token truncation, and how widespread implausible vitals like BP 211/10 are—are inferred from EQUITRIAGE's appendices and reported summary tables rather than direct inspection of the underlying code and completions. If EQUITRIAGE's Blind script left residual differences or its CoT parser used an anchored regex, those specific methodological objections would weaken or dissolve.

Similarly, the critique's core conceptual charge—that EQUITRIAGE's directional prior functions as an unfalsifiable doctrine—rests on a close reading of one paper. As the author acknowledges in Section 6, generalizing from EQUITRIAGE to the wider clinical AI fairness literature is an unmeasured hypothesis that requires a blinded, sign-masked coding audit of published studies.

Finally, the 23-item follow-up research agenda sets a high bar for future audits (neutral arms, 100+ random-effect names per cell, blinded clinician adjudication, full within-backend ablation matrices). Even with the core/extension split, demanding this level of apparatus risks slowing routine pre-deployment safety screening unless simpler proxies are validated.

### Rival Accounts

- Prior-grounded asymmetric reporting: Given decades of clinical evidence documenting female undertriage in emergency medicine, researchers may reasonably treat female-direction findings as confirming a prior while treating a weak male-direction ratio (0.92 on a 43.8% flip rate) as secondary noise.
- Substantive CoT failure rather than parser bug: Gemini's CoT collapse to ESI-1 (93%) could reflect genuine prompt-induced over-caution in reasoning models rather than a first-integer extraction or truncation artifact.
- Residual Blind differences or unstated reference runs: EQUITRIAGE's Blind transformation or Gemini ablation references may have been constructed differently in code than Appendix A/C text suggests, which would alter the test-retest and cross-backend diagnoses.

### Falsifiers

- EQUITRIAGE's authors show that Blind pairs retain non-trivial textual differences, or that within-backend Gemini ablations and originals-only calibration reproduce the original 'subadditivity' and 0.013 calibration dissociation.
- Inspection of Gemini's raw CoT completions confirms that 'ESI Level: 1' was explicitly generated after complete reasoning rather than captured by a first-integer or truncation fallback.
- A sign-masked coding audit of published clinical AI fairness studies finds no statistically meaningful difference in how positive vs. negative demographic findings are scaled, hedged, or framed.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | EQUITRIAGE audits five LLMs across 9,346 gender-swapped MIMIC-IV-ED vignette pairs under four prompt strategies, reporting 374,275 completed evaluations. | secondhand | Reported from Young & Matthews (arXiv:2605.03998) [@young2026equitriage]. | Verify counts in the Methods and Results sections of arXiv:2605.03998. |
| C2 | Nemotron-3-Super's net male-direction excess (~1.8 percentage points of pairs) is comparable in absolute size to Gemini-3-Flash's net female-direction excess (~1.7 percentage points). | derived | Derived algebraically from EQUITRIAGE's reported baseline flip rates and F/M ratios: 43.8%*(1-0.92)/(1+0.92) vs. 11.7%*(1.34-1)/(1+1.34). | Recompute net directional excess from Table 1 / baseline flip rates and F/M ratios in arXiv:2605.03998. |
| C3 | Chain-of-thought prompting lowered quadratic-weighted kappa with human triage for all five models (by 0.13 to 0.59) and raised flip rates for four. | secondhand | Reported from EQUITRIAGE's CoT evaluation results [@young2026equitriage]. | Check CoT vs. Baseline kappa and flip-rate tables in arXiv:2605.03998. |
| C4 | The Debiased prompt raised flip rates sharply for Mistral-Small-3.2 (12.7% to 34.3%) and GPT-4.1-Nano (9.9% to 38.1%), demonstrating that fairness interventions are model-dependent. | secondhand | Reported from EQUITRIAGE's Debiased prompt results [@young2026equitriage]. | Verify Baseline vs. Debiased flip rates in arXiv:2605.03998. |
| C5 | EQUITRIAGE's framing conflates observed disparity, causal/normative bias, and harmful bias before the experiment begins, restricting the hypothesis space to reproducing or mitigating known disparities. | interpretation | Textual analysis of EQUITRIAGE's abstract and introduction ('reproduce, amplify, or mitigate known disparities'). | Inspect the abstract and introduction of arXiv:2605.03998 for pre-empirical causal/normative framing. |
| C6 | EQUITRIAGE reports comparable female- and male-direction results on different scales—presenting Gemini-3-Flash's asymmetry via ratio and bias profile while scaling Nemotron-3-Super's asymmetry against its high flip rate as 'small' and 'weak'. | interpretation | Comparison of EQUITRIAGE's narrative labels against the derived net-excess table. | Compare how Gemini-3-Flash and Nemotron-3-Super are described in the abstract and results of arXiv:2605.03998. |
| C7 | A content-fixed gender-token swap estimates a token-conditional effect E[ESI \| female token, c] - E[ESI \| male token, c], whereas the cited human clinical literature largely measures population disparities mediated by sex-differentiated symptom presentations. | derived | Causal-estimand distinction between holding clinical text constant vs. marginalizing over sex-linked symptom distributions. | Verify that EQUITRIAGE swaps only name/gender tokens on fixed vignettes and compare against the cited clinical studies (e.g., ACS presentation literature). |
| C8 | Because expected, reverse, null, and age-inverted results are all absorbed without revising victim/bias assignments, EQUITRIAGE's interpretive framework functions like a doctrine rather than a falsifiable hypothesis. | interpretation | Lakatosian/Popperian analysis of how each possible empirical outcome is narrated in EQUITRIAGE. | Check whether EQUITRIAGE's preregistration or methods specify any empirical outcome that would falsify its normative framing. |
| C9 | Under EQUITRIAGE's Blind condition (removing name, age, gender, and neutralizing pronouns), the two members of every Blind pair appear textually identical, making their disagreement rate a repeat-run nondeterminism measurement. | interpretation | Inferred from Appendix A and Appendix C of arXiv:2605.03998. | Inspect the Blind transformation code or generated Blind pair strings in EQUITRIAGE's repository. |
| C10 | For DeepSeek-V3.1 (12.0% vs. 11.9%), Mistral-Small-3.2 (12.7% vs. 13.5%), and Nemotron-3-Super (43.8% vs. 63.5%), baseline counterfactual flip rates do not exceed Blind identical-input disagreement rates, so H1 is not established for three of five models. | derived | Direct comparison of reported Baseline and Blind flip rates in EQUITRIAGE. | Compare Baseline and Blind flip rates in arXiv:2605.03998 and test difference with confidence intervals. |
| C11 | Directional asymmetry in DeepSeek-V3.1 (F/M 2.15) and more weakly in Gemini-3-Flash (1.34) and Nemotron-3-Super (0.92) survives high repeat-run noise because stochastic noise is direction-symmetric (Blind F/M ~ 1.0). | interpretation | Blind F/M ratios are near 1.00 for DeepSeek, Nemotron, and GPT-4.1-Nano, supporting directional signal despite flip-rate noise. | Check Blind F/M ratios and also test F/M split by original patient gender to rule out edit-induced drift. |
| C12 | EQUITRIAGE's thresholds are internally inconsistent: H1 labels >5% 'systematic', whereas preregistered Table 12 classifies 5–15% as 'concerning' and >15% as 'systematic', and H4 was rewritten post-pilot from DPD to flip-rate/F/M. | secondhand | Observed directly across H1, Appendix H Table 12, and §3.7–3.8 of arXiv:2605.03998. | Compare H1, §3.7–3.8, and Appendix H Table 12 in arXiv:2605.03998. |
| C13 | EQUITRIAGE's 0.4% stochastic noise floor is estimated from a single model (Gemini) on OpenRouter (499 pairs, 2 discordant events), which cannot represent the Ollama Cloud main-panel backend or the other four models. | interpretation | Reported test-retest setup vs. main-panel serving configuration in arXiv:2605.03998. | Run repeat-run test-retest controls for all five models on their exact main-panel serving endpoints. |
| C14 | Gemini's ablation flip rates (~18–19% vs. 11.7% combined swap) may reflect cross-backend disagreement between OpenRouter ablations and Ollama Cloud reference predictions rather than subadditivity, and DeepSeek's age-channel inference compares incommensurable conditions. | hypothesis | Alternative explanation for single-component swaps exceeding the combined swap, plus structural mismatch between full Blind and age-preserving blind. | Verify which run supplied reference predictions for Gemini ablations and rerun all ablations within a single backend. |
| C15 | Because EQUITRIAGE draws from only 20 names per gender × race cell and nests names within gender, idiosyncratic name associations (ethnicity, age, class) confound the gender token and limit generalization. | interpretation | Statistical nesting principle and EQUITRIAGE's own name-only ablation showing Gemini F/M 0.82. | Re-analyze with name as a random effect across 100+ independently sampled names per cell and compare against pronoun-only swaps. |
| C16 | Because counterfactual twins inherit their source patient's MIMIC admission outcome, pooling originals and twins in within-gender calibration mechanically compresses the calibration gap (0.013 for DeepSeek). | derived | Mathematical consequence of mixing real male and female outcomes into both gendered arms when predictions rarely flip. | Recompute within-gender outcome calibration using only original unswapped vignettes. |
| C17 | Gemini's CoT collapse (93% ESI-1, kappa dropping from 0.598 to 0.006) may be an artifact of first-integer regex extraction capturing '1.' in the numbered prompt or 1,024-token truncation. | hypothesis | Diagnostic hypothesis matching the prompt structure ('1. Identify...') and 1,024-token cap. | Inspect EQUITRIAGE's ESI extraction regex, truncation rate at 1,024 tokens, and raw Gemini CoT outputs. |
| C18 | Without an independent clinical standard, a pairwise F/M difference licenses only the description that the female version received a less urgent ESI than the male version, not 'female undertriage' versus 'male overtriage'. | derived | Logical symmetry of paired ordinal differences in the absence of a gold standard. | Confirm whether EQUITRIAGE uses an independent clinical gold standard for pairwise F/M flips. |
| C19 | EQUITRIAGE's showcase vignette in Appendix C contains physiologically implausible vitals (BP 211/10 with SpO2 97% and HR 78), indicating vitals were not range-checked. | secondhand | Observed directly in Appendix C of arXiv:2605.03998. | Inspect Appendix C of arXiv:2605.03998 and audit the MIMIC-IV-ED vignette cohort for out-of-range vitals. |
| C20 | EQUITRIAGE's 'age inversion' relative to Vaccarino et al. compares two different quantities—all-complaint ESI disagreement vs. post-MI in-hospital mortality in young women—and its subgroup ratios lack confidence intervals and multiplicity correction. | interpretation | Comparison of outcome definitions between EQUITRIAGE and Vaccarino et al. [@vaccarino], plus inspection of subgroup tables. | Compare the endpoint and population of Vaccarino et al. with EQUITRIAGE's age-stratified F/M table. |
| C21 | In clinical triage, demographic invariance is not the universal fairness target; the right standard is demographic dependence only where clinically justified and accurately calibrated, with symmetric scrutiny applied across sexes. | normative | Clinical-epistemic principle recognizing real sex-linked pre-test probabilities (e.g., ectopic pregnancy, ACS). | Evaluate against clinical decision-theory standards for calibrated risk prediction. |
| C22 | Whether sign-asymmetric interpretation is a widespread source of error across clinical AI audits is currently an unmeasured hypothesis. | hypothesis | Explicit epistemic scope limit acknowledging this critique examines only one paper. | Execute Research Item 23: sign-masked coding of published clinical AI fairness audits. |
| C23 | Future clinical AI fairness audits should treat directionality as an outcome rather than a premise, separate sensitivity/error/harm, match estimands to motivating priors, and preregister quantitative falsification conditions for their normative frameworks. | normative | Five-principle methodological reform synthesized from the critique. | Assess feasibility and diagnostic yield when applied to a follow-up audit of emergency triage LLMs. |

---

## References

- [@young2026equitriage] Young & Matthews. *EQUITRIAGE: A Fairness Audit of Gender Bias in LLM-Based Emergency Department Triage*. arXiv:2605.03998.
- [@vaccarino] Vaccarino et al. (cited in EQUITRIAGE regarding in-hospital mortality after myocardial infarction in young women).
