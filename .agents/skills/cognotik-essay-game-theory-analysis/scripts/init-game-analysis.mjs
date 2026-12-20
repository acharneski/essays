#!/usr/bin/env node
/**
 * init-game-analysis.mjs
 *
 * Scaffolds a game theory analysis output directory, writes manifest.json
 * (and input.md when inline text is provided), populates the standard 6-module
 * game theory analysis battery (unless overridden), and prints a JSON execution
 * plan with exact file paths for the model and battery subagents.
 *
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_BATTERY = [
  {
    name: 'Equilibria, Dominance & Efficiency',
    slug: 'equilibria-and-dominance',
    focus:
      'Analyze strictly and weakly dominated strategies, iterated elimination (IEDS), pure and mixed-strategy Nash equilibria, subgame-perfect equilibria (if sequential), Pareto frontier, and efficiency loss (Price of Anarchy). Run solve-normal-form.mjs if game.json exists.',
  },
  {
    name: 'Repeated Play, Dynamics & Reputation',
    slug: 'repeated-and-evolutionary',
    focus:
      'Analyze shadow of the future (discount factor), Folk Theorem sustainability, trigger and reciprocal strategies (Tit-for-Tat, Grim Trigger), reputation capital, evolutionary stability (ESS), tipping points, and unraveling dynamics.',
  },
  {
    name: 'Information Asymmetry, Signaling & Credibility',
    slug: 'information-and-signaling',
    focus:
      'Analyze private information, adverse selection, moral hazard, principal-agent misalignment, costly signaling vs. cheap talk, pooling vs. separating equilibria, commitment devices, and credible vs. non-credible threats.',
  },
  {
    name: 'Coalitions, Bargaining & Power Asymmetries',
    slug: 'coalitions-and-bargaining',
    focus:
      'Analyze outside options (BATNA), bargaining leverage, side payments, coalition stability, veto players, free-rider problems, holdout dynamics, and asymmetric risk tolerance.',
  },
  {
    name: 'Mechanism Design & Incentive Re-engineering',
    slug: 'mechanism-design',
    focus:
      'Propose concrete rule, transparency, commitment, screening, audit, or exit-right changes that satisfy incentive compatibility (IC) and individual rationality (IR) to shift equilibrium outcomes toward higher social welfare.',
  },
  {
    name: 'Robustness, Edge Cases & Adversarial Exploits',
    slug: 'sensitivity-and-adversarial',
    focus:
      'Stress-test the game model against payoff mis-specification, bounded rationality, cognitive biases, irrational or spiteful actors, out-of-band collusion, regulatory capture, and meta-game shifts.',
  },
];

function printHelp() {
  console.log(`Usage:
  node init-game-analysis.mjs --title <title> [options]

Options:
  --title <text>              Title of the scenario / analysis (required)
  --out <dir>                 Output directory (default: articles/<slug>/game-theory-analysis if input is an article, else analyses/game-theory-<slug>-<YYYY-MM-DD>)
  --input <path>              Input file or directory path (repeatable)
  --input-text <text>         Inline input text (saved to <out>/input.md)
  --input-stdin               Read inline input text from stdin (saved to <out>/input.md)
  --no-default-battery        Do not include the 6-module standard battery (use only --module / --battery-json)
  --only <slugs>              Comma-separated subset of default battery slugs to include
  --module "Name|Focus"       Add a custom analysis battery module (repeatable)
  --battery-json <file>       JSON file containing an array of { name, focus, slug? } objects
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
  return slug || 'module';
}

function parseArgs(argv) {
  const opts = {
    title: '',
    out: '',
    inputs: [],
    inputText: null,
    inputStdin: false,
    useDefaultBattery: true,
    onlySlugs: null,
    customModules: [],
    batteryJson: '',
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
      case '--no-default-battery':
        opts.useDefaultBattery = false;
        break;
      case '--only':
        opts.onlySlugs = new Set(
          next()
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        );
        break;
      case '--module': {
        const raw = next();
        const sep = raw.indexOf('|');
        if (sep === -1) {
          opts.customModules.push({ name: raw.trim(), focus: '' });
        } else {
          opts.customModules.push({
            name: raw.slice(0, sep).trim(),
            focus: raw.slice(sep + 1).trim(),
          });
        }
        break;
      }
      case '--battery-json':
        opts.batteryJson = next();
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }

  return opts;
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

  const rawModules = [];
  if (opts.useDefaultBattery) {
    for (const mod of DEFAULT_BATTERY) {
      if (!opts.onlySlugs || opts.onlySlugs.has(mod.slug)) {
        rawModules.push({ ...mod });
      }
    }
  }

  if (opts.batteryJson) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(opts.batteryJson), 'utf8'));
    if (!Array.isArray(parsed)) {
      console.error('Error: --battery-json must contain a JSON array.');
      process.exit(1);
    }
    for (const item of parsed) {
      if (typeof item === 'string') {
        rawModules.push({ name: item.trim(), focus: '' });
      } else if (item && typeof item === 'object' && item.name) {
        rawModules.push({
          name: String(item.name).trim(),
          slug: item.slug ? slugify(item.slug) : undefined,
          focus: item.focus ? String(item.focus).trim() : '',
        });
      }
    }
  }

  for (const mod of opts.customModules) {
    rawModules.push(mod);
  }

  if (rawModules.length === 0) {
    console.error('Error: At least one analysis battery module is required.');
    process.exit(1);
  }

  const today = new Date().toISOString().slice(0, 10);
  const articleDir = detectArticleDir(opts.inputs);
  const defaultOut = articleDir
    ? path.join(articleDir, 'game-theory-analysis')
    : path.join('analyses', `game-theory-${slugify(opts.title)}-${today}`);
  const outDir = path.resolve(opts.out || defaultOut);
  const analysesDir = path.join(outDir, 'analyses');

  fs.mkdirSync(analysesDir, { recursive: true });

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
    inlineText = fs.readFileSync(0, 'utf8');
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

  const usedSlugs = new Map();
  const modules = rawModules.map((m) => {
    const baseSlug = m.slug ? slugify(m.slug) : slugify(m.name);
    const count = usedSlugs.get(baseSlug) || 0;
    usedSlugs.set(baseSlug, count + 1);
    const slug = count === 0 ? baseSlug : `${baseSlug}-${count + 1}`;
    const relFile = `analyses/${slug}.md`;
    return {
      name: m.name,
      slug,
      focus: m.focus || `Analyze the formalized game through the ${m.name} lens.`,
      file: relFile,
      outputPath: path.join(outDir, relFile),
    };
  });

  const manifest = {
    schemaVersion: 1,
    kind: 'game-theory-analysis',
    title: opts.title.trim(),
    createdAt: new Date().toISOString(),
    outputDir: outDir,
    modelFile: 'model.md',
    modelPath: path.join(outDir, 'model.md'),
    gameJsonFile: 'game.json',
    gameJsonPath: path.join(outDir, 'game.json'),
    summaryFile: 'summary.md',
    summaryPath: path.join(outDir, 'summary.md'),
    inputs: resolvedInputs,
    battery: modules,
  };

  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  console.log(
    JSON.stringify(
      {
        status: 'initialized',
        manifestPath,
        outputDir: outDir,
        modelPath: manifest.modelPath,
        gameJsonPath: manifest.gameJsonPath,
        summaryPath: manifest.summaryPath,
        inputs: manifest.inputs.map((i) => i.absolutePath),
        battery: manifest.battery,
      },
      null,
      2
    )
  );
}

main();
