#!/usr/bin/env node
/**
 * scripts/generate-assets.mjs
 *
 * Generates PNG favicons, Apple Touch Icon, PWA icons, and the 1200x630
 * Open Graph social preview image (`og-image.png`) from SVG using `rsvg-convert`
 * (zero npm dependencies).
 *
 * Usage:
 *   node scripts/generate-assets.mjs
 */

import { execFileSync } from 'node:child_process';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function renderSvgToPng(svgBuffer, outPath, width, height) {
  const args = ['-w', String(width), '-h', String(height), '-o', outPath];
  execFileSync('rsvg-convert', args, { input: svgBuffer });
}

function buildOgSvg(stats) {
  const essayCount = stats?.essay_count || 32;
  const totalWords = stats?.total_words
    ? `${Math.round(stats.total_words / 1000)}k+ words`
    : '150k+ words';
  const totalClaims = stats?.total_claims ? `${stats.total_claims} tracked claims` : '800+ claims';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090d1a"/>
      <stop offset="50%" stop-color="#111830"/>
      <stop offset="100%" stop-color="#0b1020"/>
    </linearGradient>
    <radialGradient id="glowAmber" cx="18%" cy="22%" r="48%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowSky" cx="85%" cy="78%" r="52%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowViolet" cx="62%" cy="18%" r="36%">
      <stop offset="0%" stop-color="#a78bfa" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#a78bfa" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="accentBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f59e0b"/>
      <stop offset="35%" stop-color="#38bdf8"/>
      <stop offset="70%" stop-color="#a78bfa"/>
      <stop offset="100%" stop-color="#34d399"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glowAmber)"/>
  <rect width="1200" height="630" fill="url(#glowSky)"/>
  <rect width="1200" height="630" fill="url(#glowViolet)"/>

  <!-- Subtle architectural border & top accent rule -->
  <rect x="28" y="28" width="1144" height="574" rx="20" fill="none" stroke="#38bdf8" stroke-opacity="0.18" stroke-width="1.5"/>
  <rect x="28" y="28" width="1144" height="5" rx="2.5" fill="url(#accentBar)"/>

  <!-- Decorative large section mark on the right -->
  <text x="995" y="420" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="420" font-weight="700" fill="#eef2ff" fill-opacity="0.06">§</text>

  <!-- Stylized open book emblem -->
  <g transform="translate(86, 86)">
    <rect width="60" height="60" rx="14" fill="#0f1526" stroke="#38bdf8" stroke-opacity="0.4" stroke-width="1.5"/>
    <path d="M15 17C15 15 16.6 13.5 18.5 13.5H29C32 13.5 34.5 16 34.5 19V45C34.5 43 32.8 41.2 30.8 41.2H18.5C16.6 41.2 15 39.6 15 37.6V17Z" fill="#f59e0b" fill-opacity="0.24" stroke="#f59e0b" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M45 17C45 15 43.4 13.5 41.5 13.5H31C28 13.5 25.5 16 25.5 19V45C25.5 43 27.2 41.2 29.2 41.2H41.5C43.4 41.2 45 39.6 45 37.6V17Z" fill="#38bdf8" fill-opacity="0.24" stroke="#38bdf8" stroke-width="2.2" stroke-linejoin="round"/>
    <line x1="30" y1="18" x2="30" y2="45" stroke="#eef2ff" stroke-width="1.8" stroke-linecap="round"/>
  </g>

  <!-- Site eyebrow -->
  <text x="168" y="114" font-family="ui-monospace, 'JetBrains Mono', monospace" font-size="20" font-weight="600" letter-spacing="2.4" fill="#38bdf8">ESSAYS.COGNOTIK.COM</text>
  <text x="168" y="140" font-family="Inter, system-ui, sans-serif" font-size="18" fill="#94a3b8">Interactive 3D Literary Library &amp; Idea Constellation</text>

  <!-- Main headline -->
  <text x="86" y="268" font-family="Georgia, 'Times New Roman', serif" font-size="82" font-weight="700" fill="#f8fafc">Cognotik Essays</text>

  <!-- Tagline -->
  <text x="86" y="336" font-family="Inter, system-ui, sans-serif" font-size="31" font-weight="500" fill="#cbd5e1">Systems, Incentives, and the Things We Build</text>
  <text x="86" y="384" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="24" fill="#94a3b8">What does a structure reward, and what does it quietly stop counting?</text>

  <!-- Domain pills -->
  <g transform="translate(86, 434)" font-family="Inter, system-ui, sans-serif" font-size="17" font-weight="600">
    <rect x="0" y="0" width="186" height="38" rx="19" fill="#f59e0b" fill-opacity="0.16" stroke="#f59e0b" stroke-opacity="0.5"/>
    <text x="93" y="25" text-anchor="middle" fill="#fcd34d">Institutions &amp; Law</text>

    <rect x="200" y="0" width="182" height="38" rx="19" fill="#38bdf8" fill-opacity="0.16" stroke="#38bdf8" stroke-opacity="0.5"/>
    <text x="291" y="25" text-anchor="middle" fill="#7dd3fc">Minds &amp; AI</text>

    <rect x="396" y="0" width="190" height="38" rx="19" fill="#a78bfa" fill-opacity="0.16" stroke="#a78bfa" stroke-opacity="0.5"/>
    <text x="491" y="25" text-anchor="middle" fill="#ddd6fe">Physics &amp; CS</text>

    <rect x="600" y="0" width="188" height="38" rx="19" fill="#34d399" fill-opacity="0.16" stroke="#34d399" stroke-opacity="0.5"/>
    <text x="694" y="25" text-anchor="middle" fill="#6ee7b7">Myth &amp; Fiction</text>
  </g>

  <!-- Bottom stats bar -->
  <line x1="86" y1="516" x2="1114" y2="516" stroke="#38bdf8" stroke-opacity="0.18" stroke-width="1"/>
  <text x="86" y="558" font-family="ui-monospace, 'JetBrains Mono', monospace" font-size="20" fill="#94a3b8">${essayCount} Essays  ·  ${totalWords}  ·  ${totalClaims}</text>
  <text x="1114" y="558" text-anchor="end" font-family="ui-monospace, 'JetBrains Mono', monospace" font-size="18" fill="#64748b">SimiaCryptus</text>
</svg>`;
}

async function main() {
  const iconsDir = path.join(ROOT, 'icons');
  await fs.mkdir(iconsDir, { recursive: true });

  const faviconSvg = await fs.readFile(path.join(ROOT, 'favicon.svg'));
  const iconTargets = [
    { out: path.join(ROOT, 'favicon-32.png'), size: 32 },
    { out: path.join(iconsDir, 'apple-touch-icon.png'), size: 180 },
    { out: path.join(iconsDir, 'icon-192.png'), size: 192 },
    { out: path.join(iconsDir, 'icon-512.png'), size: 512 },
  ];

  for (const t of iconTargets) {
    renderSvgToPng(faviconSvg, t.out, t.size, t.size);
  }

  let stats = null;
  try {
    const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'manifest.json'), 'utf8'));
    stats = manifest.stats || null;
  } catch {
    /* use defaults */
  }

  const ogSvg = Buffer.from(buildOgSvg(stats), 'utf8');
  renderSvgToPng(ogSvg, path.join(ROOT, 'og-image.png'), 1200, 630);

  console.log('Generated favicon-32.png, icons/{apple-touch-icon,icon-192,icon-512}.png, and og-image.png (1200x630).');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
