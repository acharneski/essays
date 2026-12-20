#!/usr/bin/env node
/**
 * render-concept-map.mjs
 * Compiles articles/<slug>/concept-map/ (concept-map.rotor, summary.md, slices/*.md,
 * optional suggested-edits.md) into a self-contained themed HTML viewer at <dir>/index.html
 * embedding a live interactive <rotor-view> cube.
 * Zero external dependencies (Node.js ESM >= 22).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MONOREPO_ROOT = path.resolve(HERE, '../../../../..');
const DEFAULT_CDN_URL = 'https://rotor.cognotik.com/lib/rotor.js';

function parseArgs(argv) {
  const opts = { dir: '', theme: 'dark', mode: 'standalone', rotorLib: '', help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--dir') opts.dir = argv[++i] || '';
    else if (a === '--theme') opts.theme = argv[++i] || 'dark';
    else if (a === '--mode') opts.mode = argv[++i] || 'standalone';
    else if (a === '--rotor-lib') opts.rotorLib = argv[++i] || '';
    else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function resolveRotorUmd(explicitPath) {
  const candidates = [
    explicitPath ? path.resolve(explicitPath) : '',
    process.env.ROTOR_DIR ? path.join(path.resolve(process.env.ROTOR_DIR), 'dist/lib/rotor.umd.js') : '',
    path.join(MONOREPO_ROOT, 'Tools/tools/Rotor/dist/lib/rotor.umd.js'),
    path.resolve('Tools/tools/Rotor/dist/lib/rotor.umd.js'),
    path.resolve('../Tools/tools/Rotor/dist/lib/rotor.umd.js'),
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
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

function safeScriptBody(str) {
  return String(str).replace(/<\/script/gi, '<\\/script');
}

function renderInline(text) {
  let out = esc(text);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const safe = href.replace(/"/g, '&quot;');
    const ext = /^https?:\/\//i.test(safe) ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${safe}"${ext}>${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return out;
}

function mdToHtml(md) {
  const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let inCode = false;
  let codeBuf = [];
  let inUl = false;
  let inOl = false;
  let inTable = false;
  const closeLists = () => {
    if (inUl) {
      html.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      html.push('</ol>');
      inOl = false;
    }
  };
  const closeTable = () => {
    if (inTable) {
      html.push('</tbody></table></div>');
      inTable = false;
    }
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^```/.test(line)) {
      closeLists();
      closeTable();
      if (!inCode) {
        inCode = true;
        codeBuf = [];
      } else {
        html.push(`<pre><code>${esc(codeBuf.join('\n'))}</code></pre>`);
        inCode = false;
      }
      continue;
    }
    if (inCode) {
      codeBuf.push(line);
      continue;
    }
    if (!line.trim()) {
      closeLists();
      closeTable();
      continue;
    }
    if (/^---+$/.test(line.trim())) {
      closeLists();
      closeTable();
      html.push('<hr>');
      continue;
    }
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      closeLists();
      const cells = line
        .trim()
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      if (!inTable && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) {
        inTable = true;
        html.push(
          '<div class="table-wrap"><table><thead><tr>' +
            cells.map((c) => `<th>${renderInline(c)}</th>`).join('') +
            '</tr></thead><tbody>'
        );
        i++;
        continue;
      }
      if (inTable) {
        html.push('<tr>' + cells.map((c) => `<td>${renderInline(c)}</td>`).join('') + '</tr>');
        continue;
      }
    } else {
      closeTable();
    }
    const h = line.match(/^(#{1,4})\s+(.+)$/);
    if (h) {
      closeLists();
      html.push(`<h${h[1].length}>${renderInline(h[2])}</h${h[1].length}>`);
      continue;
    }
    if (line.startsWith('> ')) {
      closeLists();
      html.push(`<blockquote><p>${renderInline(line.slice(2))}</p></blockquote>`);
      continue;
    }
    const ul = line.match(/^\s*[-*]\s+(.+)$/);
    if (ul) {
      if (inOl) {
        html.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        html.push('<ul>');
        inUl = true;
      }
      html.push(`<li>${renderInline(ul[1])}</li>`);
      continue;
    }
    const ol = line.match(/^\s*\d+\.\s+(.+)$/);
    if (ol) {
      if (inUl) {
        html.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        html.push('<ol>');
        inOl = true;
      }
      html.push(`<li>${renderInline(ol[1])}</li>`);
      continue;
    }
    closeLists();
    html.push(`<p>${renderInline(line)}</p>`);
  }
  closeLists();
  closeTable();
  if (inCode) html.push(`<pre><code>${esc(codeBuf.join('\n'))}</code></pre>`);
  return html.join('\n');
}

function computeCubeStats(doc) {
  const dims = Array.isArray(doc?.dimensions) ? doc.dimensions : [];
  const items = Array.isArray(doc?.items) ? doc.items : [];
  const views = Array.isArray(doc?.views) ? doc.views : [];
  let echoItems = 0;
  for (const item of items) {
    const coords = item?.coords && typeof item.coords === 'object' ? Object.values(item.coords) : [];
    if (coords.some((arr) => Array.isArray(arr) && arr.length > 1)) echoItems++;
  }
  return {
    dimensions: dims.length,
    items: items.length,
    views: views.length,
    echoItems,
  };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.dir) {
    console.log(
      'Usage: node render-concept-map.mjs --dir <concept-map-dir> [--theme dark] [--mode standalone|cdn] [--rotor-lib <path>]'
    );
    process.exit(opts.help ? 0 : 1);
  }

  const dir = path.resolve(opts.dir);
  const manifestPath = path.join(dir, 'manifest.json');
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
  const rotorFile = manifest.rotorFile || 'concept-map.rotor';
  const rotorPath = path.join(dir, rotorFile);

  if (!fs.existsSync(rotorPath)) {
    console.error(`Error: Rotor notebook not found at ${rotorPath}`);
    process.exit(1);
  }

  const rotorDoc = JSON.parse(fs.readFileSync(rotorPath, 'utf8'));
  const stats = computeCubeStats(rotorDoc);

  let rotorScriptTag = '';
  let resolvedMode = opts.mode;
  if (opts.mode === 'standalone') {
    const umdPath = resolveRotorUmd(opts.rotorLib);
    if (umdPath) {
      const umdSource = fs.readFileSync(umdPath, 'utf8');
      rotorScriptTag = `<script>${safeScriptBody(umdSource)}\nif (window.rotor && window.rotor.defineElement) window.rotor.defineElement();</script>`;
    } else {
      resolvedMode = 'cdn';
      rotorScriptTag = `<script type="module">import { defineElement } from '${DEFAULT_CDN_URL}'; defineElement();</script>`;
    }
  } else {
    rotorScriptTag = `<script type="module">import { defineElement } from '${DEFAULT_CDN_URL}'; defineElement();</script>`;
  }

  const views = Array.isArray(rotorDoc.views) ? rotorDoc.views : [];
  const viewButtonsHtml = views
    .map(
      (v, idx) =>
        `<button type="button" class="view-pill${v.id === rotorDoc.activeView || (!rotorDoc.activeView && idx === 0) ? ' active' : ''}" data-view-id="${esc(v.id)}">${esc(v.name || v.id)}</button>`
    )
    .join('');

  const dimSummaryHtml = (rotorDoc.dimensions || [])
    .map(
      (d) =>
        `<span class="dim-chip" title="${esc(d.note || d.name)}"><strong>${esc(d.name)}</strong> (${Array.isArray(d.values) ? d.values.length : 0})</span>`
    )
    .join('');

  const docs = [];
  docs.push({
    key: 'cube',
    group: 'Interactive Cube',
    label: 'Rotatable Rotor Map',
    isCube: true,
  });

  if (fs.existsSync(path.join(dir, 'summary.md'))) {
    docs.push({
      key: 'summary.md',
      group: 'Synthesis',
      label: 'Executive Summary',
      html: mdToHtml(fs.readFileSync(path.join(dir, 'summary.md'), 'utf8')),
    });
  }

  for (const s of manifest.slices || []) {
    const abs = path.join(dir, s.file);
    if (fs.existsSync(abs)) {
      docs.push({
        key: s.file,
        group: 'Analysis Slices',
        label: s.name || s.slug,
        html: mdToHtml(fs.readFileSync(abs, 'utf8')),
      });
    }
  }

  if (fs.existsSync(path.join(dir, 'suggested-edits.md'))) {
    docs.push({
      key: 'suggested-edits.md',
      group: 'Revision Handoff',
      label: 'Suggested Edits',
      html: mdToHtml(fs.readFileSync(path.join(dir, 'suggested-edits.md'), 'utf8')),
    });
  }

  const title = manifest.title || rotorDoc.title || path.basename(path.dirname(dir));
  const navHtml = docs
    .map(
      (d, idx) =>
        `<button type="button" class="tab-btn${idx === 0 ? ' active' : ''}" data-key="${esc(d.key)}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}"><span class="tab-group">${esc(d.group)}</span><span class="tab-label">${esc(d.label)}</span></button>`
    )
    .join('');

  const panelsHtml = docs
    .map((d, idx) => {
      if (d.isCube) {
        return `<section class="panel panel-cube${idx === 0 ? ' active' : ''}" data-key="cube" role="tabpanel">
  <div class="cube-toolbar">
    <div class="view-bar" role="group" aria-label="Saved Rotor views">
      <span class="bar-label">Views:</span>
      ${viewButtonsHtml}
    </div>
    <div class="cube-actions">
      <label class="toggle-edit"><input type="checkbox" id="toggle-editable"> Sandbox Edit</label>
      <a class="action-btn" href="./${esc(rotorFile)}" download>↓ Download .rotor</a>
    </div>
  </div>
  <div class="dim-strip" aria-label="Cube dimensions">${dimSummaryHtml}</div>
  <div class="rotor-shell">
    <rotor-view id="concept-cube" theme="${esc(opts.theme === 'highContrast' ? 'dark' : opts.theme)}" controls="full" show-header="false">
      <script type="application/json">${safeScriptBody(JSON.stringify(rotorDoc, null, 2))}</script>
    </rotor-view>
  </div>
  <p class="cube-hint">Tip: Drag dimension chips between Rows, Columns, and Filter shelves, switch to <strong>Count</strong> mode to spot sparse cells, or look for <code>↺</code> badges marking concepts that bridge multiple themes.</p>
</section>`;
      }
      return `<section class="panel panel-prose${idx === 0 ? ' active' : ''}" data-key="${esc(d.key)}" role="tabpanel"><article class="prose">${d.html}</article></section>`;
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="en" data-theme="${esc(opts.theme)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>⊞ Concept Map — ${esc(title)}</title>
  <script>(()=>{try{const p=new URLSearchParams(location.search).get('theme');const t=p||localStorage.getItem('cognotik:theme')||'${esc(opts.theme)}';if(t&&t!=='auto'&&t!=='system')document.documentElement.setAttribute('data-theme',t);}catch(_){}})();</script>
  <style>
    :root,[data-theme="dark"]{
      --bg:#0f1219;--s1:#161b26;--s2:#1e2536;--bd:#2e384d;--tx:#e8edf5;--mu:#98a4bc;
      --ac:#38bdf8;--ac-s:rgba(56,189,248,.14);--ok:#34d399;
      --rotor-bg:#0f1219;--rotor-surface:#161b26;--rotor-fg:#e8edf5;--rotor-muted:#98a4bc;--rotor-accent:#38bdf8;--rotor-border:#2e384d;
    }
    [data-theme="light"]{
      --bg:#f8fafc;--s1:#ffffff;--s2:#f1f5f9;--bd:#cbd5e1;--tx:#0f172a;--mu:#475569;
      --ac:#0284c7;--ac-s:rgba(2,132,199,.12);--ok:#059669;
      --rotor-bg:#f8fafc;--rotor-surface:#ffffff;--rotor-fg:#0f172a;--rotor-muted:#475569;--rotor-accent:#0284c7;--rotor-border:#cbd5e1;
    }
    [data-theme="warm"]{
      --bg:#fbf7f0;--s1:#f5ede0;--s2:#ece0cc;--bd:#d6c6ad;--tx:#2c2218;--mu:#6e5c49;
      --ac:#b45309;--ac-s:rgba(180,83,9,.12);--ok:#15803d;
      --rotor-bg:#fbf7f0;--rotor-surface:#f5ede0;--rotor-fg:#2c2218;--rotor-muted:#6e5c49;--rotor-accent:#b45309;--rotor-border:#d6c6ad;
    }
    [data-theme="highContrast"]{
      --bg:#000000;--s1:#0a0a0a;--s2:#141414;--bd:#ffffff;--tx:#ffffff;--mu:#e2e8f0;
      --ac:#38bdf8;--ac-s:rgba(56,189,248,.28);--ok:#4ade80;
      --rotor-bg:#000000;--rotor-surface:#0a0a0a;--rotor-fg:#ffffff;--rotor-muted:#e2e8f0;--rotor-accent:#38bdf8;--rotor-border:#ffffff;
    }
    *{box-sizing:border-box}
    body{margin:0;background:var(--bg);color:var(--tx);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.55}
    a{color:var(--ac);text-decoration:none}
    a:hover{text-decoration:underline}
    header.topbar{position:sticky;top:0;z-index:20;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:12px 20px;background:var(--s1);border-bottom:1px solid var(--bd)}
    .brand{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
    .nav-links{display:flex;align-items:center;gap:10px;font-size:.86rem}
    .nav-links a{padding:4px 9px;border:1px solid var(--bd);border-radius:6px;background:var(--s2);color:var(--tx)}
    .nav-links a:hover{border-color:var(--ac);text-decoration:none}
    .title-block h1{margin:0;font-size:1.1rem;font-weight:700}
    .stats-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:3px;font-size:.78rem;color:var(--mu)}
    .stat-pill{padding:1px 7px;border-radius:999px;background:var(--s2);border:1px solid var(--bd)}
    .theme-ctrl{display:flex;align-items:center;gap:6px;font-size:.82rem;color:var(--mu)}
    .theme-ctrl select{background:var(--s2);color:var(--tx);border:1px solid var(--bd);border-radius:6px;padding:4px 8px;font-size:.82rem}
    nav.tabs{display:flex;flex-wrap:wrap;gap:6px;padding:10px 20px;background:var(--s1);border-bottom:1px solid var(--bd)}
    .tab-btn{display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:7px 12px;border:1px solid var(--bd);border-radius:8px;background:var(--s2);color:var(--tx);cursor:pointer;text-align:left;transition:border-color .15s,background .15s}
    .tab-btn:hover{border-color:var(--ac)}
    .tab-btn.active{border-color:var(--ac);background:var(--ac-s)}
    .tab-group{font-size:.66rem;text-transform:uppercase;letter-spacing:.05em;color:var(--mu)}
    .tab-label{font-size:.86rem;font-weight:600}
    main{padding:18px 20px 40px;max-width:1600px;margin:0 auto}
    .panel{display:none}
    .panel.active{display:block}
    .cube-toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;padding:10px 14px;background:var(--s1);border:1px solid var(--bd);border-radius:10px}
    .view-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
    .bar-label{font-size:.8rem;font-weight:600;color:var(--mu);margin-right:4px}
    .view-pill{padding:5px 10px;border-radius:999px;border:1px solid var(--bd);background:var(--s2);color:var(--tx);font-size:.82rem;cursor:pointer}
    .view-pill:hover{border-color:var(--ac)}
    .view-pill.active{border-color:var(--ac);background:var(--ac-s);font-weight:600}
    .cube-actions{display:flex;align-items:center;gap:10px;font-size:.82rem}
    .toggle-edit{display:inline-flex;align-items:center;gap:5px;color:var(--mu);cursor:pointer}
    .action-btn{display:inline-flex;align-items:center;gap:4px;padding:5px 10px;border:1px solid var(--bd);border-radius:6px;background:var(--s2);color:var(--tx);font-weight:600}
    .action-btn:hover{border-color:var(--ac);text-decoration:none}
    .dim-strip{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
    .dim-chip{font-size:.78rem;padding:3px 9px;border-radius:6px;background:var(--s1);border:1px solid var(--bd);color:var(--mu)}
    .dim-chip strong{color:var(--tx)}
    .rotor-shell{background:var(--s1);border:1px solid var(--bd);border-radius:10px;padding:8px;min-height:540px}
    rotor-view{display:block;width:100%}
    .cube-hint{margin:10px 4px 0;font-size:.82rem;color:var(--mu)}
    .prose{max-width:900px;margin:0 auto;padding:24px 28px;background:var(--s1);border:1px solid var(--bd);border-radius:10px}
    .prose h1,.prose h2,.prose h3,.prose h4{margin-top:1.4em;margin-bottom:.5em;line-height:1.25}
    .prose h1:first-child{margin-top:0}
    .prose p{margin:.7em 0}
    .prose ul,.prose ol{padding-left:1.5em}
    .prose blockquote{margin:1em 0;padding:.5em 1em;border-left:3px solid var(--ac);background:var(--s2);border-radius:0 6px 6px 0}
    .prose code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.88em;padding:1px 5px;border-radius:4px;background:var(--s2)}
    .prose pre{padding:12px;border-radius:8px;background:var(--s2);overflow:auto;border:1px solid var(--bd)}
    .prose pre code{padding:0;background:none}
    .table-wrap{overflow-x:auto;margin:1em 0}
    .prose table{width:100%;border-collapse:collapse;font-size:.9rem}
    .prose th,.prose td{padding:8px 10px;border:1px solid var(--bd);text-align:left;vertical-align:top}
    .prose th{background:var(--s2)}
    .prose hr{border:0;border-top:1px solid var(--bd);margin:1.5em 0}
  </style>
  ${rotorScriptTag}
</head>
<body>
  <header class="topbar">
    <div class="brand">
      <div class="nav-links">
        <a href="../">← Back to Essay</a>
        <a href="../../index.html">3D Library</a>
      </div>
      <div class="title-block">
        <h1>⊞ Concept &amp; Argument Map — ${esc(title)}</h1>
        <div class="stats-row">
          <span class="stat-pill">${stats.items} items</span>
          <span class="stat-pill">${stats.dimensions} dimensions</span>
          <span class="stat-pill">${stats.views} views</span>
          <span class="stat-pill">${stats.echoItems} echo bridges (↺)</span>
          <span class="stat-pill">Powered by Rotor</span>
        </div>
      </div>
    </div>
    <div class="theme-ctrl">
      <label for="theme-select">Theme</label>
      <select id="theme-select" aria-label="Select theme">
        <option value="dark">Dark</option>
        <option value="light">Light</option>
        <option value="warm">Warm</option>
        <option value="highContrast">High Contrast</option>
      </select>
    </div>
  </header>

  <nav class="tabs" role="tablist" aria-label="Concept map sections">
    ${navHtml}
  </nav>

  <main>
    ${panelsHtml}
  </main>

  <script>
    (() => {
      const cube = document.getElementById('concept-cube');
      const themeSelect = document.getElementById('theme-select');
      const editableToggle = document.getElementById('toggle-editable');

      function mapRotorTheme(t) {
        if (t === 'light' || t === 'warm' || t === 'dark') return t;
        return 'dark';
      }

      function applyTheme(t, persist) {
        document.documentElement.setAttribute('data-theme', t);
        if (cube) cube.setAttribute('theme', mapRotorTheme(t));
        if (themeSelect && themeSelect.value !== t) themeSelect.value = t;
        if (persist) {
          try { localStorage.setItem('cognotik:theme', t); } catch (_) {}
        }
      }

      const initialTheme = document.documentElement.getAttribute('data-theme') || '${esc(opts.theme)}';
      applyTheme(initialTheme, false);

      if (themeSelect) {
        themeSelect.addEventListener('change', (e) => applyTheme(e.target.value, true));
      }

      document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-key');
          document.querySelectorAll('.tab-btn').forEach((b) => {
            const active = b === btn;
            b.classList.toggle('active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          document.querySelectorAll('.panel').forEach((p) => {
            p.classList.toggle('active', p.getAttribute('data-key') === key);
          });
        });
      });

      document.querySelectorAll('.view-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
          const viewId = pill.getAttribute('data-view-id');
          document.querySelectorAll('.view-pill').forEach((p) => p.classList.toggle('active', p === pill));
          if (cube && viewId) cube.setAttribute('view', viewId);
        });
      });

      if (editableToggle && cube) {
        editableToggle.addEventListener('change', () => {
          if (editableToggle.checked) cube.setAttribute('editable', '');
          else cube.removeAttribute('editable');
        });
      }
    })();
  </script>
</body>
</html>
`;

  const outPath = path.join(dir, 'index.html');
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(
    JSON.stringify(
      {
        status: 'rendered',
        outPath,
        mode: resolvedMode,
        stats,
        tabs: docs.map((d) => d.key),
      },
      null,
      2
    )
  );
}

main();
