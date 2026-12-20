#!/usr/bin/env node
/**
 * init-analysis.mjs
 *
 * Scaffolds a multiperspective analysis output directory, writes manifest.json
 * (and input.md when inline text is provided), normalizes perspective slugs,
 * and prints a JSON execution plan with exact file paths for subagents.
 *
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function printHelp() {
  console.log(`Usage:
  node init-analysis.mjs --title <title> [options]

Options:
  --title <text>              Title of the analysis (required)
  --out <dir>                 Output directory (default: articles/<slug>/multiperspective-analysis if input is an article, else analyses/<slug>-<YYYY-MM-DD>)
  --input <path>              Input file or directory path (repeatable)
  --input-text <text>         Inline input text (saved to <out>/input.md)
  --input-stdin               Read inline input text from stdin (saved to <out>/input.md)
  --perspective "Name|Lens"   Perspective definition (repeatable; lens after '|' is optional)
  --perspectives-json <file>  JSON file containing an array of { name, lens } objects or strings
  --help                      Show this help message
`);
}

function slugify(value) {
  const slug = String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'perspective';
}

function parseArgs(argv) {
  const opts = {
    title: '',
    out: '',
    inputs: [],
    inputText: null,
    inputStdin: false,
    perspectives: [],
    perspectivesJson: '',
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) {
        throw new Error(`Missing value for ${arg}`);
      }
      return argv[++i];
    };

    switch (arg) {
      case '--help':
      case '-h':
        opts.help = true;
        break;
      case '--title':
        opts.title = next();
        break;
      case '--out':
        opts.out = next();
        break;
      case '--input':
        opts.inputs.push(next());
        break;
      case '--input-text':
        opts.inputText = next();
        break;
      case '--input-stdin':
        opts.inputStdin = true;
        break;
      case '--perspective': {
        const raw = next();
        const sep = raw.indexOf('|');
        if (sep === -1) {
          opts.perspectives.push({ name: raw.trim(), lens: '' });
        } else {
          opts.perspectives.push({
            name: raw.slice(0, sep).trim(),
            lens: raw.slice(sep + 1).trim(),
          });
        }
        break;
      }
      case '--perspectives-json':
        opts.perspectivesJson = next();
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }

  return opts;
}

function readStdinSync() {
  return fs.readFileSync(0, 'utf8');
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

  if (!opts.title.trim()) {
    console.error('Error: --title is required.');
    process.exit(1);
  }

  if (opts.perspectivesJson) {
    const jsonPath = path.resolve(opts.perspectivesJson);
    const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    if (!Array.isArray(parsed)) {
      console.error('Error: --perspectives-json must contain a JSON array.');
      process.exit(1);
    }
    for (const item of parsed) {
      if (typeof item === 'string') {
        opts.perspectives.push({ name: item.trim(), lens: '' });
      } else if (item && typeof item === 'object' && item.name) {
        opts.perspectives.push({
          name: String(item.name).trim(),
          lens: item.lens ? String(item.lens).trim() : '',
        });
      }
    }
  }

  if (opts.perspectives.length === 0) {
    console.error('Error: Provide at least one --perspective or --perspectives-json.');
    process.exit(1);
  }

  const today = new Date().toISOString().slice(0, 10);
  const articleDir = detectArticleDir(opts.inputs);
  const defaultOut = articleDir
    ? path.join(articleDir, 'multiperspective-analysis')
    : path.join('analyses', `${slugify(opts.title)}-${today}`);
  const outDir = path.resolve(opts.out || defaultOut);
  const perspectivesDir = path.join(outDir, 'perspectives');

  fs.mkdirSync(perspectivesDir, { recursive: true });

  const resolvedInputs = [];
  for (const inp of opts.inputs) {
    const abs = path.resolve(inp);
    if (!fs.existsSync(abs)) {
      console.error(`Error: Input path does not exist: ${abs}`);
      process.exit(1);
    }
    resolvedInputs.push({
      original: inp,
      absolutePath: abs,
      relativeToOutput: path.relative(outDir, abs).split(path.sep).join('/'),
    });
  }

  let inlineText = opts.inputText;
  if (opts.inputStdin) {
    inlineText = readStdinSync();
  }

  if (inlineText !== null) {
    const inputFile = path.join(outDir, 'input.md');
    const content = inlineText.endsWith('\n') ? inlineText : `${inlineText}\n`;
    fs.writeFileSync(inputFile, content, 'utf8');
    resolvedInputs.push({
      original: 'input.md',
      absolutePath: inputFile,
      relativeToOutput: './input.md',
    });
  }

  if (resolvedInputs.length === 0) {
    console.error('Error: Provide at least one --input, --input-text, or --input-stdin.');
    process.exit(1);
  }

  // Deduplicate slugs deterministically
  const usedSlugs = new Map();
  const normalizedPerspectives = opts.perspectives.map((p) => {
    const baseSlug = slugify(p.name);
    const count = usedSlugs.get(baseSlug) || 0;
    usedSlugs.set(baseSlug, count + 1);
    const slug = count === 0 ? baseSlug : `${baseSlug}-${count + 1}`;
    const relFile = `perspectives/${slug}.md`;
    const absFile = path.join(outDir, relFile);
    return {
      name: p.name,
      slug,
      lens: p.lens || `Analyze the input data strictly from the ${p.name} perspective.`,
      file: relFile,
      outputPath: absFile,
    };
  });

  const manifest = {
    schemaVersion: 1,
    title: opts.title.trim(),
    createdAt: new Date().toISOString(),
    outputDir: outDir,
    summaryFile: 'summary.md',
    summaryPath: path.join(outDir, 'summary.md'),
    inputs: resolvedInputs,
    perspectives: normalizedPerspectives,
  };

  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  console.log(JSON.stringify({
    status: 'initialized',
    manifestPath,
    outputDir: outDir,
    summaryPath: manifest.summaryPath,
    inputs: manifest.inputs.map((i) => i.absolutePath),
    perspectives: manifest.perspectives,
  }, null, 2));
}

main();
