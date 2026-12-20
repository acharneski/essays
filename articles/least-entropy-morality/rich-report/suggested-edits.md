# Suggested Edits — The Alignment Manifesto

- **Source Article:** [`../essay.md`](../essay.md)
- **Source Analysis:** [`./report.md`](./report.md)
- **Analysis Facet:** `richReport` (`cognotik-essay-markdown2-report`)
- **Generated:** `2026-12-20`
- **Status:** Proposed (not yet applied to `essay.md`)

## Summary of Proposed Changes

Translating *The Alignment Manifesto* into formal diagrams, toy-model curves, and an interactive accounting calculator confirmed that the essay's core argument is unusually disciplined and self-aware about its thin normative core. Two targeted, low-risk improvements emerged: (1) clarifying the **"least-entropy"** metaphor inline so readers trained in statistical mechanics do not stumble over the sign convention (thermodynamic equilibrium maximizes entropy, whereas the essay means minimal coercive maintenance energy / minimal unpriced friction), and (2) recording Section IX's **exit-cost elasticity** test as an explicit falsifier in `argument-analysis.json` (and assigning `C90` its proper `Limits` section label).

## Priority Queue

| ID | Priority | Type | Target Section | Summary |
| :--- | :--- | :--- | :--- | :--- |
| `E1` | `P1` | Clarity / Terminology | `## Introduction` & `## II. Why We Start Here` | Clarify "least-entropy" inline as a structural metaphor for minimal coercive maintenance energy rather than literal thermodynamic entropy |
| `E2` | `P2` | Metadata / Companion Sync | `../argument-analysis/argument-analysis.json` | Populate `falsifiers[]` with Section IX's exit-cost elasticity test and fix `C90`'s missing `section` field |

---

## Detailed Edit Proposals

### E1 (`P1` — Clarity / Terminology): Disambiguate "Least-Entropy" Metaphor Inline
- **Target File:** `../essay.md` (Section: `## II. Why We Start Here: The Case of Slavery`)
- **Source Evidence:** [`./report.md`](./report.md) §2.2 & §6; Claim `C3` (`status_note: "metaphor, not literal thermodynamics"`)
- **Anchor Quote (verbatim from `essay.md`):**
  > "Counting everyone at roughly face value is the configuration that takes the least energy to hold together. That is what we mean by calling it the least-entropy model."
- **Issue:** In physics, an isolated system spontaneously relaxes toward *maximum* entropy (or minimum free energy), whereas maintaining a low-entropy ordered state requires continuous work. Saying "takes the least energy to hold together" is physically closer to a *minimum-dissipation* or *lowest free-energy barrier* configuration than "least-entropy." While `argument-analysis.json` already flags `C3` as a metaphor, a brief parenthetical in the prose prevents technical readers from distracting themselves over the physics sign convention.
- **Proposed Replacement / Addition:**
  > "Counting everyone at roughly face value is the configuration that takes the least energy to hold together—minimal coercive work wasted fighting unpriced internal gradients. In that structural sense (as a metaphor for minimal dissipation, not literal statistical mechanics), we call it the least-entropy model."
- **Metadata / Companion Sync:** Keep `C3` in `argument-analysis/argument-analysis.json` aligned with the clarified phrasing.

### E2 (`P2` — Metadata / Companion Sync): Capture Exit-Cost Elasticity Falsifier & Fix `C90` Section
- **Target File:** `../argument-analysis/argument-analysis.json`
- **Source Evidence:** [`./report.md`](./report.md) §2.1 & §4.2; `essay.md` §IX (*What Counts as Evidence*)
- **Anchor Quote (verbatim from `essay.md`):**
  > "If the state offers a universal exit-support package, such as housing assistance, legal aid, and a route to contact with children, then the change in exit as costs fall tells us something. Low exit that persists makes endorsement more plausible, and a jump suggests foreclosure was doing the work."
- **Issue:** `argument-analysis.json` currently has `falsifiers: []`, and `C90` (from the Limits section) has `section: undefined` when aggregated by section.
- **Proposed Replacement / Addition:** Add the exit-cost elasticity check and historical enforcement-cost comparison (`C20`) to `limits.falsifiers[]`, and set `C90.section` to `"Limits"`.

---

## Intentional Tensions (Do Not Smooth Away)

- **Refusal to define a scalar alignment index:** Section XII and Limits deliberately treat alignment as a diagnostic question rather than a numeric score. The interactive calculators in `report.md` are explicitly framed as illustrative toy models so they do not undermine the essay's anti-technocratic stance (reinforced by Section XI's Ostrom discipline).
- **Acknowledged non-neutrality of the thin core (Section III & IX):** The author's candid concession that the premise and adaptive-preference filter are *thin, not neutral* is an epistemic strength—do not rephrase it to sound strictly value-neutral.
