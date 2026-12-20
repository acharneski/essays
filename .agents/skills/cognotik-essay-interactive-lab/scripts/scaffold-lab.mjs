#!/usr/bin/env node
/**
 * scaffold-lab.mjs
 * Scaffolds a themed, accessible single-file articles/<slug>/lab.html shell + lab-spec.json.
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function main() {
  const args = process.argv.slice(2);
  const get = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 && args[i + 1] ? args[i + 1] : '';
  };
  if (args.includes('--help') || !get('--article')) {
    console.log('Usage: node scaffold-lab.mjs --article <articles/<slug>> [--title "<Essay Title>"] [--force]');
    process.exit(args.includes('--help') ? 0 : 1);
  }
  const articleDir = path.resolve(get('--article'));
  const force = args.includes('--force');
  let title = get('--title');
  if (!title && fs.existsSync(path.join(articleDir, 'essay.json'))) {
    try {
      title = JSON.parse(fs.readFileSync(path.join(articleDir, 'essay.json'), 'utf8')).title || '';
    } catch {}
  }
  title = title || path.basename(articleDir);

  const labPath = path.join(articleDir, 'lab.html');
  const specPath = path.join(articleDir, 'lab-spec.json');
  if (fs.existsSync(labPath) && !force) {
    console.error(`Error: ${labPath} already exists (pass --force to overwrite).`);
    process.exit(1);
  }

  const spec = {
    schemaVersion: 1,
    title,
    mechanism: 'TODO: Describe the core mechanism from the essay',
    parameters: [
      { id: 'paramA', label: 'Parameter A', min: 0, max: 100, step: 1, default: 50 },
      { id: 'paramB', label: 'Parameter B', min: 0, max: 100, step: 1, default: 30 },
    ],
    presets: [
      { id: 'baseline', label: 'Baseline Regime', values: { paramA: 50, paramB: 30 } },
      { id: 'stress', label: 'Failure Regime', values: { paramA: 90, paramB: 80 } },
    ],
    limits: ['TODO: State what this toy model simplifies or omits.'],
  };
  fs.writeFileSync(specPath, `${JSON.stringify(spec, null, 2)}\n`, 'utf8');

  const html = `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>⚗ Interactive Lab — ${esc(title)}</title>
  <script>(()=>{try{const p=new URLSearchParams(location.search).get('theme');const t=p||localStorage.getItem('cognotik:theme')||'dark';if(t&&t!=='auto'&&t!=='system')document.documentElement.setAttribute('data-theme',t);}catch(_){}})();</script>
  <style>
    :root,[data-theme="dark"]{--bg:#0f1219;--s1:#161b26;--s2:#1e2536;--bd:#2e384d;--tx:#e8edf5;--mu:#98a4bc;--ac:#34d399;--ac-s:rgba(52,211,153,.14);}
    [data-theme="light"]{--bg:#f6f8fb;--s1:#fff;--s2:#eef2f8;--bd:#d4dce8;--tx:#161d2b;--mu:#52607a;--ac:#059669;--ac-s:rgba(5,150,105,.10);}
    [data-theme="warm"]{--bg:#f7f3eb;--s1:#fdfaf4;--s2:#efe8da;--bd:#d8ccb8;--tx:#27211a;--mu:#665a4b;--ac:#b45309;--ac-s:rgba(180,83,9,.10);}
    [data-theme="nordic"]{--bg:#1e2736;--s1:#253042;--s2:#2e3c52;--bd:#435570;--tx:#edf2f7;--mu:#a6b7cc;--ac:#67e8f9;--ac-s:rgba(103,232,249,.14);}
    [data-theme="solarized"]{--bg:#002b36;--s1:#073642;--s2:#0d4554;--bd:#2a5d6b;--tx:#eee8d5;--mu:#93a1a1;--ac:#2aa198;--ac-s:rgba(42,161,152,.16);}
    [data-theme="highContrast"]{--bg:#000;--s1:#0d0d0d;--s2:#1a1a1a;--bd:#fff;--tx:#fff;--mu:#d4d4d4;--ac:#fde047;--ac-s:rgba(253,224,71,.18);}
    *{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.6}
    .topbar{position:sticky;top:0;z-index:20;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:12px 20px;background:var(--s1);border-bottom:1px solid var(--bd)}
    .topbar-left{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.back-link{color:var(--ac);text-decoration:none;font-weight:600;font-size:.9rem}
    .badge{padding:3px 10px;border-radius:999px;background:var(--ac-s);color:var(--ac);font-size:.78rem;font-weight:600}
    .theme-select{background:var(--s2);color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:5px 10px;font-size:.82rem}
    .shell{max-width:1120px;margin:0 auto;padding:24px 20px 64px;display:grid;gap:20px}
    .presets{display:flex;flex-wrap:wrap;gap:8px}.preset-btn{background:var(--s2);color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:7px 12px;cursor:pointer;font-weight:600;font-size:.84rem}
    .preset-btn:hover,.preset-btn.is-active{border-color:var(--ac);background:var(--ac-s);color:var(--ac)}
    .workspace{display:grid;grid-template-columns:300px minmax(0,1fr);gap:20px}
    .panel,.stage,.limits{background:var(--s1);border:1px solid var(--bd);border-radius:12px;padding:18px}
    .ctrl{display:flex;flex-direction:column;gap:4px;margin-bottom:14px}.ctrl-head{display:flex;justify-content:space-between;font-size:.86rem;font-weight:600}
    .stage canvas,.stage svg{width:100%;height:340px;display:block;background:var(--s2);border-radius:8px}
    @media(max-width:820px){.workspace{grid-template-columns:1fr}}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-left">
      <a class="back-link" href="./">← Back to Essay</a>
      <a class="back-link" href="../../index.html">3D Library</a>
      <span class="badge">⚗ Interactive Lab</span>
      <strong>${esc(title)}</strong>
    </div>
    <select id="theme-select" class="theme-select" aria-label="Color theme">
      <option value="dark">Dark</option><option value="light">Light</option><option value="warm">Warm</option>
      <option value="nordic">Nordic</option><option value="solarized">Solarized</option><option value="highContrast">High Contrast</option>
    </select>
  </header>
  <main class="shell">
    <section aria-label="Scenario presets">
      <div class="presets">
        <button type="button" class="preset-btn is-active" data-preset="baseline">Baseline Regime</button>
        <button type="button" class="preset-btn" data-preset="stress">Failure Regime</button>
      </div>
    </section>
    <section class="workspace" aria-label="Interactive simulation">
      <div class="panel">
        <div class="ctrl">
          <div class="ctrl-head"><label for="paramA">Parameter A</label><output id="paramA-val">50</output></div>
          <input id="paramA" type="range" min="0" max="100" value="50">
        </div>
        <div class="ctrl">
          <div class="ctrl-head"><label for="paramB">Parameter B</label><output id="paramB-val">30</output></div>
          <input id="paramB" type="range" min="0" max="100" value="30">
        </div>
      </div>
      <div class="stage">
        <svg id="sim-svg" viewBox="0 0 640 340" role="img" aria-label="Interactive simulation stage"><title>${esc(title)} Toy Model</title></svg>
      </div>
    </section>
    <section class="limits" aria-labelledby="limits-heading">
      <h2 id="limits-heading" style="margin-top:0;font-size:1.05rem">What This Toy Model Leaves Out</h2>
      <p>TODO: Document the simplifications, omitted feedback loops, and boundary conditions of this simulation.</p>
    </section>
  </main>
  <script>
    (() => {
      const sel = document.getElementById('theme-select');
      const cur = document.documentElement.getAttribute('data-theme') || 'dark';
      if ([...sel.options].some((o) => o.value === cur)) sel.value = cur;
      sel.addEventListener('change', () => {
        document.documentElement.setAttribute('data-theme', sel.value);
        try { localStorage.setItem('cognotik:theme', sel.value); } catch (_) {}
      });
      const a = document.getElementById('paramA');
      const b = document.getElementById('paramB');
      const aVal = document.getElementById('paramA-val');
      const bVal = document.getElementById('paramB-val');
      function render() {
        aVal.textContent = a.value;
        bVal.textContent = b.value;
        // TODO: Implement essay-specific simulation rendering into #sim-svg
      }
      a.addEventListener('input', render);
      b.addEventListener('input', render);
      render();
    })();
  </script>
</body>
</html>
`;
  fs.writeFileSync(labPath, html, 'utf8');
  console.log(`Scaffolded ${labPath} and ${specPath}.`);
}

main();
