# Argument Analysis: Not My Circus, Not My Monkeys

*An Essay on Monkeys, and on the Security Architecture of Not Caring What They Do*

> Companion epistemic audit for [Not My Circus, Not My Monkeys](../essay.md) · 16 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `normative` | 4 | 25% | Prescriptive |
| `fact` | 3 | 19% | Empirical |
| `interpretation` | 3 | 19% | Analytical |
| `derived` | 2 | 13% | Formal |
| `needs-source` | 2 | 13% | Editorial |
| `model` | 1 | 6% | Formal |
| `hypothesis` | 1 | 6% | Speculative |

---

## Thesis

**Central Claim (`normative`):** Robust security architecture achieves safety by eliminating premises about untrusted subsystems from the security proof—collapsing accidental causal aperture to zero and structurally bounding essential channels—rather than trying to monitor, classify, or deter adversarial behavior.

### Qualifiers & Scope

- Recognizes the utility-aperture paradox: essential authority-bearing channels cannot be collapsed to zero without destroying utility and must instead be bounded and governed by deterrence.
- Warns against turning structural blindness outward as a corporate alibi for third-party harm.

### Underlying Assumptions

- Every premise about an untrusted component's behavior, disposition, or semantic interpretation is a potential failure point.
- Semantic guardrails and LLM-as-a-Judge chains are fragile because natural-language semantics is easily subverted by adversarial inputs.
- Upfront engineering CapEx for structural encapsulation can systematically replace ongoing monitoring OpEx.

---

## Limits

> The essay articulates a compelling architectural ideal, but it leaves the boundary of the Trusted Computing Base (TCB) unexamined, cites no empirical benchmarks comparing Dual-LLM/ocap systems against defense-in-depth monitoring, and understates how compliance and business agility constrain pure premise elimination.

Premise elimination shifts trust from untrusted inputs into the Trusted Computing Base (parsers, type systems, ocap kernels, orchestrators, and hardware rate limiters). Yet the essay spends little time on how TCB complexity itself reintroduces epistemic burden: a parser bug or side channel inside the TCB violates the invariant even when K(U | I) is nominally zero.

The critique of multi-agent semantic guardrails and the endorsement of Dual-LLM / CaMeL-style architectures are presented conceptually without citing empirical evaluations of either approach, nor any measurements of the utility loss when complex agentic workflows must be compiled into rigid enums and integers.

Similarly, empirical claims about NIST definitions and SOC 2 / HIPAA / PCI-DSS logging penalties are asserted without citations, and the proposed OpEx-to-CapEx reallocation assumes organizations can afford slower integration without losing competitive viability.

### Rival Accounts

- Defense-in-depth / detection-and-response view: because complex TCBs and essential business channels inevitably contain bugs or authorized-insider paths, continuous behavioral monitoring and rapid incident response are indispensable rather than merely wasteful OpEx.
- Capability-vs-expressiveness trade-off view: many valuable AI agent tasks (open-ended research, code synthesis, negotiation) cannot be factored into fixed non-executable schemas without crippling utility.
- Economic risk-transfer view: for many enterprises, cyber insurance, legal deterrence, and anomaly detection are strictly cheaper than re-architecting legacy systems around object capabilities.

### Falsifiers

