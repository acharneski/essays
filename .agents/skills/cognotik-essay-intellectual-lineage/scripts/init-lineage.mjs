#!/usr/bin/env node
/**
 * init-lineage.mjs
 * Scaffolds articles/<slug>/intellectual-lineage/ (with traditions/) and writes manifest.json.
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const opts = { title: '', out: '', inputs: [], traditions: [], help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--title') opts.title = argv[++i] || '';
    else if (a === '--out') opts.out = argv[++i] || '';
    else if (a === '--input') opts.inputs.push(argv[++i] || '');
    else if (a === '--tradition') {
      const raw = argv[++i] || '';
      const sep = raw.indexOf('|');
      opts.traditions.push(
        sep === -1
          ? { name: raw.trim(), focus: '' }
          : { name: raw.slice(0, sep).trim(), focus: raw.slice(sep + 1).trim() }
      );
    } else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function slugify(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'tradition';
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
    console.log('Usage: node init-lineage.mjs --title <title> --input <articles/<slug>/essay.md> --tradition "Name|Focus" [...] [--out <dir>]');
    process.exit(0);
  }
  if (!opts.title.trim() || opts.inputs.length === 0 || opts.traditions.length === 0) {
    console.error('Error: --title, --input, and at least one --tradition are required.');
    process.exit(1);
  }
  const articleDir = detectArticleDir(opts.inputs);
  const today = new Date().toISOString().slice(0, 10);
  const outDir = path.resolve(
    opts.out ||
      (articleDir
        ? path.join(articleDir, 'intellectual-lineage')
        : path.join('analyses', `intellectual-lineage-${slugify(opts.title)}-${today}`))
  );
  fs.mkdirSync(path.join(outDir, 'traditions'), { recursive: true });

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

  const used = new Map();
  const traditions = opts.traditions.map((t) => {
    const base = slugify(t.name);
    const c = used.get(base) || 0;
    used.set(base, c + 1);
    const slug = c === 0 ? base : `${base}-${c + 1}`;
    const file = `traditions/${slug}.md`;
    return {
      name: t.name,
      slug,
      focus: t.focus || `Trace intellectual precursors and rivals within ${t.name}.`,
      file,
      outputPath: path.join(outDir, file),
    };
  });

  const manifest = {
    schemaVersion: 1,
    kind: 'intellectual-lineage',
    title: opts.title.trim(),
    createdAt: new Date().toISOString(),
    outputDir: outDir,
    lineageJsonFile: 'lineage.json',
    summaryFile: 'summary.md',
    suggestedEditsFile: 'suggested-edits.md',
    inputs: resolvedInputs,
    traditions,
  };

  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ status: 'initialized', manifestPath, outputDir: outDir, traditions }, null, 2));
}

main();
