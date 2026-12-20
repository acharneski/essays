#!/usr/bin/env node
/**
 * render-report.mjs
 * Inspects <dir>/report.md with @markdown2/core, updates manifest.json with
 * component counts, and compiles a self-contained, cognotik:theme-synced,
 * accessible interactive HTML viewer at <dir>/index.html powered by Markdown2
 * (mount() + sandboxHandlers()).
 * Zero external dependencies (Node.js ESM >= 20.11).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MONOREPO_ROOT = path.resolve(HERE, '../../../../..');
const DEFAULT_CDN_URL = 'https://md2.cognotik.com/lib/markdown2.js';
const DEFAULT_SANDBOX_BASE = 'https://md2.cognotik.com/sandbox/';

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
  console.log(`Usage: node render-report.mjs --dir <report-dir> [options]

Options:
  --dir <path>           Report directory containing report.md (required)
  --theme <name>         Default theme: dark | light | warm | highContrast (default: dark)
  --mode <mode>          cdn (ESM import) | standalone (inline UMD) (default: cdn)
  --md2-lib <path>       Explicit path to markdown2.umd.js (for standalone mode)
  --sandbox-base <url>   Sandbox iframe host URL (default: ${DEFAULT_SANDBOX_BASE})
  -h, --help             Show this help
`);
}

function parseArgs(argv) {
  const opts = {
    dir: '',
    theme: 'dark',
    mode: 'cdn',
    md2Lib: '',
    sandboxBase: DEFAULT_SANDBOX_BASE,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--dir') opts.dir = argv[++i] || '';
    else if (a === '--theme') opts.theme = argv[++i] || 'dark';
    else if (a === '--mode') opts.mode = argv[++i] || 'cdn';
    else if (a === '--md2-lib') opts.md2Lib = argv[++i] || '';
    else if (a === '--sandbox-base') opts.sandboxBase = argv[++i] || DEFAULT_SANDBOX_BASE;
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

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeScriptJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function safeScriptBody(str) {
  return String(str).replace(/<\/script/gi, '<\\/script');
}

function classifyMime(rawType, attrs = new Map()) {
  const mime = String(rawType || '').split(';')[0].trim().toLowerCase();
  if (!mime) return 'other';
  if (
    mime === 'text/vnd.mermaid' ||
    mime === 'text/vnd.graphviz' ||
    mime === 'text/vnd.wavedrom' ||
    mime === 'image/svg+xml'
  ) {
    return 'diagrams';
  }
  if (
    mime === 'application/vnd.plotly.v1+json' ||
    mime === 'application/vnd.vegalite.v5+json' ||
    mime === 'application/vnd.google.charts+json' ||
    mime === 'application/geo+json'
  ) {
    return 'plots';
  }
  if (mime === 'text/csv' || mime === 'text/tab-separated-values') {
    return 'tables';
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
  if (mime === 'text/css') return 'styles';
  return 'other';
}

function scanFencedAliases(prose) {
  const found = [];
  const lines = String(prose || '').split(/\r?\n/);
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!inFence) {
      const m = trimmed.match(/^(`{3,}|~{3,})\s*([A-Za-z0-9_.-]+)?/);
      if (m) {
        inFence = true;
        fenceChar = m[1][0];
        fenceLen = m[1].length;
        const lang = (m[2] || '').toLowerCase();
        if (FENCE_TO_MIME[lang]) {
          found.push({ type: FENCE_TO_MIME[lang], source: 'fence', lang });
        }
      }
    } else {
      const closeRe = new RegExp(`^${fenceChar}{${fenceLen},}\\s*$`);
      if (closeRe.test(trimmed)) {
        inFence = false;
      }
    }
  }
  return found;
}

async function analyzeReport(markdown) {
  const corePath = resolveFirst([
    process.env.MARKDOWN2_CORE,
    path.join(MONOREPO_ROOT, 'Tools/tools/Markdown2/packages/core/dist/index.js'),
    path.resolve('Tools/tools/Markdown2/packages/core/dist/index.js'),
    path.resolve('../Tools/tools/Markdown2/packages/core/dist/index.js'),
  ]);

  const counts = {
    totalResources: 0,
    diagrams: 0,
    plots: 0,
    tables: 0,
    interactive: 0,
    math: 0,
    styles: 0,
    other: 0,
    diagnostics: 0,
  };
  const types = new Set();

  if (corePath) {
    const core = await import(pathToFileURL(corePath).href);
    const doc = core.parse(markdown);
    counts.diagnostics = doc.diagnostics.length;
    const seenTabGroups = new Set();

    for (const child of doc.children) {
      if (child.kind === 'resource') {
        const rel = String(child.rel || 'inline').toLowerCase();
        if (rel === 'metadata' || rel === 'describedby') continue;
        const mime = String(child.resource.type || '').split(';')[0].trim().toLowerCase();
        const attrs = child.resource.attributes || new Map();
        const tabGroup = attrs.get('md2-tabs');
        if (tabGroup && tabGroup !== 'true') {
          if (!seenTabGroups.has(tabGroup)) {
            seenTabGroups.add(tabGroup);
            counts.interactive += 1;
            types.add('md2-tabs');
          }
        } else if (tabGroup === 'true') {
          counts.interactive += 1;
          types.add('md2-tabs');
        }
        const bucket = classifyMime(mime, new Map());
        if (bucket !== 'styles') {
          counts.totalResources += 1;
        }
        counts[bucket] += 1;
        if (mime) types.add(mime);
      } else if (child.kind === 'prose') {
        for (const f of scanFencedAliases(child.text)) {
          const bucket = classifyMime(f.type);
          counts.totalResources += 1;
          counts[bucket] += 1;
          types.add(f.type);
        }
      }
    }
  }

  return {
    ...counts,
    distinctTypes: [...types].sort(),
  };
}

function buildHtml({
  title,
  subtitle,
  isArticleFacet,
  reportSource,
  suggestedEditsSource,
  components,
  defaultTheme,
  mode,
  umdSource,
  sandboxBase,
}) {
  const safeTitle = esc(title);
  const safeSubtitle = esc(subtitle);
  const backEssayHref = isArticleFacet ? '../' : '';
  const libraryHref = isArticleFacet ? '../../../index.html' : '';

  const pills = [];
  if (components.diagrams > 0) pills.push(`<span class="pill pill-diag">⬡ ${components.diagrams} Diagram${components.diagrams === 1 ? '' : 's'}</span>`);
  if (components.plots > 0) pills.push(`<span class="pill pill-plot">▤ ${components.plots} Plot${components.plots === 1 ? '' : 's'}</span>`);
  if (components.tables > 0) pills.push(`<span class="pill pill-table">▦ ${components.tables} Table${components.tables === 1 ? '' : 's'}</span>`);
  if (components.interactive > 0) pills.push(`<span class="pill pill-int">⚙ ${components.interactive} Interactive</span>`);
  if (components.math > 0) pills.push(`<span class="pill pill-math">∑ ${components.math} Math</span>`);
  if (pills.length === 0) pills.push(`<span class="pill">Markdown2 Report</span>`);

  const scriptLoader =
    mode === 'standalone' && umdSource
      ? `<script>${safeScriptBody(umdSource)}</script>
<script>
  window.__MD2_LOAD__ = async () => window.markdown2;
  window.__MD2_SANDBOX_BASE__ = ${safeScriptJson(sandboxBase)};
</script>`
      : `<script type="module">
  window.__MD2_LOAD__ = () => import(${safeScriptJson(DEFAULT_CDN_URL)});
  window.__MD2_SANDBOX_BASE__ = null;
  window.dispatchEvent(new Event('md2-loader-ready'));
</script>`;

  return `<!DOCTYPE html>
<html lang="en" data-theme="${esc(defaultTheme)}" data-md2-theme="${defaultTheme === 'light' || defaultTheme === 'warm' ? 'light' : 'dark'}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <style>
    :root, [data-theme="dark"] {
      --bg: #0d1017;
      --surface: #141923;
      --surface-2: #1b2230;
      --border: #283246;
      --text: #e6ecf5;
      --muted: #93a1b8;
      --accent: #58a6ff;
      --accent-soft: rgba(88, 166, 255, 0.14);
      --ok: #3fb950;
      --warn: #d29922;
      --radius: 10px;
      --shadow: 0 8px 28px rgba(0, 0, 0, 0.35);
      color-scheme: dark;
    }
    [data-theme="light"] {
      --bg: #f6f8fb;
      --surface: #ffffff;
      --surface-2: #eef2f7;
      --border: #d6dde8;
      --text: #161d29;
      --muted: #526075;
      --accent: #0969da;
      --accent-soft: rgba(9, 105, 218, 0.1);
      --ok: #1a7f37;
      --warn: #9a6700;
      --shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
      color-scheme: light;
    }
    [data-theme="warm"] {
      --bg: #f6f1e7;
      --surface: #fcf9f2;
      --surface-2: #efe7d8;
      --border: #d9ccb6;
      --text: #272018;
      --muted: #695b49;
      --accent: #9c5221;
      --accent-soft: rgba(156, 82, 33, 0.12);
      --ok: #2e6f40;
      --warn: #9c6500;
      --shadow: 0 6px 20px rgba(48, 34, 16, 0.08);
      color-scheme: light;
    }
    [data-theme="highContrast"] {
      --bg: #000000;
      --surface: #0b0b0b;
      --surface-2: #161616;
      --border: #666666;
      --text: #ffffff;
      --muted: #d4d4d4;
      --accent: #ffdf5d;
      --accent-soft: rgba(255, 223, 93, 0.18);
      --ok: #56f000;
      --warn: #ffb300;
      --shadow: none;
      color-scheme: dark;
    }

    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      line-height: 1.65;
    }

    header.topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.7rem 1.25rem;
      background: color-mix(in srgb, var(--surface) 92%, transparent);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border);
    }
    .nav-left, .nav-right {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }
    .btn, select.theme-select {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.38rem 0.72rem;
      border-radius: 7px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      font-size: 0.85rem;
      font-weight: 500;
      text-decoration: none;
      cursor: pointer;
    }
    .btn:hover, select.theme-select:hover {
      border-color: var(--accent);
    }
    .btn.active {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--accent);
    }

    .hero {
      max-width: 1220px;
      margin: 1.4rem auto 0;
      padding: 0 1.25rem;
    }
    .hero-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.25rem 1.5rem;
      box-shadow: var(--shadow);
    }
    .hero-title {
      margin: 0 0 0.35rem;
      font-size: clamp(1.35rem, 2.2vw, 1.9rem);
      line-height: 1.25;
    }
    .hero-sub {
      margin: 0 0 0.85rem;
      color: var(--muted);
      font-size: 0.95rem;
    }
    .pills {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.22rem 0.62rem;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
      background: var(--surface-2);
      border: 1px solid var(--border);
      color: var(--text);
    }
    .pill-status {
      margin-left: auto;
      color: var(--muted);
      font-weight: 500;
    }

    .layout {
      max-width: 1220px;
      margin: 1.25rem auto 3rem;
      padding: 0 1.25rem;
      display: grid;
      grid-template-columns: 240px minmax(0, 1fr);
      gap: 1.5rem;
      align-items: start;
    }
    aside.toc {
      position: sticky;
      top: 4.4rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1rem;
      max-height: calc(100vh - 5.5rem);
      overflow-y: auto;
    }
    aside.toc h2 {
      margin: 0 0 0.6rem;
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted);
    }
    aside.toc ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.32rem;
    }
    aside.toc a {
      color: var(--muted);
      text-decoration: none;
      font-size: 0.86rem;
      display: block;
      padding: 0.18rem 0.35rem;
      border-radius: 5px;
    }
    aside.toc a:hover {
      color: var(--accent);
      background: var(--accent-soft);
    }
    aside.toc li.lvl-3 a {
      padding-left: 1rem;
      font-size: 0.82rem;
    }

    main.report-shell {
      min-width: 0;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: clamp(1.25rem, 2.5vw, 2.25rem);
      box-shadow: var(--shadow);
    }
    .panel[hidden] { display: none !important; }
    pre.raw-source {
      margin: 0;
      padding: 1rem;
      border-radius: 8px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      overflow-x: auto;
      font-size: 0.84rem;
      line-height: 1.5;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .loading-note {
      color: var(--muted);
      font-style: italic;
    }
    .error-banner {
      padding: 0.85rem 1rem;
      border-radius: 8px;
      border: 1px solid var(--warn);
      background: color-mix(in srgb, var(--warn) 12%, transparent);
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }

    @media (max-width: 900px) {
      .layout {
        grid-template-columns: 1fr;
      }
      aside.toc {
        position: static;
        max-height: none;
      }
    }
  </style>
</head>
<body>
  <header class="topbar" role="banner">
    <nav class="nav-left" aria-label="Report navigation">
      ${backEssayHref ? `<a class="btn" href="${backEssayHref}">← Back to Essay</a>` : ''}
      ${libraryHref ? `<a class="btn" href="${libraryHref}">3D Library</a>` : ''}
      <button type="button" class="btn active" id="tab-report">Rendered Report</button>
      ${suggestedEditsSource ? `<button type="button" class="btn" id="tab-edits">Suggested Edits</button>` : ''}
      <button type="button" class="btn" id="tab-source">Markdown2 Source</button>
    </nav>
    <div class="nav-right">
      <a class="btn" href="./report.md" download="report.md">↓ report.md</a>
      <label for="theme-select" class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;">Theme</label>
      <select id="theme-select" class="theme-select" aria-label="Color theme">
        <option value="dark">Dark</option>
        <option value="light">Light</option>
        <option value="warm">Warm</option>
        <option value="highContrast">High Contrast</option>
      </select>
    </div>
  </header>

  <section class="hero" aria-label="Report overview">
    <div class="hero-card">
      <h1 class="hero-title">${safeTitle}</h1>
      ${safeSubtitle ? `<p class="hero-sub">${safeSubtitle}</p>` : ''}
      <div class="pills">
        ${pills.join('\n        ')}
        <span class="pill pill-status" id="md2-status">Loading Markdown2…</span>
      </div>
    </div>
  </section>

  <div class="layout">
    <aside class="toc" aria-label="Table of contents">
      <h2>Contents</h2>
      <ul id="toc-list">
        <li><span class="loading-note">Building outline…</span></li>
      </ul>
    </aside>

    <main class="report-shell" role="main">
      <div id="error-box" class="error-banner" hidden></div>
      <div id="panel-report" class="panel">
        <div id="md2-mount"><p class="loading-note">Rendering Markdown2 components…</p></div>
      </div>
      ${
        suggestedEditsSource
          ? `<div id="panel-edits" class="panel" hidden><div id="edits-mount"></div></div>`
          : ''
      }
      <div id="panel-source" class="panel" hidden>
        <pre class="raw-source" id="raw-source-pre"></pre>
      </div>
    </main>
  </div>

  <script id="report-source-data" type="application/json">${safeScriptJson(reportSource)}</script>
  ${
    suggestedEditsSource
      ? `<script id="edits-source-data" type="application/json">${safeScriptJson(suggestedEditsSource)}</script>`
      : ''
  }
  ${scriptLoader}
  <script>
    (function () {
      const VALID_THEMES = ['dark', 'light', 'warm', 'highContrast'];
      const themeSelect = document.getElementById('theme-select');
      const statusEl = document.getElementById('md2-status');
      const errorBox = document.getElementById('error-box');
      const mountEl = document.getElementById('md2-mount');
      const tocList = document.getElementById('toc-list');
      const rawPre = document.getElementById('raw-source-pre');

      const reportSource = JSON.parse(document.getElementById('report-source-data').textContent);
      const editsDataEl = document.getElementById('edits-source-data');
      const editsSource = editsDataEl ? JSON.parse(editsDataEl.textContent) : null;
      rawPre.textContent = reportSource;

      function applyTheme(name, persist) {
        const safe = VALID_THEMES.includes(name) ? name : ${safeScriptJson(defaultTheme)};
        const scheme = safe === 'light' || safe === 'warm' ? 'light' : 'dark';
        document.documentElement.dataset.theme = safe;
        document.documentElement.dataset.md2Theme = scheme;
        if (mountEl) mountEl.dataset.md2Theme = scheme;
        if (themeSelect) themeSelect.value = safe;
        if (persist) {
          try { localStorage.setItem('cognotik:theme', safe); } catch {}
        }
      }

      const params = new URLSearchParams(location.search);
      const urlTheme = params.get('theme');
      let savedTheme = null;
      try { savedTheme = localStorage.getItem('cognotik:theme'); } catch {}
      applyTheme(urlTheme || savedTheme || ${safeScriptJson(defaultTheme)}, false);

      themeSelect.addEventListener('change', () => applyTheme(themeSelect.value, true));
      window.addEventListener('storage', (ev) => {
        if (ev.key === 'cognotik:theme' && ev.newValue) applyTheme(ev.newValue, false);
      });

      const tabs = [
        { btn: document.getElementById('tab-report'), panel: document.getElementById('panel-report') },
        { btn: document.getElementById('tab-edits'), panel: document.getElementById('panel-edits') },
        { btn: document.getElementById('tab-source'), panel: document.getElementById('panel-source') },
      ].filter((t) => t.btn && t.panel);

      for (const tab of tabs) {
        tab.btn.addEventListener('click', () => {
          for (const other of tabs) {
            const on = other === tab;
            other.btn.classList.toggle('active', on);
            other.panel.hidden = !on;
          }
        });
      }

      function slugify(s) {
        return String(s || '').toLowerCase().replace(/[^a-z0-9\\s-]/g, '').trim().replace(/\\s+/g, '-') || 'section';
      }

      function buildToc(root) {
        const headings = [...root.querySelectorAll('h1, h2, h3')];
        if (!headings.length) {
          tocList.innerHTML = '<li><span class="loading-note">No headings</span></li>';
          return;
        }
        const used = new Set();
        const items = [];
        for (const h of headings) {
          const level = Number(h.tagName.slice(1));
          if (level === 1 && headings.length > 1) continue;
          let id = h.id || slugify(h.textContent);
          let n = 2;
          while (used.has(id)) id = slugify(h.textContent) + '-' + n++;
          used.add(id);
          h.id = id;
          const li = document.createElement('li');
          li.className = 'lvl-' + level;
          const a = document.createElement('a');
          a.href = '#' + id;
          a.textContent = h.textContent.trim();
          li.appendChild(a);
          items.push(li);
        }
        tocList.replaceChildren(...items);
      }

      async function boot() {
        if (typeof window.__MD2_LOAD__ !== 'function') return;
        try {
          const md2 = await window.__MD2_LOAD__();
          if (md2.defaultCss && !document.getElementById('md2-default-css')) {
            const style = document.createElement('style');
            style.id = 'md2-default-css';
            style.textContent = md2.defaultCss;
            document.head.appendChild(style);
          }

          const sandboxOpts = window.__MD2_SANDBOX_BASE__ ? { baseUrl: window.__MD2_SANDBOX_BASE__ } : {};
          const handlers = typeof md2.sandboxHandlers === 'function' ? md2.sandboxHandlers(sandboxOpts) : undefined;

          const view = md2.mount(mountEl, reportSource, {
            baseUrl: location.href,
            handlers,
            consent: (req) => (md2.defaultConsent ? md2.defaultConsent(req) : Promise.resolve(false)),
            permissions: { allowOrigins: ['self'], logLevel: 'warn' },
            onChange: (state) => {
              const rCount = Array.isArray(state?.resources) ? state.resources.length : 0;
              const dCount = Array.isArray(state?.diagnostics) ? state.diagnostics.length : 0;
              statusEl.textContent =
                'Markdown2 · ' +
                rCount +
                ' resource' +
                (rCount === 1 ? '' : 's') +
                (dCount ? ' · ' + dCount + ' diagnostic' + (dCount === 1 ? '' : 's') : ' · valid');
              buildToc(mountEl);
            },
          });
          if (view?.ready) await view.ready;
          buildToc(mountEl);

          if (editsSource) {
            const editsMount = document.getElementById('edits-mount');
            if (editsMount) {
              md2.mount(editsMount, editsSource, {
                baseUrl: location.href,
                handlers,
                permissions: { allowOrigins: ['self'], logLevel: 'warn' },
              });
            }
          }
        } catch (err) {
          errorBox.hidden = false;
          errorBox.textContent =
            'Could not load live Markdown2 renderer (' +
            (err && err.message ? err.message : String(err)) +
            '). Showing raw source fallback below.';
          statusEl.textContent = 'Offline fallback';
          mountEl.innerHTML = '';
          const pre = document.createElement('pre');
          pre.className = 'raw-source';
          pre.textContent = reportSource;
          mountEl.appendChild(pre);
        }
      }

      if (typeof window.__MD2_LOAD__ === 'function') {
        boot();
      } else {
        window.addEventListener('md2-loader-ready', boot, { once: true });
      }
    })();
  </script>
</body>
</html>
`;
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
  const reportPath = path.join(dirAbs, 'report.md');
  if (!fs.existsSync(reportPath)) {
    throw new Error(`report.md not found in ${dirAbs}`);
  }

  const manifestPath = path.join(dirAbs, 'manifest.json');
  let manifest = {};
  if (fs.existsSync(manifestPath)) {
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    } catch {
      manifest = {};
    }
  }

  const reportSource = fs.readFileSync(reportPath, 'utf8');
  const editsPath = path.join(dirAbs, 'suggested-edits.md');
  const suggestedEditsSource = fs.existsSync(editsPath) ? fs.readFileSync(editsPath, 'utf8') : null;

  const components = await analyzeReport(reportSource);

  const title = manifest.title || path.basename(dirAbs);
  const subtitle = manifest.focus || '';
  const isArticleFacet =
    typeof manifest.isArticleFacet === 'boolean'
      ? manifest.isArticleFacet
      : /\/articles\/[^/]+\/rich-report\/?$/.test(dirAbs.replace(/\\/g, '/'));

  let umdSource = '';
  if (opts.mode === 'standalone') {
    const umdPath = resolveFirst([
      opts.md2Lib ? path.resolve(opts.md2Lib) : '',
      process.env.MARKDOWN2_UMD,
      path.join(MONOREPO_ROOT, 'Tools/tools/Markdown2/apps/lib/dist/markdown2.umd.js'),
      path.resolve('Tools/tools/Markdown2/apps/lib/dist/markdown2.umd.js'),
      path.resolve('../Tools/tools/Markdown2/apps/lib/dist/markdown2.umd.js'),
    ]);
    if (!umdPath) {
      throw new Error('Standalone mode requested, but markdown2.umd.js was not found. Pass --md2-lib or use --mode cdn.');
    }
    umdSource = fs.readFileSync(umdPath, 'utf8');
  }

  const html = buildHtml({
    title,
    subtitle,
    isArticleFacet,
    reportSource,
    suggestedEditsSource,
    components,
    defaultTheme: opts.theme,
    mode: opts.mode,
    umdSource,
    sandboxBase: opts.sandboxBase,
  });

  const indexPath = path.join(dirAbs, 'index.html');
  fs.writeFileSync(indexPath, html, 'utf8');

  manifest.updated = new Date().toISOString().slice(0, 10);
  manifest.components = components;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(
    JSON.stringify(
      {
        ok: true,
        indexPath,
        manifestPath,
        mode: opts.mode,
        components,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(JSON.stringify({ ok: false, error: err.message }));
  process.exit(1);
});
