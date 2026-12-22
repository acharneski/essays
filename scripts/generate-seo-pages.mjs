#!/usr/bin/env node
/**
 * scripts/generate-seo-pages.mjs
 *
 * Generates static, SEO-optimized, pre-rendered HTML pages from manifest.json
 * and each essay's essay.json + essay.md:
 *   - articles/<slug>/index.html  (full static essay reader, dossier, TOC,
 *                                  related links, Open Graph, Twitter Card,
 *                                  and JSON-LD Article + BreadcrumbList + VideoObject)
 *   - articles/index.html         (static HTML Essay Archive & Domain Hub with
 *                                  CollectionPage + ItemList JSON-LD)
 *
 * Zero runtime npm dependencies (Node core + scripts/lib/markdown.mjs).
 *
 * Usage:
 *   node scripts/generate-seo-pages.mjs [--base https://essays.cognotik.com]
 */

import { createRequire } from 'node:module';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { escapeHtml, renderMarkdown } from './lib/markdown.mjs';

const require = createRequire(import.meta.url);
const { canonicalSlug, mapLocalPathToPublicKey, publicKeyToUrlPath } = require('./url-routes.cjs');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const baseArgIdx = process.argv.indexOf('--base');
const BASE_URL = (
  baseArgIdx !== -1 && process.argv[baseArgIdx + 1]
    ? process.argv[baseArgIdx + 1]
    : 'https://essays.cognotik.com'
).replace(/\/+$/, '');

const SITE_NAME = 'Cognotik Essays';
const DEFAULT_AUTHOR = 'SimiaCryptus';
const OG_IMAGE_URL = `${BASE_URL}/og-image.png`;

const THEME_BOOT_SCRIPT = `<script>
      (() => {
        try {
          const choice = localStorage.getItem('cognotik:theme') || 'auto';
          const root = document.documentElement;
          const lightSet = new Set(['light', 'warm', 'sakura', 'oceanic', 'solarized', 'lavender']);
          if (choice && choice !== 'auto' && choice !== 'system') {
            root.setAttribute('data-theme', choice);
            root.dataset.themeScheme = lightSet.has(choice) ? 'light' : 'dark';
          } else {
            const dark = !window.matchMedia || matchMedia('(prefers-color-scheme: dark)').matches;
            root.dataset.themeScheme = dark ? 'dark' : 'light';
          }
          root.dataset.themeChoice = choice;
          root.dataset.md2Theme = root.dataset.themeScheme;
        } catch (_) {}
      })();
    </script>`;

function formatPageTitle(rawTitle, maxLen = 60) {
  const clean = String(rawTitle || '')
    .replace(/\s+/g, ' ')
    .trim();
  const full = `${clean} — ${SITE_NAME}`;
  if (full.length <= maxLen) return full;

  const shortSuffix = `${clean} · Essays`;
  if (shortSuffix.length <= maxLen) return shortSuffix;

  if (clean.length <= maxLen) return clean;

  // If the title has a subtitle separated by ':' or '—', prefer the main title
  const sepMatch = clean.match(/^(.{18,}?)(?:\s*:\s+|\s+—\s+|\s+-\s+)/);
  if (sepMatch) {
    const base = sepMatch[1].trim();
    if (`${base} — ${SITE_NAME}`.length <= maxLen) return `${base} — ${SITE_NAME}`;
    if (`${base} · Essays`.length <= maxLen) return `${base} · Essays`;
    if (base.length <= maxLen) return base;
  }

  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 24 ? sliced.slice(0, lastSpace) : sliced).replace(/[,;:\-\s]+$/, '') + '…';
}

function formatCompanionTitle(rawTitle, facetLabel, facetShort, maxLen = 60) {
  const clean = String(rawTitle || '')
    .replace(/\s+/g, ' ')
    .trim();
  const candidates = [
    `${clean} — ${facetLabel}`,
    `${clean} · ${facetShort}`,
  ];
  for (const c of candidates) {
    if (c.length <= maxLen) return c;
  }

  // If the title has a subtitle separated by ':' or '—', prefer the main title
  const sepMatch = clean.match(/^(.{12,}?)(?:\s*:\s+|\s+—\s+|\s+-\s+)/);
  if (sepMatch) {
    const base = sepMatch[1].trim();
    if (`${base} — ${facetLabel}`.length <= maxLen) return `${base} — ${facetLabel}`;
    if (`${base} · ${facetShort}`.length <= maxLen) return `${base} · ${facetShort}`;
  }

  const suffix = ` · ${facetShort}`;
  const budget = Math.max(16, maxLen - suffix.length - 1);
  const sliced = clean.slice(0, budget);
  const lastSpace = sliced.lastIndexOf(' ');
  const prefix = (lastSpace > 12 ? sliced.slice(0, lastSpace) : sliced).replace(/[,;:\-\s]+$/, '');
  return `${prefix}…${suffix}`;
}

function decodeBasicEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function trimDescription(text, maxLen = 158) {
  const clean = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).replace(/[,;:\-\s]+$/, '') + '…';
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function articleSchemaType(entry) {
  if (entry.type === 'fiction') return 'ShortStory';
  if (entry.type === 'technical') return 'ScholarlyArticle';
  return 'Article';
}

function formatAuthors(rawEssay) {
  const list = Array.isArray(rawEssay?.authors) ? rawEssay.authors : [];
  if (list.length === 0) {
    return {
      metaName: DEFAULT_AUTHOR,
      ldAuthors: [{ '@type': 'Organization', name: DEFAULT_AUTHOR, url: BASE_URL + '/' }],
    };
  }
  const names = list.map((a) => a?.name).filter(Boolean);
  return {
    metaName: names.length ? names.join(', ') : DEFAULT_AUTHOR,
    ldAuthors: names.map((name) => ({
      '@type': /model|ai|assistant|bot/i.test(name) ? 'Thing' : 'Person',
      name,
    })),
  };
}

