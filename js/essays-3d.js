/* ============================================================
   js/essays-3d.js
   Interactive 3D Literary Library & Idea Constellation powered
   by Three.js (vendored locally in lib/three/three.module.js).

   Layouts:
     - 'library'       : Grand curved multi-bay illuminated library wall
                         grouped by domain wings, cloth-bound volumes spine-out.
     - 'gallery'       : Curved reading-room exhibition arc, covers forward.
     - 'constellation' : 3D orbital idea graph with luminous cross-reference
                         threads linking related essays.
   ============================================================ */

import * as THREE from '../lib/three/three.module.js';

const DOMAIN_COLORS = {
  institutions: '#f59e0b',
  'minds-and-ai': '#38bdf8',
  'physics-and-cs': '#a78bfa',
  'myth-and-fiction': '#34d399',
};

const COVER_TONES = [
  '#1b2a44',
  '#2c1f38',
  '#1c3532',
  '#38241d',
  '#1f2937',
  '#2d2342',
  '#1e3340',
  '#34291f',
];

function isLightScheme() {
  const root = document.documentElement;
  if (root.dataset.themeScheme === 'light') return true;
  if (root.dataset.themeScheme === 'dark') return false;
  const theme = root.getAttribute('data-theme');
  return Boolean(
    theme && ['light', 'warm', 'sakura', 'oceanic', 'solarized', 'lavender'].includes(theme)
  );
}

function readCssColor(varName, fallback) {
  try {
    const probe = document.createElement('span');
    probe.style.cssText = `position:fixed;left:-9999px;width:1px;height:1px;color:var(${varName})`;
    document.body.appendChild(probe);
    const rgb = getComputedStyle(probe).color;
    probe.remove();
    if (rgb && rgb.startsWith('rgb')) return new THREE.Color(rgb);
  } catch {
    /* ignore */
  }
  return new THREE.Color(fallback);
}

function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length === maxLines && words.length > 0) {
    const last = lines[maxLines - 1];
    if (ctx.measureText(last).width > maxWidth - 10) {
      lines[maxLines - 1] = last.slice(0, Math.max(4, last.length - 2)) + '…';
    }
  }
  return lines;
}

function hashIndex(str, mod) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % mod;
}

let _linenTileCanvas = null;
function getLinenTileCanvas() {
  if (_linenTileCanvas) return _linenTileCanvas;
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 12;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  ctx.fillRect(0, 0, 16, 1);
  ctx.fillRect(0, 6, 16, 1);
  ctx.fillRect(0, 0, 1, 12);
  ctx.fillRect(8, 0, 1, 12);
  _linenTileCanvas = c;
  return c;
}

function createCoverTexture(entry, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');

  // Scale drawing coordinates so layout matches the 512x720 design cleanly
  ctx.scale(0.75, 0.75);

  const baseTone = COVER_TONES[hashIndex(entry.slug, COVER_TONES.length)];
  const grad = ctx.createLinearGradient(0, 0, 512, 720);
  grad.addColorStop(0, baseTone);
  grad.addColorStop(1, '#0d111c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 720);

  // Subtle linen cloth grain via cached pattern (1 fillRect instead of 184)
  const pat = ctx.createPattern(getLinenTileCanvas(), 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, 512, 720);
  }

  // Spine crease shadow on left edge
  const crease = ctx.createLinearGradient(0, 0, 34, 0);
  crease.addColorStop(0, 'rgba(0,0,0,0.48)');
  crease.addColorStop(0.5, 'rgba(255,255,255,0.07)');
  crease.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = crease;
  ctx.fillRect(0, 0, 34, 720);

  // Outer ornamental frame
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, 444, 652);
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(44, 44, 424, 632);
  ctx.globalAlpha = 1;

  // Top domain ribbon
  ctx.fillStyle = accentHex;
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText((entry.domain || 'essay').toUpperCase(), 64, 92);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(238, 242, 255, 0.72)';
  ctx.fillText(`${entry.reading_minutes || 10} MIN`, 448, 92);

  // Accent divider
  ctx.fillStyle = accentHex;
  ctx.fillRect(64, 110, 384, 3);

  // Title in serif
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 44px "Fraunces", Georgia, serif';
  const titleLines = wrapLines(ctx, entry.title, 384, 5);
  let y = 186;
  for (const line of titleLines) {
    ctx.fillText(line, 64, y);
    y += 54;
  }

  // Subtitle or central question
  const sub = entry.subtitle || entry.central_question || entry.one_line_summary || '';
  if (sub) {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.font = 'italic 22px "Fraunces", Georgia, serif';
    const subLines = wrapLines(ctx, sub, 384, 4);
    y += 14;
    for (const line of subLines) {
      ctx.fillText(line, 64, y);
      y += 30;
    }
  }

  // Geometric emblem near bottom (replaced asynchronously when entry.emblem exists)
  if (!entry.emblem) {
    ctx.save();
    ctx.translate(256, 545);
    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.arc(0, 0, 26 + r * 14, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-48, 0);
    ctx.lineTo(48, 0);
    ctx.moveTo(0, -48);
    ctx.lineTo(0, 48);
    ctx.stroke();
    ctx.restore();
  }

  // Footer metadata
  ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  const wordsLabel = entry.word_count ? `${entry.word_count.toLocaleString()} WORDS` : 'ESSAY';
  ctx.fillText(wordsLabel, 64, 650);

  ctx.textAlign = 'right';
  const claims = entry.counts?.claims || 0;
  ctx.fillStyle = accentHex;
  ctx.fillText(claims > 0 ? `${claims} CLAIMS` : (entry.type || 'ESSAY').toUpperCase(), 448, 650);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  if (entry.emblem && typeof Image !== 'undefined') {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const size = 132;
      ctx.drawImage(img, 256 - size / 2, 535 - size / 2, size, size);
      tex.needsUpdate = true;
    };
    img.src = entry.emblem;
  }

  return tex;
}

function createSpineAtlases(entries) {
  const cellW = 64;
  const cellH = 384;
  const cols = 32; // 2048px wide
  const rows = 5;  // 1920px tall -> 160 spines per atlas
  const perAtlas = cols * rows;
  const atlasW = cols * cellW;
  const atlasH = rows * cellH;
  const atlasCount = Math.max(1, Math.ceil(entries.length / perAtlas));

  const atlases = [];
  const slots = new Array(entries.length);

  for (let a = 0; a < atlasCount; a++) {
    const canvas = document.createElement('canvas');
    canvas.width = atlasW;
    canvas.height = atlasH;
    const ctx = canvas.getContext('2d');

    const startIdx = a * perAtlas;
    const endIdx = Math.min(entries.length, startIdx + perAtlas);

    for (let i = startIdx; i < endIdx; i++) {
      const entry = entries[i];
      const localIdx = i - startIdx;
      const col = localIdx % cols;
      const row = Math.floor(localIdx / cols);
      const ox = col * cellW;
      const oy = row * cellH;

      const accentHex = DOMAIN_COLORS[entry.domain] || '#38bdf8';
      const baseTone = COVER_TONES[hashIndex(entry.slug, COVER_TONES.length)];

      ctx.fillStyle = baseTone;
      ctx.fillRect(ox, oy, cellW, cellH);

      // Subtle rounded-spine shading
      const shade = ctx.createLinearGradient(ox, 0, ox + cellW, 0);
      shade.addColorStop(0, 'rgba(0,0,0,0.38)');
      shade.addColorStop(0.25, 'rgba(255,255,255,0.08)');
      shade.addColorStop(0.75, 'rgba(0,0,0,0.05)');
      shade.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = shade;
      ctx.fillRect(ox, oy, cellW, cellH);

      // Gilded/accent spine bands
      ctx.fillStyle = accentHex;
      ctx.fillRect(ox, oy + 23, cellW, 6);
      ctx.fillRect(ox, oy + 35, cellW, 2);
      ctx.fillRect(ox, oy + 345, cellW, 2);
      ctx.fillRect(ox, oy + 352, cellW, 6);

      // Vertical title along spine
      ctx.save();
      ctx.translate(ox + cellW * 0.5, oy + cellH * 0.5);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 17px "Fraunces", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      let title = entry.title || entry.slug;
      if (title.length > 34) title = title.slice(0, 32).trim() + '…';
      ctx.fillText(title, 0, 0, 276);
      ctx.restore();

      // Order numeral at bottom
      ctx.fillStyle = accentHex;
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(String(entry.order || '•').padStart(2, '0'), ox + cellW * 0.5, oy + 335);

      // UV rect with 1px inset to prevent mipmap bleed between adjacent spines
      const padU = 1 / atlasW;
      const padV = 1 / atlasH;
      const u0 = col / cols + padU;
      const u1 = (col + 1) / cols - padU;
      const v1 = 1 - row / rows - padV;
      const v0 = 1 - (row + 1) / rows + padV;
      slots[i] = { atlasIndex: a, u0, u1, v0, v1 };
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.52,
      metalness: 0.12,
    });
    atlases.push({ tex, mat });
  }

  return { atlases, slots };
}

function createPagesTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e8dfd1';
  ctx.fillRect(0, 0, 64, 256);
  for (let x = 0; x < 64; x += 3) {
    ctx.fillStyle = x % 6 === 0 ? 'rgba(90, 72, 48, 0.16)' : 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(x, 0, 1, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlaqueTexture(title, accentHex, light, count = null) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 88;
  const ctx = canvas.getContext('2d');

  // Subtle architectural bevel gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 88);
  if (light) {
    grad.addColorStop(0, '#f1f5f9');
    grad.addColorStop(1, '#dce3ee');
  } else {
    grad.addColorStop(0, '#182034');
    grad.addColorStop(1, '#0e1322');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 88);

  // Outer brass/accent border & inner hairline
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 632, 80);
  ctx.globalAlpha = 0.3;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(11, 11, 618, 66);
  ctx.globalAlpha = 1;

  // Accent bar on left
  ctx.fillStyle = accentHex;
  ctx.fillRect(22, 24, 7, 40);

  // Domain title
  const maxTitleW = count != null ? 465 : 570;
  ctx.fillStyle = light ? '#0f172a' : '#f8fafc';
  ctx.font = '700 30px "Fraunces", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 44, 45, maxTitleW);

  // Volume count pill on right
  if (count != null) {
    const badgeText = `${count} VOL`;
    ctx.font = '700 18px "JetBrains Mono", monospace';
    const textW = ctx.measureText(badgeText).width;
    const pillW = textW + 26;
    const pillX = 640 - 24 - pillW;
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = light ? 0.18 : 0.22;
    ctx.fillRect(pillX, 26, pillW, 36);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pillX, 26, pillW, 36);
    ctx.fillStyle = light ? '#0f172a' : accentHex;
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, pillX + pillW / 2, 45);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createFloorTexture(light) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = light ? '#dfe5ee' : '#0f1524';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural parquet / library floor plank lines
  const plankH = 32;
  for (let y = 0; y < 512; y += plankH) {
    ctx.fillStyle =
      (y / plankH) % 2 === 0
        ? light
          ? 'rgba(15, 23, 42, 0.025)'
          : 'rgba(255, 255, 255, 0.02)'
        : 'rgba(0, 0, 0, 0)';
    ctx.fillRect(0, y, 512, plankH);

    ctx.fillStyle = light ? 'rgba(15, 23, 42, 0.07)' : 'rgba(0, 0, 0, 0.34)';
    ctx.fillRect(0, y, 512, 1);

    const stagger = ((y / plankH) % 2) * 128;
    for (let x = stagger; x < 512; x += 256) {
      ctx.fillRect(x, y, 1, plankH);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 10);
  tex.anisotropy = 4;
  return tex;
}

