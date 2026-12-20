#!/usr/bin/env node
/**
 * init-debate.mjs
 * Scaffolds articles/<slug>/steelman-debate/ (with rounds/) and writes manifest.json.
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const opts = { title: '', out: '', inputs: [], rounds: 3, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${a}`);
      return argv[++i];
    };
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--title') opts.title = next();
    else if (a === '--out') opts.out = next();
    else if (a === '--input') opts.inputs.push(next());
    else if (a === '--rounds') opts.rounds = Math.max(1, Math.min(5, Number(next()) || 3));
    else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function slugify(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'debate';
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
    console.log('Usage: node init-debate.mjs --title <title> --input <articles/<slug>/essay.md> [--rounds 3] [--out <dir>]');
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
        ? path.join(articleDir, 'steelman-debate')
        : path.join('analyses', `steelman-debate-${slugify(opts.title)}-${today}`))
  );
  fs.mkdirSync(path.join(outDir, 'rounds'), { recursive: true });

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

  const rounds = [];
  for (let r = 1; r <= opts.rounds; r++) {
    rounds.push({
      round: r,
      advocateFile: `rounds/round-${r}-advocate.md`,
      advocatePath: path.join(outDir, `rounds/round-${r}-advocate.md`),
      adversaryFile: `rounds/round-${r}-adversary.md`,
      adversaryPath: path.join(outDir, `rounds/round-${r}-adversary.md`),
    });
  }

  const manifest = {
    schemaVersion: 1,
    kind: 'steelman-debate',
    title: opts.title.trim(),
    createdAt: new Date().toISOString(),
    outputDir: outDir,
    cruxesFile: 'cruxes.md',
    cruxesPath: path.join(outDir, 'cruxes.md'),
    suggestedEditsFile: 'suggested-edits.md',
    suggestedEditsPath: path.join(outDir, 'suggested-edits.md'),
    inputs: resolvedInputs,
    rounds,
  };

  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ status: 'initialized', manifestPath, outputDir: outDir, rounds }, null, 2));
}

main();
