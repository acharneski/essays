#!/usr/bin/env node
/**
 * init-presentation-video.mjs
 *
 * Scaffolds a unified single-video pipeline under <presentation-dir>/video/
 * combining:
 *   1. Playwright single-video recording + TTS narration (.tts-cache) +
 *      Playwright HTML demo report via @cognotik/e2e-demo-kit
 *   2. HyperFrames post-processing (kinetic intro/outro cards, optional beat
 *      lower-thirds and timeline.json-synced spotlight callouts)
 *   3. Zero-agent Node.js build-composition.mjs and render.mjs runners
 *
 * Zero external dependencies (Node.js ESM).
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_VIEWPORT = { width: 1920, height: 1080 };

const THEME_PALETTES = {
  'paper-light': {
    canvas: '#f8f5ef',
    surface: '#ffffff',
    brand: '#a93f2d',
    accent: '#2e6a92',
    text: '#221e1a',
    textMuted: '#6b635b',
  },
  'ink-dark': {
    canvas: '#12151f',
    surface: '#1b2030',
    brand: '#e0845c',
    accent: '#7dd3fc',
    text: '#f3f1ec',
    textMuted: '#9ea6b8',
  },
  'high-contrast': {
    canvas: '#000000',
    surface: '#141414',
    brand: '#facc15',
    accent: '#38bdf8',
    text: '#ffffff',
    textMuted: '#d4d4d4',
  },
};

function printHelp() {
  console.log(`Usage:
  node init-presentation-video.mjs --presentation <dir-or-storyboard.json> [options]

Options:
  --presentation <path>   Path to presentation directory or storyboard.json (required)
  --out <dir>             Output video workspace directory (default: <presentation-dir>/video)
  --theme <name>          Theme: paper-light | ink-dark | high-contrast (default: storyboard defaultTheme or ink-dark)
  --demo-kit <path>       Path to @cognotik/e2e-demo-kit package (default: file:../../../../games/packages/e2e-demo-kit)
  --force                 Overwrite existing scaffolded files
  --help                  Show this help message
`);
}

function parseArgs(argv) {
  const opts = {
    presentation: '',
    out: '',
    theme: '',
    demoKit: '',
    force: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--presentation') opts.presentation = next();
    else if (arg === '--out') opts.out = next();
    else if (arg === '--theme') opts.theme = next();
    else if (arg === '--demo-kit') opts.demoKit = next();
    else throw new Error(`Unknown option: ${arg}`);
  }
  return opts;
}

function slugify(s) {
  return (
    String(s || 'presentation')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'presentation'
  );
}

function writeFileSafe(filePath, content, force) {
  if (!force && fs.existsSync(filePath)) return false;
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  return true;
}

function findRepoRoot(startDir) {
  let cur = path.resolve(startDir);
  while (true) {
    if (fs.existsSync(path.join(cur, '.agents', 'skills', 'hyperframes'))) {
      return cur;
    }
    const parent = path.dirname(cur);
    if (parent === cur) return path.resolve(startDir);
    cur = parent;
  }
}

function makeBuildCompositionScript() {
  return `#!/usr/bin/env node
/**
 * build-composition.mjs
 *
 * Single-video HyperFrames composition builder.
 * Reads report/video.mp4 + report/timeline.json + video.config.json,
 * syncs assets/source.mp4, and emits static HyperFrames-compliant index.html.
 */

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

const VIDEO_DIR = import.meta.dirname;
const REPORT_DIR = path.join(VIDEO_DIR, 'report');
const ASSETS_DIR = path.join(VIDEO_DIR, 'assets');

const config = JSON.parse(readFileSync(path.join(VIDEO_DIR, 'video.config.json'), 'utf8'));
const W = config.width ?? 1920;
const H = config.height ?? 1080;

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttrJson(obj) {
  return escapeHtml(JSON.stringify(obj));
}