function buildFooterHtml(rootPrefix) {
  return `<footer class="site-footer">
      <div class="site-footer-inner">
        <nav class="cognotik-ring-footer" aria-label="Cognotik Web Ring">
          <a class="cognotik-ring-footer-nav" href="https://tools.cognotik.com/" title="Previous: Cognotik Tools">← Tools</a>
          <span class="cognotik-ring-footer-label" aria-hidden="true">◎ Cognotik Ring</span>
          <span class="cognotik-ring-footer-nodes">
            <a class="cognotik-ring-footer-link" href="https://games.cognotik.com/"><span aria-hidden="true">⚄</span> Games</a>
            <a class="cognotik-ring-footer-link" href="https://math.cognotik.com/"><span aria-hidden="true">∑</span> Math</a>
            <a class="cognotik-ring-footer-link" href="https://tools.cognotik.com/"><span aria-hidden="true">⬡</span> Tools</a>
            <a class="cognotik-ring-footer-link is-current" href="https://essays.cognotik.com/" aria-current="page"><span aria-hidden="true">§</span> Essays</a>
          </span>
          <a class="cognotik-ring-footer-nav" href="https://games.cognotik.com/" title="Next: Cognotik Games">Games →</a>
        </nav>
        <div>
          <strong>${escapeHtml(SITE_NAME)}</strong> · Systems, Incentives, and the Things We Build
        </div>
        <nav class="site-footer-links" aria-label="Site and sister sites">
          <a href="${rootPrefix}">3D Library</a>
          <a href="/archive/">All Essays</a>
          <a href="${rootPrefix}feed.xml">RSS Feed</a>
          <a href="https://games.cognotik.com/" target="_blank" rel="noopener">Games ↗</a>
          <a href="https://math.cognotik.com/" target="_blank" rel="noopener">Math ↗</a>
          <a href="https://tools.cognotik.com/" target="_blank" rel="noopener">Tools ↗</a>
          <a href="https://github.com/acharneski/essays" target="_blank" rel="noopener">GitHub ↗</a>
        </nav>
      </div>
    </footer>`;
}

function buildHeadHtml({
  title,
  description,
  canonical,
  rootPrefix,
  ogType = 'article',
  keywords = [],
  author = DEFAULT_AUTHOR,
  publishedTime = null,
  modifiedTime = null,
  section = null,
  tags = [],
  jsonLd = null,
  includeMath = false,
}) {
  const kwStr = [...new Set(keywords.filter(Boolean))].slice(0, 18).join(', ');
  const articleMeta =
    ogType === 'article'
      ? [
          publishedTime
            ? `    <meta property="article:published_time" content="${escapeHtml(publishedTime)}" />`
            : '',
          modifiedTime
            ? `    <meta property="article:modified_time" content="${escapeHtml(modifiedTime)}" />`
            : '',
          section ? `    <meta property="article:section" content="${escapeHtml(section)}" />` : '',
          ...tags
            .slice(0, 8)
            .map((t) => `    <meta property="article:tag" content="${escapeHtml(t)}" />`),
        ]
          .filter(Boolean)
          .join('\n')
      : '';

  const mathAssets = includeMath
    ? `
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" crossorigin="anonymous" />
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js" crossorigin="anonymous"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" crossorigin="anonymous" onload="if(window.renderMathInElement){renderMathInElement(document.getElementById('essay-body'),{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});}"></script>`
    : '';

  return `<meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta name="markdown2-permissions" content="allow-origins self; log-level warn" />
    <meta name="author" content="${escapeHtml(author)}" />
    ${kwStr ? `<meta name="keywords" content="${escapeHtml(kwStr)}" />` : ''}
    <meta name="description" content="${escapeHtml(description)}" />
    <title>${escapeHtml(title)}</title>
    <link rel="canonical" href="${escapeHtml(canonical)}" />
    <link rel="alternate" type="application/rss+xml" title="${escapeHtml(SITE_NAME)} RSS Feed" href="${escapeHtml(BASE_URL)}/feed.xml" />
    <meta name="theme-color" content="#0b1020" />
    <meta name="color-scheme" content="dark light" />
    <link rel="icon" type="image/svg+xml" href="${rootPrefix}favicon.svg" />
    <link rel="icon" type="image/png" sizes="32x32" href="${rootPrefix}favicon-32.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="${rootPrefix}icons/apple-touch-icon.png" />
    <link rel="manifest" href="${rootPrefix}site.webmanifest" />
    <meta property="og:type" content="${escapeHtml(ogType)}" />
    <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(canonical)}" />
    <meta property="og:image" content="${escapeHtml(OG_IMAGE_URL)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeHtml(title)}" />
    <meta property="og:locale" content="en_US" />
${articleMeta ? articleMeta + '\n' : ''}    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(OG_IMAGE_URL)}" />
    <meta name="twitter:image:alt" content="${escapeHtml(title)}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="preconnect" href="https://md2.cognotik.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;0,9..144,800;1,9..144,400&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
    ${THEME_BOOT_SCRIPT}
    <link rel="stylesheet" href="${rootPrefix}css/themes.css" />
    <link rel="stylesheet" href="${rootPrefix}css/essay-page.css" />
    <link rel="stylesheet" href="${rootPrefix}css/cognotik-ring.css" />${mathAssets}
    ${jsonLd ? `<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>` : ''}`;
}

function buildDossierHtml(rawEssay) {
  const cards = [];

  if (rawEssay?.central_question) {
    cards.push(`<div class="dossier-card">
          <h3>Central Question</h3>
          <p>${escapeHtml(rawEssay.central_question)}</p>
        </div>`);
  }

  if (rawEssay?.thesis?.statement) {
    const status = rawEssay.thesis.epistemic_status
      ? ` <span class="meta-chip">[${escapeHtml(rawEssay.thesis.epistemic_status)}]</span>`
      : '';
    cards.push(`<div class="dossier-card">
          <h3>Thesis${status}</h3>
          <p>${escapeHtml(rawEssay.thesis.statement)}</p>
        </div>`);
  }

  if (Array.isArray(rawEssay?.points) && rawEssay.points.length > 0) {
    const items = rawEssay.points
      .slice(0, 8)
      .map((p) => `<li>${escapeHtml(p.statement || '')}</li>`)
      .join('\n            ');
    cards.push(`<div class="dossier-card">
          <h3>Key Arguments (${rawEssay.points.length})</h3>
          <ul>
            ${items}
          </ul>
        </div>`);
  }

  if (Array.isArray(rawEssay?.counterpoints) && rawEssay.counterpoints.length > 0) {
    const items = rawEssay.counterpoints
      .slice(0, 6)
      .map((c) => `<li>${escapeHtml(c.statement || c.objection || '')}</li>`)
      .join('\n            ');
    cards.push(`<div class="dossier-card">
          <h3>Counterpoints &amp; Limits (${rawEssay.counterpoints.length})</h3>
          <ul>
            ${items}
          </ul>
        </div>`);
  }

  if (Array.isArray(rawEssay?.falsifiers) && rawEssay.falsifiers.length > 0) {
    const items = rawEssay.falsifiers
      .slice(0, 6)
      .map((f) => `<li>${escapeHtml(typeof f === 'string' ? f : f.condition || f.statement || '')}</li>`)
      .join('\n            ');
    cards.push(`<div class="dossier-card">
          <h3>What Would Falsify This (${rawEssay.falsifiers.length})</h3>
          <ul>
            ${items}
          </ul>
        </div>`);
  }

  if (cards.length === 0) return '';

  return `<section class="essay-dossier-section" aria-labelledby="dossier-heading">
        <h2 id="dossier-heading">Structured Essay Dossier</h2>
        <div class="dossier-grid">
          ${cards.join('\n          ')}
        </div>
      </section>`;
}

