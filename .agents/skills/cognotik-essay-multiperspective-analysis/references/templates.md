# Multiperspective Analysis Markdown Templates

Use these templates for consistent, cross-linked Markdown output across all perspective reports and the final summary.

---

## 1. Perspective Report Template (`perspectives/<slug>.md`)

```markdown
# <Perspective Name>

[← Back to Summary](../summary.md)

- **Analysis:** <Analysis Title>
- **Perspective Lens:** <1–2 sentence description of this viewpoint's focus and priorities>
- **Sources Analyzed:** <comma-separated list of input files/sources>

---

## Core Thesis

<2–4 sentences summarizing the overarching conclusion from this specific perspective.>

## Key Findings

1. **<Finding Title>:** <Detailed explanation grounded in specific evidence, quotes, or sections from the input data.>
2. **<Finding Title>:** <...>
3. **<Finding Title>:** <...>

## Strengths & Opportunities

- <What looks strong, promising, or well-aligned from this lens.>

## Risks, Objections & Blind Spots

- <What this perspective sees as flawed, under-examined, risky, or incentivized to fail.>

## Evidence & Citations from Input

- `<source-file>` (<section/line/quote>): <Why this detail matters to this perspective.>

## Open Questions

- <Unresolved questions that would change this perspective's assessment if answered.>
```

---

## 2. Linked Summary Template (`summary.md`)

```markdown
# Multiperspective Analysis: <Analysis Title>

- **Date:** <YYYY-MM-DD>
- **Sources:** <list of input files, linked relatively where inside the workspace>
- **Perspectives Analyzed:** <N>

---

## Executive Summary

<1–2 concise paragraphs synthesizing what the input data looks like when viewed across all perspectives — the overarching signal, the central tension, and the bottom line.>

## Perspectives at a Glance

| Perspective | Core Thesis | Primary Concern / Insight | Full Report |
| :--- | :--- | :--- | :--- |
| **<Perspective 1>** | <1-sentence thesis> | <1-sentence top concern or insight> | [Read analysis](./perspectives/<slug-1>.md) |
| **<Perspective 2>** | <1-sentence thesis> | <1-sentence top concern or insight> | [Read analysis](./perspectives/<slug-2>.md) |

## Points of Convergence

- **<Shared Theme>:** <Summary of agreement across [Perspective 1](./perspectives/<slug-1>.md) and [Perspective 2](./perspectives/<slug-2>.md).>

## Key Tensions & Trade-Offs

- **<Tension Name>:** [Perspective A](./perspectives/<slug-a>.md) prioritizes <X>, whereas [Perspective B](./perspectives/<slug-b>.md) warns that <Y>. <Why this trade-off matters.>

## Blind Spots & Open Questions

- <Question or data gap raised by [Perspective X](./perspectives/<slug-x>.md).>

## Synthesis & Recommended Next Steps

1. **<Recommendation>:** <Concrete next step and how it balances the competing perspectives.>
2. **<Recommendation>:** <...>

## Detailed Perspective Reports

- [<Perspective 1>](./perspectives/<slug-1>.md) — <one-line lens summary>
- [<Perspective 2>](./perspectives/<slug-2>.md) — <one-line lens summary>
```
