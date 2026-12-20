#!/usr/bin/env node
/**
 * render-causal-systems.mjs
 * Compiles causal-systems/ (causal-model.json, summary.md, model.md, analyses/*.md,
 * suggested-edits.md) into a self-contained themed HTML viewer at <dir>/index.html
 * with an inline SVG causal-loop overview.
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

function renderCausalMap(model) {
  if (!model || !Array.isArray(model.variables) || model.variables.length === 0) return '';
  const vars = model.variables;
  const cx = 360, cy = 200, rx = 250, ry = 140;
  const pos = new Map();
  vars.forEach((v, i) => {
    const angle = (2 * Math.PI * i) / vars.length - Math.PI / 2;
    pos.set(v.id, { x: Math.round(cx + rx * Math.cos(angle)), y: Math.round(cy + ry * Math.sin(angle)), v });
  });
  const edgesSvg = (model.edges || [])
    .map((e) => {
      const a = pos.get(e.from);
      const b = pos.get(e.to);
      if (!a || !b) return '';
      const mx = Math.round((a.x + b.x) / 2);
      const my = Math.round((a.y + b.y) / 2) - 10;
      const color = e.polarity === '-' ? 'var(--neg)' : 'var(--pos)';
      const dash = e.delay ? ' stroke-dasharray="6 4"' : '';
      return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color}" stroke-width="2"${dash} opacity="0.78" /><text x="${mx}" y="${my}" fill="${color}" font-size="13" font-weight="700" text-anchor="middle">${esc(e.polarity || '+')}${e.delay ? ' ∥' : ''}</text>`;
    })
    .join('');
  const nodesSvg = vars
    .map((v) => {
      const p = pos.get(v.id);
      return `<g transform="translate(${p.x},${p.y})"><rect x="-72" y="-20" width="144" height="40" rx="8" fill="var(--s2)" stroke="var(--ac)" stroke-width="1.5" /><text y="4" fill="var(--tx)" font-size="11" font-weight="600" text-anchor="middle">${esc(v.label.slice(0, 22))}</text></g>`;
    })
    .join('');
  const loopsHtml = (model.loops || [])
    .map(
      (l) =>
        `<div class="loop-card"><div class="loop-head"><span class="loop-pill">${esc(l.type === 'B' ? 'Balancing (B)' : 'Reinforcing (R)')} · ${esc(l.id)}</span><strong>${esc(l.name)}</strong></div><p>${esc(l.summary)}</p></div>`
    )
    .join('');
  return `<div class="diagram-box"><svg viewBox="0 0 720 400" role="img" aria-label="Causal loop diagram"><title>Causal Loop Diagram</title>${edgesSvg}${nodesSvg}</svg></div><div class="loop-grid">${loopsHtml}</div>`;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.dir) {
    console.log('Usage: node render-causal-systems.mjs --dir <causal-systems-dir> [--theme dark]');
    process.exit(opts.help ? 0 : 1);
  }
  const dir = path.resolve(opts.dir);
  const manifest = fs.existsSync(path.join(dir, 'manifest.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')) : {};
  const modelJson = fs.existsSync(path.join(dir, 'causal-model.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'causal-model.json'), 'utf8')) : null;
  const docs = [];

  if (fs.existsSync(path.join(dir, 'summary.md'))) {
    docs.push({
      key: 'summary.md',
      group: 'Synthesis',
      label: 'Executive Summary',
      html: renderCausalMap(modelJson) + mdToHtml(fs.readFileSync(path.join(dir, 'summary.md'), 'utf8')),
    });
  }
  if (fs.existsSync(path.join(dir, 'model.md'))) {
    docs.push({ key: 'model.md', group: 'Formalization', label: 'Causal Model', html: mdToHtml(fs.readFileSync(path.join(dir, 'model.md'), 'utf8')) });
  }
  for (const mod of manifest.battery || []) {
    const abs = path.join(dir, mod.file);
    if (fs.existsSync(abs)) {
      docs.push({ key: mod.file, group: 'Systems Battery', label: mod.name || mod.slug, html: mdToHtml(fs.readFileSync(abs, 'utf8')) });
    }
  }
  if (fs.existsSync(path.join(dir, 'suggested-edits.md'))) {
    docs.push({ key: 'suggested-edits.md', group: 'Revision Handoff', label: 'Suggested Edits', html: mdToHtml(fs.readFileSync(path.join(dir, 'suggested-edits.md'), 'utf8')) });
  }

  if (docs.length === 0) {
    console.error(`Error: No causal systems documents found in ${dir}`);
    process.exit(1);
  }

  const title = manifest.title || path.basename(path.dirname(dir));
  const html = `<!DOCTYPE html>
<html lang="en" data-theme="${esc(opts.theme)}">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>⟲ Causal Systems — ${esc(title)}</title>
  <script>(()=>{try{const p=new URLSearchParams(location.search).get('theme');const t=p||localStorage.getItem('cognotik:theme')||'${esc(opts.theme)}';if(t&&t!=='auto'&&t!=='system')document.documentElement.setAttribute('data-theme',t);}catch(_){}})();</script>
  <style>
    :root,[data-theme="dark"]{--bg:#0f1219;--s1:#161b26;--s2:#1e2536;--bd:#2e384d;--tx:#e8edf5;--mu:#98a4bc;--ac:#38bdf8;--ac-s:rgba(56,189,248,.14);--pos:#34d399;--neg:#f87171;}
    [data-theme="light"]{--bg:#f6f8fb;--s1:#fff;--s2:#eef2f8;--bd:#d4dce8;--tx:#161d2b;--mu:#52607a;--ac:#0284c7;--ac-s:rgba(2,132,199,.10);--pos:#059669;--neg:#dc2626;}
    [data-theme="warm"]{--bg:#f7f3eb;--s1:#fdfaf4;--s2:#efe8da;--bd:#d8ccb8;--tx:#27211a;--mu:#665a4b;--ac:#b45309;--ac-s:rgba(180,83,9,.10);--pos:#15803d;--neg:#b91c1c;}
    [data-theme="nordic"]{--bg:#1e2736;--s1:#253042;--s2:#2e3c52;--bd:#435570;--tx:#edf2f7;--mu:#a6b7cc;--ac:#67e8f9;--ac-s:rgba(103,232,249,.14);--pos:#4ade80;--neg:#fca5a5;}
    [data-theme="solarized"]{--bg:#002b36;--s1:#073642;--s2:#0d4554;--bd:#2a5d6b;--tx:#eee8d5;--mu:#93a1a1;--ac:#2aa198;--ac-s:rgba(42,161,152,.16);--pos:#859900;--neg:#dc322f;}
    [data-theme="highContrast"]{--bg:#000;--s1:#0d0d0d;--s2:#1a1a1a;--bd:#fff;--tx:#fff;--mu:#d4d4d4;--ac:#fde047;--ac-s:rgba(253,224,71,.18);--pos:#4ade80;--neg:#ff6b6b;}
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
    .content{padding:28px 36px 64px;max-width:920px}
    .diagram-box{background:var(--s1);border:1px solid var(--bd);border-radius:12px;padding:14px;margin-bottom:18px}.diagram-box svg{width:100%;height:auto;display:block}
    .loop-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-bottom:24px}
    .loop-card{background:var(--s1);border:1px solid var(--bd);border-radius:10px;padding:12px 14px}.loop-head{display:flex;flex-direction:column;gap:4px;margin-bottom:6px}
    .loop-pill{font-size:.72rem;color:var(--ac);font-weight:700;text-transform:uppercase}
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
      <span class="badge">⟲ Causal Systems</span>
      <strong>${esc(title)}</strong>
    </div>
    <select id="theme-select" class="theme-select" aria-label="Color theme">
      <option value="dark">Dark</option><option value="light">Light</option><option value="warm">Warm</option>
      <option value="nordic">Nordic</option><option value="solarized">Solarized</option><option value="highContrast">High Contrast</option>
    </select>
  </header>
  <div class="layout">
    <nav class="sidebar" aria-label="Causal systems documents">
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
  console.log(`Rendered ${outPath} (${docs.length} documents).`);
}

main();