export class EssaysLibrary3D {
  constructor(canvas, manifest, callbacks = {}) {
    this.canvas = canvas;
    this.manifest = manifest;
    this.entries = manifest.entries || [];
    this.domains = manifest.domains || [];
    this.callbacks = callbacks;

    this.layout = 'library';
    this.selectedId = null;
    this.hoveredId = null;
    this.externalHoveredId = null;
    this.activeWingId = null;
    this.searchMatches = null;
    this.searchShowcaseMap = null;
    this.searchShowcaseBounds = null;
    this.autoDrift = true;
    this.disposed = false;

    this.books = [];
    this.bookById = new Map();
    this.shelfGroup = new THREE.Group();
    this.threadsGroup = new THREE.Group();
    this.threads = [];
    this.wings = [];
    this.wingById = new Map();
    this.galleryLights = [];
    this._coverQueue = [];
    this._coverQueueSet = new Set();
    this._tmpMid = new THREE.Vector3();

    this.camTarget = new THREE.Vector3(0, 0.2, 0);
    this.camDesiredTarget = new THREE.Vector3(0, 0.2, 0);
    this.camBaseTheta = 0;
    this.camSpherical = { theta: 0, phi: 1.46, radius: 13.8 };
    this.camDesiredSpherical = { theta: 0, phi: 1.46, radius: 13.8 };

    this.isDragging = false;
    this.dragMoved = false;
    this.pointerDownPos = { x: 0, y: 0 };
    this.lastPointer = { x: 0, y: 0 };
    this.pointerNDC = new THREE.Vector2(-99, -99);
    this.raycaster = new THREE.Raycaster();
    this.clock = new THREE.Clock();

    this._initScene();
    this._buildBooks();
    this._buildShelfArchitecture();
    this._updateLightingAndFog();
    this._buildThreads();
    this.setLayout('library', true);
    this._bindEvents();
    this._animate();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 240);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.16;

    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.78);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xfef3c7, 0x1e293b, 0.45);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff5e4, 1.35);
    this.keyLight.position.set(10, 16, 22);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x60a5fa, 0.55);
    this.rimLight.position.set(-14, 8, -10);
    this.scene.add(this.rimLight);

    // Three warm gallery lights distributed across the library wall
    for (let i = 0; i < 3; i++) {
      const pt = new THREE.PointLight(0xfbbf24, 0.9, 48, 1.4);
      this.scene.add(pt);
      this.galleryLights.push(pt);
    }

    this.scene.add(this.shelfGroup);
    this.scene.add(this.threadsGroup);

    this.syncTheme();
  }

  _updateLightingAndFog() {
    const light = isLightScheme();
    const bg = readCssColor('--color-canvas', light ? '#eef2f8' : '#0b1020');
    const bounds = this.libraryBounds || { totalW: 26, totalH: 15, centerY: 0, maxY: 7.5 };
    const fit = this._getLibraryFitSpherical();
    const fitR = fit.spherical.radius;

    // Linear fog starting well past the overview camera distance so bookshelves stay crisp
    const fogNear = Math.max(fitR * 1.65, 36);
    const fogFar = Math.max(fitR * 4.0, 96);
    this.scene.background = bg;
    this.scene.fog = new THREE.Fog(bg, fogNear, fogFar);

    // Spread warm reading-lamp point lights evenly along the library front
    const lightY = bounds.maxY - 1.2;
    const lightSpan = Math.max(12, bounds.totalW * 0.72);
    const lightDist = Math.max(36, bounds.totalW * 1.45);
    this.galleryLights.forEach((pt, idx) => {
      const frac = this.galleryLights.length > 1 ? idx / (this.galleryLights.length - 1) - 0.5 : 0;
      pt.position.set(frac * lightSpan, lightY, 7.5);
      pt.distance = lightDist;
      pt.intensity = light ? 0.55 : 0.95;
    });
  }

  syncTheme() {
    const light = isLightScheme();
    const bg = readCssColor('--color-canvas', light ? '#eef2f8' : '#0b1020');
    this.scene.background = bg;
    this.ambientLight.intensity = light ? 0.96 : 0.74;
    if (this.hemiLight) {
      this.hemiLight.color.set(light ? 0xffffff : 0xfef3c7);
      this.hemiLight.groundColor.set(light ? 0xcbd5e1 : 0x1e293b);
      this.hemiLight.intensity = light ? 0.6 : 0.42;
    }

    if (this.shelfWoodMat) {
      this.shelfWoodMat.color.set(light ? 0xc8c0b4 : 0x22283a);
    }
    if (this.shelfBackMat) {
      this.shelfBackMat.color.set(light ? 0xdce3ee : 0x101524);
    }
    if (this.brassMat) {
      this.brassMat.color.set(light ? 0x9c7b4b : 0xd4a459);
    }
    if (this.floorMat) {
      if (this.floorMat.map) this.floorMat.map.dispose();
      this.floorMat.map = createFloorTexture(light);
      this.floorMat.needsUpdate = true;
    }
    if (this.libraryBounds) {
      this._updateLightingAndFog();
    } else {
      this.scene.fog = new THREE.Fog(bg, 40, 110);
    }
    this._rebuildPlaques();
  }

  _rowWidth(books, gap) {
    if (!books.length) return 0;
    return books.reduce((s, b) => s + b.thickness, 0) + (books.length - 1) * gap;
  }

  _packBooksBalanced(books, numRows, gap) {
    const safeRows = Math.max(1, numRows);
    if (!books.length) return Array.from({ length: safeRows }, () => []);
    if (books.length <= safeRows) {
      const rows = books.map((b) => [b]);
      while (rows.length < safeRows) rows.push([]);
      return rows;
    }

    const totalW = this._rowWidth(books, gap);
    let lo = Math.max(...books.map((b) => b.thickness));
    let hi = totalW;

    const canPack = (limit) => {
      let rowsUsed = 1;
      let cur = 0;
      for (const b of books) {
        const next = cur === 0 ? b.thickness : cur + gap + b.thickness;
        if (cur > 0 && next > limit) {
          rowsUsed++;
          cur = b.thickness;
          if (rowsUsed > safeRows) return false;
        } else {
          cur = next;
        }
      }
      return true;
    };

    for (let iter = 0; iter < 24; iter++) {
      const mid = (lo + hi) * 0.5;
      if (canPack(mid)) hi = mid;
      else lo = mid;
    }

    const limit = hi + 1e-4;
    const rows = [];
    let curRow = [];
    let curW = 0;
    for (const b of books) {
      const next = curRow.length === 0 ? b.thickness : curW + gap + b.thickness;
      if (curRow.length > 0 && next > limit && rows.length < safeRows - 1) {
        rows.push(curRow);
        curRow = [b];
        curW = b.thickness;
      } else {
        curRow.push(b);
        curW = next;
      }
    }
    if (curRow.length) rows.push(curRow);
    while (rows.length < safeRows) rows.push([]);
    return rows;
  }

  _buildShelfArchitecture() {
    const light = isLightScheme();
    this.shelfWoodMat = new THREE.MeshStandardMaterial({
      color: light ? 0xc8c0b4 : 0x22283a,
      roughness: 0.64,
      metalness: 0.14,
    });
    this.shelfBackMat = new THREE.MeshStandardMaterial({
      color: light ? 0xdce3ee : 0x101524,
      roughness: 0.86,
      metalness: 0.06,
    });
    this.brassMat = new THREE.MeshStandardMaterial({
      color: light ? 0x9c7b4b : 0xd4a459,
      roughness: 0.34,
      metalness: 0.72,
    });
    this.floorMat = new THREE.MeshStandardMaterial({
      map: createFloorTexture(light),
      roughness: 0.88,
      metalness: 0.04,
    });

    const bayD = 1.72;
    const sideW = 0.18;
    const topCorniceH = 0.24;
    const basePlinthH = 0.36;
    const plankH = 0.14;
    const compartmentH = 2.42;
    const shelfStep = compartmentH + plankH;
    const intraWingGap = 0.08;
    const interWingGap = 0.56;
    const minBayInnerW = 3.1;
    const maxBayInnerW = 6.6;
    const rowPadding = 0.54;
    this.bookGap = 0.12;

    // Group built books by domain
    const byDomain = new Map();
    for (const b of this.books) {
      const d = b.entry.domain || 'institutions';
      if (!byDomain.has(d)) byDomain.set(d, []);
      byDomain.get(d).push(b);
    }

    // Preserve canonical domain order, plus any additional domains from manifest/entries
    const defaultOrder = ['institutions', 'minds-and-ai', 'physics-and-cs', 'myth-and-fiction'];
    const domainIds = [];
    for (const id of defaultOrder) {
      if (this.domains.some((d) => d.id === id) || byDomain.has(id)) {
        domainIds.push(id);
      }
    }
    for (const d of this.domains) {
      if (!domainIds.includes(d.id)) domainIds.push(d.id);
    }
    for (const id of byDomain.keys()) {
      if (!domainIds.includes(id)) domainIds.push(id);
    }

    // Choose uniform rowsPerBay so the grand library wall matches a widescreen ~1.72:1 aspect ratio
    const targetAspect = 1.72;
    let bestPlan = null;
    let bestScore = Infinity;

    for (let rowsPerBay = 2; rowsPerBay <= 7; rowsPerBay++) {
      const wingPlans = [];
      let totalLinearW = 0;

      domainIds.forEach((id, wIdx) => {
        const list = byDomain.get(id) || [];
        const rawW = this._rowWidth(list, this.bookGap);
        const approxRowW = rawW / rowsPerBay;
        const numBays = Math.max(1, Math.ceil(approxRowW / maxBayInnerW));
        const allRows = this._packBooksBalanced(list, numBays * rowsPerBay, this.bookGap);

        let maxRowW = 0;
        for (const row of allRows) {
          maxRowW = Math.max(maxRowW, this._rowWidth(row, this.bookGap));
        }

        const innerW = Math.max(minBayInnerW, maxRowW + rowPadding);
        const bayW = innerW + sideW * 2;
        const wingW = numBays * bayW + Math.max(0, numBays - 1) * intraWingGap;

        if (wIdx > 0) totalLinearW += interWingGap;
        totalLinearW += wingW;

        wingPlans.push({
          id,
          list,
          numBays,
          bayW,
          innerW,
          wingW,
          allRows,
        });
      });

      const bayH = basePlinthH + rowsPerBay * shelfStep + topCorniceH;
      const totalH = bayH + 1.05; // includes top domain plaque frieze
      const aspect = totalLinearW / totalH;
      const score = Math.abs(aspect - targetAspect) + (rowsPerBay > 6 ? 0.25 : 0);

      if (score < bestScore) {
        bestScore = score;
        bestPlan = { rowsPerBay, bayH, totalH, totalLinearW, wingPlans };
      }
    }

    const { rowsPerBay, bayH, totalLinearW, wingPlans } = bestPlan;
    // Gentle concave reading-hall arc wrapping slightly around the viewer
    const arcRadius = Math.max(54, totalLinearW * 2.55);
    const shelfCenterY = 0;
    const minY = shelfCenterY - bayH / 2;
    const maxY = shelfCenterY + bayH / 2 + 1.05;

    this.bayCoords = [];
    this.wings = [];
    this.wingById.clear();
    this.plaqueMeshes = [];

    let cursorS = -totalLinearW / 2;
    let maxZ = -0.45;
    let minX = Infinity;
    let maxX = -Infinity;

    wingPlans.forEach((wp, wIdx) => {
      if (wIdx > 0) cursorS += interWingGap;

      const dom = this.domains.find((d) => d.id === wp.id) || {
        id: wp.id,
        label: wp.id,
        shortLabel: wp.id,
        accent: DOMAIN_COLORS[wp.id] || '#38bdf8',
      };
      const accent = dom.accent || DOMAIN_COLORS[wp.id] || '#38bdf8';
      const wingStartS = cursorS;
      const wingEndS = cursorS + wp.wingW;
      const wingCenterS = (wingStartS + wingEndS) * 0.5;
      const wingAngle = wingCenterS / arcRadius;
      const wingX = Math.sin(wingAngle) * arcRadius;
      const wingZ = -0.45 + (arcRadius - Math.cos(wingAngle) * arcRadius);
      const wingRotY = -wingAngle;

      const wingBays = [];

      for (let bIdx = 0; bIdx < wp.numBays; bIdx++) {
        const bayCenterS = wingStartS + bIdx * (wp.bayW + intraWingGap) + wp.bayW * 0.5;
        const bayAngle = bayCenterS / arcRadius;
        const bayX = Math.sin(bayAngle) * arcRadius;
        const bayZ = -0.45 + (arcRadius - Math.cos(bayAngle) * arcRadius);
        const bayRotY = -bayAngle;

        minX = Math.min(minX, bayX - wp.bayW * 0.5);
        maxX = Math.max(maxX, bayX + wp.bayW * 0.5);
        maxZ = Math.max(maxZ, bayZ);

        // Slice rows for this bay (fill left bay top-to-bottom, then right bay top-to-bottom)
        const bayRows = wp.allRows.slice(bIdx * rowsPerBay, (bIdx + 1) * rowsPerBay);

        const bayGroup = new THREE.Group();
        bayGroup.position.set(bayX, shelfCenterY, bayZ);
        bayGroup.rotation.y = bayRotY;

        // Back panel
        const back = new THREE.Mesh(
          new THREE.BoxGeometry(wp.bayW, bayH, 0.12),
          this.shelfBackMat
        );
        back.position.set(0, 0, -bayD / 2);
        bayGroup.add(back);

        // Base plinth
        const plinth = new THREE.Mesh(
          new THREE.BoxGeometry(wp.bayW + 0.16, basePlinthH, bayD + 0.12),
          this.shelfWoodMat
        );
        plinth.position.set(0, -bayH / 2 + basePlinthH / 2, 0.04);
        bayGroup.add(plinth);

        // Subtle brass kickplate trim along plinth top
        const plinthTrim = new THREE.Mesh(
          new THREE.BoxGeometry(wp.bayW + 0.18, 0.035, 0.04),
          this.brassMat
        );
        plinthTrim.position.set(0, -bayH / 2 + basePlinthH, bayD / 2 + 0.09);
        bayGroup.add(plinthTrim);

        // Top architectural crown cornice
        const top = new THREE.Mesh(
          new THREE.BoxGeometry(wp.bayW + 0.24, topCorniceH, bayD + 0.18),
          this.shelfWoodMat
        );
        top.position.set(0, bayH / 2 - topCorniceH / 2, 0.06);
        bayGroup.add(top);

        // Brass crown molding strip
        const crownTrim = new THREE.Mesh(
          new THREE.BoxGeometry(wp.bayW + 0.26, 0.04, 0.045),
          this.brassMat
        );
        crownTrim.position.set(0, bayH / 2 - topCorniceH + 0.02, bayD / 2 + 0.14);
        bayGroup.add(crownTrim);

        // Left & right vertical pilasters
        const sideGeo = new THREE.BoxGeometry(sideW, bayH, bayD + 0.04);
        const left = new THREE.Mesh(sideGeo, this.shelfWoodMat);
        left.position.set(-wp.bayW / 2 + sideW / 2, 0, 0.01);
        bayGroup.add(left);
        const right = new THREE.Mesh(sideGeo, this.shelfWoodMat);
        right.position.set(wp.bayW / 2 - sideW / 2, 0, 0.01);
        bayGroup.add(right);

        // Accent illumination strip under each shelf ceiling
        const stripMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(accent),
          transparent: true,
          opacity: 0.68,
        });

        const shelfFloorYs = [];
        for (let r = 0; r < rowsPerBay; r++) {
          const ceilingLocalY = bayH / 2 - topCorniceH - r * shelfStep;
          const plankCenterLocalY = ceilingLocalY - compartmentH - plankH / 2;

          const plank = new THREE.Mesh(
            new THREE.BoxGeometry(wp.bayW - sideW * 1.4, plankH, bayD),
            this.shelfWoodMat
          );
          plank.position.set(0, plankCenterLocalY, 0);
          bayGroup.add(plank);

          const strip = new THREE.Mesh(
            new THREE.BoxGeometry(wp.bayW - sideW * 2 - 0.18, 0.032, 0.045),
            stripMat
          );
          strip.position.set(0, ceilingLocalY - 0.02, bayD / 2 - 0.14);
          bayGroup.add(strip);

          shelfFloorYs.push(shelfCenterY + plankCenterLocalY + plankH / 2 + 0.01);
        }

        this.shelfGroup.add(bayGroup);

        const bayObj = {
          id: wp.id,
          bayIndex: bIdx,
          x: bayX,
          y: shelfCenterY,
          z: bayZ,
          rotY: bayRotY,
          bayW: wp.bayW,
          bayH,
          rows: bayRows,
          shelfFloorYs,
        };
        this.bayCoords.push(bayObj);
        wingBays.push(bayObj);
      }

      // Centered domain wing plaque mounted cleanly above the wing's cornice
      const plaqueW = Math.min(Math.max(3.2, wp.wingW * 0.78), 6.2);
      const plaqueH = plaqueW * (88 / 640);
      const plaqueTex = createPlaqueTexture(dom.label, accent, light, wp.list.length);
      const plaqueMat = new THREE.MeshBasicMaterial({ map: plaqueTex });
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(plaqueW, plaqueH), plaqueMat);
      const plaqueZOffset = bayD / 2 + 0.08;
      plaque.position.set(
        wingX + Math.sin(wingRotY) * plaqueZOffset,
        shelfCenterY + bayH / 2 + plaqueH * 0.5 + 0.2,
        wingZ + Math.cos(wingRotY) * plaqueZOffset
      );
      plaque.rotation.y = wingRotY;
      plaque.userData = {
        wingId: wp.id,
        domainLabel: dom.label,
        accent,
        count: wp.list.length,
      };
      this.shelfGroup.add(plaque);
      this.plaqueMeshes.push(plaque);

      const wingInfo = {
        id: wp.id,
        label: dom.label,
        shortLabel: dom.shortLabel || dom.label,
        accent,
        count: wp.list.length,
        x: wingX,
        y: shelfCenterY + 0.25,
        z: wingZ,
        rotY: wingRotY,
        width: wp.wingW,
        height: bayH + 1.0,
        bays: wingBays,
      };
      this.wings.push(wingInfo);
      this.wingById.set(wp.id, wingInfo);

      cursorS += wp.wingW;
    });

    // Architectural reading-room floor plane grounded directly under the bookcase plinths
    const floorW = Math.max(64, totalLinearW * 2.6);
    const floorD = Math.max(44, totalLinearW * 1.6);
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(floorW, floorD), this.floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, minY - 0.02, floorD * 0.22);
    this.shelfGroup.add(floorMesh);

    const spanW = Number.isFinite(minX) && Number.isFinite(maxX) ? maxX - minX : totalLinearW;
    this.libraryBounds = {
      minX: Number.isFinite(minX) ? minX : -totalLinearW / 2,
      maxX: Number.isFinite(maxX) ? maxX : totalLinearW / 2,
      minY,
      maxY,
      centerY: (minY + maxY) / 2,
      totalH: maxY - minY,
      totalW: Math.max(12, spanW),
      maxZ,
      rowsPerBay,
    };
  }

  getWings() {
    return this.wings.map((w) => ({
      id: w.id,
      label: w.label,
      shortLabel: w.shortLabel,
      accent: w.accent,
      count: w.count,
    }));
  }

  focusWing(domainId) {
    if (!domainId || !this.wingById.has(domainId)) {
      this.activeWingId = null;
      this.selectedId = null;
      this.fitView();
      if (this.callbacks.onWingChange) this.callbacks.onWingChange(null);
      return;
    }

    if (this.layout !== 'library') {
      this.setLayout('library', false);
    }

    this.selectedId = null;
    this.activeWingId = domainId;
    const wing = this.wingById.get(domainId);

    const fovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const halfTanV = Math.tan(fovRad / 2);
    const aspect = Math.max(0.55, this.camera.aspect || window.innerWidth / window.innerHeight);

    const radiusV = ((wing.height * 0.5) / halfTanV) * 1.12;
    const radiusH = ((wing.width * 0.5) / (halfTanV * aspect)) * 1.16;
    const radius = Math.max(11.5, Math.min(26, Math.max(radiusV, radiusH)));

    this.camDesiredTarget.set(wing.x, wing.y, wing.z + 0.4);
    this.camBaseTheta = wing.rotY;
    this.camDesiredSpherical = {
      theta: wing.rotY,
      phi: 1.5,
      radius,
    };

    if (this.callbacks.onWingChange) this.callbacks.onWingChange(domainId);
  }

  _getLibraryFitSpherical() {
    const bounds = this.libraryBounds || { totalW: 26, totalH: 15, centerY: 0.2, maxZ: 0.5 };
    const fovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const halfTanV = Math.tan(fovRad / 2);
    const aspect = Math.max(0.55, this.camera.aspect || window.innerWidth / window.innerHeight);
    // Tight framing so the full library fills ~82-88% of the viewport without wasted void
    const radiusV = ((bounds.totalH * 0.5) / halfTanV) * 1.16;
    const radiusH = ((bounds.totalW * 0.5) / (halfTanV * aspect)) * 1.1;
    const radius = Math.max(13.5, radiusV, radiusH);
    return {
      targetY: bounds.centerY + 0.15,
      targetZ: (bounds.maxZ || 0) * 0.35,
      spherical: { theta: 0, phi: 1.49, radius },
    };
  }

  _rebuildPlaques() {
    if (!this.plaqueMeshes) return;
    const light = isLightScheme();
    for (const p of this.plaqueMeshes) {
      const { domainLabel, accent, count } = p.userData;
      if (p.material.map) p.material.map.dispose();
      p.material.map = createPlaqueTexture(domainLabel, accent, light, count);
      p.material.needsUpdate = true;
    }
  }

  _buildBooks() {
    const pagesTex = createPagesTexture();
    this.pagesMat = new THREE.MeshStandardMaterial({
      map: pagesTex,
      roughness: 0.88,
      metalness: 0.02,
    });

    // Shared cloth materials for back covers and initial (unhydrated) front covers
    this.sharedClothMats = COVER_TONES.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(hex),
          roughness: 0.62,
          metalness: 0.07,
        })
    );

    // Single shared translucent material for dimmed non-matching books during search
    this.dimmedBookMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.8,
      metalness: 0.05,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });

    // Pack all book spines into 1-2 shared texture atlases instead of N separate WebGL textures
    const { atlases, slots } = createSpineAtlases(this.entries);
    this.spineAtlases = atlases;

    for (let i = 0; i < this.entries.length; i++) {
      const entry = this.entries[i];
      const accentHex = DOMAIN_COLORS[entry.domain] || '#38bdf8';
      const words = entry.word_count || 4500;
      const thickness = Math.min(0.46, Math.max(0.22, 0.18 + (words / 11000) * 0.26));
      const height = 1.92 + ((hashIndex(entry.slug, 5) - 2) * 0.06);
      const depth = 1.38;

      const toneIdx = hashIndex(entry.slug, COVER_TONES.length);
      const clothMat = this.sharedClothMats[toneIdx];
      const slot = slots[i];
      const spineMat = atlases[slot.atlasIndex].mat;

      // BoxGeometry material order: +x (front cover), -x (back cover), +y (top pages), -y (bottom pages), +z (spine), -z (fore-edge pages)
      const geo = new THREE.BoxGeometry(thickness, height, depth);
      // Remap +z face (vertices 16..19) UVs to this book's cell in the spine atlas
      const uv = geo.attributes.uv;
      const du = slot.u1 - slot.u0;
      const dv = slot.v1 - slot.v0;
      for (let vIdx = 16; vIdx < 20; vIdx++) {
        uv.setXY(vIdx, slot.u0 + uv.getX(vIdx) * du, slot.v0 + uv.getY(vIdx) * dv);
      }
      uv.needsUpdate = true;

      const baseMats = [clothMat, clothMat, this.pagesMat, this.pagesMat, spineMat, this.pagesMat];
      const mesh = new THREE.Mesh(geo, baseMats);
      mesh.userData.entryId = entry.id;

      const group = new THREE.Group();
      group.add(mesh);

      this.scene.add(group);

      const item = {
        id: entry.id,
        entry,
        accentHex,
        group,
        mesh,
        baseMats,
        ownCoverMat: null,
        highlightMats: null,
        visualMode: 'normal',
        thickness,
        height,
        depth,
        targetPos: new THREE.Vector3(),
        targetRot: new THREE.Euler(),
        basePos: new THREE.Vector3(),
        baseRot: new THREE.Euler(),
        bayRotY: 0,
        bayNormal: new THREE.Vector3(0, 0, 1),
        floatPhase: Math.random() * Math.PI * 2,
      };
      this.books.push(item);
      this.bookById.set(entry.id, item);
    }
  }

  _ensureCoverMaterial(book) {
    if (book.ownCoverMat) return book.ownCoverMat;
    const coverTex = createCoverTexture(book.entry, book.accentHex);
    const coverMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      roughness: 0.56,
      metalness: 0.08,
    });
    book.ownCoverMat = coverMat;
    book.baseMats[0] = coverMat;
    if (book.highlightMats) {
      book.highlightMats[0].dispose();
      book.highlightMats[0] = coverMat.clone();
      book.highlightMats[0].emissive.set(book.accentHex);
    }
    return coverMat;
  }

  _queueCoverHydration(books, immediateCount = 0) {
    let done = 0;
    for (const b of books) {
      if (b.ownCoverMat) continue;
      if (done < immediateCount) {
        this._ensureCoverMaterial(b);
        done++;
      } else if (!this._coverQueueSet.has(b.id)) {
        this._coverQueueSet.add(b.id);
        this._coverQueue.push(b);
      }
    }
  }

  _drainCoverQueue(maxPerFrame = 8) {
    let count = 0;
    while (count < maxPerFrame && this._coverQueue.length > 0) {
      const b = this._coverQueue.shift();
      this._coverQueueSet.delete(b.id);
      if (!b.ownCoverMat) {
        this._ensureCoverMaterial(b);
        count++;
      }
    }
  }

  _applyBookVisualState(book, mode) {
    if (book.visualMode === mode) return;
    book.visualMode = mode;

    if (mode === 'dimmed') {
      book.mesh.material = this.dimmedBookMat;
      return;
    }

    if (mode === 'normal') {
      book.mesh.material = book.baseMats;
      return;
    }

    // Selected, hovered, or search showcase: ensure crisp cover & independent emissive material
    if (mode === 'selected' || mode === 'showcase') {
      this._ensureCoverMaterial(book);
    }

    if (!book.highlightMats) {
      const frontClone = book.baseMats[0].clone();
      const spineClone = book.baseMats[4].clone();
      frontClone.emissive.set(book.accentHex);
      spineClone.emissive.set(book.accentHex);
      book.highlightMats = [
        frontClone,
        book.baseMats[1],
        book.baseMats[2],
        book.baseMats[3],
        spineClone,
        book.baseMats[5],
      ];
    }

    const intensity = mode === 'selected' ? 0.14 : mode === 'hover' ? 0.12 : 0.04;
    book.highlightMats[0].emissiveIntensity = intensity;
    book.highlightMats[4].emissiveIntensity = intensity;
    book.mesh.material = book.highlightMats;
  }

  _buildThreads() {
    const seenPairs = new Set();
    for (const book of this.books) {
      for (const relId of book.entry.related || []) {
        const target = this.bookById.get(relId);
        if (!target) continue;
        const pairKey = [book.id, relId].sort().join('::');
        if (seenPairs.has(pairKey)) continue;
        seenPairs.add(pairKey);

        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(25 * 3);
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const mat = new THREE.LineBasicMaterial({
          color: new THREE.Color(book.accentHex),
          transparent: true,
          opacity: 0.28,
        });
        const line = new THREE.Line(geo, mat);
        this.threadsGroup.add(line);
        this.threads.push({ from: book, to: target, line, mat, baseColor: new THREE.Color(book.accentHex) });
      }
    }
  }

  _updateThreadsGeometry() {
    const activeId = this.selectedId || this.hoveredId;
    const isConstellation = this.layout === 'constellation';
    const anyVisible = isConstellation || Boolean(activeId);
    this.threadsGroup.visible = anyVisible;
    if (!anyVisible) return;

    const mid = this._tmpMid;
    const segments = 24;

    for (const t of this.threads) {
      const connected = Boolean(activeId && (t.from.id === activeId || t.to.id === activeId));
      const showLine = isConstellation || connected;
      t.line.visible = showLine;
      if (!showLine) continue;

      const p0 = t.from.group.position;
      const p2 = t.to.group.position;
      const dx = p2.x - p0.x;
      const dy = p2.y - p0.y;
      const dz = p2.z - p0.z;
      const dist = Math.hypot(dx, dy, dz);
      mid.set(
        (p0.x + p2.x) * 0.5,
        (p0.y + p2.y) * 0.5 + Math.min(1.8, dist * 0.22),
        (p0.z + p2.z) * 0.5 + 0.55
      );

      // Compute quadratic Bézier points inline with zero allocations
      const posAttr = t.line.geometry.attributes.position;
      for (let i = 0; i <= segments; i++) {
        const u = i / segments;
        const inv = 1 - u;
        const a = inv * inv;
        const b = 2 * inv * u;
        const c = u * u;
        posAttr.setXYZ(
          i,
          a * p0.x + b * mid.x + c * p2.x,
          a * p0.y + b * mid.y + c * p2.y,
          a * p0.z + b * mid.z + c * p2.z
        );
      }
      posAttr.needsUpdate = true;

      if (isConstellation) {
        t.mat.opacity = activeId ? (connected ? 0.92 : 0.08) : 0.34;
      } else {
        t.mat.opacity = 0.85;
      }
    }
  }

  setLayout(layout, immediate = false) {
    this.layout = layout;
    this.shelfGroup.visible = layout === 'library';

    if (layout === 'library') {
      const gap = this.bookGap || 0.12;
      const localZ = 0.08;

      for (const bay of this.bayCoords) {
        const cosR = Math.cos(bay.rotY);
        const sinR = Math.sin(bay.rotY);

        bay.rows.forEach((rowBooks, rowIdx) => {
          const totalW =
            rowBooks.reduce((s, b) => s + b.thickness, 0) + Math.max(0, rowBooks.length - 1) * gap;
          let cursorLocalX = -totalW / 2;
          const shelfFloorY = bay.shelfFloorYs[rowIdx];

          rowBooks.forEach((b, idx) => {
            const lx = cursorLocalX + b.thickness / 2;
            cursorLocalX += b.thickness + gap;
            const cy = shelfFloorY + b.height / 2;
            const tilt = idx === rowBooks.length - 1 && rowBooks.length > 3 ? -0.07 : 0;

            const wx = bay.x + lx * cosR + localZ * sinR;
            const wz = bay.z - lx * sinR + localZ * cosR;

            b.basePos.set(wx, cy, wz);
            b.bayRotY = bay.rotY;
            b.bayNormal.set(sinR, 0, cosR);
            // Spine (+z) faces outward along bay normal, gently angled so covers catch warm light
            b.baseRot.set(0, bay.rotY + 0.07, tilt);
          });
        });
      }

      if (!this.selectedId) {
        this.activeWingId = null;
        const fit = this._getLibraryFitSpherical();
        this.camDesiredTarget.set(0, fit.targetY, fit.targetZ);
        this.camBaseTheta = fit.spherical.theta;
        this.camDesiredSpherical = { ...fit.spherical };
        if (this.callbacks.onWingChange) this.callbacks.onWingChange(null);
      }
    } else if (layout === 'gallery') {
      this._queueCoverHydration(this.books, 10);
      const n = this.books.length;
      const cols = Math.ceil(n / 2);
      const radius = 9.5;
      const spread = 1.52;

      this.books.forEach((b, i) => {
        const row = i < cols ? 0 : 1;
        const idxInRow = row === 0 ? i : i - cols;
        const countInRow = row === 0 ? cols : n - cols;
        const t = countInRow > 1 ? idxInRow / (countInRow - 1) - 0.5 : 0;
        const angle = t * spread;
        const r = radius + row * 1.4;
        const x = Math.sin(angle) * r;
        const z = -Math.cos(angle) * r + radius - 1.5;
        const y = row === 0 ? 1.35 : -1.25;

        b.basePos.set(x, y, z);
        // Front cover (+x) faces camera: rotate Y by -PI/2 - angle
        b.baseRot.set(0, -Math.PI / 2 - angle, 0);
      });

      if (!this.selectedId) {
        this.camBaseTheta = 0;
        this.camDesiredTarget.set(0, 0.1, -1.2);
        this.camDesiredSpherical = { theta: 0, phi: 1.5, radius: 13.2 };
      }
    } else if (layout === 'constellation') {
      this._queueCoverHydration(this.books, 10);
      const clusterCenters = {
        institutions: new THREE.Vector3(-4.2, 1.5, 0.6),
        'minds-and-ai': new THREE.Vector3(4.2, 1.6, -0.8),
        'physics-and-cs': new THREE.Vector3(-3.2, -2.2, -1.6),
        'myth-and-fiction': new THREE.Vector3(3.6, -2.0, 1.2),
      };

      const grouped = new Map();
      for (const b of this.books) {
        const d = b.entry.domain || 'institutions';
        if (!grouped.has(d)) grouped.set(d, []);
        grouped.get(d).push(b);
      }

      for (const [dom, list] of grouped.entries()) {
        const center = clusterCenters[dom] || new THREE.Vector3();
        list.forEach((b, idx) => {
          const a = (idx / Math.max(1, list.length)) * Math.PI * 2;
          const r = 1.7 + (idx % 2) * 0.85;
          b.basePos.set(
            center.x + Math.cos(a) * r,
            center.y + Math.sin(a * 1.3) * 1.15,
            center.z + Math.sin(a) * r
          );
          // Front cover (+x) facing outward/viewer
          b.baseRot.set(0.08, -Math.PI / 2 + Math.cos(a) * 0.35, 0);
        });
      }

      if (!this.selectedId) {
        this.camDesiredTarget.set(0, 0, 0);
        this.camDesiredSpherical = { theta: 0.18, phi: 1.38, radius: 15.2 };
      }
    }

    if (immediate) {
      for (const b of this.books) {
        b.group.position.copy(b.basePos);
        b.group.rotation.copy(b.baseRot);
      }
      this.camTarget.copy(this.camDesiredTarget);
      this.camSpherical = { ...this.camDesiredSpherical };
    }
  }

  _getBookRestPose(book) {
    if (this.searchShowcaseMap && this.searchShowcaseMap.has(book.id)) {
      return this.searchShowcaseMap.get(book.id);
    }
    return { pos: book.basePos, rot: book.baseRot, inShowcase: false };
  }

  _computeSearchShowcase(matchedIds) {
    if (!matchedIds || matchedIds.length === 0) {
      this.searchShowcaseMap = null;
      this.searchShowcaseBounds = null;
      return;
    }

    const matchedBooks = [];
    for (const id of matchedIds) {
      const b = this.bookById.get(id);
      if (b) matchedBooks.push(b);
    }
    if (!matchedBooks.length) {
      this.searchShowcaseMap = null;
      this.searchShowcaseBounds = null;
      return;
    }

    const count = matchedBooks.length;
    const cols = count <= 4 ? count : count <= 10 ? 5 : 6;
    const rows = Math.ceil(count / cols);
    const colSpacing = 1.72;
    const rowSpacing = 2.38;
    const baseZ = this.layout === 'library' ? 3.2 : 2.6;
    const centerY = this.layout === 'library' ? (this.libraryBounds?.centerY ?? 0.2) : 0.25;

    const map = new Map();
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    matchedBooks.forEach((b, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const itemsInRow = r === rows - 1 ? count - r * cols : cols;
      const rowW = (itemsInRow - 1) * colSpacing;
      const x = -rowW / 2 + c * colSpacing;
      const totalH = (rows - 1) * rowSpacing;
      const y = centerY + totalH / 2 - r * rowSpacing;

      // Subtle gentle fan angle for outer items so covers catch light naturally
      const fan = itemsInRow > 1 ? ((c / (itemsInRow - 1)) - 0.5) * -0.14 : 0;

      const pos = new THREE.Vector3(x, y, baseZ);
      const rot = new THREE.Euler(0.02, -Math.PI / 2 + fan, 0);
      map.set(b.id, { pos, rot, inShowcase: true });

      minX = Math.min(minX, x - 0.82);
      maxX = Math.max(maxX, x + 0.82);
      minY = Math.min(minY, y - 1.12);
      maxY = Math.max(maxY, y + 1.12);
    });

    this.searchShowcaseMap = map;
    this._queueCoverHydration(matchedBooks, 12);
    this.searchShowcaseBounds = {
      centerX: (minX + maxX) / 2,
      centerY: (minY + maxY) / 2,
      z: baseZ,
      totalW: Math.max(2.6, maxX - minX),
      totalH: Math.max(2.6, maxY - minY),
      count,
    };
  }

  _fitSearchShowcase() {
    if (!this.searchShowcaseBounds) return;
    const b = this.searchShowcaseBounds;
    const fovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const halfTanV = Math.tan(fovRad / 2);
    const aspect = Math.max(0.5, this.camera.aspect || window.innerWidth / window.innerHeight);
    const radiusV = ((b.totalH * 0.5) / halfTanV) * 1.48;
    const radiusH = ((b.totalW * 0.5) / (halfTanV * aspect)) * 1.38;
    const radius = Math.max(5.4, Math.min(18.5, Math.max(radiusV, radiusH)));

    // Slight horizontal offset right on wide viewports when results panel sits on the left
    const panelOffset = window.innerWidth > 960 ? -Math.min(1.6, radius * 0.14) : 0;

    this.camDesiredTarget.set(b.centerX + panelOffset, b.centerY - 0.1, b.z);
    this.camDesiredSpherical = { theta: 0, phi: 1.52, radius };
  }

  focusEntry(id) {
    if (!id) {
      this.selectedId = null;
      this.fitView();
      return;
    }
    const book = this.bookById.get(id);
    if (!book) return;
    this.selectedId = id;
    this._ensureCoverMaterial(book);

    const rest = this._getBookRestPose(book);
    // Position camera right in front of where the focused book slides out
    const focusPos = rest.pos.clone();
    if (!rest.inShowcase && this.layout === 'library') {
      focusPos.addScaledVector(book.bayNormal, 2.1);
      this.camBaseTheta = book.bayRotY;
      this.camDesiredTarget.set(focusPos.x, focusPos.y - 0.22, focusPos.z);
      this.camDesiredSpherical = { theta: book.bayRotY, phi: 1.52, radius: 5.0 };
    } else {
      focusPos.z += rest.inShowcase ? 0.95 : 1.2;
      this.camBaseTheta = 0;
      this.camDesiredTarget.set(focusPos.x, focusPos.y - 0.25, focusPos.z);
      this.camDesiredSpherical = { theta: 0, phi: 1.52, radius: 5.0 };
    }
  }

  fitView() {
    this.selectedId = null;
    this.activeWingId = null;
    if (this.searchShowcaseBounds) {
      this._fitSearchShowcase();
      return;
    }
    this.setLayout(this.layout, false);
  }

  zoomBy(delta) {
    const fitR = this._getLibraryFitSpherical().spherical.radius;
    const maxRadius = Math.max(26, fitR * 1.45);
    const factor = Math.exp(delta * 0.085);
    this.camDesiredSpherical.radius = Math.min(
      maxRadius,
      Math.max(4.0, this.camDesiredSpherical.radius * factor)
    );
  }

  setAutoDrift(enabled) {
    this.autoDrift = Boolean(enabled);
  }

  setExternalHover(id) {
    this.externalHoveredId = id || null;
  }

  setSearchFilter(matchedInput) {
    if (!matchedInput) {
      const hadFilter = Boolean(this.searchMatches);
      this.searchMatches = null;
      this.searchShowcaseMap = null;
      this.searchShowcaseBounds = null;
      if (hadFilter && !this.selectedId) {
        this.setLayout(this.layout, false);
      }
      return;
    }

    const orderedIds = Array.isArray(matchedInput) ? matchedInput : Array.from(matchedInput);
    this.searchMatches = new Set(orderedIds);
    this._computeSearchShowcase(orderedIds);

    if (this.selectedId && !this.searchMatches.has(this.selectedId)) {
      this.selectedId = null;
    }

    if (!this.selectedId) {
      if (this.searchShowcaseBounds) {
        this._fitSearchShowcase();
      } else {
        this.setLayout(this.layout, false);
      }
    }
  }

  _bindEvents() {
    this._onResize = () => {
      if (this.disposed) return;
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      if (this.layout === 'library' && !this.selectedId && !this.activeWingId && !this.searchShowcaseBounds) {
        const fit = this._getLibraryFitSpherical();
        this.camDesiredTarget.set(0, fit.targetY, fit.targetZ);
        this.camDesiredSpherical.radius = fit.spherical.radius;
        this._updateLightingAndFog();
      }
    };
    window.addEventListener('resize', this._onResize);

    this._onPointerDown = (ev) => {
      if (ev.button !== 0) return;
      this.isDragging = true;
      this.dragMoved = false;
      this.pointerDownPos = { x: ev.clientX, y: ev.clientY };
      this.lastPointer = { x: ev.clientX, y: ev.clientY };
    };

    this._onPointerMove = (ev) => {
      this.pointerNDC.x = (ev.clientX / window.innerWidth) * 2 - 1;
      this.pointerNDC.y = -(ev.clientY / window.innerHeight) * 2 + 1;

      if (this.isDragging) {
        const dx = ev.clientX - this.lastPointer.x;
        const dy = ev.clientY - this.lastPointer.y;
        this.lastPointer = { x: ev.clientX, y: ev.clientY };

        if (
          Math.hypot(ev.clientX - this.pointerDownPos.x, ev.clientY - this.pointerDownPos.y) > 5
        ) {
          this.dragMoved = true;
        }

        if (this.layout === 'library' && !this.selectedId) {
          const panScale = this.camSpherical.radius * 0.00145;
          const centerY = this.libraryBounds?.centerY ?? 0;
          const halfW = Math.max(8, (this.libraryBounds?.totalW ?? 24) * 0.52);
          const halfH = Math.max(5, (this.libraryBounds?.totalH ?? 14) * 0.52);
          this.camDesiredTarget.x = Math.max(-halfW, Math.min(halfW, this.camDesiredTarget.x - dx * panScale));
          this.camDesiredTarget.y = Math.max(
            centerY - halfH,
            Math.min(centerY + halfH, this.camDesiredTarget.y + dy * panScale)
          );
          if (this.activeWingId) {
            this.activeWingId = null;
            if (this.callbacks.onWingChange) this.callbacks.onWingChange(null);
          }
        } else {
          this.camDesiredSpherical.theta -= dx * 0.006;
          this.camDesiredSpherical.phi = Math.max(
            0.55,
            Math.min(2.35, this.camDesiredSpherical.phi - dy * 0.005)
          );
        }
        return;
      }

      // Hover raycast (books + clickable wing plaques in library view)
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const pickMeshes =
        this.searchMatches && this.searchMatches.size > 0
          ? this.books.filter((b) => this.searchMatches.has(b.id)).map((b) => b.mesh)
          : this.books.map((b) => b.mesh);
      const hits = this.raycaster.intersectObjects(pickMeshes, false);
      const hitId = hits.length > 0 ? hits[0].object.userData.entryId : null;
      let hitPlaque = false;
      if (!hitId && this.layout === 'library' && this.plaqueMeshes?.length) {
        const plaqueHits = this.raycaster.intersectObjects(this.plaqueMeshes, false);
        hitPlaque = plaqueHits.length > 0;
      }
      if (hitId !== this.hoveredId) {
        this.hoveredId = hitId;
      }
      this.canvas.style.cursor = hitId || hitPlaque ? 'pointer' : 'grab';
      if (this.callbacks.onHover) {
        const entry = hitId ? this.bookById.get(hitId)?.entry : null;
        this.callbacks.onHover(entry, ev.clientX, ev.clientY);
      }
    };

    this._onPointerUp = (ev) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (this.dragMoved) return;

      this.pointerNDC.x = (ev.clientX / window.innerWidth) * 2 - 1;
      this.pointerNDC.y = -(ev.clientY / window.innerHeight) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const pickMeshes =
        this.searchMatches && this.searchMatches.size > 0
          ? this.books.filter((b) => this.searchMatches.has(b.id)).map((b) => b.mesh)
          : this.books.map((b) => b.mesh);
      const hits = this.raycaster.intersectObjects(pickMeshes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.entryId;
        if (this.callbacks.onSelect) {
          this.callbacks.onSelect(this.bookById.get(hitId)?.entry || null, hitId === this.selectedId);
        }
      } else if (this.layout === 'library' && this.plaqueMeshes?.length) {
        const plaqueHits = this.raycaster.intersectObjects(this.plaqueMeshes, false);
        if (plaqueHits.length > 0) {
          const wingId = plaqueHits[0].object.userData.wingId;
          if (wingId) {
            this.focusWing(this.activeWingId === wingId ? null : wingId);
            return;
          }
        }
        if (this.selectedId && this.callbacks.onSelect) {
          this.callbacks.onSelect(null, false);
        }
      } else if (this.selectedId && this.callbacks.onSelect) {
        this.callbacks.onSelect(null, false);
      }
    };

    this._onWheel = (ev) => {
      ev.preventDefault();
      // Normalize wheel delta across mouse wheels and trackpads for smooth proportional zoom
      const clamped = Math.max(-180, Math.min(180, ev.deltaY));
      this.zoomBy(clamped * 0.014);
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
  }

  _animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this._animate());

    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;

    // Progressively hydrate cover textures when browsing Reading Room / Idea Graph / Search
    if (this._coverQueue.length > 0) {
      this._drainCoverQueue(8);
    }

    if (this.autoDrift && !this.isDragging && !this.selectedId) {
      const baseTheta = this.camBaseTheta || 0;
      if (this.layout === 'constellation' && !this.searchShowcaseBounds) {
        this.camDesiredSpherical.theta += dt * 0.085;
      } else if (!this.searchShowcaseBounds) {
        this.camDesiredSpherical.theta = baseTheta + Math.sin(t * 0.22) * 0.045;
      } else {
        this.camDesiredSpherical.theta = Math.sin(t * 0.22) * 0.03;
      }
    }

    const damp = 1 - Math.exp(-6.5 * dt);
    this.camTarget.lerp(this.camDesiredTarget, damp);
    this.camSpherical.theta += (this.camDesiredSpherical.theta - this.camSpherical.theta) * damp;
    this.camSpherical.phi += (this.camDesiredSpherical.phi - this.camSpherical.phi) * damp;
    this.camSpherical.radius += (this.camDesiredSpherical.radius - this.camSpherical.radius) * damp;

    const { theta, phi, radius } = this.camSpherical;
    this.camera.position.set(
      this.camTarget.x + radius * Math.sin(phi) * Math.sin(theta),
      this.camTarget.y + radius * Math.cos(phi),
      this.camTarget.z + radius * Math.sin(phi) * Math.cos(theta)
    );
    this.camera.lookAt(this.camTarget);

    for (const b of this.books) {
      const isSelected = b.id === this.selectedId;
      const isHovered = b.id === this.hoveredId || b.id === this.externalHoveredId;
      const isMatched = !this.searchMatches || this.searchMatches.has(b.id);
      const rest = this._getBookRestPose(b);

      b.targetPos.copy(rest.pos);
      b.targetRot.copy(rest.rot);

      if (this.layout === 'constellation' && !rest.inShowcase) {
        b.targetPos.y += Math.sin(t * 1.1 + b.floatPhase) * 0.12;
      }

      if (isSelected) {
        // Pull volume forward along its bay normal and turn Front Cover (+x) toward camera
        if (!rest.inShowcase && this.layout === 'library') {
          b.targetPos.addScaledVector(b.bayNormal, 2.1);
          b.targetPos.y += 0.12;
          b.targetRot.set(0.04, b.bayRotY - Math.PI / 2 + Math.sin(t * 0.8) * 0.06, 0);
        } else {
          b.targetPos.z += rest.inShowcase ? 0.95 : 1.2;
          b.targetPos.y += 0.12;
          b.targetRot.set(0.04, -Math.PI / 2 + Math.sin(t * 0.8) * 0.08, 0);
        }
      } else if (isHovered) {
        if (!rest.inShowcase && this.layout === 'library') {
          b.targetPos.addScaledVector(b.bayNormal, 0.55);
        } else {
          b.targetPos.z += rest.inShowcase ? 0.55 : 0.4;
        }
        b.targetPos.y += 0.08;
      } else if (this.searchMatches && !isMatched) {
        if (this.layout === 'library') {
          b.targetPos.addScaledVector(b.bayNormal, -0.55);
        } else {
          b.targetPos.z -= 0.7;
        }
      }

      b.group.position.lerp(b.targetPos, damp);
      b.group.rotation.x += (b.targetRot.x - b.group.rotation.x) * damp;
      b.group.rotation.y += (b.targetRot.y - b.group.rotation.y) * damp;
      b.group.rotation.z += (b.targetRot.z - b.group.rotation.z) * damp;

      const scaleTarget = isSelected
        ? 1.16
        : isHovered
          ? rest.inShowcase
            ? 1.1
            : 1.05
          : rest.inShowcase
            ? 1.03
            : isMatched
              ? 1.0
              : 0.82;
      const s = b.group.scale.x + (scaleTarget - b.group.scale.x) * damp;
      b.group.scale.setScalar(s);

      // Update book material only when its visual state actually changes
      const desiredMode = !isMatched
        ? 'dimmed'
        : isSelected
          ? 'selected'
          : isHovered
            ? 'hover'
            : rest.inShowcase
              ? 'showcase'
              : 'normal';
      this._applyBookVisualState(b, desiredMode);
    }

    this._updateThreadsGeometry();
    this.renderer.render(this.scene, this.camera);
  }
}