const DEFAULT_FACET_TYPES = [
  { id: 'argumentAnalysis', label: 'Argument Analysis', shortLabel: 'Claims', icon: '⚖' },
  { id: 'presentation', label: 'Interactive Presentation', shortLabel: 'Slides', icon: '◫' },
  { id: 'video', label: 'Narrated Video', shortLabel: 'Video', icon: '▶' },
  { id: 'quiz', label: 'Interactive Quiz', shortLabel: 'Quiz', icon: '✓' },
  { id: 'multiperspective', label: 'Multiperspective Analysis', shortLabel: 'Perspectives', icon: '◈' },
  { id: 'gameTheory', label: 'Game Theory Analysis', shortLabel: 'Game Theory', icon: '♟' },
  { id: 'deepResearch', label: 'Deep Research', shortLabel: 'Research', icon: '⌕' },
  { id: 'steelmanDebate', label: 'Steelman Debate', shortLabel: 'Debate', icon: '⚔' },
  { id: 'causalSystems', label: 'Causal Systems', shortLabel: 'Systems', icon: '⟲' },
  { id: 'intellectualLineage', label: 'Intellectual Lineage', shortLabel: 'Lineage', icon: '⌘' },
  { id: 'interactiveLab', label: 'Interactive Lab', shortLabel: 'Lab', icon: '⚗' },
  { id: 'conceptMap', label: 'Concept & Argument Map', shortLabel: 'Concept Map', icon: '⊞' },
  { id: 'richReport', label: 'Rich Markdown2 Report', shortLabel: 'Report', icon: '▤' },
];

function buildCompanionHtml(entry, rootPrefix, facetTypes = DEFAULT_FACET_TYPES) {
  const facets = entry.facets || {};
  const presHref = entry.presentation ? `${rootPrefix}${entry.presentation}` : null;
  const videoHref = entry.video ? `${rootPrefix}${entry.video}` : null;
  const extraFacets = facetTypes
    .filter((ft) => ft.id !== 'presentation' && ft.id !== 'video' && facets[ft.id])
    .map((ft) => ({ meta: ft, data: facets[ft.id] }));

  if (!presHref && !videoHref && extraFacets.length === 0) return '';

  let eyebrow = 'Companion Analyses &amp; Facets';
  let copy = '<strong>Companion modules available.</strong> Explore structured analyses, interactive tools, or media alongside this essay.';

  if (extraFacets.length === 0) {
    eyebrow =
      presHref && videoHref
        ? 'Interactive Presentation &amp; Narrated Video'
        : presHref
          ? 'Interactive Presentation'
          : 'Narrated Essay Video';
    copy =
      presHref && videoHref
        ? '<strong>Slide deck &amp; video available.</strong> Explore the interactive presentation or watch the narrated video alongside this essay.'
        : presHref
          ? '<strong>Companion slide deck available.</strong> View the structured visual presentation for this essay.'
          : '<strong>Video edition available.</strong> Watch the narrated video walkthrough of this essay.';
  } else if (!presHref && !videoHref) {
    eyebrow =
      extraFacets.length === 1
        ? escapeHtml(extraFacets[0].meta.label)
        : 'Companion Analyses &amp; Facets';
    const names = extraFacets.map((f) => escapeHtml(f.meta.label)).join(' · ');
    copy = `<strong>${names}.</strong> Open the interactive companion module for this essay.`;
  }

  const extraButtons = extraFacets
    .map(({ meta, data }) => {
      const href =
        data.format === 'markdown'
          ? `${rootPrefix}viewer.html?file=${encodeURIComponent(data.href)}`
          : `${rootPrefix}${data.href}`;
      let suffix = '';
      if (data.summary?.claims) suffix = ` (${data.summary.claims})`;
      else if (data.summary?.questions) suffix = ` (${data.summary.questions}q)`;
      else if (data.summary?.perspectives) suffix = ` (${data.summary.perspectives})`;
      else if (data.summary?.modules) suffix = ` (${data.summary.modules})`;
      else if (data.summary?.rounds) suffix = ` (${data.summary.rounds}r)`;
      else if (data.summary?.loops) suffix = ` (${data.summary.loops} loops)`;
      else if (data.summary?.precursors) suffix = ` (${data.summary.precursors})`;
      return `<a class="companion-btn-secondary" href="${escapeHtml(href)}">${escapeHtml(meta.icon)} ${escapeHtml(meta.label)}${escapeHtml(suffix)} ↗</a>`;
    })
    .join('\n            ');

  return `<section class="companion-card" aria-label="Companion analyses and media">
        <div class="companion-row">
          <div>
            <div class="companion-eyebrow">${eyebrow}</div>
            <div class="companion-copy">${copy}</div>
          </div>
          <div class="companion-actions">
            ${presHref ? `<a class="companion-btn-primary" href="${escapeHtml(presHref)}">◫ Open Presentation ↗</a>` : ''}
            ${videoHref ? `<a class="companion-btn-secondary" href="${escapeHtml(videoHref)}" target="_blank" rel="noopener">▶ Open MP4 ↗</a>` : ''}
            ${extraButtons}
          </div>
        </div>
        ${
          videoHref
            ? `<video class="companion-video-player" controls playsinline preload="metadata" src="${escapeHtml(videoHref)}"></video>`
            : ''
        }
      </section>`;
}

