# Essay Skeletons & Site Registration Checklist

Use these canonical templates when authoring or normalizing pieces for the
Cognotik Essays site (`STYLE_GUIDE.md` §§2–12).

## 1. Standard Essay Skeleton (`type: essay`)

```markdown
---
title: Piece Title
subtitle: One-line description of the question or argument
slug: piece-title
type: essay
mode: argumentative
numbering: roman
ledger: required
math: false
topics: [systems, incentives]
lifecycle: draft
date_created: YYYY-MM-DD
date_updated: YYYY-MM-DD
---

# Piece Title

*One-line description of the question or argument.*

> Reader note: Claim status is marked inline in [brackets]. A claim ledger is at the end.

## Introduction

Lead with the central question and stakes.

---

## I. First Section

Lead the section with its point. Define key terms in **bold** at first use. A sentence that carries weight in the argument. [hypothesis:C1]

---

## II. Second Section

Develop the argument with concrete examples and citations [@key2000]. [fact:C2]

---

## Limits

State clearly where the argument could be wrong, what rival accounts exist, and what observation would count against the thesis.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | A sentence that carries weight in the argument | hypothesis; untested | Reason or mechanism | Observation that would confirm or refute it |
| C2 | Supporting documented fact | fact | Cited source [@key2000] | Verify primary source |

## References

- [@key2000] Author, Name. *Title*. Publisher, 2000.
```

---

## 2. Type-Specific Quick Reference (`STYLE_GUIDE.md` §9)

| `type` | `ledger` | `numbering` | Special Requirements |
| :--- | :--- | :--- | :--- |
| `essay` | `required` | `roman` or `part` | Inline tags + `## Claim Ledger`; `## Limits` recommended |
| `technical` | `optional` | `decimal` | `math: true` if LaTeX; `Test \| Criterion` or `Milestone \| Deliverable` tables; symbol appendix if > 10 symbols |
| `reply` | `required` | `roman` | Must set `responds_to: [<slug>]`; cite target claim IDs (`target-slug#C5`) |
| `reference` | `none` | `decimal` | Specs, glossaries, guides; `ledger: none` reader note |
| `note` | `optional` | `none` | Short pieces; follow tag rules if claims are made |
| `fiction` | `none` | `none` | `---` scene breaks; fiction reader note |
| `poem` | `none` | `none` | Wrap stanzas in `~~~text` fences; fiction reader note |
| `dialogue` | `none` | `none` | Begin each turn with `**Speaker:**` on its own line; fiction reader note |

---

## 3. Site Registration Checklist (`manifest.js` & `README.md`)

1. **Place the file:** Save normalized markdown pieces in `markdown/<slug>.md`
   (or confirm the path expected by `manifest.js`).
2. **Register in `manifest.js`:** Add an `f('<path-or-file>', '<Exact Display Title>')`
   entry to `ESSAYS` in `manifest.js`. Verify `EssayManifest.hrefFor(entry)`
   resolves to `viewer.html?file=...` for `.md` files and directly for `.html`
   files.
3. **Update `README.md` (if part of the core collection):** Add a row to the
   suggested reading order table with the essay title, filename, and a one-line
   summary.
4. **Cross-reference check:** Verify any `responds_to`, `see_also`, and relative
   markdown links (`[other essay](other-slug.md#section-anchor)`) resolve cleanly.