function readJsonIfExists(filePath) {
  if (!existsSync(filePath)) return null;
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function mapContainPoint(srcViewport, normX, normY) {
  const srcW = srcViewport?.width || W;
  const srcH = srcViewport?.height || H;
  const scale = Math.min(W / srcW, H / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const offsetX = (W - drawW) / 2;
  const offsetY = (H - drawH) / 2;
  return {
    x: Math.round(offsetX + normX * drawW),
    y: Math.round(offsetY + normY * drawH),
  };
}

function syncSourceVideo(sourceVideoPath) {
  mkdirSync(ASSETS_DIR, { recursive: true });
  const destPath = path.join(ASSETS_DIR, 'source.mp4');
  const needsCopy =
    !existsSync(destPath) ||
    statSync(sourceVideoPath).mtimeMs > statSync(destPath).mtimeMs ||
    statSync(sourceVideoPath).size !== statSync(destPath).size;
  if (needsCopy) {
    copyFileSync(sourceVideoPath, destPath);
  }
  return 'assets/source.mp4';
}

function writeInstancedScene(templateFile, instanceId, templateId) {
  const genDir = path.join(VIDEO_DIR, 'compositions', 'generated');
  mkdirSync(genDir, { recursive: true });
  const raw = readFileSync(path.join(VIDEO_DIR, 'compositions', templateFile), 'utf8');
  const instanced = raw
    .replaceAll(\`data-composition-id="\${templateId}"\`, \`data-composition-id="\${instanceId}"\`)
    .replaceAll(\`window.__timelines["\${templateId}"]\`, \`window.__timelines["\${instanceId}"]\`)
    .replaceAll(\`window.__timelines['\${templateId}']\`, \`window.__timelines['\${instanceId}']\`);
  writeFileSync(path.join(genDir, \`\${instanceId}.html\`), instanced, 'utf8');
  return \`compositions/generated/\${instanceId}.html\`;
}

// 1. Locate single recorded presentation video + timeline.json
const srcVideo = path.join(REPORT_DIR, 'video.mp4');
if (!existsSync(srcVideo)) {
  throw new Error(
    \`Missing recorded video at \${srcVideo}. Run 'npm run record' in e2e/ first.\`
  );
}

const timeline = readJsonIfExists(path.join(REPORT_DIR, 'timeline.json'));
const episode = readJsonIfExists(path.join(REPORT_DIR, 'episode.json'));
const assetSrc = syncSourceVideo(srcVideo);

const opts = {
  trimMode: 'gameplay',
  playbackRate: 1.0,
  hasAudio: true,
  showBeatBanners: false,
  bannerDurationSec: 2.8,
  showCallouts: true,
  maxCallouts: 6,
  ...config.postProcess,
};

// Determine trim window [mediaStartSec, mediaEndSec]
const totalSrcSec =
  (timeline?.video?.durationMs ?? (episode?.video?.durationSec ?? 30) * 1000) / 1000;
let mediaStartSec = 0;
let mediaEndSec = totalSrcSec;

if (opts.trimMode === 'gameplay' && timeline?.segments?.gameplay) {
  mediaStartSec = timeline.segments.gameplay.startMs / 1000;
  mediaEndSec = timeline.segments.gameplay.endMs / 1000;
}

const sourceDurSec = round3(Math.max(1, (mediaEndSec - mediaStartSec) / opts.playbackRate));
const introDur = round3(config.intro?.enabled === false ? 0 : (config.intro?.durationSec ?? 3.2));
const outroDur = round3(config.outro?.enabled === false ? 0 : (config.outro?.durationSec ?? 3.8));
const mainStartSec = introDur;
const outroStartSec = round3(mainStartSec + sourceDurSec);
const totalDuration = round3(outroStartSec + outroDur);

const audioAttrs = opts.hasAudio ? 'playsinline data-has-audio="true"' : 'muted playsinline';
const mainVideoTag = \`    <video id="presentation-video" class="clip" src="\${escapeHtml(assetSrc)}" data-start="\${mainStartSec}" data-duration="\${sourceDurSec}" data-media-start="\${round3(mediaStartSec)}" data-playback-rate="\${opts.playbackRate}" data-track-index="1" \${audioAttrs} style="position:absolute;left:0;top:0;width:\${W}px;height:\${H}px;object-fit:contain;z-index:10;"></video>\`;

// Optional beat banners & spotlight callouts from timeline.json events
const bannerTags = [];
const calloutTags = [];
let zBanner = 30;
let zCallout = 50;

if (Array.isArray(timeline?.events)) {
  const windowStartMs = mediaStartSec * 1000;
  const windowEndMs = mediaEndSec * 1000;

  if (opts.showBeatBanners) {
    const markers = timeline.events.filter(
      (ev) =>
        ev.kind === 'marker' &&
        ev.label &&
        ev.startMs >= windowStartMs &&
        ev.startMs <= windowEndMs - 1500
    );
    markers.forEach((ev, idx) => {
      const localSec = (ev.startMs - windowStartMs) / 1000 / opts.playbackRate;
      const absStart = round3(mainStartSec + localSec + 0.15);
      const dur = round3(Math.min(opts.bannerDurationSec, outroStartSec - absStart - 0.1));
      if (dur < 1.2) return;
      const bannerId = \`banner-\${idx + 1}\`;
      const bannerSrc = writeInstancedScene('chapter-banner.html', bannerId, 'chapter-banner');
      const vars = {
        eyebrow: \`Slide \${idx + 1} · \${config.projectName}\`,
        title: ev.label,
      };
      bannerTags.push(
        \`    <div id="\${bannerId}" class="clip" data-composition-id="\${bannerId}" data-composition-src="\${bannerSrc}" data-variable-values="\${escapeAttrJson(vars)}" data-start="\${absStart}" data-duration="\${dur}" data-track-index="2" data-track-kind="graphics" data-width="\${W}" data-height="\${H}" style="position:absolute;inset:0;z-index:\${zBanner++};"></div>\`
      );
    });
  }

  if (opts.showCallouts && opts.maxCallouts > 0) {
    const fxEvents = timeline.events
      .filter(
        (ev) =>
          (ev.kind === 'click' || ev.kind === 'hover') &&
          ev.point &&
          ev.startMs >= windowStartMs + 300 &&
          ev.startMs <= windowEndMs - 700
      )
      .slice(0, opts.maxCallouts);

    fxEvents.forEach((ev, idx) => {
      const localSec = (ev.startMs - windowStartMs) / 1000 / opts.playbackRate;
      const absStart = round3(mainStartSec + localSec);
      const dur = round3(Math.min(1.1, outroStartSec - absStart));
      if (dur < 0.4) return;
      const mapped = mapContainPoint(timeline.viewport, ev.point.normX, ev.point.normY);
      const fxId = \`fx-\${idx + 1}\`;
      const fxSrc = writeInstancedScene('fx-overlay.html', fxId, 'fx-overlay');
      calloutTags.push(
        \`    <div id="\${fxId}" class="clip" data-composition-id="\${fxId}" data-composition-src="\${fxSrc}" data-variable-values="\${escapeAttrJson({ x: mapped.x, y: mapped.y })}" data-start="\${absStart}" data-duration="\${dur}" data-track-index="3" data-track-kind="graphics" data-width="\${W}" data-height="\${H}" style="position:absolute;inset:0;z-index:\${zCallout++};"></div>\`
      );
    });
  }
}

const t = config.theme ?? {};
const rootVars = [
  { id: 'bgCanvas', type: 'color', label: 'Canvas', default: t.canvas ?? '#12151f' },
  { id: 'bgSurface', type: 'color', label: 'Surface', default: t.surface ?? '#1b2030' },
  { id: 'brandColor', type: 'color', label: 'Brand', default: t.brand ?? '#e0845c' },
  { id: 'accentColor', type: 'color', label: 'Accent', default: t.accent ?? '#7dd3fc' },
  { id: 'textColor', type: 'color', label: 'Text', default: t.text ?? '#f3f1ec' },
  { id: 'textMuted', type: 'color', label: 'Muted', default: t.textMuted ?? '#9ea6b8' },
];

const introTag =
  introDur > 0
    ? \`    <div id="intro" class="clip" data-composition-id="intro" data-composition-src="compositions/intro.html" data-variable-values="\${escapeAttrJson(config.intro ?? {})}" data-start="0" data-duration="\${introDur}" data-track-index="1" data-track-kind="graphics" data-width="\${W}" data-height="\${H}" style="position:absolute;inset:0;z-index:20;"></div>\`
    : '';
const outroTag =
  outroDur > 0
    ? \`    <div id="outro" class="clip" data-composition-id="outro" data-composition-src="compositions/outro.html" data-variable-values="\${escapeAttrJson(config.outro ?? {})}" data-start="\${outroStartSec}" data-duration="\${outroDur}" data-track-index="1" data-track-kind="graphics" data-width="\${W}" data-height="\${H}" style="position:absolute;inset:0;z-index:80;"></div>\`
    : '';

const indexHtml = \`<!DOCTYPE html>
<html lang="en" data-composition-variables='\${JSON.stringify(rootVars)}'>
<head>
  <meta charset="utf-8" />
  <title>\${escapeHtml(config.projectName)} — Presentation Video</title>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js"></script>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: var(--bgCanvas, #12151f); overflow: hidden; }
    #root { position: relative; width: \${W}px; height: \${H}px; overflow: hidden; }
    .backdrop { position: absolute; inset: 0; background: var(--bgCanvas, #12151f); z-index: 0; }
  </style>
</head>
<body>
  <div id="root" data-composition-id="main" data-start="0" data-duration="\${totalDuration}" data-width="\${W}" data-height="\${H}">
    <div class="backdrop"></div>
\${introTag}
\${mainVideoTag}
\${bannerTags.join('\\n')}
\${calloutTags.join('\\n')}
\${outroTag}
  </div>
  <script>
    window.__timelines = window.__timelines || {};
    window.__timelines["main"] = gsap.timeline({ paused: true });
  </script>
</body>
</html>
\`;

writeFileSync(path.join(VIDEO_DIR, 'index.html'), indexHtml, 'utf8');
console.log(
  \`[presentation-video] Built index.html (source \${sourceDurSec}s, \${bannerTags.length} banner(s), \${calloutTags.length} callout(s), total \${totalDuration}s)\`
);
`;
}

function makeRenderScript(hfCliRel) {
  return `#!/usr/bin/env node
/**
 * render.mjs
 *
 * Zero-agent Node.js runner: rebuilds index.html from the latest Playwright
 * recording + timeline.json, runs HyperFrames lint check, and renders the
 * single final MP4 video.
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const VIDEO_DIR = import.meta.dirname;
const HF_CLI = path.resolve(VIDEO_DIR, ${JSON.stringify(hfCliRel)});
const config = JSON.parse(readFileSync(path.join(VIDEO_DIR, 'video.config.json'), 'utf8'));
const outPath = config.outputPath || '../presentation.mp4';

function runNode(script, args = []) {
  execFileSync(process.execPath, [script, ...args], {
    cwd: VIDEO_DIR,
    stdio: 'inherit',
  });
}

runNode(path.join(VIDEO_DIR, 'build-composition.mjs'));
runNode(HF_CLI, ['check', '--json']);
runNode(HF_CLI, ['render', '--output', outPath]);
console.log(\`[presentation-video] Rendered \${path.resolve(VIDEO_DIR, outPath)}\`);
`;
}

function makeCompositions(stageW, stageH) {
  return {
    'intro.html': `<template>
  <style>
    #root {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background:
        radial-gradient(circle at 20% 22%, color-mix(in oklch, var(--brandColor, #e0845c) 22%, transparent), transparent 48%),
        radial-gradient(circle at 80% 78%, color-mix(in oklch, var(--accentColor, #7dd3fc) 18%, transparent), transparent 50%),
        var(--bgCanvas, #12151f);
      font-family: Georgia, serif;
      color: var(--textColor, #f3f1ec);
    }
    .intro-card {
      max-width: 1380px;
      padding: 72px 88px;
      border-radius: 28px;
      background: color-mix(in oklch, var(--bgSurface, #1b2030) 92%, transparent);
      border: 1px solid color-mix(in oklch, var(--brandColor, #e0845c) 35%, transparent);
    }
    .intro-eyebrow {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--brandColor, #e0845c);
      margin-bottom: 20px;
    }
    .intro-title {
      margin: 0 0 22px;
      font-size: 82px;
      line-height: 1.06;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .intro-sub {
      margin: 0;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 30px;
      line-height: 1.4;
      color: var(--textMuted, #9ea6b8);
      max-width: 1020px;
    }
  </style>
  <div id="root" data-composition-id="intro" data-width="${stageW}" data-height="${stageH}">
    <div class="intro-card">
      <div class="intro-eyebrow" id="intro-eyebrow">Cognotik Essays</div>
      <h1 class="intro-title" id="intro-title">Presentation</h1>
      <p class="intro-sub" id="intro-sub"></p>
    </div>
  </div>
  <script>
    const vars = window.__hyperframes?.getVariables?.() || {};
    if (vars.eyebrow) document.getElementById('intro-eyebrow').textContent = vars.eyebrow;
    if (vars.title) document.getElementById('intro-title').textContent = vars.title;
    if (vars.subtitle) document.getElementById('intro-sub').textContent = vars.subtitle;

    const tl = gsap.timeline({ paused: true });
    tl.fromTo('.intro-card', { opacity: 1, y: 0, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out' }, 0)
      .fromTo('#intro-sub', { opacity: 0.35, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }, 0.15)
      .to('.intro-card', { opacity: 0, y: -16, duration: 0.32, ease: 'power2.in' }, 2.75);
    window.__timelines['intro'] = tl;
  </script>
</template>
`,
    'chapter-banner.html': `<template>
  <style>
    #root {
      position: absolute;
      inset: 0;
      pointer-events: none;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .banner-pill {
      position: absolute;
      left: 96px;
      bottom: 84px;
      padding: 16px 26px;
      border-radius: 14px;
      background: color-mix(in oklch, var(--bgSurface, #1b2030) 90%, transparent);
      border-left: 5px solid var(--brandColor, #e0845c);
      color: var(--textColor, #f3f1ec);
    }
    .banner-eyebrow {
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--brandColor, #e0845c);
      margin-bottom: 4px;
    }
    .banner-title {
      font-size: 26px;
      font-weight: 700;
      margin: 0;
    }
  </style>
  <div id="root" data-composition-id="chapter-banner" data-width="${stageW}" data-height="${stageH}">
    <div class="banner-pill">
      <div class="banner-eyebrow"></div>
      <div class="banner-title"></div>
    </div>
  </div>
  <script>
    const hostRoot = document.currentScript.parentElement.querySelector('#root');
    const vars = window.__hyperframes?.getVariables?.() || {};
    hostRoot.querySelector('.banner-eyebrow').textContent = vars.eyebrow || '';
    hostRoot.querySelector('.banner-title').textContent = vars.title || '';

    const pill = hostRoot.querySelector('.banner-pill');
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(pill, { opacity: 0, x: -32 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out' }, 0.05)
      .to(pill, { opacity: 0, x: -20, duration: 0.28, ease: 'power2.in' }, 2.35);
    window.__timelines['chapter-banner'] = tl;
  </script>
</template>
`,
    'fx-overlay.html': `<template>
  <style>
    #root { position: absolute; inset: 0; pointer-events: none; }
    .fx-ring {
      position: absolute;
      width: 64px;
      height: 64px;
      margin-left: -32px;
      margin-top: -32px;
      border-radius: 999px;
      border: 4px solid var(--brandColor, #e0845c);
      background: color-mix(in oklch, var(--brandColor, #e0845c) 18%, transparent);
    }
  </style>
  <div id="root" data-composition-id="fx-overlay" data-width="${stageW}" data-height="${stageH}">
    <div class="fx-ring" data-layout-ignore></div>
  </div>
  <script>
    const hostRoot = document.currentScript.parentElement.querySelector('#root');
    const vars = window.__hyperframes?.getVariables?.() || {};
    const ring = hostRoot.querySelector('.fx-ring');
    ring.style.left = \`\${vars.x ?? ${Math.round(stageW / 2)}}px\`;
    ring.style.top = \`\${vars.y ?? ${Math.round(stageH / 2)}}px\`;

    const tl = gsap.timeline({ paused: true });
    tl.fromTo(ring, { opacity: 0.95, scale: 0.45 }, { opacity: 0, scale: 2.1, duration: 0.65, ease: 'power2.out' }, 0.02);
    window.__timelines['fx-overlay'] = tl;
  </script>
</template>
`,
    'outro.html': `<template>
  <style>
    #root {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background:
        radial-gradient(circle at 75% 25%, color-mix(in oklch, var(--brandColor, #e0845c) 22%, transparent), transparent 48%),
        var(--bgCanvas, #12151f);
      font-family: Georgia, serif;
      color: var(--textColor, #f3f1ec);
    }
    .outro-card { text-align: center; max-width: 1200px; padding: 64px; }
    .outro-heading { margin: 0 0 18px; font-size: 72px; font-weight: 700; letter-spacing: -0.02em; }
    .outro-sub {
      margin: 0 0 30px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 28px;
      color: var(--textMuted, #9ea6b8);
    }
    .outro-url {
      display: inline-block;
      padding: 16px 34px;
      border-radius: 999px;
      font-family: "JetBrains Mono", Menlo, monospace;
      font-size: 28px;
      font-weight: 700;
      color: var(--bgCanvas, #12151f);
      background: var(--brandColor, #e0845c);
    }
  </style>
  <div id="root" data-composition-id="outro" data-width="${stageW}" data-height="${stageH}">
    <div class="outro-card">
      <h1 class="outro-heading" id="outro-heading">Read the Full Essay</h1>
      <p class="outro-sub" id="outro-sub"></p>
      <div class="outro-url" id="outro-url"></div>
    </div>
  </div>
  <script>
    const vars = window.__hyperframes?.getVariables?.() || {};
    if (vars.heading) document.getElementById('outro-heading').textContent = vars.heading;
    if (vars.subtitle) document.getElementById('outro-sub').textContent = vars.subtitle;
    if (vars.url) document.getElementById('outro-url').textContent = vars.url;

    const tl = gsap.timeline({ paused: true });
    tl.fromTo('.outro-card', { opacity: 0, y: 24, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out' }, 0.05)
      .fromTo('#outro-url', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.6)' }, 0.35);
    window.__timelines['outro'] = tl;
  </script>
</template>
`,
  };
}

function makeE2eFiles(slug, title, theme, demoKitPath, viewport, narrationRelFromE2e) {
  const pkgJson = {
    name: `${slug}-presentation-video-e2e`,
    private: true,
    type: 'module',
    scripts: {
      record: 'DEMO_VIDEO=1 playwright test --config ./playwright.config.ts presentation.spec.ts',
      'record:fast': 'DEMO_VIDEO=0 playwright test --config ./playwright.config.ts presentation.spec.ts',
      render: 'node ../render.mjs',
      all: 'npm run record && npm run render',
    },
    devDependencies: {
      '@cognotik/e2e-demo-kit': demoKitPath,
      '@playwright/test': '^1.50.0',
      '@types/node': '^22.10.2',
    },
  };

  const playwrightConfig = `import { defineConfig } from '@playwright/test';
import { createPlaywrightConfig } from '@cognotik/e2e-demo-kit';

export default defineConfig(
  createPlaywrightConfig({
    webgl: false,
    viewport: { width: ${viewport.width}, height: ${viewport.height} },
  })
);
`;

  const demoHarness = `import path from 'node:path';
import { expect, type Page } from '@playwright/test';
import {
  createDemoHarness,
  demoHoverPoint,
  demoPressKey,
  installDemoCursor,
  type EpisodeContext,
} from '@cognotik/e2e-demo-kit';

export { demoHoverPoint, demoPressKey, installDemoCursor, type EpisodeContext };

export interface PresentationState {
  slideIndex: number;
  slideNumber: number;
  totalSlides: number;
  slideId: string;
  currentStep: number;
  totalSteps: number;
  stageWidth: number;
  stageHeight: number;
}

const E2E_ROOT = path.resolve(import.meta.dirname, '..');
const VIDEO_ROOT = path.resolve(E2E_ROOT, '..');
const PRESENTATION_ROOT = path.resolve(VIDEO_ROOT, '..');

export const harness = createDemoHarness({
  projectName: ${JSON.stringify(title)},
  brandLabel: 'Cognotik Essays',
  repoRoot: PRESENTATION_ROOT,
  demoRoot: VIDEO_ROOT,
  seriesDir: VIDEO_ROOT,
  repoUrl: 'https://essays.cognotik.com/',
});

export const { defineEpisode, showIntroSplash, showOutroSplash } = harness;

export async function openPresentation(page: Page, appUrl: string, theme = ${JSON.stringify(theme)}): Promise<void> {
  const url = new URL(
    \`presentation.html?theme=\${encodeURIComponent(theme)}&chromeless=1\`,
    appUrl
  ).toString();
  await page.goto(url, {
    waitUntil: 'domcontentloaded',
  });
  await expect(page.locator('#slide-1')).toBeVisible();
  await waitForSlideStep(page, 1, 0, false);
}

export async function getPresentationState(page: Page): Promise<PresentationState> {
  return page.evaluate(() => {
    const api = (window as unknown as { __presentation?: { getState: () => PresentationState } }).__presentation;
    if (!api) {
      throw new Error('window.__presentation API missing — rebuild presentation.html with build-presentation.mjs');
    }
    return api.getState();
  });
}

export async function waitForSlideStep(
  page: Page,
  expectedSlideNum: number,
  expectedStepNum: number,
  paced = true
): Promise<PresentationState> {
  const slide = page.locator(\`#slide-\${expectedSlideNum}\`);
  await expect(slide).toBeVisible();
  await expect(slide).toHaveAttribute('data-current-step', String(expectedStepNum));
  if (expectedStepNum > 0) {
    const stepEl = slide.locator(\`[data-step="\${expectedStepNum}"]\`).first();
    if ((await stepEl.count()) > 0) {
      await expect(stepEl).toHaveAttribute('data-reveal-state', 'current');
    }
  }
  const state = await getPresentationState(page);
  expect(state.slideNumber).toBe(expectedSlideNum);
  expect(state.currentStep).toBe(expectedStepNum);
  if (paced) await page.waitForTimeout(280);
  return state;
}

export async function advanceStep(
  page: Page,
  expectedSlideNum: number,
  expectedStepNum: number,
  paced = true
): Promise<PresentationState> {
  await demoPressKey(page, 'ArrowRight');
  return waitForSlideStep(page, expectedSlideNum, expectedStepNum, paced);
}

export async function hoverElementCenter(page: Page, selector: string): Promise<void> {
  const loc = page.locator(selector).first();
  if ((await loc.count()) === 0) return;
  const box = await loc.boundingBox();
  if (!box) return;
  await demoHoverPoint(page, Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2));
}
`;

  const specTs = `import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import {
  advanceStep,
  defineEpisode,
  getPresentationState,
  hoverElementCenter,
  openPresentation,
  showIntroSplash,
  showOutroSplash,
  waitForSlideStep,
} from './fixtures/demoHarness.js';

interface NarrationStep {
  revealIndex: number;
  text: string;
  highlightSelector?: string | null;
  bannerLabel?: string | null;
  pauseAfterMs?: number;
}

interface NarrationSlide {
  id: string;
  index: number;
  title: string;
  beat?: string;
  totalSteps?: number;
  steps?: NarrationStep[];
  text?: string;
  highlightSelector?: string | null;
  bannerLabel?: string | null;
}

interface NarrationDoc {
  schemaVersion?: number;
  theme?: string;
  viewport?: { width: number; height: number };
  slides: NarrationSlide[];
}

const NARRATION_PATH = path.resolve(import.meta.dirname, ${JSON.stringify(narrationRelFromE2e)});
const narrationData = JSON.parse(readFileSync(NARRATION_PATH, 'utf8')) as NarrationDoc;

function getSlideSteps(slide: NarrationSlide): NarrationStep[] {
  if (Array.isArray(slide.steps) && slide.steps.length > 0) {
    return slide.steps;
  }
  return [
    {
      revealIndex: 0,
      text: (slide.text || slide.title || '').trim(),
      highlightSelector: slide.highlightSelector ?? null,
      bannerLabel: slide.bannerLabel ?? null,
      pauseAfterMs: 450,
    },
  ];
}

const allNarrationLines = narrationData.slides
  .flatMap((s) => getSlideSteps(s).map((st) => st.text))
  .filter(Boolean);

defineEpisode(
  test,
  {
    slug: 'report',
    title: ${JSON.stringify(title)},
    narrationLines: allNarrationLines,
  },
  async ({ page, appUrl, narrator, demo, paced }) => {
    const slides = narrationData.slides;

    await showIntroSplash(page, narrator, {
      badge: 'Presentation',
      title: ${JSON.stringify(title)},
      subtitle: \`\${slides.length} slides — full narrated presentation\`,
    });

    await openPresentation(page, appUrl, narrationData.theme || ${JSON.stringify(theme)});

    for (let i = 0; i < slides.length; i++) {
      const slide = slides[i];
      const slideNum = i + 1;
      const steps = getSlideSteps(slide);

      // Verify we are on slideNum at step 0 before speaking
      const initialState = await waitForSlideStep(page, slideNum, 0, paced);
      expect(initialState.totalSteps).toBe(steps.length - 1);

      for (let sIdx = 0; sIdx < steps.length; sIdx++) {
        const step = steps[sIdx];
        if (sIdx > 0) {
          // Step-aware advance: ArrowRight reveals next bullet/item without skipping the slide
          await advanceStep(page, slideNum, step.revealIndex, paced);
        }

        // Capture opening screenshot on step 0 (and final revealed screenshot on last step if multi-step)
        if (sIdx === 0) {
          await demo.capture(page, \`\${String(slideNum).padStart(2, '0')}-\${slide.id}\`, slide.title);
        }

        if (step.text) {
          if (step.highlightSelector) {
            await narrator.speakDuring(page, step.text, async () => {
              if (paced) await page.waitForTimeout(350);
              await hoverElementCenter(page, \`#slide-\${slideNum} \${step.highlightSelector}\`);
            });
          } else {
            await narrator.say(page, step.text);
          }
        }

        if (paced && (step.pauseAfterMs ?? 0) > 0) {
          await page.waitForTimeout(step.pauseAfterMs ?? 400);
        }
      }

      if (steps.length > 1) {
        await demo.capture(
          page,
          \`\${String(slideNum).padStart(2, '0')}-\${slide.id}-complete\`,
          \`\${slide.title} (all steps revealed)\`
        );
      }

      // Guarantee every progressive step on this slide was revealed before advancing to the next slide
      const endState = await getPresentationState(page);
      expect(endState.currentStep).toBe(endState.totalSteps);

      if (i < slides.length - 1) {
        await advanceStep(page, slideNum + 1, 0, paced);
      }
    }

    await showOutroSplash(page, narrator);
  }
);
`;

  return {
    'package.json': `${JSON.stringify(pkgJson, null, 2)}\n`,
    'playwright.config.ts': playwrightConfig,
    'fixtures/demoHarness.ts': demoHarness,
    'presentation.spec.ts': specTs,
  };
}

function makeRenderVideoShellScript(slug, repoRootRel, videoRel) {
  return `#!/usr/bin/env bash
set -euo pipefail

# End-to-end re-render script for the ${slug} presentation video.
# Pipeline:
#   1. Compile & verify presentation.html from storyboard.json
#   2. Install Playwright e2e dependencies (if needed)
#   3. Record narrated Playwright walkthrough (reuses .tts-cache/)
#   4. Build, lint, and render final MP4 via HyperFrames (video/render.mjs)

SCRIPT_DIR="$(cd -- "$(dirname -- "\${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "\${SCRIPT_DIR}/${repoRootRel}" && pwd)"
VIDEO_DIR="$(cd -- "\${SCRIPT_DIR}/${videoRel}" && pwd)"
E2E_DIR="\${VIDEO_DIR}/e2e"

BUILD_DECK="\${REPO_ROOT}/.agents/skills/cognotik-essay-persuasive-essay-presentation/scripts/build-presentation.mjs"
VERIFY_DECK="\${REPO_ROOT}/.agents/skills/cognotik-essay-persuasive-essay-presentation/scripts/verify-presentation.mjs"

SKIP_DECK=0
SKIP_RECORD=0
FAST_ONLY=0

usage() {
  cat <<EOF
Usage: $(basename "$0") [options]

Rebuild the HTML presentation, record the narrated Playwright walkthrough,
and render the final HyperFrames MP4 video.

Options:
  --skip-deck     Skip rebuilding and verifying presentation.html
  --skip-record   Skip Playwright recording (re-render MP4 from existing video/report/video.mp4)
  --fast          Rebuild deck + run fast Playwright verification (DEMO_VIDEO=0), skip MP4 render
  -h, --help      Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --skip-deck)
      SKIP_DECK=1
      shift
      ;;
    --skip-record)
      SKIP_RECORD=1
      shift
      ;;
    --fast)
      FAST_ONLY=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [[ "\${SKIP_DECK}" -eq 0 ]]; then
  echo "==> [1/4] Building presentation.html and narration.json from storyboard.json..."
  node "\${BUILD_DECK}" \\
    --storyboard "\${SCRIPT_DIR}/storyboard.json" \\
    --out "\${SCRIPT_DIR}/presentation.html" \\
    --narration-out "\${SCRIPT_DIR}/narration.json"

  echo "==> [2/4] Verifying presentation rhetoric, cognitive load, narration, and accessibility..."
  node "\${VERIFY_DECK}" \\
    --storyboard "\${SCRIPT_DIR}/storyboard.json" \\
    --html "\${SCRIPT_DIR}/presentation.html" \\
    --narration "\${SCRIPT_DIR}/narration.json"
else
  echo "==> Skipping deck build and verification (--skip-deck)"
fi

if [[ ! -d "\${E2E_DIR}/node_modules" ]]; then
  echo "==> Installing Playwright e2e dependencies..."
  (cd "\${E2E_DIR}" && npm install)
fi

if [[ "\${FAST_ONLY}" -eq 1 ]]; then
  echo "==> [3/3] Running fast Playwright slide verification (DEMO_VIDEO=0)..."
  (cd "\${E2E_DIR}" && npm run record:fast)
  echo "==> Fast verification complete."
  exit 0
fi

if [[ "\${SKIP_RECORD}" -eq 0 ]]; then
  echo "==> [3/4] Recording narrated Playwright walkthrough (DEMO_VIDEO=1)..."
  (cd "\${E2E_DIR}" && npm run record)
else
  echo "==> Skipping Playwright recording (--skip-record)"
fi

echo "==> [4/4] Building, checking, and rendering final MP4 via HyperFrames..."
(cd "\${VIDEO_DIR}" && node render.mjs)

echo "==> Done! Output: \${SCRIPT_DIR}/${slug}-presentation.mp4"
`;
}

function findDemoKitDir(repoRoot) {
  const candidates = [
    path.resolve(repoRoot, '..', 'Games', 'packages', 'e2e-demo-kit'),
    path.resolve(repoRoot, '..', 'games', 'packages', 'e2e-demo-kit'),
    path.resolve(repoRoot, '..', 'Tools', 'packages', 'e2e-demo-kit'),
    path.resolve(repoRoot, '..', 'tools', 'packages', 'e2e-demo-kit'),
  ];
  return candidates.find((p) => fs.existsSync(p)) || candidates[0];
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }

  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  if (!opts.presentation) {
    console.error('Error: --presentation is required.');
    process.exit(1);
  }

  const inputAbs = path.resolve(opts.presentation);
  if (!fs.existsSync(inputAbs)) {
    console.error(`Error: Presentation path does not exist: ${inputAbs}`);
    process.exit(1);
  }

  const stat = fs.statSync(inputAbs);
  const presDir = stat.isDirectory() ? inputAbs : path.dirname(inputAbs);
  const sbPath = stat.isDirectory() ? path.join(presDir, 'storyboard.json') : inputAbs;

  if (!fs.existsSync(sbPath)) {
    console.error(`Error: storyboard.json not found at ${sbPath}`);
    process.exit(1);
  }

  const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
  const slug = slugify(sb.essaySlug || sb.title || path.basename(presDir));
  const title = sb.title || slug;
  const theme = opts.theme || sb.defaultTheme || 'ink-dark';
  const palette = THEME_PALETTES[theme] || THEME_PALETTES['ink-dark'];

  const videoDir = path.resolve(opts.out || path.join(presDir, 'video'));
  const repoRoot = findRepoRoot(videoDir);
  const hfCliAbs = path.join(repoRoot, '.agents', 'skills', 'hyperframes', 'scripts', 'plugin-cli.mjs');
  const hfCliRel = path.relative(videoDir, hfCliAbs).split(path.sep).join('/');
  const buildDeckAbs = path.join(
    repoRoot,
    '.agents',
    'skills',
    'cognotik-essay-persuasive-essay-presentation',
    'scripts',
    'build-presentation.mjs'
  );

  // Ensure shared external <presentation-dir>/narration.json exists (compile from storyboard.json if missing)
  const sharedNarrationAbs = path.join(presDir, 'narration.json');
  const presentationHtmlAbs = path.join(presDir, 'presentation.html');
  if (!fs.existsSync(sharedNarrationAbs) || !fs.existsSync(presentationHtmlAbs)) {
    if (fs.existsSync(buildDeckAbs)) {
      execFileSync(
        process.execPath,
        [
          buildDeckAbs,
          '--storyboard',
          sbPath,
          '--out',
          presentationHtmlAbs,
          '--narration-out',
          sharedNarrationAbs,
        ],
        { stdio: 'inherit' }
      );
    } else {
      console.error(
        `Error: Missing ${sharedNarrationAbs}. Run build-presentation.mjs first to generate presentation.html and narration.json.`
      );
      process.exit(1);
    }
  }

  const narrationData = JSON.parse(fs.readFileSync(sharedNarrationAbs, 'utf8'));
  const viewport = {
    width: Number(narrationData.viewport?.width || sb.viewport?.width) || DEFAULT_VIEWPORT.width,
    height: Number(narrationData.viewport?.height || sb.viewport?.height) || DEFAULT_VIEWPORT.height,
  };
  const resolvedTheme = opts.theme || narrationData.theme || theme;
  const resolvedPalette = THEME_PALETTES[resolvedTheme] || palette;

  const defaultDemoKit = path
    .relative(path.join(videoDir, 'e2e'), findDemoKitDir(repoRoot))
    .split(path.sep)
    .join('/');
  const demoKitPath = opts.demoKit || `file:${defaultDemoKit}`;

  const created = [];
  const write = (rel, content) => {
    const abs = path.join(videoDir, rel);
    if (writeFileSafe(abs, content, opts.force)) created.push(rel);
  };

  // 1. video.config.json (matched to presentation's standard viewport)
  const videoConfig = {
    projectName: title,
    tagline: sb.subtitle || '',
    outputPath: `../${slug}-presentation.mp4`,
    width: viewport.width,
    height: viewport.height,
    fps: 30,
    theme: resolvedPalette,
    intro: {
      enabled: true,
      durationSec: 3.2,
      eyebrow: 'Cognotik Essays',
      title,
      subtitle: sb.subtitle || '',
    },
    outro: {
      enabled: true,
      durationSec: 3.8,
      heading: 'Read the Full Essay',
      subtitle: sb.goal || 'Explore the full text, claim ledger, and falsifiers online.',
      url: 'essays.cognotik.com',
    },
    postProcess: {
      trimMode: 'gameplay',
      playbackRate: 1.0,
      hasAudio: true,
      showBeatBanners: false,
      bannerDurationSec: 2.8,
      showCallouts: true,
      maxCallouts: 6,
    },
  };
  write('video.config.json', `${JSON.stringify(videoConfig, null, 2)}\n`);

  // 2. HyperFrames build + render scripts
  write('build-composition.mjs', makeBuildCompositionScript());
  write('render.mjs', makeRenderScript(hfCliRel));

  // 3. HyperFrames scene templates (matched to standard viewport)
  const comps = makeCompositions(viewport.width, viewport.height);
  for (const [name, content] of Object.entries(comps)) {
    write(path.join('compositions', name), content);
  }

  // 4. Playwright single-video e2e/ files (consumes shared <presentation-dir>/narration.json directly)
  const narrationRelFromE2e = path
    .relative(path.join(videoDir, 'e2e'), sharedNarrationAbs)
    .split(path.sep)
    .join('/');
  const e2eFiles = makeE2eFiles(
    slug,
    title,
    resolvedTheme,
    demoKitPath,
    viewport,
    narrationRelFromE2e
  );
  for (const [rel, content] of Object.entries(e2eFiles)) {
    write(path.join('e2e', rel), content);
  }

  // 5. Single-command end-to-end shell script at <presentation-dir>/render-video.sh
  const repoRootRel = path.relative(presDir, repoRoot).split(path.sep).join('/') || '.';
  const videoRel = path.relative(presDir, videoDir).split(path.sep).join('/') || 'video';
  const renderShellAbs = path.join(presDir, 'render-video.sh');
  if (writeFileSafe(renderShellAbs, makeRenderVideoShellScript(slug, repoRootRel, videoRel), opts.force)) {
    created.push('../render-video.sh');
  }

  // Ensure scripts are executable
  for (const scriptAbs of [
    path.join(videoDir, 'build-composition.mjs'),
    path.join(videoDir, 'render.mjs'),
    renderShellAbs,
  ]) {
    if (fs.existsSync(scriptAbs)) fs.chmodSync(scriptAbs, 0o755);
  }

  console.log(
    JSON.stringify(
      {
        status: 'scaffolded',
        videoDir,
        narrationPath: sharedNarrationAbs,
        slug,
        title,
        theme: resolvedTheme,
        viewport,
        slideCount: Array.isArray(narrationData.slides) ? narrationData.slides.length : 0,
        totalSteps: Array.isArray(narrationData.slides)
          ? narrationData.slides.reduce((acc, s) => acc + (Number(s.totalSteps) || 0), 0)
          : 0,
        createdCount: created.length,
        createdFiles: created,
      },
      null,
      2
    )
  );
}

main();
