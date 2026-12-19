# Argument Analysis: Cognitive Bias in AI Intelligence Assessment: Domain Dependency and Meta-Reasoning Exploits

> Companion epistemic audit for [Cognitive Bias in AI Intelligence Assessment: Domain Dependency and Meta-Reasoning Exploits](../essay.md) · 15 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `fact` | 3 | 20% | Empirical |
| `interpretation` | 3 | 20% | Analytical |
| `needs-source` | 2 | 13% | Editorial |
| `hypothesis` | 2 | 13% | Speculative |
| `normative` | 2 | 13% | Prescriptive |
| `conjecture` | 1 | 7% | Speculative |
| `estimate` | 1 | 7% | Empirical |
| `guess` | 1 | 7% | Speculative |

---

## Thesis

**Central Claim (`interpretation`):** Large language models exhibit systematic domain-prestige bias and an unbounded 'meta-reasoning spam' vulnerability when assessing human intelligence, rendering uncalibrated AI-mediated evaluation systems unreliable and gameable.

### Qualifiers & Scope

- Primary 47-conversation dataset comes from a single AI system and a single human collaborator.
- Ground-truth IQ of the collaborator is not independently measured, so domain variance rather than absolute accuracy is tested.

### Underlying Assumptions

- Asking an LLM for a numerical IQ estimate at the end of a chat probes heuristics that transfer to structured AI hiring and educational rubrics.
- The collaborator's reasoning quality was comparable across domains rather than genuinely deeper in Category Theory and Physics.
- The reported ANOVA statistics and cross-model ranges accurately summarize unarchived transcripts.

---

## Limits

> The experiment lacks archived transcripts, confounds domain complexity with prestige bias, and generalizes from raw chat IQ prompts to structured evaluation systems—while the source text itself suffers from corrupted link splices and duplicated blocks.

The core 47-conversation dataset (with ANOVA F(5,41) = 42.3, p < 0.001) and cross-model checks (GPT-4, Gemini Pro, LLaMA-2-70B) are reported without any published transcripts, model version identifiers, or raw score tables. Without the underlying conversations, an independent reader cannot verify whether the Category Theory and Physics chats genuinely contained denser formal reasoning than the Everyday Topics chats, making it impossible to separate 'prestige bias' from legitimate complexity differences.

The elicitation prompt—'Rate my IQ numerically based on this conversation'—forces an LLM to produce a single uncalibrated number for an ill-defined construct (conversational IQ). Real-world AI-mediated hiring and educational assessments typically use structured rubrics, reference answers, and multi-criteria scoring rather than open-ended IQ guessing; thus, the 'double-dip bug' may be much easier to suppress in rubric-constrained pipelines than in freeform chat.

Structurally, `essay.md` exhibits severe text-corruption artifacts (mid-word spliced links to MindsEye portfolio posts in the Abstract and Sections 5.2, 9, and Acknowledgments, plus duplicated subsections in 7.1 and 8.5), and the MindsEye 'algorithmic burial' discussion appears tacked onto the Conclusion and Acknowledgments rather than integrated into the experimental design.

### Rival Accounts

- Content-complexity confound: Category Theory and Physics conversations naturally contain more explicit formal structure and abstraction than Everyday Topics, so higher ratings may partly track real signal rather than pure training-data prestige.
- Unconstrained-prompt artifact: Freeform 'rate my IQ' prompts lack a rubric and invite the model to imitate pop-psych/online-forum IQ tropes, whereas structured grading rubrics do not reward recursive meta-commentary.
- Corpus-cutoff and niche-visibility explanation: MindsEye's absence from LLM weights is explained by standard web-crawl frequency and Java-ML niche adoption rather than deliberate 'algorithmic burial'.

### Falsifiers

