---
name: cognotik-essay-standards
description: >-
  Use this skill to audit, normalize, or author essays and companion pages on
  the Cognotik Essays site so they comply with STYLE_GUIDE.md and site
  conventions: kebab-case slugs, YAML front matter, reader notes, heading
  numbering, epistemic claim ledgers (embedded or externalized via
  argument-analysis/), citations/math/code formatting, lint rules S001–S026,
  and registration via articles/<slug>/essay.json and npm run build.
---

# Cognotik Essay Standards

Apply the [Site Style and Formatting Guide](../../../STYLE_GUIDE.md) and site
publishing conventions to any piece under `articles/<slug>/essay.md` on the
Cognotik Essays site.

## Reusable Resources

| Resource                                                                | Purpose                                                                          |
| :---------------------------------------------------------------------- | :------------------------------------------------------------------------------- |
| [`references/essay-skeleton.md`](./references/essay-skeleton.md)        | Canonical skeletons by piece `type`, front matter fields, and manifest checklist |
| [`resources/url-settings.js`](./resources/url-settings.js)              | Standalone-safe `URLSearchParams` + `history.replaceState` helper for `viewer.html` / `index.html` |
| [`../themecad-essay-themes/SKILL.md`](../themecad-essay-themes/SKILL.md)| Editorial ThemeCAD OKLab/OKLCH reading themes & `cognotik:theme` sync            |

> **Editorial principle (`STYLE_GUIDE.md` §0):** The style guide governs **form**
> (structure, epistemic tagging, lintable markup), never topic, position, tone,
> or conclusion. Every annotation must be plain-text first, human-readable, and
> machine-detectable.

---

## Step 1: Audit the Target Piece

Inspect the target file (`articles/<slug>/essay.md` and `articles/<slug>/essay.json`),
plus `README.md` and `STYLE_GUIDE.md` Appendix A (if migrating a legacy file):

1. **Filename & slug (`S002`):** Directory `articles/<slug>/` must use lowercase
   ASCII kebab-case matching `slug` in `essay.json` and YAML front matter.
   UTF-8, LF line endings, single trailing newline, single-line unwrapped
   paragraphs (`S020`), straight ASCII quotes/apostrophes (`S019`), and spaced
   em dashes (` — `).
2. **Canonical document order (`STYLE_GUIDE.md` §2):**
   1. YAML front matter (`--- ... ---`)
   2. Exactly one H1 (`# Title`) matching `title` (`S003`)
   3. Single italic subtitle line (`*Subtitle.*`) directly under H1 (`S004`)
   4. One-line `> Reader note:` blockquote matching Table 2 (`S005`) — omitted or shortened when `ledger: external` via `cognotik-essay-argument-analysis`
   5. Optional epigraph or abstract
   6. Body sections separated by `---` with blank lines before and after (`S009`)
   7. Optional `## Limits` section (or externalized into `articles/<slug>/argument-analysis/`)
   8. `## Claim Ledger` (required when `ledger: required`; externalized when `ledger: external`)
   9. Optional appendices (`## References`, `## Appendix A: Symbol Table`, `## Changelog`)
3. **Manifest & index registration:** Check that `articles/<slug>/essay.json` is
   valid, `npm run build` registers it in `manifest.json`, and it opens cleanly
   via `viewer.html?essay=<slug>` and `articles/<slug>/`.

---

## Step 2: Apply Each Standard

Work through each failing rule in order:

### 1. Front Matter & Reader Note (`S001`, `S002`, `S005`, `S025`, `S026`)

1. Ensure all required YAML fields are present: `title`, `slug`, `type`, `mode`,
   `numbering`, `ledger`, `lifecycle`, `date_created`, `date_updated` (ISO 8601).
2. Set optional fields accurately: `subtitle`, `voice` (`author` | `persona` |
   `fiction`), `persona` (required if `voice: persona`), `math: true` (if LaTeX
   is used), `code: [...]`, `topics: [...]`, `content_flags: [...]`,
   `responds_to: [...]` (required if `type: reply`), `see_also: [...]`.
3. Match the `> Reader note:` line verbatim to `STYLE_GUIDE.md` Table 2:
   - Non-fiction, `voice: author`:
     `> Reader note: Claim status is marked inline in [brackets]. A claim ledger is at the end.`
   - Non-fiction, `voice: persona`:
     `> Reader note: Written in a persona. In-frame claims are tagged [in-world]; real-world claims are tagged by status. A claim ledger is at the end.`
   - `fiction`, `poem`, `dialogue`:
     `> Reader note: Fiction. Statements inside the work are not asserted by the author.`
   - `ledger: none` non-fiction:
     `> Reader note: This piece has no claim ledger.`

