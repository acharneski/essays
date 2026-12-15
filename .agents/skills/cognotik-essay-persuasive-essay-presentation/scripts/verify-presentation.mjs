#!/usr/bin/env node
/**
 * verify-presentation.mjs
 *
 * Audits a persuasive essay presentation (storyboard.json + presentation.html + narration.json) for:
 *  - Rhetorical arc completeness (attention hook, closing CTA, inoculation/limits)
 *  - Assertion-Evidence cognitive load (headline length, visible body word budget, SVG <title>)
 *  - Full-delivery narration depth & step alignment (external narration.json, step counts, speech pacing)
 *  - Standard stage geometry (1920x1080 default) & step-aware navigation contract (window.__presentation)
 *  - HTML self-containment & WCAG 2.2 accessibility essentials (<main>, aria-live, @media print)
 *
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

const VALID_LAYOUTS = new Set([
  'title',
  'assertion-visual',
  'contrast',
  'evidence-grid',
  'inoculation',
  'quote',
  'limits',
  'cta',
]);

const VALID_BEATS = new Set([
  'attention',
  'what-is',
  'what-could-be',
  'mechanism',
  'evidence',
  'inoculation',
  'limits',
  'cta',
]);

function printHelp() {
  console.log(`Usage:
  node verify-presentation.mjs --storyboard <storyboard.json> [--html <presentation.html>] [--narration <narration.json>] [--max-words <75>] [--min-speech-words <55>] [--json]

Options:
  --storyboard <path>        Path to storyboard.json (required)
  --html <path>              Path to compiled presentation.html (defaults to sibling presentation.html)
  --narration <path>         Path to external narration.json (defaults to sibling narration.json)
  --max-words <n>            Warning threshold for visible body words per slide (default: 75)
  --min-speech-words <n>     Warning threshold for spoken narration words per content slide (default: 55)
  --json                     Print machine-readable JSON report
  --help                     Show this help message
`);
}

function parseArgs(argv) {
  const opts = {
    storyboard: '',
    html: '',
    narration: '',
    maxWords: 75,
    minSpeechWords: 55,
    json: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--storyboard') opts.storyboard = next();
    else if (arg === '--html') opts.html = next();
    else if (arg === '--narration') opts.narration = next();
    else if (arg === '--max-words') opts.maxWords = Number(next()) || 75;
    else if (arg === '--min-speech-words') opts.minSpeechWords = Number(next()) || 55;
    else throw new Error(`Unknown option: ${arg}`);
  }
  return opts;
}

function countWords(text) {
  if (!text) return 0;
  return String(text)
    .replace(/<[^>]+>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function countSlideBodyWords(slide) {
  let words = 0;
  words += countWords(slide.subtitle);
  words += countWords(slide.centralQuestion);
  words += countWords(slide.caption);
  words += countWords(slide.takeaway);
  words += countWords(slide.quote);
  words += countWords(slide.context);
  words += countWords(slide.closingLine);

  if (Array.isArray(slide.points)) {
    for (const p of slide.points) {
      words += typeof p === 'string' ? countWords(p) : countWords(p.label) + countWords(p.text);
    }
  }
  if (slide.left?.items) {
    words += countWords(slide.left.heading);
    for (const it of slide.left.items) words += countWords(it);
  }
  if (slide.right?.items) {
    words += countWords(slide.right.heading);
    for (const it of slide.right.items) words += countWords(it);
  }
  if (Array.isArray(slide.cards)) {
    for (const c of slide.cards) {
      words += countWords(c.heading) + countWords(c.body) + countWords(c.stat);
    }
  }
  if (slide.objection) {
    words += countWords(slide.objection.heading) + countWords(slide.objection.quote);
  }
  if (slide.response) {
    words += countWords(slide.response.heading) + countWords(slide.response.summary);
    if (Array.isArray(slide.response.points)) {
      for (const p of slide.response.points) words += countWords(p);
    }
  }
  if (Array.isArray(slide.rows)) {
    for (const r of slide.rows) {
      words += countWords(r.claim) + countWords(r.falsifier);
    }
  }
  if (Array.isArray(slide.items)) {
    for (const it of slide.items) words += countWords(it);
  }
  if (Array.isArray(slide.actions)) {
    for (const a of slide.actions) {
      words += countWords(a.heading) + countWords(a.detail);
    }
  }
  return words;
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }

  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  if (!opts.storyboard) {
    console.error('Error: --storyboard is required.');
    process.exit(1);
  }

  const sbPath = path.resolve(opts.storyboard);
  const htmlPath = opts.html
    ? path.resolve(opts.html)
    : path.join(path.dirname(sbPath), 'presentation.html');
  const narrationPath = opts.narration
    ? path.resolve(opts.narration)
    : path.join(path.dirname(htmlPath), 'narration.json');

  const errors = [];
  const warnings = [];
  let slideCount = 0;

  if (!fs.existsSync(sbPath)) {
    errors.push(`Missing storyboard file: ${sbPath}`);
    return finish(opts.json, errors, warnings, slideCount);
  }

  let sb;
  try {
    sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in storyboard: ${err.message}`);
    return finish(opts.json, errors, warnings, slideCount);
  }

  if (!sb.title) errors.push('storyboard.json is missing top-level "title".');
  if (!Array.isArray(sb.slides) || sb.slides.length < 3) {
    errors.push('storyboard.json must contain at least 3 slides.');
    return finish(opts.json, errors, warnings, slideCount);
  }

  slideCount = sb.slides.length;
  const seenIds = new Set();
  const beats = new Set();
  const sparklines = new Set();

  sb.slides.forEach((s, idx) => {
    const label = `Slide ${idx + 1} (${s.id || 'no-id'})`;
    if (!s.id) errors.push(`${label}: missing "id".`);
    else if (seenIds.has(s.id)) errors.push(`${label}: duplicate slide id "${s.id}".`);
    else seenIds.add(s.id);

    if (!VALID_LAYOUTS.has(s.layout)) {
      errors.push(`${label}: invalid layout "${s.layout}".`);
    }
    if (!VALID_BEATS.has(s.beat)) {
      errors.push(`${label}: invalid beat "${s.beat}".`);
    } else {
      beats.add(s.beat);
    }
    if (s.sparkline) sparklines.add(s.sparkline);

    if (!s.title || !String(s.title).trim()) {
      errors.push(`${label}: missing "title".`);
    } else if (s.layout !== 'title' && s.layout !== 'quote') {
      const titleWords = countWords(s.title);
      if (titleWords < 4) {
        warnings.push(
          `${label}: headline "${s.title}" is only ${titleWords} words — prefer a full declarative Assertion sentence.`
        );
      }
      if (titleWords > 20) {
        warnings.push(
          `${label}: headline is ${titleWords} words — tighten to ≤ 16 words for fast scanning.`
        );
      }
    }

    const hasNarration = Array.isArray(s.narration) && s.narration.length > 0;
    if (!hasNarration && (!s.notes || countWords(s.notes) < 8)) {
      warnings.push(`${label}: presenter notes / narration are missing or very brief.`);
    }

    const bodyWords = countSlideBodyWords(s);
    if (bodyWords > opts.maxWords) {
      warnings.push(
        `${label}: visible body has ${bodyWords} words (budget ≤ ${opts.maxWords}); move detail to spoken narration.`
      );
    }

    if (s.svg && !/<title>[\s\S]*?<\/title>/i.test(s.svg)) {
      errors.push(`${label}: inline <svg> is missing an accessible <title> element.`);
    }
  });

  // Rhetorical completeness
  if (!beats.has('attention')) {
    warnings.push('No slide tagged with beat "attention" (opening hook).');
  }
  if (!beats.has('cta')) {
    warnings.push('No slide tagged with beat "cta" (closing call to action / takeaway).');
  }
  if (sb.arc === 'monroe-sparkline' && !beats.has('inoculation')) {
    warnings.push('Argumentative arc "monroe-sparkline" has no "inoculation" (counterpoint/objection) slide.');
  }
  if (sb.arc !== 'narrative-sparkline' && !beats.has('limits')) {
    warnings.push('No "limits" (epistemic honesty / falsifiers) slide included.');
  }
  if (sparklines.size < 2) {
    warnings.push('Sparkline polarity does not alternate (fewer than 2 distinct sparkline states across deck).');
  }

  // External narration.json checks
  let narration = null;
  if (!fs.existsSync(narrationPath)) {
    errors.push(`Missing external narration file: ${narrationPath} (run build-presentation.mjs).`);
  } else {
    try {
      narration = JSON.parse(fs.readFileSync(narrationPath, 'utf8'));
    } catch (err) {
      errors.push(`Invalid JSON in narration.json: ${err.message}`);
    }
  }

  if (narration) {
    if (!narration.viewport?.width || !narration.viewport?.height) {
      errors.push('narration.json is missing standard viewport { width, height }.');
    }
    if (!Array.isArray(narration.slides) || narration.slides.length !== slideCount) {
      errors.push(
        `narration.json slide count (${narration.slides?.length ?? 0}) does not match storyboard.json (${slideCount}).`
      );
    } else {
      let thinSlides = 0;
      narration.slides.forEach((ns, idx) => {
        const label = `Narration Slide ${idx + 1} (${ns.id || 'no-id'})`;
        const expectedLen = (Number(ns.totalSteps) || 0) + 1;
        if (!Array.isArray(ns.steps) || ns.steps.length !== expectedLen) {
          errors.push(
            `${label}: expected ${expectedLen} narration step(s) (0..${ns.totalSteps}), found ${ns.steps?.length ?? 0}.`
          );
        } else {
          ns.steps.forEach((st, sIdx) => {
            if (st.revealIndex !== sIdx) {
              errors.push(`${label}: step ${sIdx} has mismatched revealIndex=${st.revealIndex}.`);
            }
            if (!st.text || countWords(st.text) < 3) {
              warnings.push(`${label} step ${sIdx}: spoken narration text is empty or very short.`);
            }
          });
        }
        const words = countWords(ns.fullText || (ns.steps || []).map((st) => st.text).join(' '));
        if (ns.layout !== 'title' && words < opts.minSpeechWords) {
          thinSlides++;
        }
      });

      if (thinSlides > 0) {
        warnings.push(
          `${thinSlides} content slide(s) have fewer than ${opts.minSpeechWords} spoken words in narration.json — expand slide.narration so the talk actually gives the presentation rather than overviewing it.`
        );
      }
    }
  }

  // HTML checks
  if (!fs.existsSync(htmlPath)) {
    errors.push(`Missing compiled HTML presentation: ${htmlPath}`);
  } else {
    const html = fs.readFileSync(htmlPath, 'utf8');
    if (!/<main\b/i.test(html)) errors.push('presentation.html is missing a <main> landmark.');
    if (!/aria-live="polite"/i.test(html)) {
      errors.push('presentation.html is missing an aria-live="polite" region.');
    }
    if (!/@media print/i.test(html)) {
      errors.push('presentation.html is missing @media print PDF export styles.');
    }
    if (!/data-stage-width=/i.test(html) || !/data-stage-height=/i.test(html)) {
      errors.push('presentation.html is missing canonical stage dimensions (data-stage-width/height).');
    }
    if (!/window\.__presentation\s*=/i.test(html)) {
      errors.push('presentation.html is missing the standard window.__presentation step-aware navigation API.');
    }
    if (/<script[^>]+src=["']https?:\/\//i.test(html) || /<link[^>]+href=["']https?:\/\//i.test(html)) {
      errors.push('presentation.html references external HTTP scripts/stylesheets (must be self-contained).');
    }
    const renderedSections = (html.match(/<section\b[^>]*class="slide\b/gi) || []).length;
    if (renderedSections !== slideCount) {
      errors.push(
        `Slide count mismatch: storyboard.json has ${slideCount} slides, presentation.html rendered ${renderedSections}.`
      );
    }

    // Verify DOM data-total-steps matches narration.json totalSteps
    if (narration && Array.isArray(narration.slides)) {
      const stepMatches = [...html.matchAll(/data-total-steps="(\d+)"/g)].slice(1); // skip #deck
      if (stepMatches.length === narration.slides.length) {
        narration.slides.forEach((ns, idx) => {
          const domSteps = Number(stepMatches[idx][1]);
          if (domSteps !== (Number(ns.totalSteps) || 0)) {
            errors.push(
              `Slide ${idx + 1} (${ns.id}): DOM data-total-steps=${domSteps} does not match narration.json totalSteps=${ns.totalSteps}.`
            );
          }
        });
      }
    }
  }

  finish(opts.json, errors, warnings, slideCount, narration);
}

function finish(asJson, errors, warnings, slideCount, narration = null) {
  const passed = errors.length === 0;
  const totalWordCount = narration?.totalWordCount ?? 0;
  const estimatedSpeechSec = totalWordCount ? Math.round((totalWordCount / 145) * 60) : 0;
  const result = {
    passed,
    slideCount,
    viewport: narration?.viewport ?? null,
    totalWordCount,
    estimatedSpeechSec,
    errorCount: errors.length,
    warningCount: warnings.length,
    errors,
    warnings,
  };

  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    if (passed) {
      const minStr = estimatedSpeechSec ? `, ~${(estimatedSpeechSec / 60).toFixed(1)} min spoken` : '';
      console.log(
        `PASS: Persuasive presentation verified (${slideCount} slides${minStr}, ${warnings.length} warning(s)).`
      );
    } else {
      console.error(`FAIL: ${errors.length} error(s) found:`);
      for (const err of errors) console.error(`  - [ERROR] ${err}`);
    }
    for (const warn of warnings) console.warn(`  - [WARN]  ${warn}`);
  }
  process.exit(passed ? 0 : 1);
}

main();
