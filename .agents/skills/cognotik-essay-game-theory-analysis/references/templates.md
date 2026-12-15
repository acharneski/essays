# Game Theory Analysis Templates

Use these templates for consistent, cross-linked Markdown output across `model.md`, battery reports (`analyses/<slug>.md`), `summary.md`, and optional `game.json`.

---

## 1. Game Model Template (`model.md`)

```markdown
# Game Model: <Scenario / Essay Title>

[← Back to Summary](./summary.md)

- **Sources Analyzed:** <comma-separated list of input files>
- **Game Classification:** <e.g., Repeated Asymmetric Prisoner's Dilemma / Principal-Agent with Moral Hazard>
- **Timing & Information:** <Simultaneous / Sequential; Complete / Incomplete; One-shot / Repeated>

---

## 1. Players & Objectives

| Player | Role | Stated Objective | Actual Structural Payoff / Incentive | Outside Option (BATNA) |
| :--- | :--- | :--- | :--- | :--- |
| **Player A** | <role> | <stated goal> | <real incentive> | <exit option> |
| **Player B** | <role> | <stated goal> | <real incentive> | <exit option> |

## 2. Strategy Spaces

- **Player A (`A1`, `A2`, ...):**
  - `A1` (<Name>): <Description of move>
  - `A2` (<Name>): <Description of move>
- **Player B (`B1`, `B2`, ...):**
  - `B1` (<Name>): <Description of move>
  - `B2` (<Name>): <Description of move>

## 3. Interactions & Payoff Matrix

*Payoffs are formatted as `(Player A, Player B)` on an ordinal scale from `1` (worst) to `4` (best) [or cardinal units].*

| Player A \ Player B | `B1` (<Name>) | `B2` (<Name>) |
| :--- | :---: | :---: |
| **`A1` (<Name>)** | `(3, 3)` | `(1, 4)` |
| **`A2` (<Name>)** | `(4, 1)` | `(2, 2)` |

*(If sequential, include a Mermaid `flowchart TD` game tree showing decision nodes, information sets, and terminal payoffs.)*

## 4. Externalities & Unmodeled Stakeholders

- <Who bears costs or captures gains without holding a direct move in the game.>

## 5. Modeling Assumptions & Simplifications

- <Explicit assumptions made to formalize the scenario.>
```

---

## 2. Battery Module Report Template (`analyses/<slug>.md`)

```markdown
# <Module Name>

[← Back to Summary](../summary.md) | [View Game Model](../model.md)

- **Analysis:** <Scenario / Essay Title>
- **Module Focus:** <1–2 sentence description of this battery module>

---

## Headline Verdict

<2–4 sentences stating the primary game-theoretic conclusion from this module.>

## Detailed Analysis

### 1. <Subtopic / Mechanism>

<Rigorous analysis grounded in the players, strategies, and payoffs from `model.md` (and solver output from `game.json` if applicable).>

### 2. <Subtopic / Mechanism>

<...>

## Strategic Implications

- <What this means for real-world outcomes or player behavior.>

## Vulnerabilities & Edge Cases

- <Conditions under which this conclusion flips or breaks down.>

## Open Questions

- <Empirical or modeling questions that would sharpen this analysis.>
```

---

## 3. Linked Summary Template (`summary.md`)

```markdown
# Game Theory Analysis: <Scenario / Essay Title>

- **Date:** <YYYY-MM-DD>
- **Sources:** <list of input files>
- **Game Model:** [model.md](./model.md)
- **Battery Modules Run:** <N>

---

## Executive Verdict

<1–2 concise paragraphs: what equilibrium the current incentive structure produces, whether it is Pareto-efficient, and the central strategic takeaway.>

## Game Snapshot

- **Players:** <brief list>
- **Core Archetype:** <e.g., Principal-Agent + Stag Hunt>
- **Central Payoff Tension:** <1–2 sentences — see [Game Model](./model.md) for full payoff matrices and strategy spaces.>

## Analysis Battery at a Glance

| Module | Headline Finding | Key Strategic Implication | Full Report |
| :--- | :--- | :--- | :--- |
| **Equilibria, Dominance & Efficiency** | <1-sentence finding> | <1-sentence implication> | [Read report](./analyses/equilibria-and-dominance.md) |
| **Repeated Play, Dynamics & Reputation** | <1-sentence finding> | <1-sentence implication> | [Read report](./analyses/repeated-and-evolutionary.md) |

## Cross-Cutting Strategic Dynamics

- **<Dynamic 1>:** <How findings from [Module A](./analyses/<slug-a>.md) and [Module B](./analyses/<slug-b>.md) reinforce or counteract each other.>

## Recommended Rule Changes (Mechanism Design)

1. **<Intervention>:** <Specific rule/incentive change drawn from [Mechanism Design](./analyses/mechanism-design.md) and how it shifts the equilibrium.>

## Model Limits & Open Questions

- <Key assumptions and sensitivities flagged by [Robustness & Adversarial Exploits](./analyses/sensitivity-and-adversarial.md).>

## Linked Artifacts

- [Game Model](./model.md) — Players, strategies, payoff matrices, and game classification
- [Equilibria, Dominance & Efficiency](./analyses/equilibria-and-dominance.md)
- [Repeated Play, Dynamics & Reputation](./analyses/repeated-and-evolutionary.md)
- [Information Asymmetry, Signaling & Credibility](./analyses/information-and-signaling.md)
- [Coalitions, Bargaining & Power Asymmetries](./analyses/coalitions-and-bargaining.md)
- [Mechanism Design & Incentive Re-engineering](./analyses/mechanism-design.md)
- [Robustness, Edge Cases & Adversarial Exploits](./analyses/sensitivity-and-adversarial.md)
```

---

## 4. Optional Quantitative Normal-Form Matrix (`game.json`)

Use this schema with `scripts/solve-normal-form.mjs`:

```json
{
  "name": "Core Interaction",
  "rowPlayer": "Player A",
  "colPlayer": "Player B",
  "rowStrategies": ["Cooperate", "Defect"],
  "colStrategies": ["Cooperate", "Defect"],
  "payoffs": [
    [[3, 3], [1, 4]],
    [[4, 1], [2, 2]]
  ]
}
```

Multiple games can also be passed in a single file as `{ "games": [ { ... }, { ... } ] }`.
