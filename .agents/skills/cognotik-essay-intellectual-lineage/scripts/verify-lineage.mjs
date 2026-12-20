#!/usr/bin/env node
/**
 * verify-lineage.mjs
 * Validates intellectual-lineage/ (manifest.json, lineage.json, summary.md, traditions/*.md, index.html).
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function main() {
  const args = process.argv.slice(2);
  const idx = args.indexOf('--dir');
  if (args.includes('--help') || idx === -1 || !args[idx + 1]) {
    console.log('Usage: node verify-lineage.mjs --dir <intellectual-lineage-dir>');
    process.exit(args.includes('--help') ? 0 : 1);
  }
  const dir = path.resolve(args[idx + 1]);
  const errors = [];
  const warnings = [];
  const manifestPath = path.join(dir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    console.error(`FAIL: Missing manifest.json in ${dir}`);
    process.exit(1);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const lineagePath = path.join(dir, 'lineage.json');
  if (!fs.existsSync(lineagePath)) {
    errors.push('Missing lineage.json');
  } else {
    try {
      const l = JSON.parse(fs.readFileSync(lineagePath, 'utf8'));
      if (!Array.isArray(l.precursors) || l.precursors.length === 0) errors.push('lineage.json must contain precursors[]');
    } catch (err) {
      errors.push(`Invalid lineage.json: ${err.message}`);
    }
  }
  const summaryPath = path.join(dir, 'summary.md');
  if (!fs.existsSync(summaryPath) || fs.readFileSync(summaryPath, 'utf8').trim().length < 100) {
    errors.push('Missing or too-short summary.md');
  }
  for (const t of manifest.traditions || []) {
    const abs = path.join(dir, t.file);
    if (!fs.existsSync(abs) || fs.readFileSync(abs, 'utf8').trim().length < 80) {
      errors.push(`Missing or too-short tradition report: ${t.file}`);
    }
  }
  if (!fs.existsSync(path.join(dir, 'index.html'))) {
    warnings.push('Missing index.html viewer (run render-lineage.mjs --dir <out>).');
  }
  if (errors.length > 0) {
    console.error(`FAIL: ${errors.length} error(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`PASS: Intellectual lineage verified (${(manifest.traditions || []).length} traditions, ${warnings.length} warning(s)).`);
  for (const w of warnings) console.warn(`  - [WARN] ${w}`);
}

main();
