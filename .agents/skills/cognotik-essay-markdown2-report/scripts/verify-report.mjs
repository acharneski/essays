#!/usr/bin/env node
/**
 * verify-report.mjs
 * Deterministic verifier for a Markdown2 rich report directory.
 * - Runs m2 validate (zero diagnostics required)
 * - Parses report.md via @markdown2/core and checks component richness & JSON invariants
 * - Validates Plotly, Vega-Lite (inline data only), DataCalculator JSON, GeoJSON payloads
 * - Checks accessibility (describedby coverage), relative links, and zero absolute paths
 * Zero external dependencies (Node.js ESM >= 20.11).
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MONOREPO_ROOT = path.resolve(HERE, '../../../../..');

const FENCE_TO_MIME = {
  mermaid: 'text/vnd.mermaid',
  dot: 'text/vnd.graphviz',
  graphviz: 'text/vnd.graphviz',
  wavedrom: 'text/vnd.wavedrom',
  math: 'application/x-tex',
  x3d: 'model/x3d+xml',
  csv: 'text/csv',
  tsv: 'text/tab-separated-values',
  plotly: 'application/vnd.plotly.v1+json',
  'vega-lite': 'application/vnd.vegalite.v5+json',
  vegalite: 'application/vnd.vegalite.v5+json',
  geojson: 'application/geo+json',
  tartlet: 'text/vnd.tartlet',
  datacalc: 'text/vnd.datacalc',
  rts: 'text/vnd.rts',
  observatory: 'text/vnd.rts',
  'r-live': 'text/vnd.rts',
};

function printHelp() {
  console.log(`Usage: node verify-report.mjs --dir <report-dir> [options]

Options:
  --dir <path>             Report directory to verify (required)
  --min-resources <n>      Minimum rich component count (default: 3)
  --min-modalities <n>     Minimum distinct modalities (default: 2)
  --strict                 Treat warnings as errors
  -h, --help               Show this help
`);
}

function parseArgs(argv) {
  const opts = {
    dir: '',
    minResources: 3,
    minModalities: 2,
    strict: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--dir') opts.dir = argv[++i] || '';
    else if (a === '--min-resources') opts.minResources = Number(argv[++i] || 3);
    else if (a === '--min-modalities') opts.minModalities = Number(argv[++i] || 2);
    else if (a === '--strict') opts.strict = true;
    else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function resolveFirst(candidates) {
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return c;
  }
  return null;
}

function classifyModality(mime, attrs = new Map()) {
  if (
    mime === 'text/vnd.mermaid' ||
    mime === 'text/vnd.graphviz' ||
    mime === 'text/vnd.wavedrom' ||
    mime === 'image/svg+xml'
  ) {
    return 'diagram';
  }
  if (
    mime === 'application/vnd.plotly.v1+json' ||
    mime === 'application/vnd.vegalite.v5+json' ||
    mime === 'application/vnd.google.charts+json' ||
    mime === 'application/geo+json'
  ) {
    return 'plot';
  }
  if (mime === 'text/csv' || mime === 'text/tab-separated-values') {
    return 'table';
  }
  if (
    mime === 'text/vnd.datacalc' ||
    mime === 'application/vnd.datacalc+json' ||
    mime === 'model/x3d+xml' ||
    mime === 'model/x3d-vrml' ||
    mime === 'model/vrml' ||
    mime === 'text/vnd.tartlet' ||
    mime === 'text/vnd.rts' ||
    mime === 'text/vnd.observatory.r' ||
    attrs.has('md2-tabs')
  ) {
    return 'interactive';
  }
  if (mime === 'application/x-tex' || mime === 'application/mathml+xml') {
    return 'math';
  }
  if (mime === 'text/css') return 'style';
  return 'other';
}

function containsKeyDeep(obj, forbiddenKeys) {
  if (!obj || typeof obj !== 'object') return false;
  if (Array.isArray(obj)) {
    return obj.some((v) => containsKeyDeep(v, forbiddenKeys));
  }
  for (const [k, v] of Object.entries(obj)) {
    if (forbiddenKeys.has(k) && typeof v === 'string' && v.trim() !== '') {
      return true;
    }
    if (containsKeyDeep(v, forbiddenKeys)) return true;
  }
  return false;
}

function validateTypedPayload(mime, text, label, errors, warnings) {
  const trimmed = String(text || '').trim();
  if (!trimmed) {
    errors.push(`${label} (${mime}): payload is empty`);
    return;
  }

  if (mime === 'application/vnd.plotly.v1+json') {
    try {
      const obj = JSON.parse(trimmed);
      if (!obj || typeof obj !== 'object' || !Array.isArray(obj.data) || obj.data.length === 0) {
        errors.push(`${label} (Plotly): JSON must have a non-empty "data" array`);
      }
    } catch (e) {
      errors.push(`${label} (Plotly): invalid JSON (${e.message})`);
    }
  } else if (mime === 'application/vnd.vegalite.v5+json') {
    try {
      const obj = JSON.parse(trimmed);
      if (!obj || typeof obj !== 'object') {
        errors.push(`${label} (Vega-Lite): JSON root must be an object`);
        return;
      }
      if (containsKeyDeep(obj, new Set(['url', 'href']))) {
        errors.push(`${label} (Vega-Lite): remote "url"/"href" is forbidden; use inline data.values`);
      }
      const hasInline = Boolean(obj.data?.values || obj.datasets || obj.layer || obj.concat || obj.hconcat || obj.vconcat);
      if (!hasInline) {
        warnings.push(`${label} (Vega-Lite): no inline data.values or datasets detected at top level`);
      }
    } catch (e) {
      errors.push(`${label} (Vega-Lite): invalid JSON (${e.message})`);
    }
  } else if (mime === 'application/vnd.datacalc+json') {
    try {
      const obj = JSON.parse(trimmed);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
        errors.push(`${label} (DataCalculator JSON): root must be an object`);
      }
    } catch (e) {
      errors.push(`${label} (DataCalculator JSON): invalid JSON (${e.message})`);
    }
  } else if (mime === 'application/geo+json') {
    try {
      const obj = JSON.parse(trimmed);
      if (!obj || typeof obj !== 'object' || typeof obj.type !== 'string') {
        errors.push(`${label} (GeoJSON): JSON must have a GeoJSON "type" field`);
      }
    } catch (e) {
      errors.push(`${label} (GeoJSON): invalid JSON (${e.message})`);
    }
  } else if (mime === 'application/json') {
    try {
      JSON.parse(trimmed);
    } catch (e) {
      errors.push(`${label} (JSON): invalid JSON (${e.message})`);
    }
  } else if (mime === 'text/csv' || mime === 'text/tab-separated-values') {
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      warnings.push(`${label} (${mime}): fewer than 2 non-empty rows`);
    }
  }
}

function scanFences(prose) {
  const out = [];
  const lines = String(prose || '').split(/\r?\n/);
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;
  let lang = '';
  let buf = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!inFence) {
      const m = trimmed.match(/^(`{3,}|~{3,})\s*([A-Za-z0-9_.-]+)?/);
      if (m) {
        inFence = true;
        fenceChar = m[1][0];
        fenceLen = m[1].length;
        lang = (m[2] || '').toLowerCase();
        buf = [];
      }
    } else {
      const closeRe = new RegExp(`^${fenceChar}{${fenceLen},}\\s*$`);
      if (closeRe.test(trimmed)) {
        inFence = false;
        if (FENCE_TO_MIME[lang]) {
          out.push({ mime: FENCE_TO_MIME[lang], lang, body: buf.join('\n') });
        }
      } else {
        buf.push(line);
      }
    }
  }
  return out;
}

function checkRelativeLinks(markdown, baseDir, fileLabel, errors) {
  const re = /\[[^\]]*\]\(([^)\s]+)\)/g;
  let m;
  while ((m = re.exec(markdown)) !== null) {
    const raw = m[1].trim();
    if (
      !raw ||
      raw.startsWith('#') ||
      raw.startsWith('http://') ||
      raw.startsWith('https://') ||
      raw.startsWith('mailto:') ||
      raw.startsWith('data:')
    ) {
      continue;
    }
    const clean = raw.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = path.resolve(baseDir, clean);
    if (!fs.existsSync(target)) {
      errors.push(`${fileLabel}: broken relative link "${raw}"`);
    }
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    process.exit(0);
  }
  if (!opts.dir) {
    throw new Error('Missing required option: --dir <report-dir>');
  }

  const dirAbs = path.resolve(opts.dir);
  const errors = [];
  const warnings = [];

  const reportPath = path.join(dirAbs, 'report.md');
  const manifestPath = path.join(dirAbs, 'manifest.json');
  const indexPath = path.join(dirAbs, 'index.html');
  const editsPath = path.join(dirAbs, 'suggested-edits.md');

  for (const [label, p] of [
    ['report.md', reportPath],
    ['manifest.json', manifestPath],
    ['index.html', indexPath],
  ]) {
    if (!fs.existsSync(p) || fs.statSync(p).size === 0) {
      errors.push(`Missing or empty required file: ${label}`);
    }
  }

  const m2Cli = resolveFirst([
    process.env.MARKDOWN2_CLI,
    path.join(MONOREPO_ROOT, 'Tools/tools/Markdown2/packages/core/dist/bin/m2.js'),
    path.resolve('Tools/tools/Markdown2/packages/core/dist/bin/m2.js'),
    path.resolve('../Tools/tools/Markdown2/packages/core/dist/bin/m2.js'),
  ]);

  const corePath = resolveFirst([
    process.env.MARKDOWN2_CORE,
    path.join(MONOREPO_ROOT, 'Tools/tools/Markdown2/packages/core/dist/index.js'),
    path.resolve('Tools/tools/Markdown2/packages/core/dist/index.js'),
    path.resolve('../Tools/tools/Markdown2/packages/core/dist/index.js'),
  ]);

  // 1. Run canonical m2 validate CLI
  if (fs.existsSync(reportPath) && m2Cli) {
    try {
      execFileSync(process.execPath, [m2Cli, 'validate', reportPath], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (err) {
      const stderr = String(err.stderr || err.stdout || err.message).trim();
      errors.push(`m2 validate failed: ${stderr}`);
    }
  } else if (!m2Cli) {
    warnings.push('m2 CLI not found locally; skipped CLI validation');
  }

  // 2. Inspect AST, components, payloads, accessibility, and links
  const stats = {
    resources: 0,
    modalities: [],
    diagramsWithoutAlt: 0,
    diagnostics: 0,
  };

  if (fs.existsSync(reportPath)) {
    const reportText = fs.readFileSync(reportPath, 'utf8');
    if (/\/(home|Users)\/[A-Za-z0-9._-]+\//.test(reportText)) {
      errors.push('report.md contains an absolute local filesystem path (/home/... or /Users/...)');
    }
    if (/Draft Scaffold:/.test(reportText)) {
      warnings.push('report.md still contains starter scaffold banner text');
    }
    checkRelativeLinks(reportText, dirAbs, 'report.md', errors);

    if (corePath) {
      const core = await import(pathToFileURL(corePath).href);
      const doc = core.parse(reportText);
      stats.diagnostics = doc.diagnostics.length;
      for (const d of doc.diagnostics) {
        errors.push(`Markdown2 diagnostic (line ${d.line + 1}): ${d.code} — ${d.message}`);
      }

      const modalities = new Set();
      const decoder = new TextDecoder('utf-8', { fatal: false });
      const children = doc.children;

      for (let i = 0; i < children.length; i++) {
        const node = children[i];
        if (node.kind === 'resource') {
          const rel = String(node.rel || 'inline').toLowerCase();
          if (rel === 'metadata' || rel === 'describedby') continue;

          const mime = String(node.resource.type || '').split(';')[0].trim().toLowerCase();
          const attrs = node.resource.attributes || new Map();
          const label = node.token || node.id || `line:${node.startLine + 1}`;
          const modality = classifyModality(mime, attrs);

          if (modality !== 'style') {
            stats.resources += 1;
            modalities.add(modality);
          }

          if (!attrs.get('title') && modality !== 'style') {
            warnings.push(`${label} (${mime}): missing human-readable title attribute`);
          }

          // Only validate UTF-8 text payloads (skip encoded/uri/binary payloads)
          const enc = node.resource.encoding || [];
          const isPlainUtf8 = enc.length === 0 || (enc.length === 1 && enc[0] === 'utf-8');
          if (isPlainUtf8) {
            const payloadText = decoder.decode(node.resource.payload);
            validateTypedPayload(mime, payloadText, label, errors, warnings);
          }

          if (modality === 'diagram') {
            const next = children[i + 1];
            const hasAlt =
              next &&
              next.kind === 'resource' &&
              String(next.rel || '').toLowerCase() === 'describedby';
            if (!hasAlt) {
              stats.diagramsWithoutAlt += 1;
              warnings.push(`${label} (${mime}): diagram has no immediately following rel="describedby" resource`);
            }
          }
        } else if (node.kind === 'prose') {
          for (const f of scanFences(node.text)) {
            const modality = classifyModality(f.mime);
            stats.resources += 1;
            modalities.add(modality);
            validateTypedPayload(f.mime, f.body, `fence:${f.lang}`, errors, warnings);
          }
        }
      }

      stats.modalities = [...modalities].sort();
      if (stats.resources < opts.minResources) {
        warnings.push(`Found ${stats.resources} rich component(s); recommended minimum is ${opts.minResources}`);
      }
      if (stats.modalities.length < opts.minModalities) {
        warnings.push(`Found ${stats.modalities.length} distinct modality/modalities (${stats.modalities.join(', ')}); recommended minimum is ${opts.minModalities}`);
      }
    }
  }

  if (fs.existsSync(manifestPath)) {
    const rawManifest = fs.readFileSync(manifestPath, 'utf8');
    if (/\/(home|Users)\/[A-Za-z0-9._-]+\//.test(rawManifest)) {
      errors.push('manifest.json contains an absolute local filesystem path');
    }
    try {
      JSON.parse(rawManifest);
    } catch (e) {
      errors.push(`manifest.json is not valid JSON: ${e.message}`);
    }
  }

  if (fs.existsSync(editsPath)) {
    checkRelativeLinks(fs.readFileSync(editsPath, 'utf8'), dirAbs, 'suggested-edits.md', errors);
  }

  const ok = errors.length === 0 && (!opts.strict || warnings.length === 0);
  console.log(
    JSON.stringify(
      {
        ok,
        dir: dirAbs,
        stats,
        errors,
        warnings,
      },
      null,
      2
    )
  );
  process.exit(ok ? 0 : 1);
}

main().catch((err) => {
  console.error(JSON.stringify({ ok: false, error: err.message }));
  process.exit(1);
});