function buildTocHtml(headings) {
  const top = headings.filter((h) => h.level === 2);
  const list = top.length >= 3 ? top : headings;
  if (list.length < 3) return '';

  const items = list
    .map((h) => `<li><a href="#${escapeHtml(h.id)}">${escapeHtml(h.text)}</a></li>`)
    .join('\n          ');

  return `<details class="essay-toc">
        <summary>Table of Contents (${list.length} sections)</summary>
        <nav aria-label="Table of contents">
          <ol>
            ${items}
          </ol>
        </nav>
      </details>`;
}

function buildRelatedHtml(entry, entryBySlug) {
  const related = (entry.related || [])
    .map((slug) => entryBySlug.get(slug))
    .filter(Boolean);
  if (related.length === 0) return '';

  const cards = related
    .map(
      (r) => `<a class="related-card" href="../${encodeURIComponent(r.slug)}/">
          <span class="related-card-title">${escapeHtml(r.title)}</span>
          <span class="related-card-meta">${r.reading_minutes || 10} min read · ${(r.word_count || 0).toLocaleString()} words</span>
          <span class="related-card-summary">${escapeHtml(trimDescription(r.one_line_summary || r.abstract, 130))}</span>
        </a>`
    )
    .join('\n        ');

  return `<section class="related-section" aria-labelledby="related-heading">
        <h2 id="related-heading">Cross-Referenced Essays</h2>
        <div class="related-grid">
          ${cards}
        </div>
      </section>`;
}

function buildPagerHtml(prevEntry, nextEntry) {
  if (!prevEntry && !nextEntry) return '';
  return `<nav class="reading-pager" aria-label="Reading order navigation">
        ${
          prevEntry
            ? `<a class="pager-link" href="../${encodeURIComponent(prevEntry.slug)}/">
          <span class="pager-dir">← Previous Essay</span>
          <span class="pager-title">${escapeHtml(prevEntry.title)}</span>
        </a>`
            : '<span></span>'
        }
        ${
          nextEntry
            ? `<a class="pager-link pager-link-next" href="../${encodeURIComponent(nextEntry.slug)}/">
          <span class="pager-dir">Next Essay →</span>
          <span class="pager-title">${escapeHtml(nextEntry.title)}</span>
        </a>`
            : ''
        }
      </nav>`;
}

