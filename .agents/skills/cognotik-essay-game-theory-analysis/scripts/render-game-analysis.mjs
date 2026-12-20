#!/usr/bin/env node
/**
 * render-game-analysis.mjs
 *
 * Compiles a game theory analysis directory (manifest.json, summary.md,
 * model.md, analyses/*.md, and optional suggested-edits.md) into a
 * self-contained, themed, accessible interactive HTML viewer at <dir>/index.html.
 *
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const opts = { dir: '', theme: 'dark', help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--dir') opts.dir = argv[++i] || '';
    else if (a === '--theme') opts.theme = argv[++i] || 'dark';
    else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInline(text) {
  let out = esc(text);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const safeHref = href.replace(/"/g, '&quot;');
    if (safeHref.endsWith('.md') || safeHref.includes('.md#')) {
      const target = safeHref.split('#')[0].replace(/^\.\//, '').replace(/^\.\.\//, '');
      return `<a href="#doc:${encodeURIComponent(target)}" data-doc-link="${esc(target)}">${label}</a>`;
    }
    const ext = /^https?:\/\//i.test(safeHref) ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${safeHref}"${ext}>${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return out;
}

function markdownToHtml(md) {
  const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let inCode = false;
  let codeLang = '';
  let codeBuf = [];
  let inUl = false;
  let inOl = false;
  let inTable = false;

  const closeLists = () => {
    if (inUl) { html.push('</ul>'); inUl = false; }
    if (inOl) { html.push('</ol>'); inOl = false; }
  };
  const closeTable = () => {
    if (inTable) { html.push('</tbody></table></div>'); inTable = false; }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = line.match(/^```(.*)$/);
    if (fence) {
      closeLists();
      closeTable();
      if (!inCode) {
        inCode = true;
        codeLang = fence[1].trim();
        codeBuf = [];
      } else {
        html.push(`<pre><code class="lang-${esc(codeLang || 'text')}">${esc(codeBuf.join('\n'))}</code></pre>`);
        inCode = false;
      }
      continue;
    }
    if (inCode) { codeBuf.push(line); continue; }
    if (!line.trim()) { closeLists(); closeTable(); continue; }
    if (/^---+$/.test(line.trim())) { closeLists(); closeTable(); html.push('<hr>'); continue; }

    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      closeLists();
      const cells = line.trim().slice(1, -1).split('|').map((c) => c.trim());
      if (!inTable && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) {
        inTable = true;
        html.push('<div class="table-wrap"><table><thead><tr>' + cells.map((c) => `<th>${renderInline(c)}</th>`).join('') + '</tr></thead><tbody>');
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
    if (h) { closeLists(); html.push(`<h${h[1].length}>${renderInline(h[2])}</h${h[1].length}>`); continue; }
    if (line.startsWith('> ')) { closeLists(); html.push(`<blockquote><p>${renderInline(line.slice(2))}</p></blockquote>`); continue; }
    const ul = line.match(/^\s*[-*]\s+(.+)$/);
    if (ul) { if (inOl) { html.push('</ol>'); inOl = false; } if (!inUl) { html.push('<ul>'); inUl = true; } html.push(`<li>${renderInline(ul[1])}</li>`); continue; }
    const ol = line.match(/^\s*\d+\.\s+(.+)$/);
    if (ol) { if (inUl) { html.push('</ul>'); inUl = false; } if (!inOl) { html.push('<ol>'); inOl = true; } html.push(`<li>${renderInline(ol[1])}</li>`); continue; }
    closeLists();
    html.push(`<p>${renderInline(line)}</p>`);
  }
  closeLists();
  closeTable();
  if (inCode) html.push(`<pre><code>${esc(codeBuf.join('\n'))}</code></pre>`);
  return html.join('\n');
}

function buildHtml({ title, badge, docs, defaultTheme }) {
  const navHtml = docs
    .map(
      (d, idx) =>
        `<button type="button" class="nav-item${idx === 0 ? ' is-active' : ''}" data-doc="${esc(d.key)}" aria-pressed="${idx === 0 ? 'true' : 'false'}"><span class="nav-group">${esc(d.group)}</span><span class="nav-label">${esc(d.label)}</span></button>`
    )
    .join('\n');
  const panesHtml = docs
    .map(
      (d, idx) =>
        `<section class="doc-pane" data-pane="${esc(d.key)}"${idx === 0 ? '' : ' hidden'}>${d.html}</section>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en" data-theme="${esc(defaultTheme)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(badge)} — ${esc(title)}</title>
  <script>
    (() => {
      try {
        const p = new URLSearchParams(location.search).get('theme');
        const t = p || localStorage.getItem('cognotik:theme') || '${esc(defaultTheme)}';
        if (t && t !== 'auto' && t !== 'system') document.documentElement.setAttribute('data-theme', t);
      } catch (_) {}
    })();
  </script>
  <style>
    :root, [data-theme="dark"] { --bg:#0f1219; --s1:#161b26; --s2:#1e2536; --bd:#2e384d; --tx:#e8edf5; --mu:#98a4bc; --ac:#a78bfa; --ac-s:rgba(167,139,250,.14); }
    [data-theme="light"] { --bg:#f6f8fb; --s1:#ffffff; --s2:#eef2f8; --bd:#d4dce8; --tx:#161d2b; --mu:#52607a; --ac:#6d28d9; --ac-s:rgba(109,40,217,.10); }
    [data-theme="warm"] { --bg:#f7f3eb; --s1:#fdfaf4; --s2:#efe8da; --bd:#d8ccb8; --tx:#27211a; --mu:#665a4b; --ac:#b45309; --ac-s:rgba(180,83,9,.10); }
    [data-theme="nordic"] { --bg:#1e2736; --s1:#253042; --s2:#2e3c52; --bd:#435570; --tx:#edf2f7; --mu:#a6b7cc; --ac:#67e8f9; --ac-s:rgba(103,232,249,.14); }
    [data-theme="solarized"] { --bg:#002b36; --s1:#073642; --s2:#0d4554; --bd:#2a5d6b; --tx:#eee8d5; --mu:#93a1a1; --ac:#2aa198; --ac-s:rgba(42,161,152,.16); }
    [data-theme="highContrast"] { --bg:#000; --s1:#0d0d0d; --s2:#1a1a1a; --bd:#fff; --tx:#fff; --mu:#d4d4d4; --ac:#fde047; --ac-s:rgba(253,224,71,.18); }
    * { box-sizing: border-box; }
    body { margin:0; background:var(--bg); color:var(--tx); font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; line-height:1.65; }
    .topbar { position:sticky; top:0; z-index:20; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; padding:12px 20px; background:var(--s1); border-bottom:1px solid var(--bd); }
    .topbar-left { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
    .back-link { color:var(--ac); text-decoration:none; font-weight:600; font-size:.9rem; }
    .back-link:hover { text-decoration:underline; }
    .badge { padding:3px 10px; border-radius:999px; background:var(--ac-s); color:var(--ac); font-size:.78rem; font-weight:600; }
    .title-bar { font-size:.95rem; font-weight:700; color:var(--tx); }
    .theme-select { background:var(--s2); color:var(--tx); border:1px solid var(--bd); border-radius:8px; padding:5px 10px; font-size:.82rem; }
    .layout { display:grid; grid-template-columns:270px minmax(0,1fr); max-width:1320px; margin:0 auto; min-height:calc(100vh - 56px); }
    .sidebar { padding:18px 14px; border-right:1px solid var(--bd); background:var(--s1); display:flex; flex-direction:column; gap:6px; }
    .nav-item { text-align:left; background:transparent; border:1px solid transparent; border-radius:10px; padding:10px 12px; cursor:pointer; color:var(--tx); display:flex; flex-direction:column; gap:2px; }
    .nav-item:hover { background:var(--s2); }
    .nav-item.is-active { background:var(--ac-s); border-color:var(--ac); }
    .nav-group { font-size:.68rem; text-transform:uppercase; letter-spacing:.06em; color:var(--mu); }
    .nav-label { font-size:.88rem; font-weight:600; }
    .content { padding:28px 36px 64px; max-width:900px; }
    .doc-pane h1 { margin-top:0; font-size:1.8rem; line-height:1.25; }
    .doc-pane h2 { margin-top:2rem; padding-bottom:.3rem; border-bottom:1px solid var(--bd); font-size:1.3rem; }
    .doc-pane h3 { margin-top:1.4rem; font-size:1.08rem; }
    .doc-pane a { color:var(--ac); }
    .doc-pane code { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:.88em; background:var(--s2); padding:2px 5px; border-radius:5px; }
    .doc-pane pre { background:var(--s1); border:1px solid var(--bd); border-radius:10px; padding:14px; overflow-x:auto; }
    .doc-pane pre code { background:none; padding:0; }
    .doc-pane blockquote { margin:1rem 0; padding:10px 16px; border-left:3px solid var(--ac); background:var(--s1); border-radius:0 8px 8px 0; }
    .table-wrap { overflow-x:auto; margin:1.2rem 0; }
    table { width:100%; border-collapse:collapse; font-size:.9rem; }
    th, td { text-align:left; padding:8px 10px; border:1px solid var(--bd); }
    th { background:var(--s2); }
    @media (max-width:860px) { .layout { grid-template-columns:1fr; } .sidebar { border-right:none; border-bottom:1px solid var(--bd); flex-direction:row; overflow-x:auto; } .nav-item { min-width:170px; } .content { padding:20px 16px 48px; } }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-left">
      <a class="back-link" href="../">← Back to Essay</a>
      <a class="back-link" href="../../index.html">3D Library</a>
      <span class="badge">${esc(badge)}</span>
      <span class="title-bar">${esc(title)}</span>
    </div>
    <select id="theme-select" class="theme-select" aria-label="Color theme">
      <option value="dark">Dark</option>
      <option value="light">Light</option>
      <option value="warm">Warm</option>
      <option value="nordic">Nordic</option>
      <option value="solarized">Solarized</option>
      <option value="highContrast">High Contrast</option>
    </select>
  </header>
  <div class="layout">
    <nav class="sidebar" aria-label="Game theory analysis documents">
      ${navHtml}
    </nav>
    <main class="content">
      ${panesHtml}
    </main>
  </div>
  <script>
    (() => {
      const sel = document.getElementById('theme-select');
      const cur = document.documentElement.getAttribute('data-theme') || '${esc(defaultTheme)}';
      if ([...sel.options].some((o) => o.value === cur)) sel.value = cur;
      sel.addEventListener('change', () => {
        document.documentElement.setAttribute('data-theme', sel.value);
        try { localStorage.setItem('cognotik:theme', sel.value); } catch (_) {}
      });
      const btns = [...document.querySelectorAll('.nav-item')];
      const panes = [...document.querySelectorAll('.doc-pane')];
      function show(key) {
        const target = panes.some((p) => p.dataset.pane === key) ? key : panes[0]?.dataset.pane;
        for (const b of btns) {
          const on = b.dataset.doc === target;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        for (const p of panes) p.hidden = p.dataset.pane !== target;
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      for (const b of btns) b.addEventListener('click', () => { location.hash = 'doc:' + encodeURIComponent(b.dataset.doc); show(b.dataset.doc); });
      document.addEventListener('click', (e) => {
        const a = e.target.closest('a[data-doc-link]');
        if (!a) return;
        const target = a.dataset.docLink;
        if (panes.some((p) => p.dataset.pane === target)) {
          e.preventDefault();
          location.hash = 'doc:' + encodeURIComponent(target);
          show(target);
        }
      });
      const fromHash = () => {
        if (location.hash.startsWith('#doc:')) show(decodeURIComponent(location.hash.slice(5)));
      };
      window.addEventListener('hashchange', fromHash);
      fromHash();
    })();
  </script>
</body>
</html>
`;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.dir) {
    console.log('Usage: node render-game-analysis.mjs --dir <game-theory-analysis-dir> [--theme dark]');
    process.exit(opts.help ? 0 : 1);
  }
  const dir = path.resolve(opts.dir);
  const manifestPath = path.join(dir, 'manifest.json');
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
  const docs = [];

  const summaryPath = path.join(dir, 'summary.md');
  if (fs.existsSync(summaryPath)) {
    docs.push({
      key: 'summary.md',
      group: 'Synthesis',
      label: 'Executive Summary',
      html: markdownToHtml(fs.readFileSync(summaryPath, 'utf8')),
    });
  }

  const modelPath = path.join(dir, 'model.md');
  if (fs.existsSync(modelPath)) {
    docs.push({
      key: 'model.md',
      group: 'Formalization',
      label: 'Game Model',
      html: markdownToHtml(fs.readFileSync(modelPath, 'utf8')),
    });
  }

  for (const mod of manifest.battery || []) {
    const abs = path.join(dir, mod.file);
    if (fs.existsSync(abs)) {
      docs.push({
        key: mod.file,
        group: 'Analysis Battery',
        label: mod.name || mod.slug,
        html: markdownToHtml(fs.readFileSync(abs, 'utf8')),
      });
    }
  }

  const editsPath = path.join(dir, 'suggested-edits.md');
  if (fs.existsSync(editsPath)) {
    docs.push({
      key: 'suggested-edits.md',
      group: 'Revision Handoff',
      label: 'Suggested Edits',
      html: markdownToHtml(fs.readFileSync(editsPath, 'utf8')),
    });
  }

  if (docs.length === 0) {
    console.error(`Error: No Markdown documents found in ${dir}`);
    process.exit(1);
  }

  const outPath = path.join(dir, 'index.html');
  fs.writeFileSync(
    outPath,
    buildHtml({
      title: manifest.title || path.basename(path.dirname(dir)),
      badge: '♟ Game Theory Analysis',
      docs,
      defaultTheme: opts.theme,
    }),
    'utf8'
  );
  console.log(`Rendered ${outPath} (${docs.length} documents).`);
}

main();
