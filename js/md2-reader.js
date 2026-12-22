/* ============================================================
   js/md2-reader.js
   Enhanced Markdown2 essay reader powered by
   https://md2.cognotik.com/lib/markdown2.js

   Used by both:
   - viewer.html (?essay=<slug> or ?file=<path>)
   - articles/<slug>/index.html (progressive enhancement on top
     of build-time pre-rendered SEO HTML)
   ============================================================ */

const MD2_LIB_URL = 'https://md2.cognotik.com/lib/markdown2.js';
const KATEX_CSS_URL = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css';
const KATEX_JS_URL = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js';
const PREF_TYPO_KEY = 'cognotik:essay-typography';
const PREF_SIZE_KEY = 'cognotik:essay-font-size';
const PREF_WIDTH_KEY = 'cognotik:essay-width';

const VALID_PRESETS = ['editorial', 'academic', 'technical', 'compact'];
const VALID_SIZES = ['sm', 'md', 'lg', 'xl'];
const VALID_WIDTHS = ['narrow', 'standard', 'wide'];

let md2ModulePromise = null;
let katexPromise = null;
let defaultCssInjected = false;
let activeView = null;
let activeTypoStyleEl = null;

function ensureKatex() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.katex && typeof window.katex.renderToString === 'function') {
    return Promise.resolve(window.katex);
  }
  if (!katexPromise) {
    katexPromise = new Promise((resolve) => {
      if (!document.querySelector('link[href*="katex"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = KATEX_CSS_URL;
        link.crossOrigin = 'anonymous';
        document.head.appendChild(link);
      }
      const existing = document.querySelector('script[src*="katex.min.js"]');
      if (existing) {
        if (window.katex) {
          resolve(window.katex);
          return;
        }
        existing.addEventListener('load', () => resolve(window.katex || null), { once: true });
        existing.addEventListener('error', () => resolve(null), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = KATEX_JS_URL;
      script.crossOrigin = 'anonymous';
      script.onload = () => resolve(window.katex || null);
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });
  }
  return katexPromise;
}

function addLazyToIframes(html) {
  if (typeof html !== 'string' || !html.includes('<iframe')) return html;
  return html.replace(/<iframe\b(?![^>]*\bloading=)/gi, '<iframe loading="lazy"');
}

function buildEssayHandlers(md2) {
  const baseHandlers = (typeof md2.sandboxHandlers === 'function' ? md2.sandboxHandlers() : []).map(
    (h) => ({
      ...h,
      render(bytes, ctx) {
        const res = h.render(bytes, ctx);
        if (res && typeof res.then === 'function') {
          return res.then(addLazyToIframes);
        }
        return addLazyToIframes(res);
      },
    })
  );

  // Render TeX math natively with KaTeX instead of spawning per-equation
  // cross-origin md2.cognotik.com/sandbox/math.html iframes.
  const katexMathHandler = {
    types: ['application/x-tex'],
    async render(bytes, ctx) {
      const src = new TextDecoder('utf-8').decode(bytes);
      const katex = await ensureKatex();
      if (katex && typeof katex.renderToString === 'function') {
        const rendered = katex.renderToString(src, {
          displayMode: ctx?.inline !== true,
          throwOnError: false,
          strict: 'ignore',
        });
        return ctx?.inline === true
          ? `<span class="m2-math-inline">${rendered}</span>`
          : `<div class="m2-math-block">${rendered}</div>`;
      }
      return ctx?.inline === true
        ? `<code class="language-math m2-math-inline">${esc(src)}</code>`
        : `<pre class="m2-math-block"><code class="language-tex">${esc(src)}</code></pre>`;
    },
  };

  return [...baseHandlers, katexMathHandler];
}

function hardenRenderedMedia(rootEl) {
  if (!rootEl) return;
  for (const img of rootEl.querySelectorAll('img')) {
    if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
    if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
  }
  for (const iframe of rootEl.querySelectorAll('iframe')) {
    if (!iframe.hasAttribute('loading')) iframe.setAttribute('loading', 'lazy');
  }
}

function esc(str) {
  return String(str ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

function readPref(key, valid, fallback) {
  try {
    const v = localStorage.getItem(key);
    return valid.includes(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

function writePref(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore storage errors */
  }
}

function slugify(text) {
  return (
    String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-') || 'section'
  );
}

export async function loadMarkdown2() {
  if (!md2ModulePromise) {
    md2ModulePromise = import(MD2_LIB_URL);
  }
  return md2ModulePromise;
}

function injectStyleTag(id, cssText) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('style');
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = cssText;
  return el;
}

function ensureMd2DefaultCss(md2) {
  if (defaultCssInjected || !md2?.defaultCss) return;
  injectStyleTag('md2-default-css', md2.defaultCss);
  defaultCssInjected = true;
}

function applyTypographyPreset(md2, preset) {
  const safe = VALID_PRESETS.includes(preset) ? preset : 'editorial';
  document.documentElement.dataset.md2Preset = safe;
  writePref(PREF_TYPO_KEY, safe);
  if (md2 && typeof md2.typographyCss === 'function') {
    try {
      const css = md2.typographyCss(safe);
      if (css) {
        activeTypoStyleEl = injectStyleTag('md2-typography-css', `@layer m2-user {\n${css}\n}`);
      }
    } catch {
      /* fallback to base typography */
    }
  }
}

function applyFontSize(size) {
  const safe = VALID_SIZES.includes(size) ? size : 'md';
  document.documentElement.dataset.readerSize = safe;
  writePref(PREF_SIZE_KEY, safe);
}

function applyMeasureWidth(width) {
  const safe = VALID_WIDTHS.includes(width) ? width : 'standard';
  document.documentElement.dataset.readerWidth = safe;
  writePref(PREF_WIDTH_KEY, safe);
}

export function syncMd2ThemeAttr(surfaceEl) {
  const scheme = document.documentElement.dataset.themeScheme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.md2Theme = scheme;
  if (surfaceEl) {
    surfaceEl.dataset.md2Theme = scheme;
  }
}

/**
 * Sticky reading progress bar at the top of the viewport.
 */
export function initReadingProgress(barEl) {
  if (!barEl) return;
  let raf = 0;
  const update = () => {
    raf = 0;
    const doc = document.documentElement;
    const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100));
    barEl.style.transform = `scaleX(${(pct / 100).toFixed(4)})`;
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

/**
 * Wire popout toggle buttons (Theme & Typography) with click-outside & Esc handling.
 */
export function initPopouts() {
  const toggles = [...document.querySelectorAll('[data-popout-toggle]')];
  const closeAll = (exceptId = null) => {
    for (const btn of toggles) {
      const targetId = btn.getAttribute('aria-controls');
      if (targetId === exceptId) continue;
      const panel = targetId ? document.getElementById(targetId) : null;
      btn.setAttribute('aria-expanded', 'false');
      if (panel) panel.hidden = true;
    }
  };

  for (const btn of toggles) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetId = btn.getAttribute('aria-controls');
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;
      const willOpen = panel.hidden;
      closeAll(willOpen ? targetId : null);
      panel.hidden = !willOpen;
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('.reader-popout')) closeAll();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
  });
}

/**
 * Wire typography preset, font size, and column width controls.
 */
export function initTypographyControls(getMd2) {
  const initialPreset = readPref(PREF_TYPO_KEY, VALID_PRESETS, 'editorial');
  const initialSize = readPref(PREF_SIZE_KEY, VALID_SIZES, 'md');
  const initialWidth = readPref(PREF_WIDTH_KEY, VALID_WIDTHS, 'standard');

  applyFontSize(initialSize);
  applyMeasureWidth(initialWidth);
  document.documentElement.dataset.md2Preset = initialPreset;

  const syncButtons = () => {
    const curPreset = document.documentElement.dataset.md2Preset || 'editorial';
    const curSize = document.documentElement.dataset.readerSize || 'md';
    const curWidth = document.documentElement.dataset.readerWidth || 'standard';

    for (const btn of document.querySelectorAll('[data-typo-preset]')) {
      const active = btn.dataset.typoPreset === curPreset;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    for (const btn of document.querySelectorAll('[data-reader-size]')) {
      const active = btn.dataset.readerSize === curSize;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    for (const btn of document.querySelectorAll('[data-reader-width]')) {
      const active = btn.dataset.readerWidth === curWidth;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
  };

  for (const btn of document.querySelectorAll('[data-typo-preset]')) {
    btn.addEventListener('click', async () => {
      const preset = btn.dataset.typoPreset;
      let md2 = getMd2 ? getMd2() : null;
      if (!md2) {
        try {
          md2 = await loadMarkdown2();
        } catch {
          md2 = null;
        }
      }
      applyTypographyPreset(md2, preset);
      syncButtons();
    });
  }

  for (const btn of document.querySelectorAll('[data-reader-size]')) {
    btn.addEventListener('click', () => {
      applyFontSize(btn.dataset.readerSize);
      syncButtons();
    });
  }

  for (const btn of document.querySelectorAll('[data-reader-width]')) {
    btn.addEventListener('click', () => {
      applyMeasureWidth(btn.dataset.readerWidth);
      syncButtons();
    });
  }

  syncButtons();

  return {
    applyLoadedPreset(md2) {
      applyTypographyPreset(md2, readPref(PREF_TYPO_KEY, VALID_PRESETS, 'editorial'));
      syncButtons();
    },
  };
}

/**
 * Build interactive Table of Contents + scrollspy from headings inside `bodyEl`.
 */
export function buildLiveToc(bodyEl, tocListEl, tocContainerEl) {
  if (!bodyEl || !tocListEl) return;

  const rawHeadings = [...bodyEl.querySelectorAll('h2, h3')];
  if (rawHeadings.length < 2) {
    if (tocContainerEl) tocContainerEl.hidden = true;
    return;
  }

  const usedIds = new Map();
  const items = [];
  for (const h of rawHeadings) {
    const text = h.textContent.trim();
    if (!text) continue;
    let id = h.id;
    if (!id) {
      const base = slugify(text);
      const count = usedIds.get(base) || 0;
      usedIds.set(base, count + 1);
      id = count === 0 ? base : `${base}-${count + 1}`;
      h.id = id;
    } else {
      usedIds.set(id, (usedIds.get(id) || 0) + 1);
    }
    items.push({ el: h, id, text, level: h.tagName === 'H3' ? 3 : 2 });
  }

  if (items.length < 2) {
    if (tocContainerEl) tocContainerEl.hidden = true;
    return;
  }

  tocListEl.innerHTML = items
    .map(
      (item) =>
        `<li class="toc-item toc-level-${item.level}"><a href="#${esc(item.id)}" data-toc-id="${esc(item.id)}">${esc(item.text)}</a></li>`
    )
    .join('');

  if (tocContainerEl) tocContainerEl.hidden = false;

  const linksById = new Map(
    [...tocListEl.querySelectorAll('a[data-toc-id]')].map((a) => [a.dataset.tocId, a])
  );

  let currentId = items[0].id;
  const setActive = (id) => {
    if (!id || id === currentId) return;
    linksById.get(currentId)?.classList.remove('is-active');
    currentId = id;
    const nextLink = linksById.get(currentId);
    if (nextLink) {
      nextLink.classList.add('is-active');
    }
  };
  linksById.get(currentId)?.classList.add('is-active');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-72px 0px -65% 0px', threshold: 0 }
    );
    for (const item of items) observer.observe(item.el);
  }
}

/**
 * Strip a leading top-level H1 from Markdown when the reader header already
 * renders the essay title as the page's semantic <h1>.
 */
function stripLeadingMarkdownH1(md) {
  const cleaned = String(md || '')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .replace(/^---\n[\s\S]*?\n---\n+/, '');
  return cleaned.replace(/^\s*#\s+[^\n]+\n+/, '');
}

/**
 * Mount Markdown source into `targetEl` using https://md2.cognotik.com/lib/markdown2.js.
 */
export async function mountEssayMarkdown({
  targetEl,
  markdown,
  baseUrl,
  stripFirstH1 = true,
  statusEl = null,
  tocListEl = null,
  tocContainerEl = null,
  onLoadedMd2 = null,
}) {
  const md2 = await loadMarkdown2();
  ensureMd2DefaultCss(md2);
  if (onLoadedMd2) onLoadedMd2(md2);

  targetEl.classList.add('md2-surface');
  syncMd2ThemeAttr(targetEl);

  if (activeView && typeof activeView.destroy === 'function') {
    try {
      activeView.destroy();
    } catch {
      /* ignore cleanup errors */
    }
    activeView = null;
  }

  const source = stripFirstH1 ? stripLeadingMarkdownH1(markdown) : markdown;
  const updateStatus = (state) => {
    if (!statusEl || !state) return;
    const resCount = Array.isArray(state.resources) ? state.resources.length : 0;
    const diagCount = Array.isArray(state.diagnostics) ? state.diagnostics.length : 0;
    if (resCount > 0) {
      statusEl.textContent = `md2 · ${resCount} resource${resCount === 1 ? '' : 's'}${diagCount ? ` · ${diagCount} note${diagCount === 1 ? '' : 's'}` : ''}`;
      statusEl.hidden = false;
    } else {
      statusEl.textContent = 'Markdown2';
      statusEl.hidden = false;
    }
  };

  const view = md2.mount(targetEl, source, {
    handlers: buildEssayHandlers(md2),
    consent: (req) => md2.defaultConsent(req),
    baseUrl,
    permissions: {
      allowOrigins: ['self'],
      logLevel: 'warn',
    },
    onChange: (state) => {
      updateStatus(state);
      hardenRenderedMedia(targetEl);
      buildLiveToc(targetEl, tocListEl, tocContainerEl);
    },
  });

  activeView = view;
  if (view?.ready) {
    await view.ready;
  }
  hardenRenderedMedia(targetEl);
  buildLiveToc(targetEl, tocListEl, tocContainerEl);
  if (statusEl && statusEl.hidden) {
    statusEl.textContent = 'Markdown2';
    statusEl.hidden = false;
  }
  return { md2, view };
}

/**
 * Progressive enhancement entrypoint for pre-rendered static pages
 * (`articles/<slug>/index.html`).
 *
 * Keeps the static SEO HTML visible immediately; upgrades the essay body
 * with https://md2.cognotik.com/lib/markdown2.js when available, and wires
 * reading progress, theme sync, typography controls, and live TOC scrollspy.
 */
export async function enhanceStaticEssayPage() {
  const bodyEl = document.getElementById('essay-body');
  const progressBar = document.getElementById('reading-progress-bar');
  const statusEl = document.getElementById('md2-status-pill');
  const tocListEl = document.getElementById('live-toc-list');
  const tocContainerEl = document.getElementById('live-toc-sidebar');

  initReadingProgress(progressBar);
  initPopouts();

  let loadedMd2 = null;
  const typoCtrl = initTypographyControls(() => loadedMd2);

  syncMd2ThemeAttr(bodyEl);
  document.addEventListener('themechange', () => syncMd2ThemeAttr(bodyEl));

  // Build initial TOC from pre-rendered HTML immediately
  buildLiveToc(bodyEl, tocListEl, tocContainerEl);

  // Share button
  const shareBtn = document.getElementById('reader-share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const url = location.href;
      try {
        if (navigator.share) {
          await navigator.share({ title: document.title, url });
          return;
        }
      } catch {
        /* canceled */
      }
      try {
        await navigator.clipboard.writeText(url);
        const orig = shareBtn.textContent;
        shareBtn.textContent = 'Copied!';
        setTimeout(() => {
          shareBtn.textContent = orig;
        }, 1600);
      } catch {
        /* ignore */
      }
    });
  }

  // Upgrade Markdown body via md2.cognotik.com/lib/markdown2.js if essay.md is declared
  const mdPath = bodyEl?.dataset?.mdSrc;
  if (!mdPath) return;

  try {
    const res = await fetch(mdPath);
    if (!res.ok) return;
    const markdown = await res.text();
    const { md2 } = await mountEssayMarkdown({
      targetEl: bodyEl,
      markdown,
      baseUrl: new URL(mdPath, location.href).href,
      stripFirstH1: true,
      statusEl,
      tocListEl,
      tocContainerEl,
      onLoadedMd2: (m) => {
        loadedMd2 = m;
        typoCtrl.applyLoadedPreset(m);
      },
    });
    loadedMd2 = md2;
  } catch {
    // Offline or CDN unreachable: keep build-time pre-rendered HTML intact!
  }
}

/**
 * Full-featured viewer entrypoint for `viewer.html`.
 */
export async function bootViewerPage() {
  const params = new URLSearchParams(location.search);
  const slug = params.get('essay');
  const rawFile = params.get('file');

  const target = document.getElementById('essay-body');
  const progressBar = document.getElementById('reading-progress-bar');
  const statusEl = document.getElementById('md2-status-pill');
  const tocListEl = document.getElementById('live-toc-list');
  const tocContainerEl = document.getElementById('live-toc-sidebar');

  initReadingProgress(progressBar);
  initPopouts();

  let loadedMd2 = null;
  const typoCtrl = initTypographyControls(() => loadedMd2);
  syncMd2ThemeAttr(target);
  document.addEventListener('themechange', () => syncMd2ThemeAttr(target));

  const manifestRes = await fetch('manifest.json');
  const manifest = await manifestRes.json();
  const entries = manifest.entries || [];
  const entryBySlug = new Map(entries.map((e) => [e.slug, e]));
  const domainMap = new Map((manifest.domains || []).map((d) => [d.id, d]));

  let entryIdx = -1;
  if (slug) {
    entryIdx = entries.findIndex((e) => e.slug === slug);
  } else if (rawFile) {
    entryIdx = entries.findIndex(
      (e) => e.contentFile === rawFile || e.contentFile.endsWith('/' + rawFile)
    );
  } else if (entries.length > 0) {
    entryIdx = 0;
  }

  if (entryIdx === -1) {
    // Allow viewing companion Markdown facet documents under articles/<slug>/.../*.md
    if (
      rawFile &&
      /^articles\/[a-z0-9-]+\/.+\.md$/i.test(rawFile) &&
      !rawFile.includes('..')
    ) {
      const parentSlug = rawFile.split('/')[1];
      const parentEntry = entryBySlug.get(parentSlug);
      const backLink = document.getElementById('back-link');
      if (backLink && parentEntry) {
        backLink.href = `viewer.html?essay=${encodeURIComponent(parentEntry.slug)}`;
        backLink.innerHTML = `<span class="reader-brand-glyph" aria-hidden="true">←</span><span>${esc(parentEntry.title)}</span>`;
      }
      const metaEl = document.getElementById('reader-meta');
      if (metaEl) metaEl.textContent = rawFile.split('/').slice(2).join('/');
      document.title = `${rawFile.split('/').pop()} — ${parentEntry?.title || 'Cognotik Essays'}`;
      const encoded = encodeURI(rawFile).replace(/#/g, '%23').replace(/\?/g, '%3F');
      const res = await fetch(encoded);
      if (!res.ok) {
        target.textContent = `Failed to load ${rawFile} (${res.status})`;
        return;
      }
      const md = await res.text();
      try {
        const { md2 } = await mountEssayMarkdown({
          targetEl: target,
          markdown: md,
          baseUrl: new URL(encoded, location.href).href,
          stripFirstH1: false,
          statusEl,
          tocListEl,
          tocContainerEl,
          onLoadedMd2: (m) => {
            loadedMd2 = m;
            typoCtrl.applyLoadedPreset(m);
          },
        });
        loadedMd2 = md2;
      } catch {
        target.innerHTML = `<pre style="white-space:pre-wrap;font-family:inherit;background:none;border:none;padding:0">${esc(md)}</pre>`;
      }
      return;
    }
    target.innerHTML = `<p>Essay not found. <a href="/">Return to the 3D Library</a> or <a href="/archive/">browse all essays</a>.</p>`;
    return;
  }

  const entry = entries[entryIdx];
  const domain = domainMap.get(entry.domain);
  const accent = domain?.accent || '#38bdf8';
  document.body.style.setProperty('--entry-accent', accent);

  document.title = `${entry.title} — Cognotik Essays`;
  const canonicalLink = document.createElement('link');
  canonicalLink.rel = 'canonical';
  canonicalLink.href = `https://essays.cognotik.com/${entry.dir}/`;
  document.head.appendChild(canonicalLink);

  const backLink = document.getElementById('back-link');
  if (backLink) backLink.href = `./?essay=${encodeURIComponent(entry.slug)}`;

  const metaEl = document.getElementById('reader-meta');
  if (metaEl) {
    metaEl.textContent = `${entry.reading_minutes || 10} min read · ${(entry.word_count || 0).toLocaleString()} words`;
  }

  const manifestLink = document.getElementById('manifest-link');
  if (manifestLink) {
    manifestLink.href = entry.manifest;
    manifestLink.hidden = false;
  }

  const staticLink = document.getElementById('static-edition-link');
  if (staticLink) {
    staticLink.href = `${entry.dir}/`;
    staticLink.hidden = false;
  }

  const downloadLink = document.getElementById('download-md-link');
  if (downloadLink && entry.format === 'markdown') {
    downloadLink.href = entry.contentFile;
    downloadLink.download = `${entry.slug}.md`;
    downloadLink.hidden = false;
  }

  // Header metadata
  const headerEl = document.getElementById('essay-header');
  if (headerEl) {
    const dateLabel = entry.date_updated || entry.date_created || '';
    const tags = [...new Set([...(entry.topics || []), ...(entry.tags || [])])].slice(0, 10);
    headerEl.innerHTML = `
      <div class="essay-eyebrow">
        <a class="domain-badge" href="/archive/#${esc(entry.domain)}">${esc(domain?.label || entry.domain)}</a>
        <span class="meta-chip">${entry.reading_minutes || 10} min read</span>
        <span class="meta-chip">${(entry.word_count || 0).toLocaleString()} words</span>
        ${entry.counts?.claims ? `<span class="meta-chip">${entry.counts.claims} tracked claims</span>` : ''}
        ${dateLabel ? `<time class="meta-chip" datetime="${esc(dateLabel)}">${esc(dateLabel)}</time>` : ''}
      </div>
      <div class="essay-title-row${entry.emblem ? ' has-emblem' : ''}">
        ${
          entry.emblem
            ? `<img class="essay-header-emblem" src="${esc(entry.emblem)}" alt="" width="76" height="76" decoding="async" />`
            : ''
        }
        <div class="essay-title-group">
          <h1 class="essay-title">${esc(entry.title)}</h1>
          ${entry.subtitle ? `<p class="essay-subtitle">${esc(entry.subtitle)}</p>` : ''}
        </div>
      </div>
      ${
        entry.abstract || entry.one_line_summary
          ? `<div class="essay-abstract-box"><span class="essay-abstract-label">Summary</span>${esc(entry.abstract || entry.one_line_summary)}</div>`
          : ''
      }
      ${tags.length ? `<div class="essay-tags">${tags.map((t) => `<span class="essay-tag">${esc(t)}</span>`).join('')}</div>` : ''}
    `;
    headerEl.hidden = false;
  }

  // Companion facets (Argument Analysis, Presentation, Video, Quiz, Multiperspective, Game Theory, Deep Research)
  const presBarLink = document.getElementById('presentation-bar-link');
  const companionSection = document.getElementById('companion-media');
  const companionEyebrow = document.getElementById('companion-eyebrow');
  const companionCopy = document.getElementById('companion-copy');
  const companionPresLink = document.getElementById('companion-presentation-link');
  const companionVideoToggle = document.getElementById('companion-video-toggle');
  const companionVideoWrap = document.getElementById('companion-video-wrap');
  const companionVideoPlayer = document.getElementById('companion-video-player');
  const companionActions = companionSection?.querySelector('.companion-actions');

  const facetTypes = Array.isArray(manifest?.facetTypes) ? manifest.facetTypes : [
    { id: 'argumentAnalysis', label: 'Argument Analysis', shortLabel: 'Claims', icon: '⚖' },
    { id: 'presentation', label: 'Interactive Presentation', shortLabel: 'Slides', icon: '◫' },
    { id: 'video', label: 'Narrated Video', shortLabel: 'Video', icon: '▶' },
    { id: 'quiz', label: 'Interactive Quiz', shortLabel: 'Quiz', icon: '✓' },
    { id: 'multiperspective', label: 'Multiperspective Analysis', shortLabel: 'Perspectives', icon: '◈' },
    { id: 'gameTheory', label: 'Game Theory Analysis', shortLabel: 'Game Theory', icon: '♟' },
    { id: 'deepResearch', label: 'Deep Research', shortLabel: 'Research', icon: '⌕' },
    { id: 'steelmanDebate', label: 'Steelman Debate', shortLabel: 'Debate', icon: '⚔' },
    { id: 'causalSystems', label: 'Causal Systems', shortLabel: 'Systems', icon: '⟲' },
    { id: 'intellectualLineage', label: 'Intellectual Lineage', shortLabel: 'Lineage', icon: '⌘' },
    { id: 'interactiveLab', label: 'Interactive Lab', shortLabel: 'Lab', icon: '⚗' },
    { id: 'conceptMap', label: 'Concept & Argument Map', shortLabel: 'Concept Map', icon: '⊞' },
    { id: 'richReport', label: 'Rich Markdown2 Report', shortLabel: 'Report', icon: '▤' },
  ];

  const facets = entry.facets || {};
  const extraFacets = facetTypes
    .filter((ft) => ft.id !== 'presentation' && ft.id !== 'video' && facets[ft.id])
    .map((ft) => ({ meta: ft, data: facets[ft.id] }));

  if (entry.presentation) {
    presBarLink.href = entry.presentation;
    presBarLink.hidden = false;
    companionPresLink.href = entry.presentation;
    companionPresLink.hidden = false;
  }
  if (entry.video) {
    companionVideoToggle.hidden = false;
    companionVideoPlayer.src = entry.video;
    companionVideoToggle.addEventListener('click', () => {
      const willShow = companionVideoWrap.hidden;
      companionVideoWrap.hidden = !willShow;
      companionVideoToggle.textContent = willShow ? '▾ Hide Video' : '▶ Watch Video';
      if (!willShow) companionVideoPlayer.pause();
    });
  }

  if (companionActions && extraFacets.length > 0) {
    for (const { meta, data } of extraFacets) {
      const a = document.createElement('a');
      a.className = 'companion-btn-secondary';
      a.href =
        data.format === 'markdown'
          ? `viewer.html?file=${encodeURIComponent(data.href)}`
          : data.href;
      let suffix = '';
      if (data.summary?.claims) suffix = ` (${data.summary.claims})`;
      else if (data.summary?.questions) suffix = ` (${data.summary.questions}q)`;
      else if (data.summary?.perspectives) suffix = ` (${data.summary.perspectives})`;
      else if (data.summary?.modules) suffix = ` (${data.summary.modules})`;
      else if (data.summary?.rounds) suffix = ` (${data.summary.rounds}r)`;
      else if (data.summary?.loops) suffix = ` (${data.summary.loops} loops)`;
      else if (data.summary?.precursors) suffix = ` (${data.summary.precursors})`;
      a.textContent = `${meta.icon} ${meta.label}${suffix} ↗`;
      companionActions.appendChild(a);
    }
  }

  const totalFacetCount =
    (entry.presentation ? 1 : 0) + (entry.video ? 1 : 0) + extraFacets.length;
  if (totalFacetCount > 0) {
    if (extraFacets.length > 0 && (entry.presentation || entry.video)) {
      companionEyebrow.textContent = 'Companion Analyses & Media';
      companionCopy.innerHTML =
        '<strong>Multiple companion facets available.</strong> Explore structured analyses, interactive tools, or media alongside this essay.';
    } else if (extraFacets.length > 0) {
      const names = extraFacets.map((f) => f.meta.label).join(' · ');
      companionEyebrow.textContent =
        extraFacets.length === 1 ? extraFacets[0].meta.label : 'Companion Analyses & Facets';
      companionCopy.innerHTML = `<strong>${esc(names)}.</strong> Open the interactive companion module for this essay.`;
    } else if (entry.presentation && entry.video) {
      companionEyebrow.textContent = 'Interactive Presentation & Narrated Video';
      companionCopy.innerHTML =
        '<strong>Slide deck &amp; video available.</strong> Explore the interactive presentation or watch the narrated video alongside this essay.';
    } else if (entry.presentation) {
      companionEyebrow.textContent = 'Interactive Presentation';
      companionCopy.innerHTML =
        '<strong>Companion slide deck available.</strong> View the structured visual presentation for this essay.';
    } else {
      companionEyebrow.textContent = 'Narrated Essay Video';
      companionCopy.innerHTML =
        '<strong>Video edition available.</strong> Watch the narrated video walkthrough of this essay.';
    }
    companionSection.hidden = false;
  }

  // Share button
  const shareBtn = document.getElementById('reader-share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const shareTarget = `https://essays.cognotik.com/${entry.dir}/`;
      try {
        if (navigator.share) {
          await navigator.share({ title: entry.title, text: entry.one_line_summary || '', url: shareTarget });
          return;
        }
      } catch {
        /* canceled */
      }
      try {
        await navigator.clipboard.writeText(shareTarget);
        const orig = shareBtn.textContent;
        shareBtn.textContent = 'Copied!';
        setTimeout(() => {
          shareBtn.textContent = orig;
        }, 1600);
      } catch {
        /* ignore */
      }
    });
  }

  // Related essays & reading order pager
  const relatedEl = document.getElementById('related-essays');
  const relatedList = (entry.related || []).map((s) => entryBySlug.get(s)).filter(Boolean);
  if (relatedEl && relatedList.length > 0) {
    relatedEl.innerHTML = `
      <h2>Cross-Referenced Essays</h2>
      <div class="related-grid">
        ${relatedList
          .map(
            (r) => `<a class="related-card" href="viewer.html?essay=${encodeURIComponent(r.slug)}">
            <span class="related-card-title">${esc(r.title)}</span>
            <span class="related-card-meta">${r.reading_minutes || 10} min read · ${(r.word_count || 0).toLocaleString()} words</span>
            <span class="related-card-summary">${esc((r.one_line_summary || r.abstract || '').slice(0, 130))}</span>
          </a>`
          )
          .join('')}
      </div>
    `;
    relatedEl.hidden = false;
  }

  const pagerEl = document.getElementById('reading-pager');
  const prevEntry = entryIdx > 0 ? entries[entryIdx - 1] : null;
  const nextEntry = entryIdx < entries.length - 1 ? entries[entryIdx + 1] : null;
  if (pagerEl && (prevEntry || nextEntry)) {
    pagerEl.innerHTML = `
      ${
        prevEntry
          ? `<a class="pager-link" href="viewer.html?essay=${encodeURIComponent(prevEntry.slug)}">
          <span class="pager-dir">← Previous Essay</span>
          <span class="pager-title">${esc(prevEntry.title)}</span>
        </a>`
          : '<span></span>'
      }
      ${
        nextEntry
          ? `<a class="pager-link pager-link-next" href="viewer.html?essay=${encodeURIComponent(nextEntry.slug)}">
          <span class="pager-dir">Next Essay →</span>
          <span class="pager-title">${esc(nextEntry.title)}</span>
        </a>`
          : ''
      }
    `;
    pagerEl.hidden = false;
  }

  // Keyboard navigation ([ / ])
  document.addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea, select')) return;
    if (e.key === '[' && prevEntry) {
      location.href = `viewer.html?essay=${encodeURIComponent(prevEntry.slug)}`;
    } else if (e.key === ']' && nextEntry) {
      location.href = `viewer.html?essay=${encodeURIComponent(nextEntry.slug)}`;
    }
  });

  // Load essay.json dossier in background
  const dossierEl = document.getElementById('essay-dossier');
  fetch(entry.manifest)
    .then((r) => (r.ok ? r.json() : null))
    .then((raw) => {
      if (!raw || !dossierEl) return;
      const cards = [];
      if (raw.central_question) {
        cards.push(`<div class="dossier-card"><h3>Central Question</h3><p>${esc(raw.central_question)}</p></div>`);
      }
      if (raw.thesis?.statement) {
        const st = raw.thesis.epistemic_status ? ` <span class="meta-chip">[${esc(raw.thesis.epistemic_status)}]</span>` : '';
        cards.push(`<div class="dossier-card"><h3>Thesis${st}</h3><p>${esc(raw.thesis.statement)}</p></div>`);
      }
      if (Array.isArray(raw.points) && raw.points.length) {
        cards.push(
          `<div class="dossier-card"><h3>Key Arguments (${raw.points.length})</h3><ul>${raw.points
            .slice(0, 8)
            .map((p) => `<li>${esc(p.statement || '')}</li>`)
            .join('')}</ul></div>`
        );
      }
      if (Array.isArray(raw.counterpoints) && raw.counterpoints.length) {
        cards.push(
          `<div class="dossier-card"><h3>Counterpoints &amp; Limits (${raw.counterpoints.length})</h3><ul>${raw.counterpoints
            .slice(0, 6)
            .map((c) => `<li>${esc(c.statement || c.objection || '')}</li>`)
            .join('')}</ul></div>`
        );
      }
      if (Array.isArray(raw.falsifiers) && raw.falsifiers.length) {
        cards.push(
          `<div class="dossier-card"><h3>What Would Falsify This (${raw.falsifiers.length})</h3><ul>${raw.falsifiers
            .slice(0, 6)
            .map((f) => `<li>${esc(typeof f === 'string' ? f : f.condition || f.statement || '')}</li>`)
            .join('')}</ul></div>`
        );
      }
      if (cards.length) {
        dossierEl.innerHTML = `<h2>Structured Essay Dossier</h2><div class="dossier-grid">${cards.join('')}</div>`;
        dossierEl.hidden = false;
      }
    })
    .catch(() => {});

  if (entry.format === 'html') {
    location.replace(entry.contentFile);
    return;
  }

  const encoded = encodeURI(entry.contentFile).replace(/#/g, '%23').replace(/\?/g, '%3F');
  const res = await fetch(encoded);
  if (!res.ok) {
    target.textContent = `Failed to load ${entry.contentFile} (${res.status})`;
    return;
  }
  const md = await res.text();

  try {
    const { md2 } = await mountEssayMarkdown({
      targetEl: target,
      markdown: md,
      baseUrl: new URL(encoded, location.href).href,
      stripFirstH1: true,
      statusEl,
      tocListEl,
      tocContainerEl,
      onLoadedMd2: (m) => {
        loadedMd2 = m;
        typoCtrl.applyLoadedPreset(m);
      },
    });
    loadedMd2 = md2;
  } catch {
    target.innerHTML = `<pre style="white-space:pre-wrap;font-family:inherit;background:none;border:none;padding:0">${esc(md)}</pre>`;
  }
}
