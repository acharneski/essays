#!/usr/bin/env node
/**
 * render-lineage.mjs
 * Compiles intellectual-lineage/ (lineage.json, summary.md, traditions/*.md, suggested-edits.md)
 * into a self-contained themed HTML viewer at <dir>/index.html with a chronological timeline.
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
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
  let inCode = false, codeBuf = [], inUl = false, inOl = false, inTable = false;
  const closeLists = () => { if (inUl) { html.push('</ul>'); inUl = false; } if (inOl) { html.push('</ol>'); inOl = false; } };
  const closeTable = () => { if (inTable) { html.push('</tbody></table></div>'); inTable = false; } };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^```/.test(line)) { closeLists(); closeTable(); if (!inCode) { inCode = true; codeBuf = []; } else { html.push(`<pre><code>${esc(codeBuf.join('\n'))}</code></pre>`); inCode = false; } continue; }
    if (inCode) { codeBuf.push(line); continue; }
    if (!line.trim()) { closeLists(); closeTable(); continue; }
    if (/^---+$/.test(line.trim())) { closeLists(); closeTable(); html.push('<hr>'); continue; }
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      closeLists();
      const cells = line.trim().slice(1, -1).split('|').map((c) => c.trim());
      if (!inTable && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) {
        inTable = true;
        html.push('<div class="table-wrap"><table><thead><tr>' + cells.map((c) => `<th>${renderInline(c)}</th>`).join('') + '</tr></thead><tbody>');
        i++; continue;
      }
      if (inTable) { html.push('<tr>' + cells.map((c) => `<td>${renderInline(c)}</td>`).join('') + '</tr>'); continue; }
    } else closeTable();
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
  closeLists(); closeTable();
  if (inCode) html.push(`<pre><code>${esc(codeBuf.join('\n'))}</code></pre>`);
  return html.join('\n');
}

function renderTimeline(lineage) {
  const list = Array.isArray(lineage?.precursors)
    ? [...lineage.precursors].sort((a, b) => (Number(a.year) || 0) - (Number(b.year) || 0))
    : [];
  if (list.length === 0) return '';
  return `<div class="timeline">${list
    .map(
      (p) => `<div class="tl-item tl-${esc(p.relation || 'ancestor')}">
        <div class="tl-meta"><span class="tl-year">${esc(p.year ?? '')}</span><span class="tl-rel">${esc(p.relation || 'ancestor')}</span><span class="tl-trad">${esc(p.tradition || '')}</span></div>
        <div class="tl-title"><strong>${esc(p.thinker || '')}</strong>${p.work ? ` — <em>${esc(p.work)}</em>` : ''}</div>
        ${p.connection ? `<p class="tl-copy">${esc(p.connection)}</p>` : ''}
        ${p.divergence ? `<p class="tl-div"><strong>Divergence / Novelty:</strong> ${esc(p.divergence)}</p>` : ''}
      </div>`
    )
    .join('')}</div>`;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.dir) {
    console.log('Usage: node render-lineage.mjs --dir <intellectual-lineage-dir> [--theme dark]');
    process.exit(opts.help ? 0 : 1);
  }
  const dir = path.resolve(opts.dir);
  const manifest = fs.existsSync(path.join(dir, 'manifest.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')) : {};
  const lineageJson = fs.existsSync(path.join(dir, 'lineage.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'lineage.json'), 'utf8')) : null;
  const docs = [];

  if (lineageJson && Array.isArray(lineageJson.precursors) && lineageJson.precursors.length > 0) {
    docs.push({
      key: 'timeline',
      group: 'Chronology',
      label: `Lineage Timeline (${lineageJson.precursors.length})`,
      html: `<h1>Intellectual Lineage Timeline</h1>${renderTimeline(lineageJson)}`,
    });
  }
  if (fs.existsSync(path.join(dir, 'summary.md'))) {
    docs.push({ key: 'summary.md', group: 'Synthesis', label: 'Overview & Novelty', html: mdToHtml(fs.readFileSync(path.join(dir, 'summary.md'), 'utf8')) });
  }
  for (const t of manifest.traditions || []) {
    const abs = path.join(dir, t.file);
    if (fs.existsSync(abs)) {
      docs.push({ key: t.file, group: 'Tradition', label: t.name || t.slug, html: mdToHtml(fs.readFileSync(abs, 'utf8')) });
    }
  }
  if (fs.existsSync(path.join(dir, 'suggested-edits.md'))) {
    docs.push({ key: 'suggested-edits.md', group: 'Revision Handoff', label: 'Suggested Edits', html: mdToHtml(fs.readFileSync(path.join(dir, 'suggested-edits.md'), 'utf8')) });
  }

  if (docs.length === 0) {
    console.error(`Error: No lineage documents found in ${dir}`);
    process.exit(1);
  }

  const title = manifest.title || path.basename(path.dirname(dir));
  const html = `<!DOCTYPE html>
<html lang="en" data-theme="${esc(opts.theme)}">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>⌘ Intellectual Lineage — ${esc(title)}</title>
  <script>(()=>{try{const p=new URLSearchParams(location.search).get('theme');const t=p||localStorage.getItem('cognotik:theme')||'${esc(opts.theme)}';if(t&&t!=='auto'&&t!=='system')document.documentElement.setAttribute('data-theme',t);}catch(_){}})();</script>
  <style>
    :root,[data-theme="dark"]{--bg:#0f1219;--s1:#161b26;--s2:#1e2536;--bd:#2e384d;--tx:#e8edf5;--mu:#98a4bc;--ac:#c084fc;--ac-s:rgba(192,132,252,.14);--riv:#f87171;--par:#38bdf8;}
    [data-theme="light"]{--bg:#f6f8fb;--s1:#fff;--s2:#eef2f8;--bd:#d4dce8;--tx:#161d2b;--mu:#52607a;--ac:#7c3aed;--ac-s:rgba(124,58,237,.10);--riv:#dc2626;--par:#0284c7;}
    [data-theme="warm"]{--bg:#f7f3eb;--s1:#fdfaf4;--s2:#efe8da;--bd:#d8ccb8;--tx:#27211a;--mu:#665a4b;--ac:#b45309;--ac-s:rgba(180,83,9,.10);--riv:#b91c1c;--par:#0369a1;}
    [data-theme="nordic"]{--bg:#1e2736;--s1:#253042;--s2:#2e3c52;--bd:#435570;--tx:#edf2f7;--mu:#a6b7cc;--ac:#67e8f9;--ac-s:rgba(103,232,249,.14);--riv:#fca5a5;--par:#67e8f9;}
    [data-theme="solarized"]{--bg:#002b36;--s1:#073642;--s2:#0d4554;--bd:#2a5d6b;--tx:#eee8d5;--mu:#93a1a1;--ac:#2aa198;--ac-s:rgba(42,161,152,.16);--riv:#dc322f;--par:#268bd2;}
    [data-theme="highContrast"]{--bg:#000;--s1:#0d0d0d;--s2:#1a1a1a;--bd:#fff;--tx:#fff;--mu:#d4d4d4;--ac:#fde047;--ac-s:rgba(253,224,71,.18);--riv:#ff6b6b;--par:#38bdf8;}
    *{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.65}
    .topbar{position:sticky;top:0;z-index:20;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:12px 20px;background:var(--s1);border-bottom:1px solid var(--bd)}
    .topbar-left{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.back-link{color:var(--ac);text-decoration:none;font-weight:600;font-size:.9rem}
    .badge{padding:3px 10px;border-radius:999px;background:var(--ac-s);color:var(--ac);font-size:.78rem;font-weight:600}
    .theme-select{background:var(--s2);color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:5px 10px;font-size:.82rem}
    .layout{display:grid;grid-template-columns:260px minmax(0,1fr);max-width:1320px;margin:0 auto;min-height:calc(100vh - 56px)}
    .sidebar{padding:18px 14px;border-right:1px solid var(--bd);background:var(--s1);display:flex;flex-direction:column;gap:6px}
    .nav-item{text-align:left;background:transparent;border:1px solid transparent;border-radius:10px;padding:10px 12px;cursor:pointer;color:var(--tx);display:flex;flex-direction:column;gap:2px}
    .nav-item:hover{background:var(--s2)}.nav-item.is-active{background:var(--ac-s);border-color:var(--ac)}
    .nav-group{font-size:.68rem;text-transform:uppercase;letter-spacing:.06em;color:var(--mu)}.nav-label{font-size:.88rem;font-weight:600}
    .content{padding:28px 36px 64px;max-width:900px}
    .timeline{display:flex;flex-direction:column;gap:14px;border-left:2px solid var(--bd);padding-left:18px;margin-top:16px}
    .tl-item{background:var(--s1);border:1px solid var(--bd);border-radius:10px;padding:14px 16px;border-left:4px solid var(--ac)}
    .tl-rival{border-left-color:var(--riv)}.tl-parallel{border-left-color:var(--par)}
    .tl-meta{display:flex;gap:10px;flex-wrap:wrap;font-size:.75rem;color:var(--mu);margin-bottom:4px;text-transform:uppercase;font-weight:600}
    .tl-year{color:var(--ac)}.tl-title{font-size:1rem;margin-bottom:6px}.tl-copy,.tl-div{margin:6px 0 0;font-size:.92rem}
    .doc-pane a{color:var(--ac)}.doc-pane code{font-family:ui-monospace,monospace;font-size:.88em;background:var(--s2);padding:2px 5px;border-radius:5px}
    .table-wrap{overflow-x:auto;margin:1.2rem 0}table{width:100%;border-collapse:collapse;font-size:.9rem}th,td{text-align:left;padding:8px 10px;border:1px solid var(--bd)}th{background:var(--s2)}
    @media(max-width:860px){.layout{grid-template-columns:1fr}.sidebar{border-right:none;border-bottom:1px solid var(--bd);flex-direction:row;overflow-x:auto}.nav-item{min-width:170px}}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-left">
      <a class="back-link" href="../">← Back to Essay</a>
      <a class="back-link" href="../../index.html">3D Library</a>
      <span class="badge">⌘ Intellectual Lineage</span>
      <strong>${esc(title)}</strong>
    </div>
    <select id="theme-select" class="theme-select" aria-label="Color theme">
      <option value="dark">Dark</option><option value="light">Light</option><option value="warm">Warm</option>
      <option value="nordic">Nordic</option><option value="solarized">Solarized</option><option value="highContrast">High Contrast</option>
    </select>
  </header>
  <div class="layout">
    <nav class="sidebar" aria-label="Intellectual lineage documents">
      ${docs.map((d, i) => `<button type="button" class="nav-item${i === 0 ? ' is-active' : ''}" data-doc="${esc(d.key)}"><span class="nav-group">${esc(d.group)}</span><span class="nav-label">${esc(d.label)}</span></button>`).join('\n')}
    </nav>
    <main class="content">
      ${docs.map((d, i) => `<section class="doc-pane" data-pane="${esc(d.key)}"${i === 0 ? '' : ' hidden'}>${d.html}</section>`).join('\n')}
    </main>
  </div>
  <script>(()=>{const sel=document.getElementById('theme-select');const cur=document.documentElement.getAttribute('data-theme')||'${esc(opts.theme)}';if([...sel.options].some(o=>o.value===cur))sel.value=cur;sel.addEventListener('change',()=>{document.documentElement.setAttribute('data-theme',sel.value);try{localStorage.setItem('cognotik:theme',sel.value);}catch(_){}});const btns=[...document.querySelectorAll('.nav-item')];const panes=[...document.querySelectorAll('.doc-pane')];const show=k=>{for(const b of btns)b.classList.toggle('is-active',b.dataset.doc===k);for(const p of panes)p.hidden=p.dataset.pane!==k;window.scrollTo({top:0,behavior:'instant'});};for(const b of btns)b.addEventListener('click',()=>show(b.dataset.doc));})();</script>
</body>
</html>`;
  const outPath = path.join(dir, 'index.html');
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`Rendered ${outPath} (${docs.length} views).`);
}

main();
