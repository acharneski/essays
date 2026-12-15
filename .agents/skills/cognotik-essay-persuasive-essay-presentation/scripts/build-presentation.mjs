#!/usr/bin/env node
/**
 * build-presentation.mjs
 *
 * Compiles a structured storyboard.json into:
 *   1. A self-contained, offline-ready, WCAG 2.2-accessible HTML persuasive
 *      presentation (presentation.html) engineered for a canonical 16:9 stage
 *      (1920x1080 default) with progressive reveal and step-aware navigation.
 *   2. A reusable external narration.json file aligned 1:1 with every slide
 *      and progressive reveal step for cognotik-essay-presentation-to-video and TTS tools.
 *
 * Features:
 *  - Zero external CDN/runtime dependencies
 *  - Canonical 1920x1080 (configurable) fixed-aspect stage scaled cleanly to any window
 *  - 3 perceptual OKLCH editorial themes (paper-light, ink-dark, high-contrast)
 *    with cognotik:theme localStorage persistence and ?theme= override
 *  - 8 rhetorical layouts: title, assertion-visual, contrast, evidence-grid,
 *    inoculation, quote, limits, cta
 *  - Progressive reveal (data-step) + standardized step-aware navigation:
 *      ArrowRight/Space/ArrowDown -> advance step (or next slide after final step)
 *      ArrowLeft/ArrowUp/Backspace -> retreat step (or prev slide's final step)
 *      PageDown/Shift+ArrowRight -> jump to next slide
 *      PageUp/Shift+ArrowLeft -> jump to previous slide
 *      R -> reveal all steps on current slide; ?reveal=all; ?chromeless=1
 *  - URL hash sync (#slide-N or #slide-N.S), window.__presentation API,
 *    Presenter Notes drawer (N) with live step highlight, Slide Overview (O),
 *    Theme switcher (T), Fullscreen (F), and @media print PDF export
 *
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_VIEWPORT = { width: 1920, height: 1080 };

function printHelp() {
  console.log(`Usage:
  node build-presentation.mjs --storyboard <storyboard.json> [--out <presentation.html>] [--narration-out <narration.json>]

Options:
  --storyboard <path>     Path to storyboard.json (required)
  --out <path>            Output HTML file path (default: sibling presentation.html)
  --narration-out <path>  Output external narration.json path (default: sibling narration.json)
  --help                  Show this help message
`);
}

function parseArgs(argv) {
  const opts = { storyboard: '', out: '', narrationOut: '', help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--storyboard') opts.storyboard = next();
    else if (arg === '--out') opts.out = next();
    else if (arg === '--narration-out') opts.narrationOut = next();
    else throw new Error(`Unknown option: ${arg}`);
  }
  return opts;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugify(value) {
  return (
    String(value || 'presentation')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'presentation'
  );
}

function countWords(text) {
  if (!text) return 0;
  return String(text)
    .replace(/<[^>]+>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function cleanForSpeech(text) {
  return String(text ?? '')
    .replace(/\[(?:fact|model|interpretation|hypothesis|conjecture|normative|derived|contested)[^\]]*\]/gi, '')
    .replace(/\bTransition:\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSentences(text) {
  const clean = cleanForSpeech(text);
  if (!clean) return [];
  const matches = clean.match(/[^.!?]+(?:[.!?]+|$)/g);
  return (matches || [clean]).map((s) => s.trim()).filter(Boolean);
}

function isProgressiveEnabled(slide, deckProgressive) {
  if (typeof slide.progressiveReveal === 'boolean') return slide.progressiveReveal;
  if (typeof deckProgressive === 'boolean') return deckProgressive;
  return true;
}

/**
 * Computes deterministic progressive reveal step descriptors for a slide.
 * Both HTML rendering and narration.json generation derive their step counts
 * from this single function so DOM steps and narration beats never drift.
 */
function getSlideStepPlan(slide, deckProgressive) {
  const enabled = isProgressiveEnabled(slide, deckProgressive);
  if (!enabled) {
    return { totalSteps: 0, stepMeta: [] };
  }

  const stepMeta = [];
  switch (slide.layout) {
    case 'assertion-visual': {
      const points = Array.isArray(slide.points) ? slide.points : [];
      points.forEach((p, idx) => {
        const fallbackText =
          typeof p === 'string'
            ? p
            : [p.label ? `${p.label}:` : '', p.text || ''].filter(Boolean).join(' ');
        stepMeta.push({
          revealIndex: idx + 1,
          defaultSelector: `[data-step="${idx + 1}"]`,
          fallbackText,
        });
      });
      break;
    }

    case 'contrast': {
      let stepNum = 0;
      if (slide.left) {
        stepNum++;
        const items = Array.isArray(slide.left.items) ? slide.left.items.join('; ') : '';
        stepMeta.push({
          revealIndex: stepNum,
          defaultSelector: `[data-step="${stepNum}"]`,
          fallbackText: `${slide.left.heading || 'First view'}: ${items}`,
        });
      }
      if (slide.right) {
        stepNum++;
        const items = Array.isArray(slide.right.items) ? slide.right.items.join('; ') : '';
        stepMeta.push({
          revealIndex: stepNum,
          defaultSelector: `[data-step="${stepNum}"]`,
          fallbackText: `${slide.right.heading || 'Second view'}: ${items}`,
        });
      }
      if (slide.takeaway) {
        stepNum++;
        stepMeta.push({
          revealIndex: stepNum,
          defaultSelector: `[data-step="${stepNum}"]`,
          fallbackText: slide.takeaway,
        });
      }
      break;
    }

    case 'evidence-grid': {
      const cards = Array.isArray(slide.cards) ? slide.cards : [];
      cards.forEach((c, idx) => {
        stepMeta.push({
          revealIndex: idx + 1,
          defaultSelector: `[data-step="${idx + 1}"]`,
          fallbackText: [c.heading, c.stat ? `(${c.stat})` : '', c.body].filter(Boolean).join(' — '),
        });
      });
      break;
    }

    case 'inoculation': {
      const obj = slide.objection || {};
      const resp = slide.response || {};
      stepMeta.push({
        revealIndex: 1,
        defaultSelector: `[data-step="1"]`,
        fallbackText: obj.quote || obj.heading || 'Consider the strongest objection.',
      });
      stepMeta.push({
        revealIndex: 2,
        defaultSelector: `[data-step="2"]`,
        fallbackText: [resp.summary, ...(Array.isArray(resp.points) ? resp.points : [])]
          .filter(Boolean)
          .join(' '),
      });
      break;
    }

    case 'limits': {
      if (Array.isArray(slide.rows) && slide.rows.length > 0) {
        slide.rows.forEach((r, idx) => {
          stepMeta.push({
            revealIndex: idx + 1,
            defaultSelector: `[data-step="${idx + 1}"]`,
            fallbackText: `${r.claim} — ${r.falsifier}`,
          });
        });
      } else if (Array.isArray(slide.items) && slide.items.length > 0) {
        slide.items.forEach((it, idx) => {
          stepMeta.push({
            revealIndex: idx + 1,
            defaultSelector: `[data-step="${idx + 1}"]`,
            fallbackText: it,
          });
        });
      }
      break;
    }

    case 'cta': {
      const actions = Array.isArray(slide.actions) ? slide.actions : [];
      actions.forEach((a, idx) => {
        stepMeta.push({
          revealIndex: idx + 1,
          defaultSelector: `[data-step="${idx + 1}"]`,
          fallbackText: [a.heading, a.detail].filter(Boolean).join(': '),
        });
      });
      if (slide.closingLine) {
        stepMeta.push({
          revealIndex: actions.length + 1,
          defaultSelector: `[data-step="${actions.length + 1}"]`,
          fallbackText: slide.closingLine,
        });
      }
      break;
    }

    case 'title':
    case 'quote':
    default:
      break;
  }

  return { totalSteps: stepMeta.length, stepMeta };
}

