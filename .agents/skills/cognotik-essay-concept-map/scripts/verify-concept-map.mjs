#!/usr/bin/env node
/**
 * verify-concept-map.mjs
 * Validates articles/<slug>/concept-map/:
 *   - manifest.json
 *   - concept-map.rotor via Rotor CLI (`rotor.mjs validate`) + built-in invariants & richness checks
 *   - summary.md, slices/*.md, and index.html (embedded <rotor-view>, theme sync, no absolute paths)
 * Zero external dependencies (Node.js ESM >= 22).
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MONOREPO_ROOT = path.resolve(HERE, '../../../../..');

function parseArgs(argv) {
  const opts = { dir: '', rotorCli: '', minItems: 8, minDims: 3, minViews: 2, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--dir') opts.dir = argv[++i] || '';
    else if (a === '--rotor-cli') opts.rotorCli = argv[++i] || '';
    else if (a === '--min-items') opts.minItems = Number(argv[++i] || 8);
    else if (a === '--min-dims') opts.minDims = Number(argv[++i] || 3);
    else if (a === '--min-views') opts.minViews = Number(argv[++i] || 2);
    else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function resolveRotorCli(explicitPath) {
  const candidates = [
    explicitPath ? path.resolve(explicitPath) : '',
    process.env.ROTOR_DIR ? path.join(path.resolve(process.env.ROTOR_DIR), 'dist/rotor.mjs') : '',
    path.join(MONOREPO_ROOT, 'Tools/tools/Rotor/dist/rotor.mjs'),
    path.resolve('Tools/tools/Rotor/dist/rotor.mjs'),
    path.resolve('../Tools/tools/Rotor/dist/rotor.mjs'),
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function checkBuiltInInvariants(doc, errors) {
  if (!doc || typeof doc !== 'object') {
    errors.push('concept-map.rotor is not a JSON object');
    return;
  }
  if (typeof doc.format !== 'string' || !doc.format.startsWith('rotor/')) {
    errors.push(`Invalid rotor format: "${String(doc.format)}"`);
  }
  const dims = Array.isArray(doc.dimensions) ? doc.dimensions : [];
  const items = Array.isArray(doc.items) ? doc.items : [];
  const dimMap = new Map();
  for (const d of dims) {
    if (!d?.id) {
      errors.push('Dimension missing id');
      continue;
    }
    const vals = new Set();
    const labels = new Set();
    for (const v of d.values || []) {
      vals.add(v.id);
      const low = String(v.label || '').toLowerCase();
      if (labels.has(low)) errors.push(`Duplicate value label "${v.label}" in dimension "${d.name || d.id}"`);
      labels.add(low);
    }
    dimMap.set(d.id, { dim: d, vals });
  }
  for (const item of items) {
    if (!item?.content || !String(item.content).trim()) {
      errors.push(`Item ${item?.id || '(unknown)'} has empty content`);
    }
    for (const [dId, vIds] of Object.entries(item?.coords || {})) {
      const entry = dimMap.get(dId);
      if (!entry) {
        errors.push(`Item ${item.id} references unknown dimension "${dId}"`);
        continue;
      }
      if (entry.dim.kind === 'date') {
        errors.push(`Item ${item.id} assigns coordinate to date dimension "${dId}"`);
      }
      for (const vId of vIds || []) {
        if (!entry.vals.has(vId)) {
          errors.push(`Item ${item.id} references unknown value "${vId}" on dimension "${dId}"`);
        }
      }
    }
  }
}

function checkRelativeLinks(mdPath, baseDir, errors) {
  const raw = fs.readFileSync(mdPath, 'utf8');
  const re = /\[[^\]]+\]\(([^)\s#]+)(?:#[^)\s]*)?\)/g;
  let m;
  while ((m = re.exec(raw)) !== null) {
    const href = m[1];
    if (/^(https?:|mailto:|file:|#)/i.test(href)) continue;
    const target = path.resolve(baseDir, href);
    if (!fs.existsSync(target)) {
      errors.push(`Broken relative link in ${path.basename(mdPath)}: ${href}`);
    }
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.dir) {
    console.log(
      'Usage: node verify-concept-map.mjs --dir <concept-map-dir> [--rotor-cli <path>] [--min-items 8] [--min-dims 3] [--min-views 2]'
    );
    process.exit(opts.help ? 0 : 1);
  }

  const dir = path.resolve(opts.dir);
  const errors = [];
  const warnings = [];

  const manifestPath = path.join(dir, 'manifest.json');
  let manifest = null;
  if (!fs.existsSync(manifestPath)) {
    errors.push('Missing manifest.json');
  } else {
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (manifest.kind !== 'concept-map') {
        errors.push(`manifest.json kind expected "concept-map", got "${String(manifest.kind)}"`);
      }
    } catch (err) {
      errors.push(`Invalid JSON in manifest.json: ${err.message}`);
    }
  }

  const rotorFile = manifest?.rotorFile || 'concept-map.rotor';
  const rotorPath = path.join(dir, rotorFile);
  let cubeStats = null;
  if (!fs.existsSync(rotorPath)) {
    errors.push(`Missing ${rotorFile}`);
  } else {
    try {
      const doc = JSON.parse(fs.readFileSync(rotorPath, 'utf8'));
      checkBuiltInInvariants(doc, errors);

      const rotorCli = resolveRotorCli(opts.rotorCli);
      if (rotorCli) {
        try {
          execFileSync(process.execPath, [rotorCli, 'validate', rotorPath, '--json'], { stdio: 'pipe' });
        } catch (err) {
          const msg = err.stderr?.toString() || err.stdout?.toString() || err.message;
          errors.push(`Rotor CLI validation failed: ${msg.trim()}`);
        }
      } else {
        warnings.push('Rotor CLI (dist/rotor.mjs) not found; relied on built-in invariant checks');
      }

      const dimCount = (doc.dimensions || []).length;
      const itemCount = (doc.items || []).length;
      const viewCount = (doc.views || []).length;
      let echoCount = 0;
      let unassignedCount = 0;
      for (const item of doc.items || []) {
        const coordArrays = Object.values(item.coords || {});
        const totalAssigned = coordArrays.reduce((n, a) => n + (Array.isArray(a) ? a.length : 0), 0);
        if (totalAssigned === 0) unassignedCount++;
        if (coordArrays.some((a) => Array.isArray(a) && a.length > 1)) echoCount++;
      }

      cubeStats = { dimensions: dimCount, items: itemCount, views: viewCount, echoItems: echoCount, unassignedItems: unassignedCount };

      if (dimCount < opts.minDims) errors.push(`Too few dimensions: ${dimCount} (minimum ${opts.minDims})`);
      if (itemCount < opts.minItems) errors.push(`Too few items: ${itemCount} (minimum ${opts.minItems})`);
      if (viewCount < opts.minViews) errors.push(`Too few saved views: ${viewCount} (minimum ${opts.minViews})`);
      if (itemCount > 0 && unassignedCount === itemCount) {
        errors.push('All items have empty coordinates');
      } else if (itemCount > 0 && unassignedCount / itemCount > 0.25) {
        warnings.push(`${unassignedCount}/${itemCount} items have no coordinates assigned`);
      }
      if (echoCount === 0) {
        warnings.push('No multi-valued echo items (↺) found; consider marking concepts that span 2+ themes');
      }
    } catch (err) {
      errors.push(`Invalid JSON in ${rotorFile}: ${err.message}`);
    }
  }

  const summaryPath = path.join(dir, 'summary.md');
  if (!fs.existsSync(summaryPath)) {
    errors.push('Missing summary.md');
  } else {
    const raw = fs.readFileSync(summaryPath, 'utf8');
    if (raw.trim().length < 200) errors.push('summary.md is too short (< 200 chars)');
    if (/\/(?:home|Users)\//.test(raw)) errors.push('summary.md contains absolute filesystem paths');
    checkRelativeLinks(summaryPath, dir, errors);
  }

  for (const s of manifest?.slices || []) {
    const abs = path.join(dir, s.file);
    if (!fs.existsSync(abs)) {
      errors.push(`Missing slice report: ${s.file}`);
    } else if (fs.readFileSync(abs, 'utf8').trim().length < 150) {
      errors.push(`Slice report too short (< 150 chars): ${s.file}`);
    }
  }

  const indexPath = path.join(dir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    errors.push('Missing index.html (run render-concept-map.mjs)');
  } else {
    const html = fs.readFileSync(indexPath, 'utf8');
    if (!html.includes('<rotor-view')) errors.push('index.html missing <rotor-view> element');
    const rotorTagIdx = html.indexOf('<rotor-view');
    const defineIdx = html.indexOf('defineElement(');
    if (rotorTagIdx !== -1 && defineIdx !== -1 && defineIdx < rotorTagIdx) {
      errors.push('index.html calls defineElement() before <rotor-view> is parsed (breaks inline JSON loading)');
    }
    if (!html.includes('cognotik:theme')) errors.push('index.html missing cognotik:theme persistence');
    if (/\/(?:home|Users)\//.test(html)) errors.push('index.html contains absolute filesystem paths');
  }

  const passed = errors.length === 0;
  console.log(
    JSON.stringify(
      {
        status: passed ? 'passed' : 'failed',
        dir,
        stats: cubeStats,
        errors,
        warnings,
      },
      null,
      2
    )
  );
  process.exit(passed ? 0 : 1);
}

main();
