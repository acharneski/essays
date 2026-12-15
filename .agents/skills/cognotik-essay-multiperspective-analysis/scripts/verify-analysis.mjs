#!/usr/bin/env node
/**
 * verify-analysis.mjs
 *
 * Verifies a completed multiperspective analysis directory:
 *  - manifest.json exists and is valid
 *  - summary.md exists, is non-empty, and links to every perspective report
 *  - every perspective file exists, is non-empty, has an H1 heading, and
 *    preferably links back to ../summary.md
 *  - all relative Markdown links in summary.md and perspectives/*.md resolve
 *    to existing files on disk
 *
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function printHelp() {
  console.log(`Usage:
  node verify-analysis.mjs --dir <output-dir> [--json]

Options:
  --dir <path>   Path to the multiperspective analysis output directory (required)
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

/**
 * Extracts markdown link targets [label](target), ignoring code blocks and
 * external URLs (http/https/mailto/file/#fragment-only).
 */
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
    // Strip URL fragment and query string
    target = target.split('#')[0].split('?')[0];
    if (!target) continue;
    links.push(decodeURIComponent(target));
  }
  return links;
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

  const summaryRel = manifest.summaryFile || 'summary.md';
  const summaryPath = path.join(outDir, summaryRel);
  const perspectives = Array.isArray(manifest.perspectives) ? manifest.perspectives : [];

  if (perspectives.length === 0) {
    errors.push('manifest.json contains no perspectives.');
  }

  // 1. Validate each perspective file
  const expectedPerspectivePaths = new Map();
  for (const p of perspectives) {
    const absFile = path.resolve(outDir, p.file);
    expectedPerspectivePaths.set(absFile, p);

    if (!fs.existsSync(absFile)) {
      errors.push(`Missing perspective report for "${p.name}": ${p.file}`);
      continue;
    }

    const content = fs.readFileSync(absFile, 'utf8').trim();
    if (content.length < 100) {
      errors.push(`Perspective report "${p.file}" is too short (${content.length} chars).`);
    }

    if (!/^#\s+.+/m.test(content)) {
      errors.push(`Perspective report "${p.file}" is missing an H1 heading.`);
    }

    const links = extractRelativeLinks(content);
    const resolvedTargets = new Set();
    for (const target of links) {
      const resolved = path.resolve(path.dirname(absFile), target);
      resolvedTargets.add(resolved);
      if (!fs.existsSync(resolved)) {
        errors.push(`Broken link in "${p.file}": "${target}" -> ${resolved}`);
      }
    }

    if (!resolvedTargets.has(summaryPath)) {
      warnings.push(`Perspective report "${p.file}" does not link back to ${summaryRel}.`);
    }
  }

  // 2. Validate summary.md and its links to all perspectives
  if (!fs.existsSync(summaryPath)) {
    errors.push(`Missing summary file: ${summaryRel}`);
  } else {
    const summaryContent = fs.readFileSync(summaryPath, 'utf8').trim();
    if (summaryContent.length < 100) {
      errors.push(`Summary file "${summaryRel}" is too short (${summaryContent.length} chars).`);
    }
    if (!/^#\s+.+/m.test(summaryContent)) {
      errors.push(`Summary file "${summaryRel}" is missing an H1 heading.`);
    }

    const summaryLinks = extractRelativeLinks(summaryContent);
    const linkedAbsPaths = new Set();
    for (const target of summaryLinks) {
      const resolved = path.resolve(path.dirname(summaryPath), target);
      linkedAbsPaths.add(resolved);
      if (!fs.existsSync(resolved)) {
        errors.push(`Broken link in "${summaryRel}": "${target}" -> ${resolved}`);
      }
    }

    for (const [absFile, p] of expectedPerspectivePaths.entries()) {
      if (!linkedAbsPaths.has(absFile)) {
        errors.push(`Summary "${summaryRel}" is missing a link to perspective "${p.name}" (${p.file}).`);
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
    perspectiveCount: manifest?.perspectives?.length ?? 0,
    errorCount: errors.length,
    warningCount: warnings.length,
    errors,
    warnings,
  };

  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    if (passed) {
      console.log(`PASS: Multiperspective analysis verified (${result.perspectiveCount} perspectives linked in summary.md).`);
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