/**
 * Builds step-aligned narration beats for a slide from slide.narration (preferred)
 * or falls back cleanly to splitting slide.notes across steps 0..totalSteps.
 */
function buildSlideNarrationSteps(slide, stepPlan) {
  const { totalSteps, stepMeta } = stepPlan;
  const defaultIntroSelector =
    slide.layout === 'assertion-visual' && slide.svg ? '.visual-stage' : null;

  // Case 1: Explicit slide.narration array provided
  if (Array.isArray(slide.narration) && slide.narration.length > 0) {
    const byStep = new Map();
    slide.narration.forEach((entry, idx) => {
      if (typeof entry === 'string') {
        byStep.set(idx, { text: cleanForSpeech(entry) });
      } else if (entry && typeof entry === 'object') {
        const key = Number.isInteger(entry.step)
          ? entry.step
          : Number.isInteger(entry.revealIndex)
            ? entry.revealIndex
            : idx;
        byStep.set(key, {
          text: cleanForSpeech(entry.text || ''),
          highlightSelector: entry.highlightSelector,
          bannerLabel: entry.bannerLabel ?? null,
          pauseAfterMs: entry.pauseAfterMs,
        });
      }
    });

    const steps = [];
    for (let r = 0; r <= totalSteps; r++) {
      const explicit = byStep.get(r);
      const meta = r > 0 ? stepMeta[r - 1] : null;
      const defaultSel = r === 0 ? defaultIntroSelector : (meta?.defaultSelector ?? null);
      const text =
        explicit?.text ||
        (r === 0 ? cleanForSpeech(slide.title) : cleanForSpeech(meta?.fallbackText || ''));
      steps.push({
        revealIndex: r,
        text,
        highlightSelector:
          explicit && explicit.highlightSelector !== undefined
            ? explicit.highlightSelector
            : defaultSel,
        bannerLabel: explicit?.bannerLabel ?? null,
        pauseAfterMs: explicit?.pauseAfterMs ?? (r === totalSteps ? 550 : 400),
      });
    }
    return steps;
  }

  // Case 2: Fallback — derive steps deterministically from slide.notes
  const sentences = splitSentences(slide.notes || slide.title || '');
  if (totalSteps === 0) {
    return [
      {
        revealIndex: 0,
        text: sentences.join(' ') || cleanForSpeech(slide.title),
        highlightSelector: defaultIntroSelector,
        bannerLabel: null,
        pauseAfterMs: 550,
      },
    ];
  }

  const slotCount = totalSteps + 1;
  const buckets = Array.from({ length: slotCount }, () => []);
  if (sentences.length >= slotCount) {
    sentences.forEach((sent, idx) => {
      const bucketIdx = Math.min(slotCount - 1, Math.floor((idx * slotCount) / sentences.length));
      buckets[bucketIdx].push(sent);
    });
  } else {
    // Fewer sentences than steps: give step 0 the first sentence(s), then pair remaining with step fallbacks
    if (sentences.length > 0) buckets[0].push(sentences[0]);
    for (let i = 1; i < sentences.length; i++) {
      buckets[Math.min(slotCount - 1, i)].push(sentences[i]);
    }
  }

  const steps = [];
  for (let r = 0; r <= totalSteps; r++) {
    const meta = r > 0 ? stepMeta[r - 1] : null;
    const defaultSel = r === 0 ? defaultIntroSelector : (meta?.defaultSelector ?? null);
    let text = buckets[r].join(' ').trim();
    if (!text) {
      text =
        r === 0
          ? cleanForSpeech(slide.subtitle || slide.title)
          : cleanForSpeech(meta?.fallbackText || '');
    }
    steps.push({
      revealIndex: r,
      text,
      highlightSelector: defaultSel,
      bannerLabel: null,
      pauseAfterMs: r === totalSteps ? 550 : 400,
    });
  }
  return steps;
}

function buildNarrationData(sb, slidePlans) {
  const viewport = {
    width: Number(sb.viewport?.width) || DEFAULT_VIEWPORT.width,
    height: Number(sb.viewport?.height) || DEFAULT_VIEWPORT.height,
  };
  const slug = slugify(sb.essaySlug || sb.title || 'presentation');
  const slides = (sb.slides || []).map((s, idx) => {
    const { stepPlan, narrationSteps } = slidePlans[idx];
    const fullText = narrationSteps.map((st) => st.text).filter(Boolean).join(' ');
    return {
      id: s.id || `slide-${idx + 1}`,
      index: idx + 1,
      title: s.title || '',
      layout: s.layout || 'assertion-visual',
      beat: s.beat || 'evidence',
      sparkline: s.sparkline || 'bridge',
      durationSec: Number(s.durationSec) || 60,
      totalSteps: stepPlan.totalSteps,
      wordCount: countWords(fullText),
      steps: narrationSteps,
      fullText,
    };
  });

  const totalDurationSec = slides.reduce((sum, s) => sum + s.durationSec, 0);
  const totalWordCount = slides.reduce((sum, s) => sum + s.wordCount, 0);

  return {
    schemaVersion: 2,
    slug,
    title: sb.title || slug,
    subtitle: sb.subtitle || '',
    theme: sb.defaultTheme || 'paper-light',
    viewport,
    progressiveReveal: sb.progressiveReveal !== false,
    totalDurationSec,
    totalWordCount,
    slides,
  };
}

function renderTag(tag) {
  if (!tag) return '';
  const clean = String(tag).trim().toLowerCase();
  return `<span class="epistemic-badge epistemic-${esc(clean)}">${esc(clean)}</span>`;
}

function stepAttrs(stepNum, enabled) {
  if (!enabled) return '';
  return ` data-step="${stepNum}" data-reveal-state="hidden" aria-hidden="true"`;
}

function renderSlideHeader(slide) {
  const kickerHtml = slide.kicker
    ? `<span class="kicker">${esc(slide.kicker)}</span>`
    : '';
  const tagHtml = renderTag(slide.epistemicTag);
  const topRow =
    kickerHtml || tagHtml
      ? `<div class="slide-eyebrow">${kickerHtml}${tagHtml}</div>`
      : '';
  const subtitleHtml = slide.subtitle
    ? `<p class="slide-subtitle">${esc(slide.subtitle)}</p>`
    : '';
  return `${topRow}<h2 class="slide-assertion">${esc(slide.title)}</h2>${subtitleHtml}`;
}

