#!/usr/bin/env node
/**
 * render-debate.mjs
 * Compiles steelman-debate/ (cruxes.md, rounds/*.md, suggested-edits.md)
 * into a self-contained, themed, split-pane HTML viewer at <dir>/index.html.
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
    if (/^```/.test(line)) {
      closeLists(); closeTable();
      if (!inCode) { inCode = true; codeBuf = []; }
      else { html.push(`<pre><code>${esc(codeBuf.join('\n'))}</code></pre>`); inCode = false; }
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

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.dir) {
    console.log('Usage: node render-debate.mjs --dir <steelman-debate-dir> [--theme dark]');
    process.exit(opts.help ? 0 : 1);
  }
  const dir = path.resolve(opts.dir);
  const manifestPath = path.join(dir, 'manifest.json');
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
  const tabs = [];

  const cruxesPath = path.join(dir, 'cruxes.md');
  if (fs.existsSync(cruxesPath)) {
    tabs.push({ key: 'cruxes', group: 'Arbiter', label: 'Crux Map & Verdict', html: mdToHtml(fs.readFileSync(cruxesPath, 'utf8')) });
  }

  for (const r of manifest.rounds || []) {
    const advAbs = path.join(dir, r.advocateFile);
    const oppAbs = path.join(dir, r.adversaryFile);
    if (fs.existsSync(advAbs) || fs.existsSync(oppAbs)) {
      const advHtml = fs.existsSync(advAbs) ? mdToHtml(fs.readFileSync(advAbs, 'utf8')) : '<p><em>Missing advocate file.</em></p>';
      const oppHtml = fs.existsSync(oppAbs) ? mdToHtml(fs.readFileSync(oppAbs, 'utf8')) : '<p><em>Missing adversary file.</em></p>';
      tabs.push({
        key: `round-${r.round}`,
        group: 'Dialectic',
        label: `Round ${r.round} (Side-by-Side)`,
        html: `<div class="split-grid"><article class="side-card side-adv"><div class="side-pill">Advocate (Steelman)</div>${advHtml}</article><article class="side-card side-opp"><div class="side-pill">Adversary (Counter-Thesis)</div>${oppHtml}</article></div>`,
      });
    }
  }

  const editsPath = path.join(dir, 'suggested-edits.md');
  if (fs.existsSync(editsPath)) {
    tabs.push({ key: 'suggested-edits', group: 'Revision Handoff', label: 'Suggested Edits', html: mdToHtml(fs.readFileSync(editsPath, 'utf8')) });
  }

  if (tabs.length === 0) {
    console.error(`Error: No debate files found in ${dir}`);
    process.exit(1);
  }

  const title = manifest.title || path.basename(path.dirname(dir));
  const html = `<!DOCTYPE html>
<html lang="en" data-theme="${esc(opts.theme)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>⚔ Steelman Debate — ${esc(title)}</title>
  <script>(()=>{try{const p=new URLSearchParams(location.search).get('theme');const t=p||localStorage.getItem('cognotik:theme')||'${esc(opts.theme)}';if(t&&t!=='auto'&&t!=='system')document.documentElement.setAttribute('data-theme',t);}catch(_){}})();</script>
  <style>
    :root,[data-theme="dark"]{--bg:#0f1219;--s1:#161b26;--s2:#1e2536;--bd:#2e384d;--tx:#e8edf5;--mu:#98a4bc;--ac:#f59e0b;--ac-s:rgba(245,158,11,.14);--adv:#38bdf8;--opp:#f87171;}
    [data-theme="light"]{--bg:#f6f8fb;--s1:#fff;--s2:#eef2f8;--bd:#d4dce8;--tx:#161d2b;--mu:#52607a;--ac:#d97706;--ac-s:rgba(217,119,6,.10);--adv:#0284c7;--opp:#dc2626;}
    [data-theme="warm"]{--bg:#f7f3eb;--s1:#fdfaf4;--s2:#efe8da;--bd:#d8ccb8;--tx:#27211a;--mu:#665a4b;--ac:#b45309;--ac-s:rgba(180,83,9,.10);--adv:#0369a1;--opp:#b91c1c;}
    [data-theme="nordic"]{--bg:#1e2736;--s1:#253042;--s2:#2e3c52;--bd:#435570;--tx:#edf2f7;--mu:#a6b7cc;--ac:#fbbf24;--ac-s:rgba(251,191,36,.14);--adv:#67e8f9;--opp:#fca5a5;}
    [data-theme="solarized"]{--bg:#002b36;--s1:#073642;--s2:#0d4554;--bd:#2a5d6b;--tx:#eee8d5;--mu:#93a1a1;--ac:#b58900;--ac-s:rgba(181,137,0,.18);--adv:#2aa198;--opp:#dc322f;}
    [data-theme="highContrast"]{--bg:#000;--s1:#0d0d0d;--s2:#1a1a1a;--bd:#fff;--tx:#fff;--mu:#d4d4d4;--ac:#fde047;--ac-s:rgba(253,224,71,.18);--adv:#38bdf8;--opp:#ff6b6b;}
    *{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.65}
    .topbar{position:sticky;top:0;z-index:20;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:12px 20px;background:var(--s1);border-bottom:1px solid var(--bd)}
    .topbar-left{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.back-link{color:var(--ac);text-decoration:none;font-weight:600;font-size:.9rem}
    .badge{padding:3px 10px;border-radius:999px;background:var(--ac-s);color:var(--ac);font-size:.78rem;font-weight:600}
    .theme-select{background:var(--s2);color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:5px 10px;font-size:.82rem}
    .layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1440px;margin:0 auto;min-height:calc(100vh - 56px)}
    .sidebar{padding:18px 14px;border-right:1px solid var(--bd);background:var(--s1);display:flex;flex-direction:column;gap:6px}
    .nav-item{text-align:left;background:transparent;border:1px solid transparent;border-radius:10px;padding:10px 12px;cursor:pointer;color:var(--tx);display:flex;flex-direction:column;gap:2px}
    .nav-item:hover{background:var(--s2)}.nav-item.is-active{background:var(--ac-s);border-color:var(--ac)}
    .nav-group{font-size:.68rem;text-transform:uppercase;letter-spacing:.06em;color:var(--mu)}.nav-label{font-size:.88rem;font-weight:600}
    .content{padding:26px 32px 64px}.split-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
    .side-card{background:var(--s1);border:1px solid var(--bd);border-radius:12px;padding:20px 22px}
    .side-adv{border-top:3px solid var(--adv)}.side-opp{border-top:3px solid var(--opp)}
    .side-pill{display:inline-block;font-size:.74rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;color:var(--mu)}
    .doc-pane a{color:var(--ac)}.doc-pane code{font-family:ui-monospace,monospace;font-size:.88em;background:var(--s2);padding:2px 5px;border-radius:5px}
    .doc-pane blockquote{margin:1rem 0;padding:10px 16px;border-left:3px solid var(--ac);background:var(--s1);border-radius:0 8px 8px 0}
    .table-wrap{overflow-x:auto;margin:1.2rem 0}table{width:100%;border-collapse:collapse;font-size:.9rem}th,td{text-align:left;padding:8px 10px;border:1px solid var(--bd)}th{background:var(--s2)}
    @media(max-width:980px){.layout,.split-grid{grid-template-columns:1fr}.sidebar{border-right:none;border-bottom:1px solid var(--bd);flex-direction:row;overflow-x:auto}.nav-item{min-width:165px}}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-left">
      <a class="back-link" href="../">← Back to Essay</a>
      <a class="back-link" href="../../index.html">3D Library</a>
      <span class="badge">⚔ Steelman Debate</span>
      <strong>${esc(title)}</strong>
    </div>
    <select id="theme-select" class="theme-select" aria-label="Color theme">
      <option value="dark">Dark</option><option value="light">Light</option><option value="warm">Warm</option>
      <option value="nordic">Nordic</option><option value="solarized">Solarized</option><option value="highContrast">High Contrast</option>
    </select>
  </header>
  <div class="layout">
    <nav class="sidebar" aria-label="Debate views">
      ${tabs.map((t, i) => `<button type="button" class="nav-item${i === 0 ? ' is-active' : ''}" data-doc="${esc(t.key)}"><span class="nav-group">${esc(t.group)}</span><span class="nav-label">${esc(t.label)}</span></button>`).join('\n')}
    </nav>
    <main class="content">
      ${tabs.map((t, i) => `<section class="doc-pane" data-pane="${esc(t.key)}"${i === 0 ? '' : ' hidden'}>${t.html}</section>`).join('\n')}
    </main>
  </div>
  <script>(()=>{const sel=document.getElementById('theme-select');const cur=document.documentElement.getAttribute('data-theme')||'${esc(opts.theme)}';if([...sel.options].some(o=>o.value===cur))sel.value=cur;sel.addEventListener('change',()=>{document.documentElement.setAttribute('data-theme',sel.value);try{localStorage.setItem('cognotik:theme',sel.value);}catch(_){}});const btns=[...document.querySelectorAll('.nav-item')];const panes=[...document.querySelectorAll('.doc-pane')];const show=k=>{for(const b of btns)b.classList.toggle('is-active',b.dataset.doc===k);for(const p of panes)p.hidden=p.dataset.pane!==k;window.scrollTo({top:0,behavior:'instant'});};for(const b of btns)b.addEventListener('click',()=>show(b.dataset.doc));})();</script>
</body>
</html>`;

  const outPath = path.join(dir, 'index.html');
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`Rendered ${outPath} (${tabs.length} views).`);
}

main();