- Empirical red-teaming demonstrates that Dual-LLM / CaMeL-style architectures suffer comparable bypass rates via TCB or schema-smuggling bugs as well-tuned semantic guardrail systems, or fail to support real-world agentic workloads.
- Enterprises that aggressively replace SIEM/SOC monitoring with strict premise-elimination CapEx experience higher undetected breach impact from TCB or insider compromises.
- Formal audit of PCI-DSS, HIPAA, and SOC 2 shows they explicitly accommodate zero-aperture isolation without requiring high-K(U | I) logging.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Conventional defenses (firewalls, IDS, authentication, anomaly detection) place the untrusted subsystem's behavior inside the security proof as a conditional premise. | derived | Follows from the logical structure U behaves acceptably => I(P). | Examine whether any failure in classification or authentication permits the invariant to be violated. |
| C2 | NIST defines an air gap as an interface between physically disconnected systems where any logical transfer is manual and under human control. | needs-source | Attributed to NIST without citing the specific glossary or special publication. | Verify the exact NIST CSRC Glossary definition of 'air gap'. |
| C3 | Air-gapped architectures have been breached via removable media, insiders, and acoustic or electromagnetic side channels. | fact | Well-documented history of air-gap compromises (e.g., Stuxnet, TEMPEST/Van Eck phreaking). | Consult published incident analyses of air-gap-bridging attacks. |
| C4 | Deterrence merely makes bad transitions improbable via incentives, whereas encapsulation makes invariant-violating states unreachable regardless of actor psychology. | derived | Categorical difference between probabilistic incentive-shifting and reachability exclusion (S_bad intersect R = empty). | Verify that processes lacking self-preservation bypass deterrence while failing against unreachable state spaces. |
| C5 | Counting attack-surface interfaces measures size rather than shape, whereas causal aperture measures paths by which untrusted behavior can affect a protected invariant. | model | Conceptual metric distinguishing unprivileged interfaces from authority-bearing interfaces. | Compare systems with many unprivileged endpoints against systems with a single high-authority API. |
| C6 | At the semantic layer, a fraudulent wire transfer and a legitimate wire transfer are type-identical, creating a utility-aperture paradox. | fact | Structural property of financial transfer APIs where legitimacy depends on external intent rather than message syntax. | Inspect wire-transfer message schemas (e.g., ISO 20022) to confirm fraud cannot be distinguished by type alone. |
| C7 | Accidental causal aperture should be collapsed to zero, while essential authority-bearing channels should be structurally bounded in rate and magnitude. | normative | Two-regime architectural rule resolving the utility-aperture paradox. | Evaluate blast-radius reduction when essential channels enforce hard rate and dollar caps. |
| C8 | Trans-problem encapsulation using parse-don't-validate, object capabilities, and pixel-only readers eliminates authority forgery without relying on regex blacklists. | interpretation | Synthesis of type-driven design and ocap security principles. | Compare vulnerability classes in ambient-authority blacklist systems vs. capability-typed parsers. |
| C9 | Pushing epistemic burden K(U \| I) toward zero internally reduces the need for panoptic employee surveillance. | interpretation | When employees structurally cannot exfiltrate data or drop tables, monitoring their behavior becomes unnecessary for those invariants. | Compare surveillance intensity in least-privilege/sandboxed environments vs. high-trust ambient-authority workplaces. |
| C10 | Turning 'not my circus, not my monkeys' outward as a platform posture creates weaponized plausible deniability and willful negligence toward third-party harm. | normative | Ethical boundary distinguishing self-protection from externalizing harm. | Examine platform liability cases involving deliberate forensic blindness. |
| C11 | Chained LLM semantic guardrails form a telephone game where natural-language adversarial inputs exploit the weakest interpretation link. | interpretation | Structural critique of multi-hop semantic filtering without formal control/data separation. | Test adaptive prompt-injection bypass rates across chained LLM-as-a-Judge architectures. |
| C12 | Dual-LLM (CaMeL-style) architectures neutralize prompt injection by separating a Privileged Orchestrator from a Quarantined Reader that holds zero tool authority and emits only fixed schemas. | hypothesis | Architectural proposal predicated on breaking the 'lethal trifecta' (private data, untrusted input, external egress) without citing empirical evaluations. | Benchmark CaMeL / Dual-LLM prototypes against prompt-injection suites and measure task-completion trade-offs. |
| C13 | Security invariants should be completely insensitive to attacker disposition (dI/d(disposition) = 0), reserving intent analysis and deterrence for authorized insiders on essential channels. | normative | Dispositions change via compromise or turnover; technical encapsulation ends only at the boundary of authorized insiders. | Assess whether external interfaces in a given architecture rely on user trustworthiness. |
| C14 | Good cryptography is secure because holding the wrong key is mathematically insufficient, regardless of the adversary's intelligence or intentions. | fact | Standard principle of modern cryptography (Kerckhoffs's principle and computational/information-theoretic security). | Verify standard cryptographic security definitions (IND-CPA, etc.). |
| C15 | Compliance frameworks such as SOC 2, HIPAA, and PCI-DSS often penalize not logging attacker behavior, forcing teams to maintain high-K(U \| I) monitoring regardless of isolation. | needs-source | Assertion about regulatory compliance requirements stated without citing specific framework controls. | Check SOC 2 CC7.2, HIPAA 45 CFR 164.312(b), and PCI-DSS Requirement 10 for isolation exemptions. |
| C16 | Engineering teams should reallocate OpEx from noisy SOC alert triage into upfront CapEx for premise-eliminating structural isolation. | normative | Pragmatic synthesis of Assume-Guarantee premise deletion and CapEx/OpEx economics. | Track alert volume and incident rates before and after structural channel elimination. |