function renderSlideBody(slide, progressive) {
  switch (slide.layout) {
    case 'title': {
      const metaHtml =
        Array.isArray(slide.meta) && slide.meta.length
          ? `<div class="title-meta">${slide.meta
              .map((m) => `<span>${esc(m)}</span>`)
              .join('<span class="dot" aria-hidden="true">·</span>')}</div>`
          : '';
      const questionHtml = slide.centralQuestion
        ? `<div class="central-question"><span class="cq-label">Central Question</span><p>${esc(slide.centralQuestion)}</p></div>`
        : '';
      return `
        <div class="layout-title">
          ${slide.kicker ? `<div class="kicker">${esc(slide.kicker)}</div>` : ''}
          <h1 class="hero-title">${esc(slide.title)}</h1>
          ${slide.subtitle ? `<p class="hero-subtitle">${esc(slide.subtitle)}</p>` : ''}
          ${questionHtml}
          ${metaHtml}
        </div>`;
    }

    case 'assertion-visual': {
      const pointsHtml =
        Array.isArray(slide.points) && slide.points.length
          ? `<ul class="support-points">${slide.points
              .map((p, idx) => {
                const attrs = stepAttrs(idx + 1, progressive);
                if (typeof p === 'string') return `<li${attrs}>${esc(p)}</li>`;
                return `<li${attrs}>${p.label ? `<strong>${esc(p.label)}:</strong> ` : ''}${esc(p.text || '')} ${renderTag(p.tag)}</li>`;
              })
              .join('')}</ul>`
          : '';
      const visualHtml = slide.svg
        ? `<figure class="visual-stage">${slide.svg}${slide.caption ? `<figcaption>${esc(slide.caption)}</figcaption>` : ''}</figure>`
        : '';
      const hasBoth = Boolean(visualHtml && pointsHtml);
      return `
        ${renderSlideHeader(slide)}
        <div class="layout-assertion-visual ${hasBoth ? 'two-col' : 'single-col'}">
          ${visualHtml}
          ${pointsHtml ? `<div class="support-col">${pointsHtml}</div>` : ''}
        </div>`;
    }

    case 'contrast': {
      let stepNum = 0;
      const renderSide = (side, sideClass) => {
        if (!side) return '';
        stepNum++;
        const attrs = stepAttrs(stepNum, progressive);
        const items = Array.isArray(side.items)
          ? `<ul>${side.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>`
          : '';
        return `
          <div class="contrast-card ${sideClass}"${attrs}>
            <div class="contrast-head">
              ${side.badge ? `<span class="contrast-badge">${esc(side.badge)}</span>` : ''}
              <h3>${esc(side.heading || '')}</h3>
            </div>
            ${items}
          </div>`;
      };
      const leftHtml = renderSide(slide.left, 'contrast-left');
      const rightHtml = renderSide(slide.right, 'contrast-right');
      const takeawayHtml = slide.takeaway
        ? `<div class="takeaway-bar"${stepAttrs(++stepNum, progressive)}>${esc(slide.takeaway)}</div>`
        : '';
      return `
        ${renderSlideHeader(slide)}
        <div class="layout-contrast">
          ${leftHtml}
          ${rightHtml}
        </div>
        ${takeawayHtml}`;
    }

    case 'evidence-grid': {
      const cards = Array.isArray(slide.cards) ? slide.cards : [];
      return `
        ${renderSlideHeader(slide)}
        <div class="layout-evidence-grid cols-${Math.min(4, Math.max(2, cards.length))}">
          ${cards
            .map(
              (c, idx) => `
            <article class="evidence-card"${stepAttrs(idx + 1, progressive)}>
              <div class="card-top">
                ${c.stat ? `<div class="card-stat">${esc(c.stat)}</div>` : ''}
                ${renderTag(c.tag)}
              </div>
              <h3>${esc(c.heading || '')}</h3>
              <p>${esc(c.body || '')}</p>
            </article>`
            )
            .join('')}
        </div>`;
    }

    case 'inoculation': {
      const obj = slide.objection || {};
      const resp = slide.response || {};
      const respPoints =
        Array.isArray(resp.points) && resp.points.length
          ? `<ul>${resp.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`
          : '';
      return `
        ${renderSlideHeader(slide)}
        <div class="layout-inoculation">
          <div class="inoc-box inoc-objection"${stepAttrs(1, progressive)}>
            <div class="inoc-label">${esc(obj.heading || 'Strongest Counter-Argument')}</div>
            <blockquote>${esc(obj.quote || '')}</blockquote>
            ${obj.source ? `<div class="inoc-source">— ${esc(obj.source)}</div>` : ''}
          </div>
          <div class="inoc-box inoc-response"${stepAttrs(2, progressive)}>
            <div class="inoc-label">${esc(resp.heading || 'Response & Boundary Condition')}</div>
            ${resp.summary ? `<p class="inoc-summary">${esc(resp.summary)}</p>` : ''}
            ${respPoints}
          </div>
        </div>`;
    }

    case 'quote': {
      return `
        <div class="layout-quote">
          ${slide.kicker ? `<div class="kicker">${esc(slide.kicker)}</div>` : ''}
          <blockquote class="big-quote">${esc(slide.quote || slide.title)}</blockquote>
          ${slide.attribution ? `<div class="quote-attr">— ${esc(slide.attribution)}</div>` : ''}
          ${slide.context ? `<p class="quote-context">${esc(slide.context)}</p>` : ''}
        </div>`;
    }

    case 'limits': {
      const hasRows = Array.isArray(slide.rows) && slide.rows.length > 0;
      const body = hasRows
        ? `<div class="table-wrap"><table class="limits-table">
            <thead><tr><th>Claim</th><th>Status</th><th>What Would Falsify / Limit It</th></tr></thead>
            <tbody>
              ${slide.rows
                .map(
                  (r, idx) =>
                    `<tr${stepAttrs(idx + 1, progressive)}><td>${esc(r.claim)}</td><td>${renderTag(r.status)}</td><td>${esc(r.falsifier)}</td></tr>`
                )
                .join('')}
            </tbody>
          </table></div>`
        : `<ul class="limits-list">${(slide.items || [])
            .map((it, idx) => `<li${stepAttrs(idx + 1, progressive)}>${esc(it)}</li>`)
            .join('')}</ul>`;
      return `
        ${renderSlideHeader(slide)}
        <div class="layout-limits">${body}</div>`;
    }

    case 'cta': {
      const actions = Array.isArray(slide.actions) ? slide.actions : [];
      const links =
        Array.isArray(slide.links) && slide.links.length
          ? `<div class="cta-links">${slide.links
              .map((l) => `<a class="cta-link" href="${esc(l.href)}">${esc(l.label)}</a>`)
              .join('')}</div>`
          : '';
      return `
        ${renderSlideHeader(slide)}
        <div class="layout-cta">
          <div class="cta-actions">
            ${actions
              .map(
                (a, idx) => `
              <div class="cta-card"${stepAttrs(idx + 1, progressive)}>
                <span class="cta-num">${idx + 1}</span>
                <div>
                  <h3>${esc(a.heading || '')}</h3>
                  <p>${esc(a.detail || '')}</p>
                </div>
              </div>`
              )
              .join('')}
          </div>
          ${
            slide.closingLine
              ? `<p class="closing-line"${stepAttrs(actions.length + 1, progressive)}>${esc(slide.closingLine)}</p>`
              : ''
          }
          ${links}
        </div>`;
    }

    default:
      return `${renderSlideHeader(slide)}`;
  }
}

