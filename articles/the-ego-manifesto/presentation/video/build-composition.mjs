#!/usr/bin/env node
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
    .replaceAll(`data-composition-id="${templateId}"`, `data-composition-id="${instanceId}"`)
    .replaceAll(`window.__timelines["${templateId}"]`, `window.__timelines["${instanceId}"]`)
    .replaceAll(`window.__timelines['${templateId}']`, `window.__timelines['${instanceId}']`);
  writeFileSync(path.join(genDir, `${instanceId}.html`), instanced, 'utf8');
  return `compositions/generated/${instanceId}.html`;
}

// 1. Locate single recorded presentation video + timeline.json
const srcVideo = path.join(REPORT_DIR, 'video.mp4');
if (!existsSync(srcVideo)) {
  throw new Error(
    `Missing recorded video at ${srcVideo}. Run 'npm run record' in e2e/ first.`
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
const mainVideoTag = `    <video id="presentation-video" class="clip" src="${escapeHtml(assetSrc)}" data-start="${mainStartSec}" data-duration="${sourceDurSec}" data-media-start="${round3(mediaStartSec)}" data-playback-rate="${opts.playbackRate}" data-track-index="1" ${audioAttrs} style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;object-fit:contain;z-index:10;"></video>`;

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
      const bannerId = `banner-${idx + 1}`;
      const bannerSrc = writeInstancedScene('chapter-banner.html', bannerId, 'chapter-banner');
      const vars = {
        eyebrow: `Slide ${idx + 1} · ${config.projectName}`,
        title: ev.label,
      };
      bannerTags.push(
        `    <div id="${bannerId}" class="clip" data-composition-id="${bannerId}" data-composition-src="${bannerSrc}" data-variable-values="${escapeAttrJson(vars)}" data-start="${absStart}" data-duration="${dur}" data-track-index="2" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="position:absolute;inset:0;z-index:${zBanner++};"></div>`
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
      const fxId = `fx-${idx + 1}`;
      const fxSrc = writeInstancedScene('fx-overlay.html', fxId, 'fx-overlay');
      calloutTags.push(
        `    <div id="${fxId}" class="clip" data-composition-id="${fxId}" data-composition-src="${fxSrc}" data-variable-values="${escapeAttrJson({ x: mapped.x, y: mapped.y })}" data-start="${absStart}" data-duration="${dur}" data-track-index="3" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="position:absolute;inset:0;z-index:${zCallout++};"></div>`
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
    ? `    <div id="intro" class="clip" data-composition-id="intro" data-composition-src="compositions/intro.html" data-variable-values="${escapeAttrJson(config.intro ?? {})}" data-start="0" data-duration="${introDur}" data-track-index="1" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="position:absolute;inset:0;z-index:20;"></div>`
    : '';
const outroTag =
  outroDur > 0
    ? `    <div id="outro" class="clip" data-composition-id="outro" data-composition-src="compositions/outro.html" data-variable-values="${escapeAttrJson(config.outro ?? {})}" data-start="${outroStartSec}" data-duration="${outroDur}" data-track-index="1" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="position:absolute;inset:0;z-index:80;"></div>`
    : '';

const indexHtml = `<!DOCTYPE html>
<html lang="en" data-composition-variables='${JSON.stringify(rootVars)}'>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(config.projectName)} — Presentation Video</title>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js"></script>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: var(--bgCanvas, #12151f); overflow: hidden; }
    #root { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; }
    .backdrop { position: absolute; inset: 0; background: var(--bgCanvas, #12151f); z-index: 0; }
  </style>
</head>
<body>
  <div id="root" data-composition-id="main" data-start="0" data-duration="${totalDuration}" data-width="${W}" data-height="${H}">
    <div class="backdrop"></div>
${introTag}
${mainVideoTag}
${bannerTags.join('\n')}
${calloutTags.join('\n')}
${outroTag}
  </div>
  <script>
    window.__timelines = window.__timelines || {};
    window.__timelines["main"] = gsap.timeline({ paused: true });
  </script>
</body>
</html>
`;

writeFileSync(path.join(VIDEO_DIR, 'index.html'), indexHtml, 'utf8');
console.log(
  `[presentation-video] Built index.html (source ${sourceDurSec}s, ${bannerTags.length} banner(s), ${calloutTags.length} callout(s), total ${totalDuration}s)`
);