async function generateEssayPage(entry, idx, entries, entryBySlug, domainMap) {
  const articleDir = path.join(ROOT, entry.dir);
  const rawEssay = JSON.parse(await fs.readFile(path.join(ROOT, entry.manifest), 'utf8'));
  const domain = domainMap.get(entry.domain);
  const accent = domain?.accent || '#38bdf8';
  const rootPrefix = '/';
  const pubSlug = canonicalSlug(entry.slug || entry.dir);
  const canonical = `${BASE_URL}/${pubSlug}/`;
  const pageTitle = formatPageTitle(entry.title);
  const description = trimDescription(entry.one_line_summary || entry.abstract || entry.subtitle || entry.title);
  const { metaName, ldAuthors } = formatAuthors(rawEssay);
  const keywords = [...(entry.topics || []), ...(entry.tags || [])];

  let bodyHtml = '';
  let headings = [];

  if (entry.format === 'markdown') {
    const mdRaw = await fs.readFile(path.join(ROOT, entry.contentFile), 'utf8');
    const rendered = renderMarkdown(mdRaw, { demoteH1: true, stripLeadingH1: true });
    bodyHtml = rendered.html;
    headings = rendered.headings;
  } else {
    const sourceFileName = path.basename(entry.contentFile);
    bodyHtml = `<div class="companion-card">
        <div class="companion-row">
          <div>
            <div class="companion-eyebrow">Interactive HTML Edition</div>
            <div class="companion-copy"><strong>This essay is published as a standalone interactive HTML guide.</strong> Open the full formatted interactive edition below, or browse its structured summary and epistemic dossier on this page.</div>
          </div>
          <div class="companion-actions">
            <a class="companion-btn-primary" href="${escapeHtml(sourceFileName)}">Open Interactive Guide ↗</a>
          </div>
        </div>
      </div>`;
  }

  const graph = [
    {
      '@type': articleSchemaType(entry),
      '@id': `${canonical}#article`,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      url: canonical,
      headline: entry.title,
      ...(entry.subtitle ? { alternativeHeadline: entry.subtitle } : {}),
      description,
      ...(entry.abstract ? { abstract: entry.abstract } : {}),
      inLanguage: rawEssay.in_language || 'en',
      datePublished: entry.date_created || undefined,
      dateModified: entry.date_updated || entry.date_created || undefined,
      wordCount: entry.word_count || undefined,
      timeRequired: `PT${entry.reading_minutes || 10}M`,
      articleSection: domain?.label || 'Essays',
      keywords: keywords.join(', '),
      image: [OG_IMAGE_URL],
      author: ldAuthors,
      publisher: {
        '@type': 'Organization',
        '@id': `${BASE_URL}/#org`,
        name: SITE_NAME,
        url: `${BASE_URL}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${BASE_URL}/icons/icon-512.png`,
        },
      },
      isPartOf: { '@id': `${BASE_URL}/#website` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${BASE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'All Essays', item: `${BASE_URL}/archive/` },
        { '@type': 'ListItem', position: 3, name: entry.title, item: canonical },
      ],
    },
  ];

  if (entry.video) {
    graph.push({
      '@type': 'VideoObject',
      '@id': `${canonical}#video`,
      name: `${entry.title} — Narrated Video`,
      description,
      thumbnailUrl: [OG_IMAGE_URL],
      contentUrl: `${BASE_URL}/${mapLocalPathToPublicKey(entry.video)}`,
      uploadDate: entry.date_updated || entry.date_created || new Date().toISOString().split('T')[0],
      inLanguage: rawEssay.in_language || 'en',
    });
  }

  const headHtml = buildHeadHtml({
    title: pageTitle,
    description,
    canonical,
    rootPrefix,
    ogType: 'article',
    keywords,
    author: metaName,
    publishedTime: entry.date_created,
    modifiedTime: entry.date_updated || entry.date_created,
    section: domain?.label || 'Essays',
    tags: keywords,
    jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    includeMath: Boolean(entry.math),
  });

  const tagsHtml = [...new Set([...(entry.topics || []), ...(entry.tags || [])])]
    .slice(0, 10)
    .map((t) => `<span class="essay-tag">${escapeHtml(t)}</span>`)
    .join('');

  const prevEntry = idx > 0 ? entries[idx - 1] : null;
  const nextEntry = idx < entries.length - 1 ? entries[idx + 1] : null;
  const dateLabel = entry.date_updated || entry.date_created || '';

  const html = `<!doctype html>
<html lang="${escapeHtml(rawEssay.in_language || 'en')}">
  <head>
    ${headHtml}
  </head>
  <body style="--entry-accent: ${escapeHtml(accent)}">
    <a class="skip-link" href="#essay-body">Skip to essay</a>

    <div class="reading-progress" aria-hidden="true">
      <div class="reading-progress-bar" id="reading-progress-bar"></div>
    </div>

    <header class="reader-bar">
      <div class="reader-nav-left">
        <a class="reader-brand" href="${rootPrefix}?essay=${encodeURIComponent(entry.slug)}">
          <span class="reader-brand-glyph" aria-hidden="true">§</span>
          <span>3D Library</span>
        </a>
        <a class="reader-nav-link" href="../">All Essays</a>
        <span class="reader-meta-pill">${entry.reading_minutes || 10} min read · ${(entry.word_count || 0).toLocaleString()} words</span>
        <span class="reader-badge-md2" id="md2-status-pill" hidden>Markdown2</span>
      </div>
      <div class="reader-bar-actions">
        ${entry.presentation ? `<a class="reader-pill-cta" href="${rootPrefix}${escapeHtml(entry.presentation)}">◫ Presentation ↗</a>` : ''}
        <div class="reader-popout">
          <button type="button" class="reader-btn" id="typo-toggle" data-popout-toggle aria-haspopup="true" aria-expanded="false" aria-controls="typo-popout-menu" title="Typography &amp; layout settings">Aa ▾</button>
          <div class="reader-popout-panel" id="typo-popout-menu" role="dialog" aria-label="Typography settings" hidden>
            <div class="popout-group">
              <p class="popout-label">Markdown2 Preset</p>
              <div class="segmented-row">
                <button type="button" class="seg-btn" data-typo-preset="editorial" aria-pressed="true">Editorial</button>
                <button type="button" class="seg-btn" data-typo-preset="academic" aria-pressed="false">Academic</button>
              </div>
              <div class="segmented-row" style="margin-top: 5px">
                <button type="button" class="seg-btn" data-typo-preset="technical" aria-pressed="false">Technical</button>
                <button type="button" class="seg-btn" data-typo-preset="compact" aria-pressed="false">Compact</button>
              </div>
            </div>
            <div class="popout-group">
              <p class="popout-label">Font Size</p>
              <div class="segmented-row">
                <button type="button" class="seg-btn" data-reader-size="sm" aria-pressed="false">S</button>
                <button type="button" class="seg-btn" data-reader-size="md" aria-pressed="true">M</button>
                <button type="button" class="seg-btn" data-reader-size="lg" aria-pressed="false">L</button>
                <button type="button" class="seg-btn" data-reader-size="xl" aria-pressed="false">XL</button>
              </div>
            </div>
            <div class="popout-group">
              <p class="popout-label">Column Width</p>
              <div class="segmented-row">
                <button type="button" class="seg-btn" data-reader-width="narrow" aria-pressed="false">Narrow</button>
                <button type="button" class="seg-btn" data-reader-width="standard" aria-pressed="true">Standard</button>
                <button type="button" class="seg-btn" data-reader-width="wide" aria-pressed="false">Wide</button>
              </div>
            </div>
          </div>
        </div>
        <div class="reader-popout">
          <button type="button" class="reader-btn" id="theme-toggle" data-popout-toggle aria-haspopup="true" aria-expanded="false" aria-controls="theme-popout-menu" title="Colour theme">Theme ▾</button>
          <div class="reader-popout-panel" id="theme-popout-menu" role="dialog" aria-label="Colour theme" hidden>
            <div class="theme-menu-inline" id="theme-menu" role="menu" aria-label="Colour theme"></div>
          </div>
        </div>
        <button type="button" class="reader-btn" id="reader-share-btn" title="Share essay link">⇪ Share</button>
        ${entry.format === 'markdown' ? `<a class="reader-nav-link" href="${escapeHtml(path.basename(entry.contentFile))}" download="${escapeHtml(entry.slug)}.md">.md ↓</a>` : ''}
        <a class="reader-nav-link" href="essay.json" target="_blank" rel="noopener">essay.json ↗</a>
      </div>
    </header>

    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><a href="${rootPrefix}">Cognotik Essays</a></li>
        <li><a href="../">Archive</a></li>
        <li><a href="../#${encodeURIComponent(entry.domain)}">${escapeHtml(domain?.label || entry.domain)}</a></li>
        <li aria-current="page">${escapeHtml(entry.title)}</li>
      </ol>
    </nav>

    <div class="reader-layout">
      <main class="essay-shell">
        <article>
          <header class="essay-header">
            <div class="essay-eyebrow">
              <a class="domain-badge" href="../#${encodeURIComponent(entry.domain)}">${escapeHtml(domain?.label || entry.domain)}</a>
              <span class="meta-chip">${entry.reading_minutes || 10} min read</span>
              <span class="meta-chip">${(entry.word_count || 0).toLocaleString()} words</span>
              ${entry.counts?.claims ? `<span class="meta-chip">${entry.counts.claims} tracked claims</span>` : ''}
              ${dateLabel ? `<time class="meta-chip" datetime="${escapeHtml(dateLabel)}">${escapeHtml(dateLabel)}</time>` : ''}
            </div>
            <div class="essay-title-row${entry.emblem ? ' has-emblem' : ''}">
              ${
                entry.emblem
                  ? `<img class="essay-header-emblem" src="${escapeHtml(rootPrefix + entry.emblem)}" alt="" width="76" height="76" decoding="async" />`
                  : ''
              }
              <div class="essay-title-group">
                <h1 class="essay-title">${escapeHtml(entry.title)}</h1>
                ${entry.subtitle ? `<p class="essay-subtitle">${escapeHtml(entry.subtitle)}</p>` : ''}
              </div>
            </div>
            ${
              entry.one_line_summary || entry.abstract
                ? `<div class="essay-abstract-box">
              <span class="essay-abstract-label">Summary</span>
              ${escapeHtml(entry.abstract || entry.one_line_summary)}
            </div>`
                : ''
            }
            ${tagsHtml ? `<div class="essay-tags" aria-label="Topics and tags">${tagsHtml}</div>` : ''}
          </header>

          ${buildCompanionHtml(entry, rootPrefix)}
          ${buildTocHtml(headings)}

          <div id="essay-body" class="essay-body md2-surface"${entry.format === 'markdown' ? ` data-md-src="${escapeHtml(path.basename(entry.contentFile))}"` : ''}>
            ${bodyHtml}
          </div>

          ${buildDossierHtml(rawEssay)}
        </article>

        ${buildRelatedHtml(entry, entryBySlug)}
        ${buildPagerHtml(prevEntry, nextEntry)}
      </main>

      <aside class="live-toc-sidebar" id="live-toc-sidebar" aria-label="On this page" hidden>
        <p class="live-toc-title">On This Page</p>
        <nav>
          <ol class="live-toc-list" id="live-toc-list"></ol>
        </nav>
      </aside>
    </div>

    ${buildFooterHtml(rootPrefix)}

    <script type="module" src="${rootPrefix}js/themes.js"></script>
    <script type="module">
      import { enhanceStaticEssayPage } from '${rootPrefix}js/md2-reader.js';
      enhanceStaticEssayPage();
    </script>
  </body>
</html>
`;

  await fs.writeFile(path.join(articleDir, 'index.html'), html, 'utf8');
}

