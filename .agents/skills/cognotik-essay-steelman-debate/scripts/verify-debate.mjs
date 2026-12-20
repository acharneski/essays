#!/usr/bin/env node
/**
 * verify-debate.mjs
 * Validates a steelman-debate directory (manifest.json, rounds/*.md, cruxes.md, index.html).
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function main() {
  const args = process.argv.slice(2);
  const idx = args.indexOf('--dir');
  if (args.includes('--help') || idx === -1 || !args[idx + 1]) {
    console.log('Usage: node verify-debate.mjs --dir <steelman-debate-dir>');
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
  const cruxesPath = path.join(dir, 'cruxes.md');
  if (!fs.existsSync(cruxesPath) || fs.readFileSync(cruxesPath, 'utf8').trim().length < 100) {
    errors.push('Missing or too-short cruxes.md');
  }
  for (const r of manifest.rounds || []) {
    for (const f of [r.advocateFile, r.adversaryFile]) {
      const abs = path.join(dir, f);
      if (!fs.existsSync(abs) || fs.readFileSync(abs, 'utf8').trim().length < 80) {
        errors.push(`Missing or too-short round transcript: ${f}`);
      }
    }
  }
  if (!fs.existsSync(path.join(dir, 'index.html'))) {
    warnings.push('Missing index.html viewer (run render-debate.mjs --dir <out>).');
  }
  if (errors.length > 0) {
    console.error(`FAIL: ${errors.length} error(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`PASS: Steelman debate verified (${(manifest.rounds || []).length} rounds, ${warnings.length} warning(s)).`);
  for (const w of warnings) console.warn(`  - [WARN] ${w}`);
}

main();