### 2. Headings, Numbering & Structure (`S006`, `S007`, `S008`, `S009`, `S024`)

1. Never skip heading levels; never use H5 or H6.
2. Apply `numbering` consistently:
   - `roman`: `## I. Title` / `### Title`
   - `decimal`: `## 1. Title` / `### 1.1 Title`
   - `part`: `## Part One: Title` / `### Title`
   - `none`: `## Title` / `### Title`
3. Keep reserved unnumbered H2 names exact: `Introduction`, `Conclusion`,
   `Limits`, `Claim Ledger`, `References`, `Changelog`, `Appendix <letter>: <title>`.
4. Ensure every heading is unique within the file, in title case, with no
   trailing punctuation (other than the numeral's period).
5. Place every table, timeline, or list inside the section it belongs to — never
   stranded after `## Claim Ledger` (`S024`).

### 3. Inline Claim Tags & Claim Ledger (`S010`–`S014`, `S022`)

1. Tag claims carrying weight in the argument using the fixed grammar:
   `[(fact|estimate|secondhand|interpretation|contested|hypothesis|conjecture|guess|derived|definition|model|normative|in-world|needs-source)(:C\d+)?]`
   placed after terminal punctuation separated by one space (never inside code
   blocks, headings, table headers, or front matter).
2. State tagged claims plainly without redundant hedge words.
3. For `ledger: required` pieces, end content with `## Claim Ledger` and a
   5-column pipe table: `ID | Claim | Status | Basis | Check`.
4. Verify strict consistency:
   - Every inline `[tag:Cn]` has a matching `Cn` row with the **same** status
     word (never upgrade a status in the ledger).
   - Every ledger row is referenced inline or explicitly annotated
     `Status: <tag>; not referenced inline`.
   - Zero `[needs-source]` tags remain when `lifecycle: published` (`S014`).
   - When migrating legacy ledgers ("Documented", "Argued", "My bet", etc.), map
     statuses using `STYLE_GUIDE.md` Table 9.

### 4. Formatting, Citations, Math, Code & Figures (`S015`–`S023`)

1. **Tables (`S017`):** Every non-ledger table has a `Table N: Caption.` line
   directly above it. No merged cells or nested tables.
2. **Timelines (`S023`):** Use `- **YYYY** — Description.` in chronological order.
3. **Citations (`S021`):** Inline pandoc keys `[@surnameYYYY]` with matching
   entries in `## References` (`- [@key] Author. *Work*. Publisher, Year.`).
4. **Math (`S016`):** Set `math: true`; use `$...$` inline and `$$...$$` display
   with blank lines before/after; never use `\(` or `\[`. Restate key equations
   in plain prose. Add `## Appendix A: Symbol Table` if > 10 symbols.
5. **Code & Verbatim (`S015`):** Triple backticks with language ID for code
   (preceded by a one-sentence purpose/runnability description); `~~~text` for
   verbatim text, verse, or poems.
6. **Figures (`S018`):** `![Descriptive alt text](path)` followed by
   `Figure N: Caption.`

### 5. Site Publishing, Viewer & URL State

1. Ensure `articles/<slug>/essay.json` conforms to `schema/essay-ingest.schema.json`,
   then run `npm run build` (`scripts/build-manifest.mjs`, SEO pages, feeds, and
   `sitemap.xml`) so `index.html` lists the essay and `viewer.html?essay=<slug>`
   renders it via `markdown2.js`.
2. Preserve backwards-compatible links if renaming legacy files (check
   cross-references across `README.md`, `essay.json`, and other essays).
3. When adding reader settings to `index.html` or `viewer.html` (search query,
   topic filter, reading theme, typography/width), use
   [`resources/url-settings.js`](./resources/url-settings.js) so URLs remain
   clean, bookmarkable, and preserve `?essay=` and `?theme=`.

---

## Step 3: Verify Compliance

1. Run a lint check against `STYLE_GUIDE.md` rules `S001`–`S026`:
   - Confirm zero `E`-severity errors (`S001`–`S016`, `S025`, `S026`) before
     setting `lifecycle: published`.
   - Resolve or intentionally review all `W`-severity warnings (`S017`–`S024`).
2. Run `npm run build && ./validate.sh` and serve the repo locally (`npm run serve`) to verify:
   - The essay appears in `index.html` and filters cleanly.
   - Opening `viewer.html?essay=<slug>` renders the H1, subtitle, reader note,
     headings, math/code blocks, tables, and companion facets cleanly via
     `markdown2.js` with zero console errors.
   - Layout is readable at both desktop (`1280×800`) and mobile (`390×844`).
