#!/usr/bin/env node
/**
 * init-causal-systems.mjs
 * Scaffolds articles/<slug>/causal-systems/ with the 4-module systems dynamics battery.
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_BATTERY = [
  {
    name: 'Reinforcing Loops & Runaway Traps',
    slug: 'reinforcing-loops',
    focus: 'Identify positive feedback loops (R-loops), Goodhart escalation, ant mills, lock-in, and tipping points.',
  },
  {
    name: 'Balancing Loops, Delays & Hysteresis',
    slug: 'balancing-and-delays',
    focus: 'Identify goal-seeking dampeners (B-loops), perception/action delays, overshoot, oscillation, and irreversible hysteresis.',
  },
  {
    name: 'Meadows Leverage Points',
    slug: 'leverage-points',
    focus: 'Rank interventions along Donella Meadows leverage hierarchy (parameters -> buffers -> delays -> feedback rules -> information flows -> goals -> paradigms).',
  },
  {
    name: 'Policy Resistance & Unintended Consequences',
    slug: 'unintended-consequences',
    focus: 'Stress-test prescriptions against cobra effects, shifting-the-burden, Fixes That Fail, and adversarial metric gaming.',
  },
];

function parseArgs(argv) {
  const opts = { title: '', out: '', inputs: [], help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--title') opts.title = argv[++i] || '';
    else if (a === '--out') opts.out = argv[++i] || '';
    else if (a === '--input') opts.inputs.push(argv[++i] || '');
    else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function slugify(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'causal-systems';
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

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log('Usage: node init-causal-systems.mjs --title <title> --input <articles/<slug>/essay.md> [--out <dir>]');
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
        ? path.join(articleDir, 'causal-systems')
        : path.join('analyses', `causal-systems-${slugify(opts.title)}-${today}`))
  );
  fs.mkdirSync(path.join(outDir, 'analyses'), { recursive: true });

  const resolvedInputs = opts.inputs.map((inp) => {
    const abs = path.resolve(inp);
    if (!fs.existsSync(abs)) {
      console.error(`Error: Input not found: ${abs}`);
      process.exit(1);
    }
    return {
      original: inp,
      absolutePath: abs,
      relativeToOutput: path.relative(outDir, abs).split(path.sep).join('/'),
    };
  });

  const battery = DEFAULT_BATTERY.map((m) => ({
    ...m,
    file: `analyses/${m.slug}.md`,
    outputPath: path.join(outDir, `analyses/${m.slug}.md`),
  }));

  const manifest = {
    schemaVersion: 1,
    kind: 'causal-systems',
    title: opts.title.trim(),
    createdAt: new Date().toISOString(),
    outputDir: outDir,
    causalModelFile: 'causal-model.json',
    modelFile: 'model.md',
    summaryFile: 'summary.md',
    suggestedEditsFile: 'suggested-edits.md',
    inputs: resolvedInputs,
    battery,
  };

  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ status: 'initialized', manifestPath, outputDir: outDir, battery }, null, 2));
}

main();
