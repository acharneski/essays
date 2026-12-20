#!/usr/bin/env node
/**
 * verify-causal-systems.mjs
 * Validates causal-systems/ (manifest.json, causal-model.json, model.md, summary.md, analyses/*.md, index.html).
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function main() {
  const args = process.argv.slice(2);
  const idx = args.indexOf('--dir');
  if (args.includes('--help') || idx === -1 || !args[idx + 1]) {
    console.log('Usage: node verify-causal-systems.mjs --dir <causal-systems-dir>');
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
  const modelJsonPath = path.join(dir, 'causal-model.json');
  if (!fs.existsSync(modelJsonPath)) {
    errors.push('Missing causal-model.json');
  } else {
    try {
      const m = JSON.parse(fs.readFileSync(modelJsonPath, 'utf8'));
      if (!Array.isArray(m.variables) || m.variables.length === 0) errors.push('causal-model.json must define variables[]');
      if (!Array.isArray(m.edges) || m.edges.length === 0) errors.push('causal-model.json must define edges[]');
    } catch (err) {
      errors.push(`Invalid causal-model.json: ${err.message}`);
    }
  }
  for (const f of ['model.md', 'summary.md']) {
    const abs = path.join(dir, f);
    if (!fs.existsSync(abs) || fs.readFileSync(abs, 'utf8').trim().length < 100) errors.push(`Missing or too-short ${f}`);
  }
  for (const mod of manifest.battery || []) {
    const abs = path.join(dir, mod.file);
    if (!fs.existsSync(abs) || fs.readFileSync(abs, 'utf8').trim().length < 80) errors.push(`Missing or too-short battery report: ${mod.file}`);
  }
  if (!fs.existsSync(path.join(dir, 'index.html'))) {
    warnings.push('Missing index.html viewer (run render-causal-systems.mjs --dir <out>).');
  }
  if (errors.length > 0) {
    console.error(`FAIL: ${errors.length} error(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`PASS: Causal systems analysis verified (${(manifest.battery || []).length} modules, ${warnings.length} warning(s)).`);
  for (const w of warnings) console.warn(`  - [WARN] ${w}`);
}

main();
