#!/usr/bin/env node
/**
 * Zero-dependency helper for the cognotik-essay-quiz skill (Node.js >= 22).
 *
 * Subcommands:
 *   validate <quiz.json|->
 *       Validate v1.0 schema + quiz-specific invariants (mode="quiz", valid answerKey.correctOptionIds).
 *
 *   render <quiz.json|-> -o <output.html> [options]
 *       Generate a self-contained or CDN-backed interactive HTML quiz powered by <cognotik-interview>.
 *       Options:
 *         -o, --out <path>           Output HTML file path (required)
 *         --mode standalone|cdn      "standalone" (default, inlines IIFE bundle) or "cdn" (ESM module)
 *         --theme <name>             Default theme (default: "dark")
 *         --lib-path <path>          Path to cognotik-interview.iife.js for standalone mode
 *         --lib-url <url>            Script URL for cdn mode (default: https://interview.cognotik.com/cognotik-interview.esm.js)
 *         --source-title <title>     Optional source document title shown in header
 *         --source-url <url>         Optional link back to the source document
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const DEFAULT_CDN_URL = 'https://interview.cognotik.com/cognotik-interview.esm.js';
const VALID_TYPES = new Set(['single', 'multi', 'freeform', 'guided', 'rating']);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj, null, 2).replace(/<\/script>/gi, '<\\/script>');
}

function validateQuiz(raw) {
  const errors = [];
  const warnings = [];

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, errors: ['$: quiz must be a JSON object'], warnings, stats: null };
  }
  if (typeof raw.title !== 'string' || !raw.title.trim()) {
    errors.push('$.title: required non-empty string');
  }
  if (raw.mode !== 'quiz') {
    errors.push(`$.mode: expected "quiz", got "${String(raw.mode)}"`);
  }
  if (!Array.isArray(raw.questions) || raw.questions.length === 0) {
    errors.push('$.questions: required non-empty array');
    return { valid: false, errors, warnings, stats: null };
  }

  const questionIds = new Set();
  let gradedCount = 0;
  let totalPoints = 0;

  for (let i = 0; i < raw.questions.length; i++) {
    const q = raw.questions[i];
    const loc = `$.questions[${i}]`;
    if (!q || typeof q !== 'object' || Array.isArray(q)) {
      errors.push(`${loc}: must be an object`);
      continue;
    }
    const id = typeof q.id === 'string' && q.id.trim() ? q.id.trim() : `q${i + 1}`;
    if (questionIds.has(id)) errors.push(`${loc}.id: duplicate question id "${id}"`);
    questionIds.add(id);

    if (typeof q.prompt !== 'string' || !q.prompt.trim()) {
      errors.push(`${loc}.prompt: required non-empty string`);
    }
    const type = typeof q.type === 'string' ? q.type : 'single';
    if (!VALID_TYPES.has(type)) {
      errors.push(`${loc}.type: invalid type "${type}"`);
    }

    const optIds = new Set();
    if (type === 'single' || type === 'multi') {
      if (!Array.isArray(q.options) || q.options.length < 2) {
        errors.push(`${loc}.options: quiz MCQ requires at least 2 options`);
      } else {
        q.options.forEach((opt, j) => {
          const oLoc = `${loc}.options[${j}]`;
          if (typeof opt === 'string') {
            optIds.add(`opt_${j + 1}`);
            return;
          }
          if (!opt || typeof opt !== 'object') {
            errors.push(`${oLoc}: must be an object or string`);
            return;
          }
          const oId = typeof opt.id === 'string' && opt.id.trim() ? opt.id.trim() : `opt_${j + 1}`;
          if (optIds.has(oId)) errors.push(`${oLoc}.id: duplicate option id "${oId}"`);
          optIds.add(oId);
          if (typeof opt.label !== 'string' || !opt.label.trim()) {
            errors.push(`${oLoc}.label: required non-empty string`);
          }
        });
      }
    }

    if (q.answerKey) {
      const ak = q.answerKey;
      const correct = Array.isArray(ak.correctOptionIds) ? ak.correctOptionIds : [];
      if (correct.length === 0) {
        errors.push(`${loc}.answerKey.correctOptionIds: must be a non-empty array`);
      } else {
        for (const cid of correct) {
          if (!optIds.has(cid)) {
            errors.push(`${loc}.answerKey.correctOptionIds: unknown option id "${cid}"`);
          }
        }
        if (type === 'single' && correct.length > 1) {
          errors.push(`${loc}.answerKey.correctOptionIds: single-choice question cannot have multiple correct IDs`);
        }
        gradedCount += 1;
        const pts = typeof ak.points === 'number' ? ak.points : 1;
        if (pts <= 0) errors.push(`${loc}.answerKey.points: must be > 0`);
        totalPoints += pts;
      }
      if (typeof ak.explanation !== 'string' || !ak.explanation.trim()) {
        warnings.push(`${loc}.answerKey.explanation: missing explanation for graded question "${id}"`);
      }
    } else if (type === 'single' || type === 'multi') {
      warnings.push(`${loc}: MCQ "${id}" has no answerKey and will not be graded`);
    }
  }

  if (gradedCount === 0) {
    errors.push('$.questions: quiz must contain at least one graded question with answerKey.correctOptionIds');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    stats: {
      totalQuestions: raw.questions.length,
      gradedCount,
      totalPoints,
    },
  };
}

function findIifeBundle(explicitPath) {
  const candidates = [
    explicitPath ? path.resolve(explicitPath) : null,
    path.resolve('Tools/tools/interview/dist/cognotik-interview.iife.js'),
    path.resolve('tools/interview/dist/cognotik-interview.iife.js'),
    path.resolve('dist/cognotik-interview.iife.js'),
  ].filter(Boolean);

  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  return null;
}

function readJson(filePath) {
  const raw = filePath === '-' ? readFileSync(0, 'utf8') : readFileSync(path.resolve(filePath), 'utf8');
  return JSON.parse(raw);
}

function renderHtml(quiz, opts) {
  const theme = opts.theme || 'dark';
  const title = quiz.title || 'Interactive Quiz';
  const subtitle = quiz.subtitle || '';
  const sourceHtml =
    opts.sourceUrl || opts.sourceTitle
      ? `<div class="quiz-source">${
          opts.sourceUrl
            ? `Based on <a href="${escapeHtml(opts.sourceUrl)}">${escapeHtml(opts.sourceTitle || opts.sourceUrl)}</a>`
            : `Based on <span>${escapeHtml(opts.sourceTitle)}</span>`
        }</div>`
      : '';

  let libraryScriptTag;
  if (opts.mode === 'cdn') {
    const libUrl = opts.libUrl || DEFAULT_CDN_URL;
    libraryScriptTag = `    <script type="module" src="${escapeHtml(libUrl)}"></script>`;
  } else {
    const bundlePath = findIifeBundle(opts.libPath);
    if (!bundlePath) {
      throw new Error(
        'Could not find cognotik-interview.iife.js. Build it with:\n  node Tools/tools/interview/scripts/build.mjs\nor pass --lib-path <path> / --mode cdn.'
      );
    }
    const bundleCode = readFileSync(bundlePath, 'utf8').replace(/<\/script>/gi, '<\\/script>');
    libraryScriptTag = `    <script>\n${bundleCode}\n    </script>`;
  }

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <style>
      :root {
        color-scheme: dark light;
      }
      * {
        box-sizing: border-box;
      }
      body {
        margin: 0;
        min-height: 100vh;
        font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
        background: #0d1117;
        color: #e6edf3;
        transition: background 0.2s ease, color 0.2s ease;
      }
      body[data-page-theme='light'],
      body[data-page-theme='warm'],
      body[data-page-theme='sakura'],
      body[data-page-theme='oceanic'],
      body[data-page-theme='solarized'],
      body[data-page-theme='lavender'] {
        background: #f6f8fa;
        color: #1f2328;
      }
      .quiz-shell {
        max-width: 900px;
        margin: 0 auto;
        padding: 1.5rem 1rem 3rem;
      }
      .quiz-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 1rem;
        margin-bottom: 1.25rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid rgba(128, 128, 128, 0.25);
      }
      .quiz-header h1 {
        margin: 0;
        font-size: 1.4rem;
        line-height: 1.25;
      }
      .quiz-subtitle {
        margin: 0.35rem 0 0;
        opacity: 0.78;
        font-size: 0.95rem;
      }
      .quiz-source {
        margin-top: 0.4rem;
        font-size: 0.85rem;
        opacity: 0.85;
      }
      .quiz-source a {
        color: #58a6ff;
      }
      .quiz-controls {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.85rem;
      }
      .quiz-controls select {
        padding: 0.35rem 0.55rem;
        border-radius: 6px;
        border: 1px solid rgba(128, 128, 128, 0.4);
        background: inherit;
        color: inherit;
      }
      .score-banner {
        display: none;
        margin-bottom: 1rem;
        padding: 0.85rem 1rem;
        border-radius: 10px;
        border: 1px solid rgba(63, 185, 80, 0.5);
        background: rgba(63, 185, 80, 0.12);
        font-size: 0.95rem;
      }
      .score-banner.visible {
        display: block;
      }
      .quiz-footer {
        margin-top: 2rem;
        text-align: center;
        font-size: 0.8rem;
        opacity: 0.65;
      }
      .quiz-footer a {
        color: inherit;
      }
    </style>
  </head>
  <body data-page-theme="${escapeHtml(theme)}">
    <main class="quiz-shell">
      <header class="quiz-header">
        <div>
          <h1>${escapeHtml(title)}</h1>
          ${subtitle ? `<p class="quiz-subtitle">${escapeHtml(subtitle)}</p>` : ''}
          ${sourceHtml}
        </div>
        <div class="quiz-controls">
          <label for="quiz-theme">Theme:</label>
          <select id="quiz-theme">
            <option value="dark">Dark</option>
            <option value="light">Light</option>
            <option value="nordic">Nordic</option>
            <option value="emerald">Emerald</option>
            <option value="synthwave">Synthwave</option>
            <option value="solarized">Solarized</option>
          </select>
        </div>
      </header>

      <div id="score-banner" class="score-banner" role="status" aria-live="polite"></div>

      <cognotik-interview id="doc-quiz" theme="${escapeHtml(theme)}">
        <script type="application/json">
${safeJsonForScript(quiz)}
        </script>
      </cognotik-interview>

      <footer class="quiz-footer">
        Powered by <a href="https://interview.cognotik.com/" target="_blank" rel="noopener">Cognotik Interview</a>
      </footer>
    </main>

${libraryScriptTag}
    <script>
      (function () {
        const widget = document.getElementById('doc-quiz');
        const themeSel = document.getElementById('quiz-theme');
        const banner = document.getElementById('score-banner');
        if (themeSel) {
          themeSel.value = widget.getAttribute('theme') || 'dark';
          themeSel.addEventListener('change', function () {
            widget.setAttribute('theme', themeSel.value);
            document.body.setAttribute('data-page-theme', themeSel.value);
          });
        }
        widget.addEventListener('interview-complete', function (ev) {
          const evData = ev.detail && ev.detail.response && ev.detail.response.evaluation;
          if (evData && evData.kind === 'quiz' && banner) {
            banner.textContent =
              'Quiz complete — Score: ' +
              evData.score +
              ' / ' +
              evData.maxScore +
              ' (' +
              evData.percent +
              '%, ' +
              evData.correctCount +
              '/' +
              evData.gradedCount +
              ' correct).';
            banner.classList.add('visible');
          }
        });
      })();
    </script>
  </body>
</html>
`;
}

const [, , cmd, ...rest] = process.argv;

if (!cmd || cmd === '-h' || cmd === '--help') {
  console.log(
    'Usage:\n' +
      '  node build-quiz.mjs validate <quiz.json|->\n' +
      '  node build-quiz.mjs render <quiz.json|-> -o <out.html> [--mode standalone|cdn] [--theme dark] [--lib-path <path>] [--lib-url <url>] [--source-title <title>] [--source-url <url>]'
  );
  process.exit(0);
}

if (cmd === 'validate') {
  const input = rest[0];
  if (!input) {
    console.error('Missing quiz JSON file argument.');
    process.exit(1);
  }
  const quiz = readJson(input);
  const res = validateQuiz(quiz);
  for (const w of res.warnings) console.error(`WARN: ${w}`);
  for (const e of res.errors) console.error(`ERROR: ${e}`);
  if (!res.valid) process.exit(1);
  console.log(
    `OK (${res.stats.totalQuestions} question(s), ${res.stats.gradedCount} graded, ${res.stats.totalPoints} total point(s))`
  );
  process.exit(0);
}

if (cmd === 'render') {
  const { values, positionals } = parseArgs({
    args: rest,
    allowPositionals: true,
    options: {
      out: { type: 'string', short: 'o' },
      mode: { type: 'string', default: 'standalone' },
      theme: { type: 'string', default: 'dark' },
      'lib-path': { type: 'string' },
      'lib-url': { type: 'string' },
      'source-title': { type: 'string' },
      'source-url': { type: 'string' },
    },
  });

  const input = positionals[0];
  if (!input || !values.out) {
    console.error('Usage: node build-quiz.mjs render <quiz.json|-> -o <out.html>');
    process.exit(1);
  }
  if (values.mode !== 'standalone' && values.mode !== 'cdn') {
    console.error(`Invalid --mode "${values.mode}". Expected "standalone" or "cdn".`);
    process.exit(1);
  }

  const quiz = readJson(input);
  const res = validateQuiz(quiz);
  for (const w of res.warnings) console.error(`WARN: ${w}`);
  for (const e of res.errors) console.error(`ERROR: ${e}`);
  if (!res.valid) process.exit(1);

  const html = renderHtml(quiz, {
    mode: values.mode,
    theme: values.theme,
    libPath: values['lib-path'],
    libUrl: values['lib-url'],
    sourceTitle: values['source-title'],
    sourceUrl: values['source-url'],
  });

  const outPath = path.resolve(values.out);
  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, html, 'utf8');
  console.log(
    `Wrote ${outPath} (${Math.round(Buffer.byteLength(html) / 1024)} KB, mode=${values.mode}, ${res.stats.gradedCount} graded question(s), ${res.stats.totalPoints} pt(s))`
  );
  process.exit(0);
}

console.error(`Unknown subcommand "${cmd}". Use --help for usage.`);
process.exit(1);
