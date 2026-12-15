/* ============================================================
   js/essays-3d.js
   Interactive 3D Literary Library & Idea Constellation powered
   by Three.js (vendored locally in lib/three/three.module.js).

   Layouts:
     - 'library'       : Architectural 2x2 illuminated bookshelf bays
                         grouped by domain, cloth-bound volumes spine-out.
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

function createCoverTexture(entry, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  const baseTone = COVER_TONES[hashIndex(entry.slug, COVER_TONES.length)];
  const grad = ctx.createLinearGradient(0, 0, 512, 720);
  grad.addColorStop(0, baseTone);
  grad.addColorStop(1, '#0d111c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 720);

  // Subtle linen cloth grain
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let y = 0; y < 720; y += 6) {
    ctx.fillRect(0, y, 512, 1);
  }
  for (let x = 0; x < 512; x += 8) {
    ctx.fillRect(x, 0, 1, 720);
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

  // Geometric emblem near bottom
  ctx.save();
  ctx.translate(256, 545);
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  const rings = 3;
  for (let r = 0; r < rings; r++) {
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
  return tex;
}

function createSpineTexture(entry, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  const baseTone = COVER_TONES[hashIndex(entry.slug, COVER_TONES.length)];
  ctx.fillStyle = baseTone;
  ctx.fillRect(0, 0, 128, 720);

  // Subtle rounded-spine shading
  const shade = ctx.createLinearGradient(0, 0, 128, 0);
  shade.addColorStop(0, 'rgba(0,0,0,0.38)');
  shade.addColorStop(0.25, 'rgba(255,255,255,0.08)');
  shade.addColorStop(0.75, 'rgba(0,0,0,0.05)');
  shade.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 128, 720);

  // Gilded/accent spine bands
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 44, 128, 12);
  ctx.fillRect(0, 66, 128, 3);
  ctx.fillRect(0, 648, 128, 3);
  ctx.fillRect(0, 660, 128, 12);

  // Vertical title along spine
  ctx.save();
  ctx.translate(64, 360);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 28px "Fraunces", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let title = entry.title || entry.slug;
  if (title.length > 34) title = title.slice(0, 32).trim() + '…';
  ctx.fillText(title, 0, 0, 520);
  ctx.restore();

  // Order numeral at bottom
  ctx.fillStyle = accentHex;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(String(entry.order || '•').padStart(2, '0'), 64, 628);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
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

function createPlaqueTexture(title, accentHex, light) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 76;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = light ? '#e2e8f0' : '#111827';
  ctx.fillRect(0, 0, 512, 76);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 68);

  ctx.fillStyle = accentHex;
  ctx.fillRect(18, 22, 6, 32);

  ctx.fillStyle = light ? '#0f172a' : '#f1f5f9';
  ctx.font = '700 28px "Fraunces", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 38, 39);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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

    this.camTarget = new THREE.Vector3(0, 0.2, 0);
    this.camDesiredTarget = new THREE.Vector3(0, 0.2, 0);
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
    this._buildThreads();
    this.setLayout('library', true);
    this._bindEvents();
    this._animate();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xfff4e0, 1.35);
    this.keyLight.position.set(8, 12, 14);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x60a5fa, 0.65);
    this.rimLight.position.set(-10, 6, -8);
    this.scene.add(this.rimLight);

    this.warmPoint = new THREE.PointLight(0xfbbf24, 1.1, 30);
    this.warmPoint.position.set(0, 5, 7);
    this.scene.add(this.warmPoint);

    this.scene.add(this.shelfGroup);
    this.scene.add(this.threadsGroup);

    this.syncTheme();
  }

  syncTheme() {
    const light = isLightScheme();
    const bg = readCssColor('--color-canvas', light ? '#eef2f8' : '#0b1020');
    this.scene.background = bg;
    this.scene.fog = new THREE.FogExp2(bg, light ? 0.016 : 0.022);
    this.ambientLight.intensity = light ? 0.95 : 0.68;

    if (this.shelfWoodMat) {
      this.shelfWoodMat.color.set(light ? 0xcbd5e1 : 0x1e2536);
    }
    if (this.shelfBackMat) {
      this.shelfBackMat.color.set(light ? 0xdbe3ee : 0x111726);
    }
    this._rebuildPlaques();
  }

  _packBooksIntoRows(books, maxRowWidth, gap) {
    if (!books.length) return [[]];
    const rows = [];
    let currentRow = [];
    let currentW = 0;

    for (const b of books) {
      const nextW = currentRow.length === 0 ? b.thickness : currentW + gap + b.thickness;
      if (currentRow.length > 0 && nextW > maxRowWidth) {
        rows.push(currentRow);
        currentRow = [b];
        currentW = b.thickness;
      } else {
        currentRow.push(b);
        currentW = nextW;
      }
    }
    if (currentRow.length > 0) rows.push(currentRow);
    return rows;
  }

  _buildShelfArchitecture() {
    const light = isLightScheme();
    this.shelfWoodMat = new THREE.MeshStandardMaterial({
      color: light ? 0xcbd5e1 : 0x1e2536,
      roughness: 0.68,
      metalness: 0.12,
    });
    this.shelfBackMat = new THREE.MeshStandardMaterial({
      color: light ? 0xdbe3ee : 0x111726,
      roughness: 0.85,
      metalness: 0.08,
    });

    const bayW = 7.4;
    const bayD = 1.8;
    const sideW = 0.14;
    const topH = 0.14;
    const plankH = 0.16;
    const compartmentH = 2.6;
    const shelfStep = compartmentH + plankH;
    const colGap = 0.72;
    this.bookGap = 0.16;
    // Usable inner span leaving clearance for side dividers, 0.16 rad Y-rotation, and end-book tilt
    const maxRowWidth = bayW - sideW - 1.06;

    // Group built books by domain
    const byDomain = new Map();
    for (const b of this.books) {
      const d = b.entry.domain || 'institutions';
      if (!byDomain.has(d)) byDomain.set(d, []);
      byDomain.get(d).push(b);
    }

    // Preserve canonical 2-column order, plus any additional domains from manifest/entries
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

    // Distribute domain bays into left and right columns and pack overflowing shelves vertically
    const columns = [
      { x: -4.2, bays: [] },
      { x: 4.2, bays: [] },
    ];

    domainIds.forEach((id, idx) => {
      const list = byDomain.get(id) || [];
      const rows = this._packBooksIntoRows(list, maxRowWidth, this.bookGap);
      const bayH = topH + rows.length * shelfStep;
      const col = columns[idx % 2];
      col.bays.push({
        id,
        x: col.x,
        y: 0,
        bayH,
        rows,
        shelfFloorYs: [],
      });
    });

    // Stack each column from a shared top cornice line, vertically centering the tallest column
    let maxColHeight = 0;
    for (const col of columns) {
      const h =
        col.bays.reduce((s, b) => s + b.bayH, 0) + Math.max(0, col.bays.length - 1) * colGap;
      col.height = h;
      if (h > maxColHeight) maxColHeight = h;
    }

    const topEdgeY = maxColHeight / 2 - 0.2;
    let minY = Infinity;
    let maxY = -Infinity;
    this.bayCoords = [];

    for (const col of columns) {
      let cursorY = topEdgeY;
      for (const bay of col.bays) {
        bay.y = cursorY - bay.bayH / 2;
        cursorY -= bay.bayH + colGap;
        minY = Math.min(minY, bay.y - bay.bayH / 2);
        maxY = Math.max(maxY, bay.y + bay.bayH / 2 + 0.6);
        this.bayCoords.push(bay);
      }
    }

    if (!Number.isFinite(minY) || !Number.isFinite(maxY)) {
      minY = -3.2;
      maxY = 3.8;
    }
    this.libraryBounds = {
      minY,
      maxY,
      centerY: (minY + maxY) / 2,
      totalH: maxY - minY,
      totalW: 16.0,
    };

    this.plaqueMeshes = [];

    for (const bay of this.bayCoords) {
      const dom = this.domains.find((d) => d.id === bay.id) || {
        id: bay.id,
        label: bay.id,
        accent: DOMAIN_COLORS[bay.id] || '#38bdf8',
      };
      const accent = dom.accent || DOMAIN_COLORS[bay.id] || '#38bdf8';
      const bayH = bay.bayH;
      const rowCount = bay.rows.length;

      const bayGroup = new THREE.Group();
      bayGroup.position.set(bay.x, bay.y, -0.45);

      // Back panel
      const back = new THREE.Mesh(new THREE.BoxGeometry(bayW, bayH, 0.12), this.shelfBackMat);
      back.position.set(0, 0, -bayD / 2);
      bayGroup.add(back);

      // Top cornice
      const top = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.2, topH, bayD), this.shelfWoodMat);
      top.position.set(0, bayH / 2 - topH / 2, 0);
      bayGroup.add(top);

      // Left & right dividers spanning all shelves in this bay
      const sideGeo = new THREE.BoxGeometry(sideW, bayH, bayD);
      const left = new THREE.Mesh(sideGeo, this.shelfWoodMat);
      left.position.set(-bayW / 2, 0, 0);
      bayGroup.add(left);
      const right = new THREE.Mesh(sideGeo, this.shelfWoodMat);
      right.position.set(bayW / 2, 0, 0);
      bayGroup.add(right);

      const stripMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(accent),
        transparent: true,
        opacity: 0.72,
      });

      // Spawn a shelf plank and subtle illumination strip for each row
      bay.shelfFloorYs = [];
      for (let r = 0; r < rowCount; r++) {
        const ceilingLocalY = bayH / 2 - topH - r * shelfStep;
        const plankCenterLocalY = ceilingLocalY - compartmentH - plankH / 2;
        const isBottomPlank = r === rowCount - 1;
        const plankW = isBottomPlank ? bayW + 0.2 : bayW - sideW;

        const plank = new THREE.Mesh(
          new THREE.BoxGeometry(plankW, plankH, bayD),
          this.shelfWoodMat
        );
        plank.position.set(0, plankCenterLocalY, 0);
        bayGroup.add(plank);

        const strip = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.4, 0.035, 0.05), stripMat);
        strip.position.set(0, ceilingLocalY - 0.02, bayD / 2 - 0.12);
        bayGroup.add(strip);

        bay.shelfFloorYs.push(bay.y + plankCenterLocalY + plankH / 2 + 0.01);
      }

      // Domain plaque on top front
      const plaqueTex = createPlaqueTexture(dom.label, accent, light);
      const plaqueMat = new THREE.MeshBasicMaterial({ map: plaqueTex });
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.5), plaqueMat);
      plaque.position.set(0, bayH / 2 + 0.32, bayD / 2 - 0.05);
      plaque.userData = { domainLabel: dom.label, accent };
      bayGroup.add(plaque);
      this.plaqueMeshes.push(plaque);

      this.shelfGroup.add(bayGroup);
    }
  }

  _getLibraryFitSpherical() {
    const bounds = this.libraryBounds || { totalW: 16, totalH: 7, centerY: 0.1 };
    const fovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const halfTanV = Math.tan(fovRad / 2);
    const aspect = Math.max(0.5, this.camera.aspect || window.innerWidth / window.innerHeight);
    const radiusV = ((bounds.totalH * 0.5) / halfTanV) * 1.22;
    const radiusH = ((bounds.totalW * 0.5) / (halfTanV * aspect)) * 1.14;
    const radius = Math.max(13.6, radiusV, radiusH);
    return {
      targetY: bounds.centerY,
      spherical: { theta: 0, phi: 1.48, radius },
    };
  }

  _rebuildPlaques() {
    if (!this.plaqueMeshes) return;
    const light = isLightScheme();
    for (const p of this.plaqueMeshes) {
      const { domainLabel, accent } = p.userData;
      if (p.material.map) p.material.map.dispose();
      p.material.map = createPlaqueTexture(domainLabel, accent, light);
      p.material.needsUpdate = true;
    }
  }

  _buildBooks() {
    const pagesTex = createPagesTexture();
    const pagesMat = new THREE.MeshStandardMaterial({
      map: pagesTex,
      roughness: 0.88,
      metalness: 0.02,
    });

    for (const entry of this.entries) {
      const accentHex = DOMAIN_COLORS[entry.domain] || '#38bdf8';
      const words = entry.word_count || 4500;
      const thickness = Math.min(0.46, Math.max(0.22, 0.18 + (words / 11000) * 0.26));
      const height = 1.92 + ((hashIndex(entry.slug, 5) - 2) * 0.06);
      const depth = 1.38;

      const coverTex = createCoverTexture(entry, accentHex);
      const spineTex = createSpineTexture(entry, accentHex);

      const coverMat = new THREE.MeshStandardMaterial({
        map: coverTex,
        roughness: 0.56,
        metalness: 0.08,
      });
      const spineMat = new THREE.MeshStandardMaterial({
        map: spineTex,
        roughness: 0.52,
        metalness: 0.12,
      });
      const backMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(COVER_TONES[hashIndex(entry.slug, COVER_TONES.length)]),
        roughness: 0.65,
        metalness: 0.06,
      });

      // BoxGeometry material order: +x (front cover), -x (back cover), +y (top pages), -y (bottom pages), +z (spine), -z (fore-edge pages)
      const geo = new THREE.BoxGeometry(thickness, height, depth);
      const mats = [coverMat, backMat, pagesMat, pagesMat, spineMat, pagesMat];
      const mesh = new THREE.Mesh(geo, mats);
      mesh.userData.entryId = entry.id;

      // Subtle glowing halo ring used when selected or matched
      const group = new THREE.Group();
      group.add(mesh);

      this.scene.add(group);

      const item = {
        id: entry.id,
        entry,
        accentHex,
        group,
        mesh,
        thickness,
        height,
        depth,
        targetPos: new THREE.Vector3(),
        targetRot: new THREE.Euler(),
        basePos: new THREE.Vector3(),
        baseRot: new THREE.Euler(),
        floatPhase: Math.random() * Math.PI * 2,
      };
      this.books.push(item);
      this.bookById.set(entry.id, item);
    }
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
    for (const t of this.threads) {
      const p0 = t.from.group.position;
      const p2 = t.to.group.position;
      const mid = new THREE.Vector3().addVectors(p0, p2).multiplyScalar(0.5);
      const dist = p0.distanceTo(p2);
      mid.y += Math.min(1.8, dist * 0.22);
      mid.z += 0.55;

      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
      const pts = curve.getPoints(24);
      const posAttr = t.line.geometry.attributes.position;
      for (let i = 0; i < pts.length; i++) {
        posAttr.setXYZ(i, pts[i].x, pts[i].y, pts[i].z);
      }
      posAttr.needsUpdate = true;

      const connected = activeId && (t.from.id === activeId || t.to.id === activeId);
      if (this.layout === 'constellation') {
        t.mat.opacity = activeId ? (connected ? 0.92 : 0.08) : 0.34;
      } else {
        t.mat.opacity = connected ? 0.85 : 0.0;
      }
    }
  }

  setLayout(layout, immediate = false) {
    this.layout = layout;
    this.shelfGroup.visible = layout === 'library';

    if (layout === 'library') {
      const gap = this.bookGap || 0.16;

      for (const bay of this.bayCoords) {
        bay.rows.forEach((rowBooks, rowIdx) => {
          const totalW =
            rowBooks.reduce((s, b) => s + b.thickness, 0) + Math.max(0, rowBooks.length - 1) * gap;
          let cursorX = bay.x - totalW / 2;
          const shelfFloorY = bay.shelfFloorYs[rowIdx];

          rowBooks.forEach((b, idx) => {
            const cx = cursorX + b.thickness / 2;
            cursorX += b.thickness + gap;
            const cy = shelfFloorY + b.height / 2;
            const tilt = idx === rowBooks.length - 1 && rowBooks.length > 2 ? -0.09 : 0;

            b.basePos.set(cx, cy, -0.35);
            // Spine (+z) faces camera directly, slightly angled so covers catch light
            b.baseRot.set(0, 0.16, tilt);
          });
        });
      }

      if (!this.selectedId) {
        const fit = this._getLibraryFitSpherical();
        this.camDesiredTarget.set(0, fit.targetY, 0);
        this.camDesiredSpherical = { ...fit.spherical };
      }
    } else if (layout === 'gallery') {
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
        this.camDesiredTarget.set(0, 0.1, -1.2);
        this.camDesiredSpherical = { theta: 0, phi: 1.5, radius: 13.2 };
      }
    } else if (layout === 'constellation') {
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

    const rest = this._getBookRestPose(book);
    // Position camera right in front of where the focused book slides out
    const focusPos = rest.pos.clone();
    focusPos.z += rest.inShowcase ? 0.95 : this.layout === 'library' ? 2.1 : 1.2;
    this.camDesiredTarget.set(focusPos.x, focusPos.y - 0.25, focusPos.z);
    this.camDesiredSpherical = { theta: 0, phi: 1.52, radius: 5.0 };
  }

  fitView() {
    this.selectedId = null;
    if (this.searchShowcaseBounds) {
      this._fitSearchShowcase();
      return;
    }
    this.setLayout(this.layout, false);
  }

  zoomBy(delta) {
    const maxRadius = Math.max(24, this._getLibraryFitSpherical().spherical.radius * 1.6);
    this.camDesiredSpherical.radius = Math.min(
      maxRadius,
      Math.max(4.2, this.camDesiredSpherical.radius + delta)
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
          const panScale = this.camSpherical.radius * 0.0014;
          const centerY = this.libraryBounds?.centerY ?? 0;
          const halfH = Math.max(4, (this.libraryBounds?.totalH ?? 7) * 0.5);
          this.camDesiredTarget.x = Math.max(-7, Math.min(7, this.camDesiredTarget.x - dx * panScale));
          this.camDesiredTarget.y = Math.max(
            centerY - halfH,
            Math.min(centerY + halfH, this.camDesiredTarget.y + dy * panScale)
          );
        } else {
          this.camDesiredSpherical.theta -= dx * 0.006;
          this.camDesiredSpherical.phi = Math.max(
            0.55,
            Math.min(2.35, this.camDesiredSpherical.phi - dy * 0.005)
          );
        }
        return;
      }

      // Hover raycast
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const pickMeshes =
        this.searchMatches && this.searchMatches.size > 0
          ? this.books.filter((b) => this.searchMatches.has(b.id)).map((b) => b.mesh)
          : this.books.map((b) => b.mesh);
      const hits = this.raycaster.intersectObjects(pickMeshes, false);
      const hitId = hits.length > 0 ? hits[0].object.userData.entryId : null;
      if (hitId !== this.hoveredId) {
        this.hoveredId = hitId;
        this.canvas.style.cursor = hitId ? 'pointer' : 'grab';
      }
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
      } else if (this.selectedId && this.callbacks.onSelect) {
        this.callbacks.onSelect(null, false);
      }
    };

    this._onWheel = (ev) => {
      ev.preventDefault();
      this.zoomBy(ev.deltaY * 0.008);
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

    if (this.autoDrift && !this.isDragging && !this.selectedId) {
      if (this.layout === 'constellation' && !this.searchShowcaseBounds) {
        this.camDesiredSpherical.theta += dt * 0.085;
      } else if (!this.searchShowcaseBounds) {
        this.camDesiredSpherical.theta = Math.sin(t * 0.22) * 0.08;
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
        // Pull volume forward and turn its Front Cover (+x) to face camera (+z)
        b.targetPos.z += rest.inShowcase ? 0.95 : this.layout === 'library' ? 2.1 : 1.2;
        b.targetPos.y += 0.12;
        b.targetRot.set(0.04, -Math.PI / 2 + Math.sin(t * 0.8) * 0.08, 0);
      } else if (isHovered) {
        b.targetPos.z += rest.inShowcase ? 0.55 : this.layout === 'library' ? 0.55 : 0.4;
        b.targetPos.y += 0.1;
      } else if (this.searchMatches && !isMatched) {
        b.targetPos.z -= 0.7;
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

      // Dim non-matching volumes during spotlight search
      const mats = Array.isArray(b.mesh.material) ? b.mesh.material : [b.mesh.material];
      for (const m of mats) {
        if (m.emissive) {
          if (isSelected) {
            m.emissive.set(b.accentHex);
            m.emissiveIntensity = 0.14;
          } else if (isHovered) {
            m.emissive.set(b.accentHex);
            m.emissiveIntensity = 0.12;
          } else if (rest.inShowcase) {
            m.emissive.set(b.accentHex);
            m.emissiveIntensity = 0.04;
          } else {
            m.emissiveIntensity = 0;
          }
        }
        m.transparent = !isMatched;
        m.opacity = isMatched ? 1.0 : 0.12;
      }
    }

    this._updateThreadsGeometry();
    this.renderer.render(this.scene, this.camera);
  }
}
