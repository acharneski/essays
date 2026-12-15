#!/usr/bin/env node
/**
 * init-presentation.mjs
 *
 * Scaffolds a persuasive essay presentation workspace, auto-extracts structured
 * essay metadata when given an articles/<slug>/essay.json (or its directory),
 * selects a recommended rhetorical arc, and writes manifest.json + source-extract.json.
 *
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function printHelp() {
  console.log(`Usage:
  node init-presentation.mjs --essay <path> [options]

Options:
  --essay <path>       Path to essay.json, an articles/<slug>/ directory, or a markdown file (required)
  --out <dir>          Output directory (default: articles/<slug>/presentation or presentations/<slug>)
  --audience <text>    Target audience description
  --goal <text>        Desired belief or action shift (call to action)
  --arc <name>         Rhetorical arc: auto | monroe-sparkline | scqa-technical | narrative-sparkline (default: auto)
  --duration <min>     Target presentation duration in minutes (default: 12)
  --analysis <path>    Optional companion analysis file (e.g. multiperspective/game-theory summary.md), repeatable
  --help               Show this help message
`);
}

function slugify(value) {
  return (
    String(value)
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'essay'
  );
}

function parseArgs(argv) {
  const opts = {
    essay: '',
    out: '',
    audience: 'Thoughtful, skeptical general/domain readers',
    goal: 'Persuade the audience to adopt the essay’s core framing and act on its implications',
    arc: 'auto',
    duration: 12,
    analyses: [],
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    switch (arg) {
      case '--help':
      case '-h':
        opts.help = true;
        break;
      case '--essay':
        opts.essay = next();
        break;
      case '--out':
        opts.out = next();
        break;
      case '--audience':
        opts.audience = next();
        break;
      case '--goal':
        opts.goal = next();
        break;
      case '--arc':
        opts.arc = next();
        break;
      case '--duration':
        opts.duration = Number(next()) || 12;
        break;
      case '--analysis':
        opts.analyses.push(next());
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

function recommendArc(classification) {
  const mode = classification?.mode || '';
  const type = classification?.type || '';
  if (mode === 'narrative' || type === 'fiction' || type === 'poem' || type === 'dialogue') {
    return 'narrative-sparkline';
  }
  if (mode === 'formal' || type === 'technical' || type === 'reference') {
    return 'scqa-technical';
  }
  return 'monroe-sparkline';
}

function extractMarkdownTitle(mdText, fallbackSlug) {
  const h1 = mdText.match(/^#\s+(.+)$/m);
  return h1 ? h1[1].trim() : fallbackSlug;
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

  if (!opts.essay) {
    console.error('Error: --essay is required.');
    process.exit(1);
  }

  const inputAbs = path.resolve(opts.essay);
  if (!fs.existsSync(inputAbs)) {
    console.error(`Error: Essay path does not exist: ${inputAbs}`);
    process.exit(1);
  }

  const stat = fs.statSync(inputAbs);
  let essayJsonPath = null;
  let sourceMdPath = null;
  let slug = '';
  let essayData = null;

  if (stat.isDirectory()) {
    slug = slugify(path.basename(inputAbs));
    const candidateJson = path.join(inputAbs, 'essay.json');
    const candidateSource = path.join(inputAbs, 'source.md');
    if (fs.existsSync(candidateJson)) essayJsonPath = candidateJson;
    if (fs.existsSync(candidateSource)) sourceMdPath = candidateSource;
  } else if (inputAbs.endsWith('.json')) {
    essayJsonPath = inputAbs;
    const siblingSource = path.join(path.dirname(inputAbs), 'source.md');
    if (fs.existsSync(siblingSource)) sourceMdPath = siblingSource;
  } else {
    sourceMdPath = inputAbs;
    slug = slugify(path.basename(inputAbs, path.extname(inputAbs)));
    const siblingJson = path.join(path.dirname(inputAbs), 'essay.json');
    if (fs.existsSync(siblingJson)) essayJsonPath = siblingJson;
  }

  if (essayJsonPath) {
    essayData = JSON.parse(fs.readFileSync(essayJsonPath, 'utf8'));
    slug = essayData.slug || slug || slugify(essayData.title || 'essay');
  }

  const title =
    essayData?.title ||
    (sourceMdPath ? extractMarkdownTitle(fs.readFileSync(sourceMdPath, 'utf8'), slug) : slug);

  // Default output location: inside articles/<slug>/presentation if essay came from articles/<slug>/
  let defaultOut;
  if (essayJsonPath && path.basename(path.dirname(path.dirname(essayJsonPath))) === 'articles') {
    defaultOut = path.join(path.dirname(essayJsonPath), 'presentation');
  } else {
    defaultOut = path.resolve('presentations', slug);
  }
  const outDir = path.resolve(opts.out || defaultOut);
  fs.mkdirSync(outDir, { recursive: true });

  const resolvedAnalyses = [];
  for (const a of opts.analyses) {
    const abs = path.resolve(a);
    if (!fs.existsSync(abs)) {
      console.error(`Error: Analysis path does not exist: ${abs}`);
      process.exit(1);
    }
    resolvedAnalyses.push(abs);
  }

  const recommendedArc =
    opts.arc === 'auto' ? recommendArc(essayData?.classification) : opts.arc;

  const targetSlides = Math.max(8, Math.min(18, Math.round(opts.duration * 1.0)));

  const sourceExtract = essayData
    ? {
        slug,
        title: essayData.title,
        subtitle: essayData.subtitle ?? null,
        classification: essayData.classification ?? null,
        abstract: essayData.abstract ?? null,
        one_line_summary: essayData.one_line_summary ?? null,
        central_question: essayData.central_question ?? null,
        thesis: essayData.thesis ?? null,
        points: essayData.points ?? [],
        counterpoints: essayData.counterpoints ?? [],
        examples: essayData.examples ?? [],
        falsifiers: essayData.falsifiers ?? [],
        claims: essayData.claims ?? [],
        sections: essayData.sections ?? [],
        topics: essayData.topics ?? [],
      }
    : {
        slug,
        title,
        note: 'No essay.json found; read sourceMdPath directly to extract thesis, points, counterpoints, and examples.',
      };

  const sourceExtractPath = path.join(outDir, 'source-extract.json');
  fs.writeFileSync(sourceExtractPath, `${JSON.stringify(sourceExtract, null, 2)}\n`, 'utf8');

  const manifest = {
    schemaVersion: 1,
    kind: 'persuasive-essay-presentation',
    slug,
    title,
    createdAt: new Date().toISOString(),
    outputDir: outDir,
    essayJsonPath,
    sourceMdPath,
    companionAnalyses: resolvedAnalyses,
    audience: opts.audience,
    goal: opts.goal,
    recommendedArc,
    durationMinutes: opts.duration,
    targetSlideCount: targetSlides,
    viewport: { width: 1920, height: 1080 },
    progressiveReveal: true,
    files: {
      sourceExtract: sourceExtractPath,
      strategy: path.join(outDir, 'strategy.md'),
      storyboard: path.join(outDir, 'storyboard.json'),
      presentation: path.join(outDir, 'presentation.html'),
      narration: path.join(outDir, 'narration.json'),
    },
  };

  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  console.log(
    JSON.stringify(
      {
        status: 'initialized',
        manifestPath,
        outputDir: outDir,
        slug,
        title,
        recommendedArc,
        targetSlideCount: targetSlides,
        hasEssayJson: Boolean(essayJsonPath),
        files: manifest.files,
      },
      null,
      2
    )
  );
}

main();