function buildHtml(sb, slidePlans, narrationData) {
  const defaultTheme = sb.defaultTheme || 'paper-light';
  const slides = sb.slides || [];
  const stageW = narrationData.viewport.width;
  const stageH = narrationData.viewport.height;
  const totalSec = narrationData.totalDurationSec;
  const totalMin = Math.max(1, Math.round(totalSec / 60));

  const slidesHtml = slides
    .map((s, idx) => {
      const isFirst = idx === 0;
      const beat = s.beat || 'evidence';
      const spark = s.sparkline || 'bridge';
      const dur = Number(s.durationSec) || 60;
      const { stepPlan, narrationSteps } = slidePlans[idx];
      const progressive = stepPlan.totalSteps > 0;
      const notesListHtml = narrationSteps
        .map(
          (st) =>
            `<li class="note-step" data-note-step="${st.revealIndex}"><span class="note-step-tag">${
              st.revealIndex === 0 ? 'Intro' : `Step ${st.revealIndex}`
            }</span> ${esc(st.text)}</li>`
        )
        .join('\n            ');

      return `
      <section
        class="slide layout-${esc(s.layout)}"
        id="slide-${idx + 1}"
        data-index="${idx}"
        data-slide-id="${esc(s.id || `slide-${idx + 1}`)}"
        data-beat="${esc(beat)}"
        data-sparkline="${esc(spark)}"
        data-duration="${dur}"
        data-current-step="0"
        data-total-steps="${stepPlan.totalSteps}"
        aria-roledescription="slide"
        aria-label="Slide ${idx + 1} of ${slides.length}: ${esc(s.title)}"
        tabindex="-1"
        ${isFirst ? '' : 'hidden'}
      >
        <div class="slide-inner">
          ${renderSlideBody(s, progressive)}
        </div>
        <aside class="presenter-notes" aria-label="Presenter notes for slide ${idx + 1}" hidden>
          <div class="notes-meta">
            <span class="pill">Slide ${idx + 1} / ${slides.length}</span>
            <span class="pill pill-beat">Beat: ${esc(beat)}</span>
            <span class="pill pill-spark spark-${esc(spark)}">Sparkline: ${esc(spark)}</span>
            <span class="pill">Steps: ${stepPlan.totalSteps}</span>
            <span class="pill">~${dur}s</span>
          </div>
          <ol class="notes-steps">
            ${notesListHtml}
          </ol>
        </aside>
      </section>`;
    })
    .join('\n');

  const overviewItems = slides
    .map(
      (s, idx) => `
      <button class="overview-card" data-jump="${idx}" type="button">
        <div class="ov-top">
          <span class="ov-num">${idx + 1}</span>
          <span class="ov-spark spark-${esc(s.sparkline || 'bridge')}">${esc(s.beat || '')}</span>
        </div>
        <div class="ov-title">${esc(s.title)}</div>
      </button>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en" data-theme="${esc(defaultTheme)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(sb.title)} — Presentation</title>
  <style>
    /* =====================================================================
       Perceptual OKLCH Editorial Themes (WCAG AA/AAA Contrast)
       Canonical 16:9 Stage (${stageW}x${stageH})
       ===================================================================== */
    :root,
    [data-theme="paper-light"] {
      --stage-w: ${stageW}px;
      --stage-h: ${stageH}px;
      --stage-scale: 1;
      --controls-h: 56px;
      --color-canvas: oklch(0.965 0.010 85);
      --color-surface: oklch(0.995 0.004 85);
      --color-surface-2: oklch(0.942 0.014 82);
      --color-text: oklch(0.205 0.015 65);
      --color-muted: oklch(0.43 0.016 65);
      --color-border: oklch(0.84 0.015 80);
      --color-accent: oklch(0.47 0.145 25);
      --color-accent-2: oklch(0.44 0.11 235);
      --color-accent-soft: oklch(0.93 0.035 25);
      --color-accent-2-soft: oklch(0.93 0.03 235);
      --color-warn: oklch(0.50 0.13 65);
      --color-ok: oklch(0.44 0.12 150);
      --shadow-card: 0 18px 48px oklch(0.2 0.02 65 / 0.09);
    }

    [data-theme="ink-dark"] {
      --color-canvas: oklch(0.14 0.015 260);
      --color-surface: oklch(0.195 0.017 260);
      --color-surface-2: oklch(0.255 0.02 260);
      --color-text: oklch(0.945 0.008 85);
      --color-muted: oklch(0.75 0.014 255);
      --color-border: oklch(0.35 0.02 260);
      --color-accent: oklch(0.74 0.14 35);
      --color-accent-2: oklch(0.74 0.115 225);
      --color-accent-soft: oklch(0.29 0.045 35);
      --color-accent-2-soft: oklch(0.28 0.04 225);
      --color-warn: oklch(0.78 0.13 80);
      --color-ok: oklch(0.74 0.12 155);
      --shadow-card: 0 20px 56px oklch(0.05 0.01 260 / 0.48);
    }

    [data-theme="high-contrast"] {
      --color-canvas: oklch(0.08 0 0);
      --color-surface: oklch(0.13 0 0);
      --color-surface-2: oklch(0.20 0 0);
      --color-text: oklch(0.99 0 0);
      --color-muted: oklch(0.86 0 0);
      --color-border: oklch(0.75 0 0);
      --color-accent: oklch(0.86 0.17 95);
      --color-accent-2: oklch(0.82 0.14 210);
      --color-accent-soft: oklch(0.25 0.05 95);
      --color-accent-2-soft: oklch(0.24 0.05 210);
      --color-warn: oklch(0.88 0.16 85);
      --color-ok: oklch(0.84 0.16 145);
      --shadow-card: none;
    }

    * { box-sizing: border-box; }

    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: var(--color-canvas);
      color: var(--color-text);
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      line-height: 1.45;
      -webkit-font-smoothing: antialiased;
    }

    body.chromeless {
      --controls-h: 0px;
    }
    body.chromeless .controls-bar {
      display: none !important;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    /* Progress Bar */
    .progress-track {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 5px;
      background: var(--color-surface-2);
      z-index: 40;
    }
    .progress-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, var(--color-accent), var(--color-accent-2));
      transition: width 220ms ease;
    }

    /* Fixed-Aspect 16:9 Deck Stage */
    #deck {
      position: fixed;
      inset: 0 0 var(--controls-h) 0;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      background: var(--color-canvas);
    }

    .stage-frame {
      position: relative;
      width: var(--stage-w);
      height: var(--stage-h);
      flex-shrink: 0;
      transform: scale(var(--stage-scale));
      transform-origin: center center;
    }

    .slide {
      width: 100%;
      height: 100%;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      box-shadow: var(--shadow-card);
      padding: 72px 104px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      outline: none;
      overflow: hidden;
      animation: slideIn 220ms ease-out;
    }
    .slide-inner {
      width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .slide[hidden] { display: none !important; }
    .slide:focus-visible {
      outline: 4px solid var(--color-accent);
      outline-offset: -4px;
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* Progressive Reveal Steps */
    [data-step] {
      transition: opacity 260ms ease, transform 260ms ease, box-shadow 260ms ease, background-color 260ms ease;
    }
    [data-step][data-reveal-state="hidden"] {
      opacity: 0;
      transform: translateY(16px);
      visibility: hidden;
      pointer-events: none;
    }
    [data-step][data-reveal-state="current"] {
      opacity: 1;
      transform: translateY(0);
      visibility: visible;
      box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-accent) 45%, transparent);
    }
    [data-step][data-reveal-state="visible"] {
      opacity: 0.92;
      transform: translateY(0);
      visibility: visible;
    }
    tr[data-step][data-reveal-state="current"] {
      box-shadow: none;
      background: var(--color-accent-soft);
    }
    .closing-line[data-step][data-reveal-state="current"] {
      box-shadow: none;
      text-decoration: underline;
      text-decoration-color: color-mix(in oklch, var(--color-accent) 45%, transparent);
      text-underline-offset: 8px;
    }

    @media (prefers-reduced-motion: reduce) {
      .slide { animation: none; }
      .progress-fill, [data-step] { transition: none; }
    }

    /* Typography (calibrated for 1920x1080) */
    .slide-eyebrow {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 14px;
      flex-wrap: wrap;
    }
    .kicker {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: 0.13em;
      text-transform: uppercase;
      color: var(--color-accent);
    }
    .slide-assertion {
      font-family: Georgia, "Iowan Old Style", "Palatino Linotype", serif;
      font-size: 50px;
      line-height: 1.18;
      margin: 0 0 14px;
      font-weight: 700;
      letter-spacing: -0.015em;
      max-width: 1680px;
    }
    .slide-subtitle {
      margin: 0 0 28px;
      font-size: 26px;
      color: var(--color-muted);
      max-width: 68ch;
    }

    /* Epistemic Badges */
    .epistemic-badge {
      display: inline-block;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      padding: 6px 16px;
      border-radius: 999px;
      border: 2px solid var(--color-border);
      background: var(--color-surface-2);
      color: var(--color-text);
    }
    .epistemic-fact, .epistemic-derived { border-color: var(--color-ok); color: var(--color-ok); }
    .epistemic-model, .epistemic-interpretation { border-color: var(--color-accent-2); color: var(--color-accent-2); }
    .epistemic-hypothesis, .epistemic-conjecture, .epistemic-contested { border-color: var(--color-warn); color: var(--color-warn); }

    /* Layout: Title */
    .layout-title {
      text-align: left;
      max-width: 1440px;
      margin: 0 auto;
    }
    .hero-title {
      font-family: Georgia, "Iowan Old Style", serif;
      font-size: 84px;
      line-height: 1.08;
      margin: 14px 0 22px;
      letter-spacing: -0.02em;
    }
    .hero-subtitle {
      font-size: 34px;
      color: var(--color-muted);
      margin: 0 0 42px;
      max-width: 56ch;
    }
    .central-question {
      background: var(--color-surface-2);
      border-left: 6px solid var(--color-accent);
      padding: 26px 34px;
      border-radius: 0 16px 16px 0;
      margin-bottom: 36px;
    }
    .cq-label {
      display: block;
      font-size: 18px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--color-accent);
      margin-bottom: 8px;
    }
    .central-question p { margin: 0; font-size: 28px; font-style: italic; }
    .title-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      font-size: 22px;
      color: var(--color-muted);
    }

    /* Layout: Assertion-Visual */
    .layout-assertion-visual.two-col {
      display: grid;
      grid-template-columns: minmax(0, 1.38fr) minmax(0, 1fr);
      gap: 44px;
      align-items: center;
      margin-top: 20px;
    }
    .visual-stage {
      margin: 0;
      background: var(--color-surface-2);
      border: 1px solid var(--color-border);
      border-radius: 20px;
      padding: 26px;
    }
    .visual-stage svg {
      display: block;
      width: 100%;
      height: auto;
      max-height: 540px;
    }
    .visual-stage figcaption {
      margin-top: 14px;
      font-size: 20px;
      color: var(--color-muted);
      text-align: center;
    }
    .support-points {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 22px;
    }
    .support-points li {
      background: var(--color-surface-2);
      border-left: 5px solid var(--color-accent-2);
      padding: 22px 26px;
      border-radius: 0 14px 14px 0;
      font-size: 24px;
      line-height: 1.42;
    }

    /* Layout: Contrast */
    .layout-contrast {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      margin-top: 20px;
    }
    .contrast-card {
      padding: 34px 38px;
      border-radius: 20px;
      border: 2px solid var(--color-border);
    }
    .contrast-left { background: var(--color-accent-soft); border-color: var(--color-accent); }
    .contrast-right { background: var(--color-accent-2-soft); border-color: var(--color-accent-2); }
    .contrast-badge {
      display: inline-block;
      font-size: 17px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 8px;
      color: var(--color-muted);
    }
    .contrast-card h3 { margin: 0 0 18px; font-size: 32px; }
    .contrast-card ul { margin: 0; padding-left: 28px; display: flex; flex-direction: column; gap: 14px; font-size: 24px; }
    .takeaway-bar {
      margin-top: 28px;
      padding: 22px 30px;
      background: var(--color-surface-2);
      border-left: 6px solid var(--color-accent);
      border-radius: 0 14px 14px 0;
      font-size: 25px;
      font-weight: 600;
    }

    /* Layout: Evidence Grid */
    .layout-evidence-grid {
      display: grid;
      gap: 26px;
      margin-top: 22px;
    }
    .layout-evidence-grid.cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .layout-evidence-grid.cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .layout-evidence-grid.cols-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .evidence-card {
      background: var(--color-surface-2);
      border: 1px solid var(--color-border);
      border-radius: 20px;
      padding: 30px 34px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .card-top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
    .card-stat {
      font-family: Georgia, serif;
      font-size: 40px;
      font-weight: 700;
      color: var(--color-accent);
      line-height: 1.1;
    }
    .evidence-card h3 { margin: 0; font-size: 28px; }
    .evidence-card p { margin: 0; font-size: 23px; color: var(--color-muted); line-height: 1.42; }

    /* Layout: Inoculation */
    .layout-inoculation {
      display: grid;
      grid-template-columns: 1fr 1.15fr;
      gap: 34px;
      margin-top: 22px;
    }
    .inoc-box {
      border-radius: 20px;
      padding: 34px 38px;
      border: 1px solid var(--color-border);
    }
    .inoc-objection { background: var(--color-surface-2); border-left: 6px solid var(--color-warn); }
    .inoc-response { background: var(--color-accent-2-soft); border-left: 6px solid var(--color-accent-2); }
    .inoc-label {
      font-size: 18px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--color-muted);
      margin-bottom: 16px;
    }
    .inoc-objection blockquote {
      margin: 0;
      font-family: Georgia, serif;
      font-size: 30px;
      font-style: italic;
      line-height: 1.4;
    }
    .inoc-source { margin-top: 18px; font-size: 21px; color: var(--color-muted); }
    .inoc-summary { margin: 0 0 18px; font-weight: 600; font-size: 26px; line-height: 1.38; }
    .inoc-response ul { margin: 0; padding-left: 28px; display: flex; flex-direction: column; gap: 12px; font-size: 23px; }

    /* Layout: Quote */
    .layout-quote {
      max-width: 1440px;
      margin: 0 auto;
      padding: 20px 0;
    }
    .big-quote {
      margin: 22px 0 28px;
      font-family: Georgia, "Iowan Old Style", serif;
      font-size: 56px;
      line-height: 1.26;
      font-style: italic;
      border-left: 8px solid var(--color-accent);
      padding-left: 36px;
    }
    .quote-attr { font-size: 26px; font-weight: 600; color: var(--color-accent); padding-left: 36px; }
    .quote-context { margin: 22px 0 0; padding-left: 36px; color: var(--color-muted); font-size: 25px; max-width: 64ch; }

    /* Layout: Limits */
    .table-wrap { overflow-x: auto; margin-top: 20px; }
    .limits-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 23px;
    }
    .limits-table th, .limits-table td {
      text-align: left;
      padding: 20px 24px;
      border-bottom: 1px solid var(--color-border);
      vertical-align: top;
    }
    .limits-table th {
      background: var(--color-surface-2);
      font-size: 18px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-muted);
    }
    .limits-list { margin: 20px 0 0; padding-left: 32px; display: flex; flex-direction: column; gap: 18px; font-size: 25px; }

    /* Layout: CTA */
    .cta-actions {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(420px, 1fr));
      gap: 26px;
      margin-top: 22px;
    }
    .cta-card {
      background: var(--color-surface-2);
      border: 1px solid var(--color-border);
      border-radius: 20px;
      padding: 28px 32px;
      display: flex;
      gap: 22px;
      align-items: flex-start;
    }
    .cta-num {
      flex: 0 0 48px;
      height: 48px;
      border-radius: 999px;
      background: var(--color-accent);
      color: var(--color-surface);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 24px;
    }
    .cta-card h3 { margin: 0 0 8px; font-size: 27px; }
    .cta-card p { margin: 0; font-size: 22px; color: var(--color-muted); line-height: 1.4; }
    .closing-line {
      margin: 34px 0 0;
      font-family: Georgia, serif;
      font-size: 32px;
      font-weight: 600;
      color: var(--color-accent);
    }
    .cta-links { margin-top: 22px; display: flex; flex-wrap: wrap; gap: 18px; font-size: 22px; }
    .cta-link {
      color: var(--color-accent-2);
      font-weight: 600;
      text-decoration: underline;
      text-underline-offset: 4px;
    }

    /* Controls Bar (unscaled viewport chrome) */
    .controls-bar {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      height: var(--controls-h);
      background: var(--color-surface);
      border-top: 1px solid var(--color-border);
      padding: 0 1.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      z-index: 30;
      font-size: 0.88rem;
    }
    .controls-group { display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap; }
    .ctrl-btn {
      background: var(--color-surface-2);
      color: var(--color-text);
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 0.38rem 0.72rem;
      font-size: 0.84rem;
      font-weight: 600;
      cursor: pointer;
    }
    .ctrl-btn:hover:not(:disabled) { border-color: var(--color-accent); }
    .ctrl-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .ctrl-btn:focus-visible { outline: 3px solid var(--color-accent); outline-offset: 2px; }
    .ctrl-btn[aria-pressed="true"] {
      background: var(--color-accent);
      color: var(--color-surface);
      border-color: var(--color-accent);
    }
    .slide-counter { font-variant-numeric: tabular-nums; color: var(--color-muted); font-weight: 600; }

    /* Presenter Notes Drawer */
    .presenter-notes {
      position: fixed;
      bottom: 4.1rem;
      left: 50%;
      transform: translateX(-50%);
      width: min(1040px, calc(100vw - 2rem));
      max-height: 30vh;
      overflow-y: auto;
      background: var(--color-surface);
      color: var(--color-text);
      border: 2px solid var(--color-accent);
      border-radius: 14px;
      padding: 0.9rem 1.25rem;
      box-shadow: var(--shadow-card);
      z-index: 35;
      font-size: 0.95rem;
    }
    .presenter-notes[hidden] { display: none !important; }
    .notes-meta { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.55rem; }
    .pill {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 0.15rem 0.5rem;
      border-radius: 999px;
      background: var(--color-surface-2);
      border: 1px solid var(--color-border);
    }
    .notes-steps {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .note-step {
      padding: 0.4rem 0.65rem;
      border-radius: 8px;
      line-height: 1.48;
      opacity: 0.72;
    }
    .note-step.active-note {
      background: var(--color-accent-soft);
      opacity: 1;
      font-weight: 500;
    }
    .note-step-tag {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--color-accent);
      margin-right: 0.35rem;
    }

    /* Slide Overview Modal */
    .overview-modal {
      position: fixed;
      inset: 0;
      background: oklch(0.1 0.01 260 / 0.82);
      z-index: 50;
      padding: 2rem;
      overflow-y: auto;
    }
    .overview-modal[hidden] { display: none !important; }
    .overview-inner {
      max-width: 1120px;
      margin: 0 auto;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: 16px;
      padding: 1.5rem;
    }
    .overview-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
    }
    .overview-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
      gap: 0.85rem;
    }
    .overview-card {
      text-align: left;
      background: var(--color-surface-2);
      color: var(--color-text);
      border: 1px solid var(--color-border);
      border-radius: 12px;
      padding: 0.85rem;
      cursor: pointer;
    }
    .overview-card:hover, .overview-card.active { border-color: var(--color-accent); border-width: 2px; }
    .ov-top { display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--color-muted); margin-bottom: 0.35rem; }
    .ov-title { font-weight: 600; font-size: 0.92rem; line-height: 1.3; }

    /* Print / PDF Export */
    @media print {
      @page { size: landscape; margin: 0.8cm; }
      html, body {
        overflow: visible !important;
        height: auto !important;
        width: auto !important;
        background: #ffffff !important;
        color: #111111 !important;
      }
      .progress-track, .controls-bar, .overview-modal, .sr-only { display: none !important; }
      #deck {
        position: static !important;
        display: block !important;
        overflow: visible !important;
      }
      .stage-frame {
        width: auto !important;
        height: auto !important;
        transform: none !important;
      }
      .slide {
        display: block !important;
        visibility: visible !important;
        width: auto !important;
        height: auto !important;
        border: 1px solid #cccccc !important;
        box-shadow: none !important;
        margin: 0 0 1cm 0 !important;
        padding: 1.2cm !important;
        break-after: page;
        page-break-after: always;
        break-inside: avoid;
      }
      [data-step] {
        opacity: 1 !important;
        visibility: visible !important;
        transform: none !important;
        box-shadow: none !important;
      }
      body.print-notes .presenter-notes {
        display: block !important;
        position: static !important;
        transform: none !important;
        width: auto !important;
        max-height: none !important;
        margin-top: 0.75rem !important;
        border: 1px solid #999999 !important;
        box-shadow: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="progress-track" aria-hidden="true">
    <div class="progress-fill" id="progress-fill"></div>
  </div>

  <header class="sr-only">
    <h1>${esc(sb.title)}</h1>
    <p>Persuasive presentation (${slides.length} slides, ~${totalMin} min, ${stageW}x${stageH} stage). ArrowRight/Space advances one bullet or slide, ArrowLeft retreats, PageDown/PageUp jumps slides, R reveals all bullets, N toggles notes, O opens overview, T cycles themes.</p>
  </header>

  <div id="live-announcer" class="sr-only" aria-live="polite" aria-atomic="true"></div>

  <main
    id="deck"
    aria-label="${esc(sb.title)} slide deck"
    data-current-slide="1"
    data-total-slides="${slides.length}"
    data-current-step="0"
    data-total-steps="0"
    data-stage-width="${stageW}"
    data-stage-height="${stageH}"
  >
    <div class="stage-frame" id="stage-frame">
      ${slidesHtml}
    </div>
  </main>

  <nav class="controls-bar" aria-label="Presentation controls">
    <div class="controls-group">
      <button class="ctrl-btn" id="prev-slide-btn" type="button" title="Jump to previous slide (PageUp / Shift+Left)">⏮</button>
      <button class="ctrl-btn" id="prev-btn" type="button" aria-label="Previous step or slide" title="Previous step or slide (ArrowLeft)">← Prev</button>
      <span class="slide-counter" id="slide-counter">1 / ${slides.length}</span>
      <button class="ctrl-btn" id="next-btn" type="button" aria-label="Next step or slide" title="Next step or slide (ArrowRight / Space)">Next →</button>
      <button class="ctrl-btn" id="next-slide-btn" type="button" title="Jump to next slide (PageDown / Shift+Right)">⏭</button>
    </div>
    <div class="controls-group">
      <button class="ctrl-btn" id="reveal-btn" type="button" title="Reveal all bullets on slide (R)">Reveal (R)</button>
      <button class="ctrl-btn" id="notes-btn" type="button" aria-pressed="false" title="Toggle presenter notes (N)">Notes (N)</button>
      <button class="ctrl-btn" id="overview-btn" type="button" aria-pressed="false" title="Slide overview (O)">Overview (O)</button>
      <button class="ctrl-btn" id="theme-btn" type="button" title="Cycle theme (T)">Theme (T)</button>
      <button class="ctrl-btn" id="print-btn" type="button" title="Print / Save PDF">PDF</button>
    </div>
  </nav>

  <div class="overview-modal" id="overview-modal" role="dialog" aria-modal="true" aria-label="Slide overview" hidden>
    <div class="overview-inner">
      <div class="overview-head">
        <strong>Slide Overview — ${esc(sb.title)} (~${totalMin} min)</strong>
        <button class="ctrl-btn" id="close-overview-btn" type="button">Close (Esc)</button>
      </div>
      <div class="overview-grid">
        ${overviewItems}
      </div>
    </div>
  </div>

  <script>
    (() => {
      const STAGE_W = ${stageW};
      const STAGE_H = ${stageH};
      const THEMES = ['paper-light', 'ink-dark', 'high-contrast'];
      const THEME_KEY = 'cognotik:theme';
      const deck = document.getElementById('deck');
      const slides = Array.from(document.querySelectorAll('.slide'));
      const progressFill = document.getElementById('progress-fill');
      const counter = document.getElementById('slide-counter');
      const announcer = document.getElementById('live-announcer');
      const prevBtn = document.getElementById('prev-btn');
      const nextBtn = document.getElementById('next-btn');
      const prevSlideBtn = document.getElementById('prev-slide-btn');
      const nextSlideBtn = document.getElementById('next-slide-btn');
      const revealBtn = document.getElementById('reveal-btn');
      const notesBtn = document.getElementById('notes-btn');
      const overviewBtn = document.getElementById('overview-btn');
      const overviewModal = document.getElementById('overview-modal');
      const closeOverviewBtn = document.getElementById('close-overview-btn');
      const themeBtn = document.getElementById('theme-btn');
      const printBtn = document.getElementById('print-btn');

      const params = new URLSearchParams(window.location.search);
      const revealAllDefault = params.get('reveal') === 'all';
      if (params.get('print-notes') === '1') {
        document.body.classList.add('print-notes');
      }
      if (params.get('chromeless') === '1') {
        document.body.classList.add('chromeless');
      }

      const savedTheme = params.get('theme') || (() => {
        try { return localStorage.getItem(THEME_KEY); } catch { return null; }
      })();
      if (savedTheme && THEMES.includes(savedTheme)) {
        document.documentElement.setAttribute('data-theme', savedTheme);
      }

      let current = 0;
      let currentStep = 0;
      let notesOpen = false;
      let touchStartX = null;

      function fitStage() {
        const controlsH = document.body.classList.contains('chromeless') ? 0 : 56;
        const availW = Math.max(320, window.innerWidth);
        const availH = Math.max(180, window.innerHeight - controlsH);
        const scale = Math.min(availW / STAGE_W, availH / STAGE_H);
        document.documentElement.style.setProperty('--stage-scale', scale.toFixed(5));
      }
      fitStage();
      window.addEventListener('resize', fitStage);

      function getTotalSteps(slideIndex) {
        return Number(slides[slideIndex]?.dataset.totalSteps) || 0;
      }

      function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        try { localStorage.setItem(THEME_KEY, theme); } catch {}
        themeBtn.textContent = 'Theme: ' + theme.split('-')[0];
      }

      function cycleTheme() {
        const cur = document.documentElement.getAttribute('data-theme') || THEMES[0];
        const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
        applyTheme(next);
      }

      function syncNotesVisibility() {
        slides.forEach((s, i) => {
          const note = s.querySelector('.presenter-notes');
          if (!note) return;
          if (notesOpen && i === current) {
            note.removeAttribute('hidden');
            note.querySelectorAll('[data-note-step]').forEach((li) => {
              const stepIdx = Number(li.getAttribute('data-note-step'));
              li.classList.toggle('active-note', stepIdx === currentStep);
            });
          } else {
            note.setAttribute('hidden', 'true');
          }
        });
        notesBtn.setAttribute('aria-pressed', String(notesOpen));
      }

      function syncRevealState(slideEl, step) {
        const items = slideEl.querySelectorAll('[data-step]');
        items.forEach((el) => {
          const n = Number(el.getAttribute('data-step'));
          if (n <= step) {
            el.setAttribute('data-reveal-state', n === step ? 'current' : 'visible');
            el.removeAttribute('aria-hidden');
          } else {
            el.setAttribute('data-reveal-state', 'hidden');
            el.setAttribute('aria-hidden', 'true');
          }
        });
        slideEl.dataset.currentStep = String(step);
      }

      function goTo(index, stepArg = 0, { focus = true, pushHash = true } = {}) {
        const target = Math.max(0, Math.min(slides.length - 1, index));
        const totalSteps = getTotalSteps(target);
        const resolvedStep =
          stepArg === 'end' || revealAllDefault
            ? totalSteps
            : Math.max(0, Math.min(totalSteps, Number(stepArg) || 0));

        current = target;
        currentStep = resolvedStep;

        slides.forEach((s, i) => {
          if (i === current) {
            s.removeAttribute('hidden');
            syncRevealState(s, currentStep);
          } else {
            s.setAttribute('hidden', 'true');
          }
        });

        deck.dataset.currentSlide = String(current + 1);
        deck.dataset.currentStep = String(currentStep);
        deck.dataset.totalSteps = String(totalSteps);

        counter.textContent =
          totalSteps > 0
            ? (current + 1) + ' / ' + slides.length + ' · Step ' + currentStep + '/' + totalSteps
            : (current + 1) + ' / ' + slides.length;

        const slideFrac = totalSteps > 0 ? currentStep / (totalSteps + 1) : 0;
        const pct = ((current + slideFrac + (1 / (totalSteps + 1))) / slides.length) * 100;
        progressFill.style.width = Math.min(100, pct).toFixed(2) + '%';

        prevBtn.disabled = current === 0 && currentStep === 0;
        nextBtn.disabled = current === slides.length - 1 && currentStep === totalSteps;
        prevSlideBtn.disabled = current === 0;
        nextSlideBtn.disabled = current === slides.length - 1;
        revealBtn.disabled = totalSteps === 0 || currentStep === totalSteps;

        syncNotesVisibility();

        document.querySelectorAll('.overview-card').forEach((card, i) => {
          card.classList.toggle('active', i === current);
        });

        const baseLabel = slides[current].getAttribute('aria-label') || ('Slide ' + (current + 1));
        announcer.textContent =
          totalSteps > 0 ? baseLabel + ' (Step ' + currentStep + ' of ' + totalSteps + ')' : baseLabel;

        if (pushHash) {
          const hash =
            currentStep > 0
              ? '#slide-' + (current + 1) + '.' + currentStep
              : '#slide-' + (current + 1);
          history.replaceState(null, '', hash);
        }
        if (focus) {
          slides[current].focus({ preventScroll: true });
        }
      }

      function advance(opts) {
        const totalSteps = getTotalSteps(current);
        if (currentStep < totalSteps) {
          goTo(current, currentStep + 1, opts);
        } else if (current < slides.length - 1) {
          goTo(current + 1, 0, opts);
        }
      }

      function retreat(opts) {
        if (currentStep > 0) {
          goTo(current, currentStep - 1, opts);
        } else if (current > 0) {
          goTo(current - 1, 'end', opts);
        }
      }

      function nextSlide(opts) {
        if (current < slides.length - 1) goTo(current + 1, 0, opts);
      }

      function prevSlide(opts) {
        if (current > 0) goTo(current - 1, 0, opts);
      }

      function revealAll(opts) {
        goTo(current, getTotalSteps(current), opts);
      }

      function getState() {
        return {
          slideIndex: current,
          slideNumber: current + 1,
          totalSlides: slides.length,
          slideId: slides[current]?.dataset.slideId || '',
          currentStep,
          totalSteps: getTotalSteps(current),
          stageWidth: STAGE_W,
          stageHeight: STAGE_H,
        };
      }

      window.__presentation = {
        getState,
        advance: () => advance({ focus: false }),
        retreat: () => retreat({ focus: false }),
        nextSlide: () => nextSlide({ focus: false }),
        prevSlide: () => prevSlide({ focus: false }),
        revealAll: () => revealAll({ focus: false }),
        goTo: (slideIdx, stepIdx = 0) => goTo(slideIdx, stepIdx, { focus: false }),
      };

      function setOverview(open) {
        if (open) {
          overviewModal.removeAttribute('hidden');
          overviewBtn.setAttribute('aria-pressed', 'true');
          closeOverviewBtn.focus();
        } else {
          overviewModal.setAttribute('hidden', 'true');
          overviewBtn.setAttribute('aria-pressed', 'false');
          slides[current].focus({ preventScroll: true });
        }
      }

      prevBtn.addEventListener('click', () => retreat());
      nextBtn.addEventListener('click', () => advance());
      prevSlideBtn.addEventListener('click', () => prevSlide());
      nextSlideBtn.addEventListener('click', () => nextSlide());
      revealBtn.addEventListener('click', () => revealAll());
      notesBtn.addEventListener('click', () => {
        notesOpen = !notesOpen;
        syncNotesVisibility();
      });
      overviewBtn.addEventListener('click', () => setOverview(overviewModal.hasAttribute('hidden')));
      closeOverviewBtn.addEventListener('click', () => setOverview(false));
      themeBtn.addEventListener('click', cycleTheme);
      printBtn.addEventListener('click', () => window.print());

      overviewModal.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-jump]');
        if (btn) {
          const idx = Number(btn.getAttribute('data-jump'));
          setOverview(false);
          goTo(idx, 0);
        } else if (e.target === overviewModal) {
          setOverview(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
        const overviewOpen = !overviewModal.hasAttribute('hidden');
        if (e.key === 'Escape') {
          if (overviewOpen) setOverview(false);
          else if (notesOpen) { notesOpen = false; syncNotesVisibility(); }
          return;
        }
        if (overviewOpen) return;

        if ((e.key === 'ArrowRight' && e.shiftKey) || e.key === 'PageDown') {
          e.preventDefault();
          nextSlide();
        } else if ((e.key === 'ArrowLeft' && e.shiftKey) || e.key === 'PageUp') {
          e.preventDefault();
          prevSlide();
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
          e.preventDefault();
          advance();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'Backspace') {
          e.preventDefault();
          retreat();
        } else if (e.key === 'Home') {
          e.preventDefault();
          goTo(0, 0);
        } else if (e.key === 'End') {
          e.preventDefault();
          goTo(slides.length - 1, 0);
        } else if (e.key.toLowerCase() === 'r') {
          revealAll();
        } else if (e.key.toLowerCase() === 'n') {
          notesOpen = !notesOpen;
          syncNotesVisibility();
        } else if (e.key.toLowerCase() === 'o') {
          setOverview(true);
        } else if (e.key.toLowerCase() === 't') {
          cycleTheme();
        } else if (e.key.toLowerCase() === 'f') {
          if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
          else document.exitFullscreen?.();
        }
      });

      document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0]?.clientX ?? null;
      }, { passive: true });
      document.addEventListener('touchend', (e) => {
        if (touchStartX === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 55) {
          if (dx < 0) advance({ focus: false });
          else retreat({ focus: false });
        }
      }, { passive: true });

      function parseHash() {
        const m = window.location.hash.match(/^#slide-(\d+)(?:\.(\d+))?$/);
        if (!m) return null;
        return { index: Number(m[1]) - 1, step: m[2] ? Number(m[2]) : 0 };
      }

      window.addEventListener('hashchange', () => {
        const parsed = parseHash();
        if (parsed) goTo(parsed.index, parsed.step, { pushHash: false });
      });

      const init = parseHash();
      goTo(init ? init.index : 0, init ? init.step : 0, { focus: false, pushHash: false });
    })();
  </script>
</body>
</html>
`;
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
  if (!fs.existsSync(sbPath)) {
    console.error(`Error: Storyboard not found: ${sbPath}`);
    process.exit(1);
  }

  const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
  const outPath = path.resolve(opts.out || path.join(path.dirname(sbPath), 'presentation.html'));
  const narrationOutPath = path.resolve(
    opts.narrationOut || path.join(path.dirname(outPath), 'narration.json')
  );
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.mkdirSync(path.dirname(narrationOutPath), { recursive: true });

  const deckProgressive = sb.progressiveReveal !== false;
  const slidePlans = (sb.slides || []).map((s) => {
    const stepPlan = getSlideStepPlan(s, deckProgressive);
    const narrationSteps = buildSlideNarrationSteps(s, stepPlan);
    return { stepPlan, narrationSteps };
  });

  const narrationData = buildNarrationData(sb, slidePlans);
  const html = buildHtml(sb, slidePlans, narrationData);

  fs.writeFileSync(outPath, html, 'utf8');
  fs.writeFileSync(narrationOutPath, `${JSON.stringify(narrationData, null, 2)}\n`, 'utf8');

  console.log(
    JSON.stringify(
      {
        status: 'built',
        storyboard: sbPath,
        outputPath: outPath,
        narrationPath: narrationOutPath,
        viewport: narrationData.viewport,
        progressiveReveal: narrationData.progressiveReveal,
        slideCount: narrationData.slides.length,
        totalSteps: narrationData.slides.reduce((acc, s) => acc + s.totalSteps, 0),
        totalWordCount: narrationData.totalWordCount,
        estimatedSpeechSec: Math.round((narrationData.totalWordCount / 145) * 60),
        bytes: Buffer.byteLength(html, 'utf8'),
      },
      null,
      2
    )
  );
}

main();
