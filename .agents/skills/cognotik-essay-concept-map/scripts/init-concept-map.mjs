#!/usr/bin/env node
/**
 * init-concept-map.mjs
 * Scaffolds articles/<slug>/concept-map/ with an empty rotor/1 cube (via Rotor CLI),
 * slice report slots, extracted essay sections, and manifest.json.
 * Zero external dependencies (Node.js ESM >= 22).
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MONOREPO_ROOT = path.resolve(HERE, '../../../../..');

const DEFAULT_SLICES = [
  {
    name: 'Concepts & Claims Cartography',
    slug: 'concepts-and-claims',
    role: 'Concept Cartographer',
    phase: 'extract',
    focus:
      'Extract atomic concepts, definitions, metaphors, and domain themes from the essay, and propose the highest-signal 5th orthogonal dimension.',
  },
  {
    name: 'Argument Structure & Epistemic Roles',
    slug: 'argument-structure',
    role: 'Argument Architect',
    phase: 'extract',
    focus:
      'Decompose theses, load-bearing mechanisms, evidence/examples, warrants, counterpoints/limits, and epistemic statuses.',
  },
  {
    name: 'Structural Gaps, Echoes & Tensions',
    slug: 'gaps-and-tensions',
    role: 'Cube Auditor',
    phase: 'audit',
    focus:
      'Audit Rotor pivot projections for sparse/empty cells, high-centrality echo bridges, epistemic mismatches, and orphan concepts.',
  },
];

function parseArgs(argv) {
  const opts = { title: '', out: '', inputs: [], rotorCli: '', force: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--title') opts.title = argv[++i] || '';
    else if (a === '--out') opts.out = argv[++i] || '';
    else if (a === '--input') opts.inputs.push(argv[++i] || '');
    else if (a === '--rotor-cli') opts.rotorCli = argv[++i] || '';
    else if (a === '--force') opts.force = true;
    else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function slugify(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'concept-map';
}

function resolveRotorCli(explicitPath) {
  const candidates = [
    explicitPath ? path.resolve(explicitPath) : '',
    process.env.ROTOR_DIR ? path.join(path.resolve(process.env.ROTOR_DIR), 'dist/rotor.mjs') : '',
    path.join(MONOREPO_ROOT, 'Tools/tools/Rotor/dist/rotor.mjs'),
    path.resolve('Tools/tools/Rotor/dist/rotor.mjs'),
    path.resolve('../Tools/tools/Rotor/dist/rotor.mjs'),
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function detectArticleDir(inputs) {
  for (const inp of inputs) {
    const abs = path.resolve(inp);
    const dir = fs.existsSync(abs) && fs.statSync(abs).isDirectory() ? abs : path.dirname(abs);
    if (
      path.basename(path.dirname(dir)) === 'articles' &&
      (fs.existsSync(path.join(dir, 'essay.json')) || fs.existsSync(path.join(dir, 'essay.md')))
    ) {
      return dir;
    }
  }
  return null;
}

function extractSections(mdPath) {
  if (!mdPath || !fs.existsSync(mdPath)) return [];
  const raw = fs.readFileSync(mdPath, 'utf8').replace(/\r\n/g, '\n');
  const sections = [];
  let inCode = false;
  for (const line of raw.split('\n')) {
    if (/^```/.test(line.trim())) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const m = line.match(/^(#{2,3})\s+(.+?)\s*$/);
    if (m) {
      const heading = m[2].replace(/\s+#+\s*$/, '').trim();
      if (heading && !/^references$/i.test(heading)) {
        sections.push({ level: m[1].length, heading });
      }
    }
  }
  return sections;
}

function initRotorCube(rotorPath, title, rotorCli, force) {
  if (fs.existsSync(rotorPath) && !force) {
    return { created: false, method: 'existing' };
  }
  if (rotorCli) {
    const args = ['init', rotorPath, '--empty', '--title', `${title} — Concept & Argument Map`];
    if (force) args.push('--force');
    execFileSync(process.execPath, [rotorCli, ...args], { stdio: 'pipe' });
    // Strip starter Topic/Status/Week dimensions and placeholder view so the cube starts truly blank.
    const doc = JSON.parse(fs.readFileSync(rotorPath, 'utf8'));
    doc.dimensions = [];
    doc.views = [];
    doc.activeView = null;
    fs.writeFileSync(rotorPath, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
    return { created: true, method: 'rotor-cli', rotorCli };
  }
  const now = new Date().toISOString();
  const doc = {
    format: 'rotor/1',
    id: `doc_${Math.random().toString(36).slice(2, 10)}`,
    title: `${title} — Concept & Argument Map`,
    rev: 1,
    savedAt: now,
    savedRev: 1,
    dimensions: [],
    items: [],
    views: [
      {
        id: 'w_default',
        name: 'Default',
        rows: [],
        cols: [],
        pages: {},
        excludes: {},
        options: { showEmpty: true, showUnassigned: true, cellMode: 'stack', sort: 'created' },
      },
    ],
    activeView: 'w_default',
  };
  fs.writeFileSync(rotorPath, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
  return { created: true, method: 'fallback-json' };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(
      'Usage: node init-concept-map.mjs --title <title> --input <articles/<slug>/essay.md> [--out <dir>] [--rotor-cli <path>] [--force]'
    );
    process.exit(0);
  }
  if (!opts.title.trim() || opts.inputs.length === 0) {
    console.error('Error: --title and at least one --input are required.');
    process.exit(1);
  }

  const articleDir = detectArticleDir(opts.inputs);
  const today = new Date().toISOString().slice(0, 10);
  const outDir = path.resolve(
    opts.out ||
      (articleDir
        ? path.join(articleDir, 'concept-map')
        : path.join('analyses', `concept-map-${slugify(opts.title)}-${today}`))
  );
  fs.mkdirSync(path.join(outDir, 'slices'), { recursive: true });

  const resolvedInputs = opts.inputs.map((inp) => {
    const abs = path.resolve(inp);
    if (!fs.existsSync(abs)) {
      console.error(`Error: Input not found: ${abs}`);
      process.exit(1);
    }
    return {
      original: inp,
      relativeToOutput: path.relative(outDir, abs).split(path.sep).join('/'),
    };
  });

  const primaryInputAbs = path.resolve(opts.inputs[0]);
  const sections = extractSections(primaryInputAbs);
  const companions = {};
  if (articleDir) {
    const essayJson = path.join(articleDir, 'essay.json');
    const argJson = path.join(articleDir, 'argument-analysis', 'argument-analysis.json');
    if (fs.existsSync(essayJson)) {
      companions.essayJson = path.relative(outDir, essayJson).split(path.sep).join('/');
    }
    if (fs.existsSync(argJson)) {
      companions.argumentAnalysisJson = path.relative(outDir, argJson).split(path.sep).join('/');
    }
  }

  const rotorCli = resolveRotorCli(opts.rotorCli);
  const rotorFile = 'concept-map.rotor';
  const rotorPath = path.join(outDir, rotorFile);
  const cubeInit = initRotorCube(rotorPath, opts.title.trim(), rotorCli, opts.force);

  const slices = DEFAULT_SLICES.map((s) => ({
    ...s,
    file: `slices/${s.slug}.md`,
  }));

  const manifest = {
    schemaVersion: 1,
    kind: 'concept-map',
    engine: 'rotor/1',
    title: opts.title.trim(),
    createdAt: new Date().toISOString(),
    rotorFile,
    summaryFile: 'summary.md',
    suggestedEditsFile: 'suggested-edits.md',
    inputs: resolvedInputs,
    companions,
    detectedSections: sections.map((s) => s.heading),
    slices,
  };

  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  console.log(
    JSON.stringify(
      {
        status: 'initialized',
        manifestPath,
        outputDir: outDir,
        rotorPath,
        rotorCli: rotorCli || null,
        cubeInit,
        detectedSections: sections.map((s) => s.heading),
        slices: slices.map((s) => ({ ...s, outputPath: path.join(outDir, s.file) })),
      },
      null,
      2
    )
  );
}

main();
