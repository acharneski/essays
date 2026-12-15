#!/usr/bin/env node
/**
 * verify-game-analysis.mjs
 *
 * Verifies a completed game theory analysis directory:
 *  - manifest.json exists and is valid
 *  - model.md exists, is non-empty, has an H1 heading, and is linked from summary.md
 *  - every battery module in manifest.json has a non-empty analyses/<slug>.md file
 *    with an H1 heading and is linked from summary.md
 *  - all relative Markdown links across summary.md, model.md, and analyses/*.md
 *    resolve to existing files on disk
 *
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function printHelp() {
  console.log(`Usage:
  node verify-game-analysis.mjs --dir <output-dir> [--json]

Options:
  --dir <path>   Path to the game theory analysis output directory (required)
  --json         Print machine-readable JSON output
  --help         Show this help message
`);
}

function parseArgs(argv) {
  const opts = { dir: '', json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--dir') {
      if (i + 1 >= argv.length) throw new Error('Missing value for --dir');
      opts.dir = argv[++i];
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

function extractRelativeLinks(markdown) {
  const stripped = markdown.replace(/```[\s\S]*?```/g, '');
  const links = [];
  const regex = /(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let match;
  while ((match = regex.exec(stripped)) !== null) {
    let target = match[1].trim();
    if (
      !target ||
      target.startsWith('#') ||
      /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target)
    ) {
      continue;
    }
    target = target.split('#')[0].split('?')[0];
    if (!target) continue;
    links.push(decodeURIComponent(target));
  }
  return links;
}

function checkMarkdownLinks(absFile, relLabel, errors) {
  const content = fs.readFileSync(absFile, 'utf8');
  const links = extractRelativeLinks(content);
  const resolvedSet = new Set();
  for (const target of links) {
    const resolved = path.resolve(path.dirname(absFile), target);
    resolvedSet.add(resolved);
    if (!fs.existsSync(resolved)) {
      errors.push(`Broken link in "${relLabel}": "${target}" -> ${resolved}`);
    }
  }
  return { content: content.trim(), resolvedSet };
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

  if (!opts.dir) {
    console.error('Error: --dir is required.');
    process.exit(1);
  }

  const outDir = path.resolve(opts.dir);
  const manifestPath = path.join(outDir, 'manifest.json');
  const errors = [];
  const warnings = [];

  if (!fs.existsSync(manifestPath)) {
    errors.push(`Missing manifest.json at ${manifestPath}`);
    return reportAndExit(opts.json, outDir, errors, warnings, null);
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in manifest.json: ${err.message}`);
    return reportAndExit(opts.json, outDir, errors, warnings, null);
  }

  const modelRel = manifest.modelFile || 'model.md';
  const modelPath = path.join(outDir, modelRel);
  const summaryRel = manifest.summaryFile || 'summary.md';
  const summaryPath = path.join(outDir, summaryRel);
  const battery = Array.isArray(manifest.battery) ? manifest.battery : [];

  if (battery.length === 0) {
    errors.push('manifest.json contains no analysis battery modules.');
  }

  // 1. Validate model.md
  if (!fs.existsSync(modelPath)) {
    errors.push(`Missing game model file: ${modelRel}`);
  } else {
    const { content, resolvedSet } = checkMarkdownLinks(modelPath, modelRel, errors);
    if (content.length < 100) {
      errors.push(`Game model "${modelRel}" is too short (${content.length} chars).`);
    }
    if (!/^#\s+.+/m.test(content)) {
      errors.push(`Game model "${modelRel}" is missing an H1 heading.`);
    }
    if (!resolvedSet.has(summaryPath)) {
      warnings.push(`Game model "${modelRel}" does not link back to ${summaryRel}.`);
    }
  }

  // 2. Validate every battery report
  const expectedModulePaths = new Map();
  for (const mod of battery) {
    const absFile = path.resolve(outDir, mod.file);
    expectedModulePaths.set(absFile, mod);

    if (!fs.existsSync(absFile)) {
      errors.push(`Missing battery report for "${mod.name}": ${mod.file}`);
      continue;
    }

    const { content, resolvedSet } = checkMarkdownLinks(absFile, mod.file, errors);
    if (content.length < 100) {
      errors.push(`Battery report "${mod.file}" is too short (${content.length} chars).`);
    }
    if (!/^#\s+.+/m.test(content)) {
      errors.push(`Battery report "${mod.file}" is missing an H1 heading.`);
    }
    if (!resolvedSet.has(summaryPath)) {
      warnings.push(`Battery report "${mod.file}" does not link back to ${summaryRel}.`);
    }
    if (!resolvedSet.has(modelPath)) {
      warnings.push(`Battery report "${mod.file}" does not link to ${modelRel}.`);
    }
  }

  // 3. Validate summary.md and links to model.md + all battery reports
  if (!fs.existsSync(summaryPath)) {
    errors.push(`Missing summary file: ${summaryRel}`);
  } else {
    const { content, resolvedSet } = checkMarkdownLinks(summaryPath, summaryRel, errors);
    if (content.length < 100) {
      errors.push(`Summary file "${summaryRel}" is too short (${content.length} chars).`);
    }
    if (!/^#\s+.+/m.test(content)) {
      errors.push(`Summary file "${summaryRel}" is missing an H1 heading.`);
    }
    if (!resolvedSet.has(modelPath)) {
      errors.push(`Summary "${summaryRel}" is missing a link to the game model (${modelRel}).`);
    }
    for (const [absFile, mod] of expectedModulePaths.entries()) {
      if (!resolvedSet.has(absFile)) {
        errors.push(`Summary "${summaryRel}" is missing a link to battery module "${mod.name}" (${mod.file}).`);
      }
    }
  }

  reportAndExit(opts.json, outDir, errors, warnings, manifest);
}

function reportAndExit(asJson, outDir, errors, warnings, manifest) {
  const passed = errors.length === 0;
  const result = {
    passed,
    outputDir: outDir,
    title: manifest?.title ?? null,
    batteryCount: manifest?.battery?.length ?? 0,
    errorCount: errors.length,
    warningCount: warnings.length,
    errors,
    warnings,
  };

  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    if (passed) {
      console.log(
        `PASS: Game theory analysis verified (model.md + ${result.batteryCount} battery reports linked in summary.md).`
      );
    } else {
      console.error(`FAIL: ${errors.length} error(s) found in ${outDir}:`);
      for (const err of errors) {
        console.error(`  - [ERROR] ${err}`);
      }
    }
    for (const warn of warnings) {
      console.warn(`  - [WARN]  ${warn}`);
    }
  }

  process.exit(passed ? 0 : 1);
}

main();
