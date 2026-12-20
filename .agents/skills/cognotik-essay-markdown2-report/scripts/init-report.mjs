#!/usr/bin/env node
/**
 * init-report.mjs
 * Scaffolds a Markdown2 rich report workspace (default: articles/<slug>/rich-report/),
 * inspects the source essay and any existing companion facets, locates the local
 * Tools/tools/Markdown2 CLI & library, and writes manifest.json + starter report.md.
 * Zero external dependencies (Node.js ESM >= 20.11).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MONOREPO_ROOT = path.resolve(HERE, '../../../../..');

function printHelp() {
  console.log(`Usage: node init-report.mjs [options]

Options:
  --title <text>        Report title (defaults to essay title or directory slug)
  --input <path>        Source essay or document (e.g. articles/<slug>/essay.md)
  --out <dir>           Output directory (defaults to articles/<slug>/rich-report/)
  --focus <text>        Optional analytical focus / audience brief
  --overwrite           Overwrite existing report.md if present
  -h, --help            Show this help
`);
}

function parseArgs(argv) {
  const opts = {
    title: '',
    input: '',
    out: '',
    focus: '',
    overwrite: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--title') opts.title = argv[++i] || '';
    else if (a === '--input') opts.input = argv[++i] || '';
    else if (a === '--out') opts.out = argv[++i] || '';
    else if (a === '--focus') opts.focus = argv[++i] || '';
    else if (a === '--overwrite') opts.overwrite = true;
    else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function slugify(s) {
  return (
    String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'report'
  );
}

function resolveFirst(candidates) {
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return c;
  }
  return null;
}

function detectArticleContext(inputAbs) {
  if (!inputAbs) return null;
  const norm = inputAbs.replace(/\\/g, '/');
  const m = norm.match(/^(.*\/articles\/([^/]+))(?:\/|$)/);
  if (!m) return null;
  return { articleDir: m[1], slug: m[2] };
}

function extractHeadings(markdown) {
  const headings = [];
  let inFence = false;
  for (const raw of String(markdown || '').split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (/^(`{3,}|~{3,})/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = line.match(/^(#{1,4})\s+(.+?)\s*#*$/);
    if (m) {
      headings.push({ level: m[1].length, text: m[2].trim() });
    }
  }
  return headings;
}

function countWords(text) {
  const words = String(text || '').trim().match(/\S+/g);
  return words ? words.length : 0;
}

function scanCompanionFacets(articleDir) {
  if (!articleDir || !fs.existsSync(articleDir)) return [];
  const checks = [
    { id: 'argumentAnalysis', rel: 'argument-analysis/argument-analysis.json' },
    { id: 'causalSystems', rel: 'causal-systems/causal-model.json' },
    { id: 'gameTheory', rel: 'game-theory-analysis/summary.md' },
    { id: 'multiperspective', rel: 'multiperspective-analysis/summary.md' },
    { id: 'conceptMap', rel: 'concept-map/concept-map.rotor' },
    { id: 'deepResearch', rel: 'deep-research/report.md' },
    { id: 'deepResearchAlt', rel: 'research/report.md' },
    { id: 'steelmanDebate', rel: 'steelman-debate/cruxes.md' },
    { id: 'intellectualLineage', rel: 'intellectual-lineage/summary.md' },
    { id: 'interactiveLab', rel: 'lab.html' },
  ];
  const found = [];
  for (const item of checks) {
    const p = path.join(articleDir, item.rel);
    if (fs.existsSync(p)) {
      found.push({ id: item.id.replace(/Alt$/, ''), relativeToArticle: item.rel });
    }
  }
  return found;
}

function buildStarterReport({ title, sourceRel, dateStr, focus }) {
  const safeTitle = title.replace(/"/g, '\\"');
  const safeFocus = (focus || 'Multi-modal analytical report powered by Markdown2.').replace(/"/g, '\\"');
  return `---
title: "${safeTitle}"
date: "${dateStr}"
source: "${sourceRel || 'standalone'}"
summary: "${safeFocus}"
---

<!--
<<<REPORT_CSS type="text/css" rel="stylesheet" title="Report Callouts"
md2-resource[class~="callout"] {
  border-left: 3px solid #38bdf8;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  background: color-mix(in srgb, currentColor 5%, transparent);
}
REPORT_CSS
-->

# ${title}

> **Draft Scaffold:** Replace the placeholder sections below with grounded analysis, diagrams, plots, live data tables, and interactive calculators. Validate with \`m2 validate report.md\` before rendering.

## Executive Summary

<<<KEY_TAKEAWAY type="text/markdown" md2-class="callout" title="Core Synthesis"
Summarize the report's central thesis, key quantitative or structural findings, and primary caveats here.
KEY_TAKEAWAY

## 1. Structural Architecture (Diagram)

<<<STRUCT_FLOW type="text/vnd.mermaid" title="System & Argument Architecture"
flowchart LR
  A["Premise / Input"] --> B["Core Mechanism"]
  B --> C["Observed Outcome"]
  B --> D["Failure Mode / Limit"]
STRUCT_FLOW
<<<STRUCT_FLOW_DESC type="text/plain" rel="describedby"
Flowchart connecting the essay premise to its core mechanism, observed outcomes, and primary failure mode.
STRUCT_FLOW_DESC

## 2. Quantitative & Comparative Evidence (Table & Plot)

<<<SUMMARY_CSV type="text/csv" title="Structured Evidence & Mechanism Matrix"
Dimension,Claim / Factor,Epistemic Status,Primary Tension
"Core Mechanism","Replace with grounded mechanism","Empirical Hypothesis","Replace with key tension"
"Counterpoint","Replace with sharpest objection","Open Question","Replace with falsifier"
SUMMARY_CSV

## 3. Interactive Exploration (Calculator & Tabs)

<<<MODEL_CALC type="text/vnd.datacalc" title="Illustrative Sensitivity Calculator"
input intensity: number = 1.0 { min: 0.0, max: 5.0 }
input friction: number = 0.2  { min: 0.0, max: 1.0 }

grossEffect = intensity / (1 + 0.5 * intensity)
netEffect   = grossEffect - friction * intensity * 0.25

view form(intensity, friction) -> grossEffect, netEffect
MODEL_CALC

## 4. Methodology, Limits & Falsifiers

Document which figures in this report are empirically grounded versus illustrative toy models, list key assumptions, and note concrete falsifiers.
`;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  const inputAbs = opts.input ? path.resolve(opts.input) : '';
  if (inputAbs && !fs.existsSync(inputAbs)) {
    throw new Error(`Input file not found: ${opts.input}`);
  }

  const ctx = detectArticleContext(inputAbs);
  let essayMeta = null;
  if (ctx) {
    const essayJsonPath = path.join(ctx.articleDir, 'essay.json');
    if (fs.existsSync(essayJsonPath)) {
      try {
        essayMeta = JSON.parse(fs.readFileSync(essayJsonPath, 'utf8'));
      } catch {
        essayMeta = null;
      }
    }
  }

  const inputText = inputAbs ? fs.readFileSync(inputAbs, 'utf8') : '';
  const detectedHeadings = extractHeadings(inputText);
  const firstH1 = detectedHeadings.find((h) => h.level === 1)?.text || '';

  const title =
    opts.title ||
    (essayMeta?.title ? `${essayMeta.title} — Rich Report` : '') ||
    (firstH1 ? `${firstH1} — Rich Report` : '') ||
    (ctx ? `${ctx.slug} — Rich Report` : 'Markdown2 Rich Report');

  const outAbs = opts.out
    ? path.resolve(opts.out)
    : ctx
      ? path.join(ctx.articleDir, 'rich-report')
      : path.resolve('reports', slugify(title));

  const sectionsDir = path.join(outAbs, 'sections');
  fs.mkdirSync(sectionsDir, { recursive: true });

  const m2Cli = resolveFirst([
    process.env.MARKDOWN2_CLI,
    path.join(MONOREPO_ROOT, 'Tools/tools/Markdown2/packages/core/dist/bin/m2.js'),
    path.resolve('Tools/tools/Markdown2/packages/core/dist/bin/m2.js'),
    path.resolve('../Tools/tools/Markdown2/packages/core/dist/bin/m2.js'),
  ]);

  const md2Umd = resolveFirst([
    process.env.MARKDOWN2_UMD,
    path.join(MONOREPO_ROOT, 'Tools/tools/Markdown2/apps/lib/dist/markdown2.umd.js'),
    path.resolve('Tools/tools/Markdown2/apps/lib/dist/markdown2.umd.js'),
    path.resolve('../Tools/tools/Markdown2/apps/lib/dist/markdown2.umd.js'),
  ]);

  const dateStr = new Date().toISOString().slice(0, 10);
  const sourceRel = inputAbs ? path.relative(outAbs, inputAbs).replace(/\\/g, '/') : '';
  const companionFacets = ctx ? scanCompanionFacets(ctx.articleDir) : [];

  const reportPath = path.join(outAbs, 'report.md');
  let reportCreated = false;
  if (!fs.existsSync(reportPath) || opts.overwrite) {
    fs.writeFileSync(
      reportPath,
      buildStarterReport({ title, sourceRel, dateStr, focus: opts.focus }),
      'utf8'
    );
    reportCreated = true;
  }

  const manifest = {
    schema: 'cognotik-markdown2-report/1',
    title,
    slug: ctx ? ctx.slug : slugify(title),
    isArticleFacet: Boolean(ctx),
    source: sourceRel || null,
    focus: opts.focus || null,
    created: dateStr,
    updated: dateStr,
    reportFile: 'report.md',
    viewerFile: 'index.html',
    suggestedEditsFile: 'suggested-edits.md',
    sections: [
      { id: 'diagrams', role: 'Diagram & Structure Architect', outputPath: 'sections/diagrams.md' },
      { id: 'plots', role: 'Quantitative & Plot Analyst', outputPath: 'sections/plots-and-data.md' },
      { id: 'interactive', role: 'Interactive Model Builder', outputPath: 'sections/interactive.md' },
    ],
    companionFacets,
    components: null,
  };

  const manifestPath = path.join(outAbs, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(
    JSON.stringify(
      {
        ok: true,
        outDir: outAbs,
        reportPath,
        reportCreated,
        manifestPath,
        slug: manifest.slug,
        title: manifest.title,
        isArticleFacet: manifest.isArticleFacet,
        inputWordCount: inputAbs ? countWords(inputText) : 0,
        detectedSections: detectedHeadings.filter((h) => h.level <= 3).slice(0, 24),
        companionFacets,
        m2Cli,
        md2Umd,
      },
      null,
      2
    )
  );
}

try {
  main();
} catch (err) {
  console.error(JSON.stringify({ ok: false, error: err.message }));
  process.exit(1);
}
