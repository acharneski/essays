---
name: cognotik-essay-quiz
description: >-
  Use this skill when generating an interactive, graded HTML quiz from an input
  document (article, design doc, RFC, README, essay, study notes, or spec)
  powered by the embedded Cognotik Interview JS library.
---

# Cognotik Quiz — Generate an Interactive Quiz from Any Document

Turn any input document (design doc, RFC, essay, README, API spec, lecture notes) into a graded, interactive HTML quiz powered by the embedded `@cognotik/interview` JavaScript library (`<cognotik-interview>`).

For quiz JSON fields, `answerKey` exact-set grading rules, and library embedding details, see [references/quiz-schema.md](./references/quiz-schema.md).

## Workflow

### 1. Analyze the Input Document

1. Read the full input document (or the requested sections).
2. Identify 5–12 high-value learning checkpoints across difficulty levels:
   - **Core concepts & definitions** (verify understanding of key terms or architecture).
   - **Nuances, constraints & edge cases** (test subtle requirements, limits, or trade-offs).
   - **Application & synthesis** (scenario questions where the reader applies what the document specifies).
3. Group questions into `sections[]` mirroring the document's structure when there are 6+ questions.

### 2. Author the Quiz JSON (`mode: "quiz"`)

For Cognotik Essays articles under `articles/<slug>/`, write the quiz files directly in the article directory (single-file facet convention):
- Quiz payload: `articles/<slug>/quiz.json` (or `articles/<slug>/<slug>.quiz.json`)
- Rendered interactive quiz: `articles/<slug>/quiz.html`

Treat `essay.md` and `essay.json` as **read-only** — do not modify the article prose when authoring a quiz.

Write the quiz JSON file:

- Set `"mode": "quiz"` and `"schemaVersion": "1.0"`.
- Configure `settings.scoring`:
  - `"showImmediateFeedback": true` (recommended for study/comprehension quizzes so readers see explanations right away) or `false` (for exam-style scoring revealed on completion).
  - `"showResultsOnComplete": true`.
- Configure `settings.shuffleOptions`: `true` if option order is not meaningful (avoid shuffling when options say "All of the above" or follow a natural sequence).
- For every graded question (`single` or `multi`):
  - Provide 3–5 plausible options (avoid obvious joke distractors or length giveaways).
  - Include `answerKey`:
    - `correctOptionIds`: non-empty array of option IDs matching `options[].id` (`multi` uses exact-set equality).
    - `points`: positive number (default `1`; use `2` for harder multi-select or scenario questions).
    - `explanation`: concise, informative explanation citing *why* the answer is right (and why key distractors are wrong), referencing the source section.
  - Set `"required": true` on graded questions and `"allowOther": false`.
  - Optionally include `context` (brief quote or section pointer from the input doc) and `timeLimitSec` / `suggestedTimeSec` if the user wants timed questions.

Validate the quiz JSON before rendering:

```bash
node .agents/skills/cognotik-essay-quiz/scripts/build-quiz.mjs validate <quiz.json>
```

### 3. Build the Embedded JS Library (If Needed)

The standalone renderer embeds `Tools/tools/interview/dist/cognotik-interview.iife.js` (zero-dependency IIFE bundle with all CSS inlined). If `dist/cognotik-interview.iife.js` does not exist yet in this workspace, build it once:

```bash
node Tools/tools/interview/scripts/build.mjs
```

### 4. Render the Interactive HTML Quiz

Choose the output mode based on how the quiz will be opened or hosted:

- **Standalone single-file HTML (default — works offline & on `file://`)**:
  Inlines `cognotik-interview.iife.js` directly into the HTML page with zero external requests:
  ```bash
  node .agents/skills/cognotik-essay-quiz/scripts/build-quiz.mjs render <quiz.json> \
    -o <output-quiz.html> \
    --mode standalone \
    --theme dark
  ```
- **CDN / Hosted ESM HTML (best for publishing on a website or blog)**:
  Loads `<script type="module" src="https://interview.cognotik.com/cognotik-interview.esm.js">` (or a custom `--lib-url` relative path):
  ```bash
  node .agents/skills/cognotik-essay-quiz/scripts/build-quiz.mjs render <quiz.json> \
    -o <output-quiz.html> \
    --mode cdn \
    --theme dark
  ```

Optional flags:
- `--source-title "<Doc Title>"` and `--source-url "<relative-or-https-url>"` to add a "Back to source document" link in the quiz header.
- `--theme <name>` (`dark`, `light`, `nordic`, `emerald`, `solarized`, etc.; includes a live theme switcher in the header).
- `--lib-path <path>` to point to a specific `cognotik-interview.iife.js` file in `standalone` mode.

### 5. Verify the Generated Quiz & Register Facet

1. Confirm `build-quiz.mjs validate` exited `0` with zero errors (verifying every `correctOptionIds` entry matches an actual option ID and every graded question has an explanation).
2. Confirm the rendered HTML file exists, is non-empty, and contains the embedded `<cognotik-interview>` element and quiz JSON payload (pass `--source-title "<Essay Title>" --source-url "./"` so readers have a clean back-link to the essay).
3. When targeting an article under `articles/<slug>/quiz.html`, run `npm run build` so `scripts/build-manifest.mjs` detects `entry.facets.quiz` and surfaces the quiz across the 3D Library, Catalog, Dossier, Markdown Reader, and static SEO pages.
4. Report the output file path, question count, total possible points, and how to open it (directly in a browser for `standalone`, or served over HTTP for `cdn`).