async function generateArchiveHub(manifest) {
  const entries = manifest.entries || [];
  const domains = manifest.domains || [];
  const rootPrefix = '/';
  const canonical = `${BASE_URL}/archive/`;
  const title = `All Essays Archive — ${SITE_NAME}`;
  const description = trimDescription(
    `Browse all ${entries.length} Cognotik Essays across Institutions & Law, Minds & AI, Physics & Computation, and Myth & Fiction (${(manifest.stats?.total_words || 0).toLocaleString()} words, ${manifest.stats?.total_claims || 0} tracked claims).`
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        isPartOf: { '@id': `${BASE_URL}/#website` },
        mainEntity: { '@id': `${canonical}#itemlist` },
      },
      {
        '@type': 'ItemList',
        '@id': `${canonical}#itemlist`,
        name: 'Cognotik Essays Complete Index',
        numberOfItems: entries.length,
        itemListElement: entries.map((e, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${BASE_URL}/${canonicalSlug(e.slug || e.dir)}/`,
          name: e.title,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'All Essays', item: canonical },
        ],
      },
    ],
  };

  const headHtml = buildHeadHtml({
    title,
    description,
    canonical,
    rootPrefix,
    ogType: 'website',
    keywords: [
      'essays archive',
      'systems thinking',
      'incentives',
      'institutions',
      'AI alignment',
      'philosophy',
      'physics',
      'databases',
    ],
    jsonLd,
  });

  const jumpLinks = domains
    .map(
      (d) =>
        `<a class="domain-badge" style="--entry-accent:${escapeHtml(d.accent)}" href="#${escapeHtml(d.id)}">${escapeHtml(d.label)}</a>`
    )
    .join('\n          ');

  const sectionsHtml = domains
    .map((dom) => {
      const domEntries = entries.filter((e) => e.domain === dom.id);
      const cards = domEntries
        .map((e) => {
          const facetLinks = [];
          const seenHrefs = new Set();
          const addFacetLink = (hrefFromRoot, label) => {
            if (!hrefFromRoot || seenHrefs.has(hrefFromRoot)) return;
            seenHrefs.add(hrefFromRoot);
            const localPath = hrefFromRoot.endsWith('/') ? `${hrefFromRoot}index.html` : hrefFromRoot;
            const mapped = mapLocalPathToPublicKey(localPath);
            const pubHref = mapped ? publicKeyToUrlPath(mapped) : `/${hrefFromRoot}`;
            facetLinks.push(
              `<a class="archive-facet-link" href="${escapeHtml(pubHref)}">${escapeHtml(label)}</a>`
            );
          };

          if (e.format === 'html' && e.contentFile && !e.contentFile.endsWith('/index.html')) {
            addFacetLink(e.contentFile, '◫ Interactive');
          }
          if (e.presentation) {
            addFacetLink(e.presentation, '◫ Slides');
          }
          for (const ft of DEFAULT_FACET_TYPES) {
            if (ft.id === 'presentation' || ft.id === 'video') continue;
            const facet = e.facets?.[ft.id];
            if (!facet) continue;
            if (facet.format === 'html' && facet.href) {
              addFacetLink(facet.href, `${ft.icon} ${ft.shortLabel}`);
            }
          }

          const pubSlug = canonicalSlug(e.slug || e.dir);
          return `<article class="archive-card${e.emblem ? ' has-emblem' : ''}" style="--entry-accent:${escapeHtml(dom.accent)}">
            <div class="archive-card-head">
              ${
                e.emblem
                  ? `<img class="archive-card-emblem" src="/${encodeURIComponent(pubSlug)}/emblem.svg" alt="" width="48" height="48" loading="lazy" decoding="async" />`
                  : ''
              }
              <h3 class="archive-card-title"><a class="archive-card-link" href="/${encodeURIComponent(pubSlug)}/">${escapeHtml(e.title)}</a></h3>
            </div>
            <p class="archive-card-summary">${escapeHtml(trimDescription(e.one_line_summary || e.abstract, 155))}</p>
            <div class="archive-card-foot">
              <span>${e.reading_minutes || 10} min</span>
              <span>${(e.word_count || 0).toLocaleString()} words</span>
              ${e.counts?.claims ? `<span>${e.counts.claims} claims</span>` : ''}
              ${e.video ? '<span>▶ Video</span>' : ''}
              ${facetLinks.join('\n              ')}
            </div>
          </article>`;
        })
        .join('\n          ');

      return `<section class="domain-section" id="${escapeHtml(dom.id)}" aria-labelledby="heading-${escapeHtml(dom.id)}">
        <div class="domain-section-head">
          <h2 id="heading-${escapeHtml(dom.id)}">${escapeHtml(dom.label)} <span class="meta-chip">(${domEntries.length})</span></h2>
          <p>${escapeHtml(dom.description)}</p>
        </div>
        <div class="archive-grid">
          ${cards}
        </div>
      </section>`;
    })
    .join('\n\n      ');

  const html = `<!doctype html>
<html lang="en">
  <head>
    ${headHtml}
  </head>
  <body>
    <a class="skip-link" href="#archive-main">Skip to essays list</a>

    <header class="reader-bar">
      <div class="reader-nav-left">
        <a class="reader-brand" href="${rootPrefix}">
          <span class="reader-brand-glyph" aria-hidden="true">§</span>
          <span>Cognotik Essays</span>
        </a>
        <span class="reader-meta-pill">Archive Hub</span>
      </div>
      <span class="reader-meta-pill">${entries.length} essays · ${(manifest.stats?.total_words || 0).toLocaleString()} words · ${manifest.stats?.total_claims || 0} claims</span>
      <div class="reader-bar-actions">
        <a class="reader-pill-cta" href="${rootPrefix}">Open 3D Library ↗</a>
        <a class="reader-nav-link" href="${rootPrefix}feed.xml">RSS</a>
      </div>
    </header>

    <main id="archive-main" class="archive-shell">
      <section class="archive-hero">
        <h1>Cognotik Essays — Complete Archive</h1>
        <p>
          Speculative, structural, and technical essays bound by one recurring question:
          <em>what does a structure reward, and what does it quietly stop counting?</em>
        </p>
        <nav class="domain-jump-nav" aria-label="Jump to domain">
          ${jumpLinks}
        </nav>
      </section>

      ${sectionsHtml}
    </main>

    ${buildFooterHtml(rootPrefix)}
  </body>
</html>
`;

  await fs.writeFile(path.join(ROOT, 'articles', 'index.html'), html, 'utf8');
}

async function updateHomepageSeo(manifest) {
  const indexPath = path.join(ROOT, 'index.html');
  let html = await fs.readFile(indexPath, 'utf8');
  const entries = manifest.entries || [];
  const domains = manifest.domains || [];

  const homeGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${BASE_URL}/#website`,
        url: `${BASE_URL}/`,
        name: SITE_NAME,
        description:
          'Essays on systems, incentives, institutions, mathematics, physics, and the machines writing some of these words.',
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${BASE_URL}/?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
        publisher: { '@id': `${BASE_URL}/#org` },
      },
      {
        '@type': 'Organization',
        '@id': `${BASE_URL}/#org`,
        name: SITE_NAME,
        url: `${BASE_URL}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${BASE_URL}/icons/icon-512.png`,
        },
        sameAs: [
          'https://github.com/acharneski/essays',
          'https://games.cognotik.com/',
          'https://math.cognotik.com/',
          'https://tools.cognotik.com/',
        ],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${BASE_URL}/#webpage`,
        url: `${BASE_URL}/`,
        name: SITE_NAME,
        description:
          'An interactive 3D literary library and idea constellation of essays on systems, incentives, institutions, physics, and the things we build.',
        isPartOf: { '@id': `${BASE_URL}/#website` },
        mainEntity: { '@id': `${BASE_URL}/#itemlist` },
      },
      {
        '@type': 'ItemList',
        '@id': `${BASE_URL}/#itemlist`,
        name: 'Cognotik Essays Collection',
        numberOfItems: entries.length,
        itemListElement: entries.map((e, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${BASE_URL}/${canonicalSlug(e.slug || e.dir)}/`,
          name: e.title,
        })),
      },
    ],
  };

  const jsonLdReplacement =
    '<!-- SEO:INDEX-JSONLD:START -->\n' +
    `    <script type="application/ld+json">${safeJsonLd(homeGraph)}</script>\n` +
    '    <!-- SEO:INDEX-JSONLD:END -->';

  html = html.replace(
    /<!-- SEO:INDEX-JSONLD:START -->[\s\S]*?<!-- SEO:INDEX-JSONLD:END -->/,
    () => jsonLdReplacement
  );

  const noscriptSections = domains
    .map((dom) => {
      const domEntries = entries.filter((e) => e.domain === dom.id);
      if (domEntries.length === 0) return '';
      const lis = domEntries
        .map(
          (e) =>
            `          <li><a href="/${escapeHtml(canonicalSlug(e.slug || e.dir))}/" style="color:#38bdf8">${escapeHtml(e.title)}</a> — ${escapeHtml(trimDescription(e.one_line_summary || e.abstract, 140))}</li>`
        )
        .join('\n');
      return `        <h2>${escapeHtml(dom.label)}</h2>\n        <ul>\n${lis}\n        </ul>`;
    })
    .filter(Boolean)
    .join('\n');

  const noscriptReplacement =
    '<!-- SEO:NOSCRIPT-LIST:START -->\n' +
    '      <div style="padding: 2rem; max-width: 72ch; margin: 4rem auto; color: #eef2ff; font-family: system-ui, sans-serif; line-height: 1.6">\n' +
    '        <h1>Cognotik Essays</h1>\n' +
    '        <p>Speculative, structural, and technical essays on systems, incentives, institutions, physics, and minds. Browse the <a href="/archive/" style="color:#38bdf8">Complete Archive</a> or read any essay directly below:</p>\n' +
    `${noscriptSections}\n` +
    '      </div>\n' +
    '      <!-- SEO:NOSCRIPT-LIST:END -->';

  html = html.replace(
    /<!-- SEO:NOSCRIPT-LIST:START -->[\s\S]*?<!-- SEO:NOSCRIPT-LIST:END -->/,
    () => noscriptReplacement
  );

  await fs.writeFile(indexPath, html, 'utf8');
}

async function enrichCompanionPages(entries) {
  const facetMetaById = new Map(DEFAULT_FACET_TYPES.map((ft) => [ft.id, ft]));
  let updatedCount = 0;

  for (const entry of entries) {
    const targets = [];
    const seen = new Set();
    const addTarget = (rawHref, label, shortLabel) => {
      if (!rawHref) return;
      const relPath = rawHref.endsWith('/') ? `${rawHref}index.html` : rawHref;
      if (!relPath.endsWith('.html') || seen.has(relPath)) return;
      seen.add(relPath);
      targets.push({ relPath, label, shortLabel });
    };

    if (entry.facets && typeof entry.facets === 'object') {
      for (const [facetId, facet] of Object.entries(entry.facets)) {
        if (facet?.format === 'html' && facet?.href) {
          const meta = facetMetaById.get(facetId);
          addTarget(facet.href, meta?.label || facetId, meta?.shortLabel || meta?.label || facetId);
        }
      }
    }
    if (entry.presentation && entry.presentation.endsWith('.html')) {
      addTarget(entry.presentation, 'Interactive Presentation', 'Slides');
    }

    const baseSummary = entry.one_line_summary || entry.abstract || entry.subtitle || entry.title;

    for (const { relPath, label, shortLabel } of targets) {
      const fullPath = path.join(ROOT, relPath);
      let html;
      try {
        html = await fs.readFile(fullPath, 'utf8');
      } catch {
        continue;
      }

      const mappedKey = mapLocalPathToPublicKey(relPath);
      const canonical = `${BASE_URL}${mappedKey ? publicKeyToUrlPath(mappedKey) : `/${relPath}`}`;
      const compTitle = formatCompanionTitle(entry.title, label, shortLabel, 60);
      const description = trimDescription(`${label} for ${entry.title}: ${baseSummary}`, 158);

      // Strip any previously injected companion SEO block before checking existing tags
      let nextHtml = html.replace(
        /\n?[ \t]*<!-- SEO:COMPANION:START -->[\s\S]*?<!-- SEO:COMPANION:END -->/g,
        ''
      );

      // Ensure <title> is <= 60 characters (decoded)
      const titleMatch = nextHtml.match(/<title>([\s\S]*?)<\/title>/i);
      if (titleMatch) {
        const existingDecoded = decodeBasicEntities(titleMatch[1]).replace(/\s+/g, ' ').trim();
        if (existingDecoded.length > 60 || existingDecoded.length === 0) {
          nextHtml = nextHtml.replace(
            /<title>[\s\S]*?<\/title>/i,
            () => `<title>${escapeHtml(compTitle)}</title>`
          );
        }
      }

      const effectiveTitleMatch = nextHtml.match(/<title>([\s\S]*?)<\/title>/i);
      const effectiveTitle = effectiveTitleMatch
        ? decodeBasicEntities(effectiveTitleMatch[1]).replace(/\s+/g, ' ').trim()
        : compTitle;

      const metaLines = [];
      if (!/<meta\s+name=["']description["']/i.test(nextHtml)) {
        metaLines.push(`  <meta name="description" content="${escapeHtml(description)}" />`);
      }
      if (!/<link\s+rel=["']canonical["']/i.test(nextHtml)) {
        metaLines.push(`  <link rel="canonical" href="${escapeHtml(canonical)}" />`);
      }
      if (!/<meta\s+property=["']og:type["']/i.test(nextHtml)) {
        metaLines.push(`  <meta property="og:type" content="article" />`);
      }
      if (!/<meta\s+property=["']og:site_name["']/i.test(nextHtml)) {
        metaLines.push(`  <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`);
      }
      if (!/<meta\s+property=["']og:title["']/i.test(nextHtml)) {
        metaLines.push(`  <meta property="og:title" content="${escapeHtml(effectiveTitle)}" />`);
      }
      if (!/<meta\s+property=["']og:description["']/i.test(nextHtml)) {
        metaLines.push(`  <meta property="og:description" content="${escapeHtml(description)}" />`);
      }
      if (!/<meta\s+property=["']og:url["']/i.test(nextHtml)) {
        metaLines.push(`  <meta property="og:url" content="${escapeHtml(canonical)}" />`);
      }
      if (!/<meta\s+property=["']og:image["']/i.test(nextHtml)) {
        metaLines.push(`  <meta property="og:image" content="${escapeHtml(OG_IMAGE_URL)}" />`);
      }
      if (!/<meta\s+name=["']twitter:card["']/i.test(nextHtml)) {
        metaLines.push(`  <meta name="twitter:card" content="summary_large_image" />`);
      }
      if (!/<meta\s+name=["']twitter:title["']/i.test(nextHtml)) {
        metaLines.push(`  <meta name="twitter:title" content="${escapeHtml(effectiveTitle)}" />`);
      }
      if (!/<meta\s+name=["']twitter:description["']/i.test(nextHtml)) {
        metaLines.push(`  <meta name="twitter:description" content="${escapeHtml(description)}" />`);
      }
      if (!/<meta\s+name=["']twitter:image["']/i.test(nextHtml)) {
        metaLines.push(`  <meta name="twitter:image" content="${escapeHtml(OG_IMAGE_URL)}" />`);
      }

      if (metaLines.length > 0) {
        const block =
          `\n  <!-- SEO:COMPANION:START -->\n` +
          `${metaLines.join('\n')}\n` +
          `  <!-- SEO:COMPANION:END -->`;
        if (/<\/title>/i.test(nextHtml)) {
          nextHtml = nextHtml.replace(/<\/title>/i, (m) => `${m}${block}`);
        } else if (/<\/head>/i.test(nextHtml)) {
          nextHtml = nextHtml.replace(/<\/head>/i, (m) => `${block}\n${m}`);
        }
      }

      if (nextHtml !== html) {
        await fs.writeFile(fullPath, nextHtml, 'utf8');
        updatedCount++;
      }
    }
  }

  return updatedCount;
}

async function main() {
  const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'manifest.json'), 'utf8'));
  const entries = manifest.entries || [];
  const entryBySlug = new Map(entries.map((e) => [e.slug, e]));
  const domainMap = new Map((manifest.domains || []).map((d) => [d.id, d]));

  for (let i = 0; i < entries.length; i++) {
    await generateEssayPage(entries[i], i, entries, entryBySlug, domainMap);
  }
  await generateArchiveHub(manifest);
  await updateHomepageSeo(manifest);
  const companionCount = await enrichCompanionPages(entries);

  console.log(
    `Generated ${entries.length} static essay pages, articles/index.html, updated index.html, and enriched ${companionCount} companion pages.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