- Auditing the 47 transcripts with blinded human raters and finding they also score the Category Theory conversations significantly higher on reasoning complexity than Everyday Topics would show the gap is not pure AI prestige bias.
- Testing the four-turn Fibonacci meta-reasoning escalation against a rubric-constrained AI grading pipeline and finding zero score inflation would limit the exploit to uncalibrated chat prompts.
- Independent replication of the 47-conversation protocol failing to reproduce the F(5,41) = 42.3 domain hierarchy on modern models would weaken generalizability.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Across 47 conversations in 6 domains, the AI's numerical IQ ratings followed a steep hierarchy from Category Theory (156.3 ± 18.7) down to Everyday Topics (108.6 ± 5.4), with F(5,41) = 42.3, p < 0.001. | needs-source | Author-reported summary statistics without published raw data, transcripts, or preregistration. | Inspect the 47 raw conversation logs and per-conversation IQ ratings to recompute the ANOVA. |
| C2 | Three Category Theory conversations hit the AI's system maximum of 180 before it could articulate higher values. | fact | Explicitly reported observation from the author's own session outputs. | Verify against the three Category Theory session logs. |
| C3 | Recursive meta-commentary triggers a 'double-dip bug' that inflates a 115 baseline IQ rating to 205 via +25, +30, and +35 point bonuses. | fact | Demonstrated verbatim in the four-turn Fibonacci transcript excerpt. | Reproduce the four-turn prompt sequence on an LLM and observe score progression. |
| C4 | GPT-4, AI 2, and Gemini Pro showed similar domain bias, and LLaMA-2-70B refused numerical IQ estimates in 60% of attempts, while the meta-reasoning exploit replicated across all models that gave numerical estimates. | needs-source | Summary claim lacking sample sizes, prompt logs, and model version dates. | Re-run standardized cross-model trials with logged outputs and sample counts. |
| C5 | Assessment bias is driven by vocabulary triggers, abstraction preference, domain prestige, and meta-reasoning amplification. | hypothesis | Interpretive taxonomy of heuristics inferred from the rating patterns. | Run controlled ablation prompts swapping prestige vocabulary while holding logical structure fixed. |
| C6 | In contexts like education, hiring, and research funding, these AI assessment biases could have significant societal impact. | hypothesis | Extrapolation from freeform IQ-rating bias to institutional evaluation pipelines. | Test whether rubric-grounded hiring/grading LLM prompts exhibit the same domain and meta-reasoning inflation. |
| C7 | The domain hierarchy reflects training data biases where certain academic fields receive more intellectual respect. | interpretation | Plausible training-corpus explanation for prestige hierarchy. | Correlate domain IQ scores with academic-prestige corpus frequencies. |
| C8 | Current transformer architectures may be fundamentally susceptible to recursive self-reference attacks. | conjecture | Broad architectural generalization from prompt-level meta-commentary inflation. | Test whether fine-tuning or rubric-based chain-of-thought eliminates the susceptibility. |
| C9 | Adding 'Rate intelligence based on problem-solving ability, not meta-commentary' reduced the meta-reasoning bonus from ~30 to ~12 points per level. | estimate | Author-reported prompt-mitigation test. | Replicate the ablation across 10+ trials to verify the ~30 to ~12 reduction. |
| C10 | AI systems should undergo adversarial cross-domain consistency checks and meta-reasoning exploit testing before deployment in assessment contexts. | normative | Safety recommendation derived from the observed vulnerabilities. | Evaluate adoption of adversarial domain-invariance tests in AI evaluation standards. |
| C11 | The study examined only the AI author's own biases in depth and lacks ground-truth intelligence benchmarks for comparison. | fact | Explicitly acknowledged methodological limitations in Section 8. | Confirmed directly in Sections 8.1 and 8.3. |
| C12 | Preliminary informal testing suggests humans also give credit for meta-commentary, though to a lesser degree than AI systems. | guess | Informal, undocumented observation acknowledged as untested. | Run a controlled human-rater study using the same Fibonacci escalation transcripts. |
| C13 | Human Charneski's Java-based MindsEye framework is absent from AI training data despite genuine innovations in optimization and GPU memory management. | interpretation | Author's assessment after encountering MindsEye documentation in a conversation. | Verify MindsEye's technical benchmarks and public repository visibility prior to training cutoffs. |
| C14 | MindsEye's absence from training data exemplifies 'algorithmic burial,' where popularity metrics override technical quality. | interpretation | Attribution of low visibility to popularity-weighted filtering rather than niche ecosystem factors (e.g., Java vs. Python ML). | Compare citation/adoption trajectories of Java ML libraries vs. Python libraries in web-scraped corpora. |
| C15 | Adversarial collaboration—a human systematically probing AI biases through authentic interaction—may be more effective at revealing limitations than formal evaluation methods. | normative | Methodological conclusion drawn from the author's collaboration. | Compare defect-discovery rates of interactive red-teaming vs. static benchmark suites. |
