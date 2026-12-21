/* ============================================================
   js/essays-gateway.js
   Controller for the Cognotik Essays 3D Literary Library &
   Idea Constellation catalog gateway.
   ============================================================ */

import { EssaysLibrary3D } from './essays-3d.js';

const $ = (id) => document.getElementById(id);

function esc(str) {
  return String(str ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

let manifest = null;
let allEntries = [];
let domainMap = new Map();
let library3d = null;
let selectedEntry = null;
let catalogDomain = 'all';
let toastTimer = null;
let activeSearchQuery = '';
let activeSearchResults = [];
let activeResultIndex = -1;
let searchPanelDismissed = false;
const fullEssayCache = new Map();

function showToast(msg) {
  const toast = $('gateway-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2400);
}

async function shareUrl(title, text, url) {
  try {
    if (navigator.share) {
      await navigator.share({ title, text, url });
      return;
    }
  } catch {
    /* canceled or unsupported */
  }
  try {
    await navigator.clipboard.writeText(url);
    showToast('Link copied to clipboard');
  } catch {
    showToast(url);
  }
}

function updateUrlParam(key, val) {
  try {
    const url = new URL(window.location.href);
    if (val) url.searchParams.set(key, val);
    else url.searchParams.delete(key);
    window.history.replaceState({}, '', url.toString());
  } catch {
    /* ignore */
  }
}

function getFacetTypes() {
  return Array.isArray(manifest?.facetTypes)
    ? manifest.facetTypes
    : [
        { id: 'argumentAnalysis', label: 'Argument Analysis', shortLabel: 'Claims', icon: '⚖', description: 'Epistemic claim ledger, thesis decomposition, and limits' },
        { id: 'presentation', label: 'Interactive Presentation', shortLabel: 'Slides', icon: '◫', description: 'Structured visual slide deck with speaker notes' },
        { id: 'video', label: 'Narrated Video', shortLabel: 'Video', icon: '▶', description: 'Full-length narrated video walkthrough' },
        { id: 'quiz', label: 'Interactive Quiz', shortLabel: 'Quiz', icon: '✓', description: 'Graded comprehension quiz with explanations' },
        { id: 'multiperspective', label: 'Multiperspective Analysis', shortLabel: 'Perspectives', icon: '◈', description: 'Siloed multi-lens critique and synthesis' },
        { id: 'gameTheory', label: 'Game Theory Analysis', shortLabel: 'Game Theory', icon: '♟', description: 'Formal game model, equilibria, and mechanism design' },
        { id: 'deepResearch', label: 'Deep Research', shortLabel: 'Research', icon: '⌕', description: 'External fact-checking, citations, and evidence review' },
        { id: 'steelmanDebate', label: 'Steelman Debate', shortLabel: 'Debate', icon: '⚔', description: 'Multi-round Advocate vs. Adversary dialectic and crux map' },
        { id: 'causalSystems', label: 'Causal Systems', shortLabel: 'Systems', icon: '⟲', description: 'Stocks, flows, feedback loops, delays, and leverage points' },
        { id: 'intellectualLineage', label: 'Intellectual Lineage', shortLabel: 'Lineage', icon: '⌘', description: 'Chronological precursors, parallel traditions, and novelty map' },
        { id: 'interactiveLab', label: 'Interactive Lab', shortLabel: 'Lab', icon: '⚗', description: 'Playable micro-simulation of the essay mechanism' },
        { id: 'conceptMap', label: 'Concept & Argument Map', shortLabel: 'Concept Map', icon: '⊞', description: 'Rotatable multidimensional Rotor cube of concepts, roles, and tensions' },
        { id: 'richReport', label: 'Rich Markdown2 Report', shortLabel: 'Report', icon: '▤', description: 'Interactive Markdown2 report with diagrams, charts, calculators, and live tables' },
      ];
}

function getEntryFacets(entry) {
  const facets = entry?.facets || {};
  return getFacetTypes()
    .filter((ft) => Boolean(facets[ft.id]))
    .map((ft) => ({ id: ft.id, meta: ft, data: facets[ft.id] }));
}

function facetHref(data) {
  if (!data?.href) return '#';
  return data.format === 'markdown' ? `viewer.html?file=${encodeURIComponent(data.href)}` : data.href;
}

function renderFacetBadges(entry, { includeMedia = true, max = 4 } = {}) {
  return getEntryFacets(entry)
    .filter((f) => includeMedia || (f.id !== 'video' && f.id !== 'presentation'))
    .slice(0, max)
    .map(
      (f) =>
        `<span class="deck-tag deck-tag-media">${esc(f.meta.icon)} ${esc(f.meta.shortLabel)}</span>`
    )
    .join('');
}

/* ── Inspector Dock ── */
function renderInspector(entry) {
  selectedEntry = entry;
  const dock = $('essay-inspector');
  const hint = $('gesture-hint');
  if (!dock) return;

  if (!entry) {
    dock.hidden = true;
    if (hint) hint.style.opacity = '';
    updateUrlParam('essay', '');
    return;
  }

  updateUrlParam('essay', entry.slug);
  dock.hidden = false;
  if (hint) hint.style.opacity = '0';

  const dom = domainMap.get(entry.domain);
  const accent = dom?.accent || '#38bdf8';
  dock.style.setProperty('--entry-accent', accent);

  $('inspector-badge').textContent = dom?.shortLabel || entry.type || 'Essay';

  const emblemEl = $('inspector-emblem');
  if (emblemEl) {
    if (entry.emblem) {
      emblemEl.src = entry.emblem;
      emblemEl.alt = '';
      emblemEl.hidden = false;
    } else {
      emblemEl.removeAttribute('src');
      emblemEl.hidden = true;
    }
  }

  const tagsEl = $('inspector-tags');
  const facetPills = getEntryFacets(entry).map(
    (f) => `<span class="deck-tag deck-tag-media">${esc(f.meta.icon)} ${esc(f.meta.shortLabel)}</span>`
  );
  const metaPills = [
    `${entry.reading_minutes || 10} min read`,
    entry.word_count ? `${entry.word_count.toLocaleString()} words` : null,
    entry.counts?.claims ? `${entry.counts.claims} claims` : null,
    ...(entry.topics || []).slice(0, 2),
  ]
    .filter(Boolean)
    .map((t) => `<span class="deck-tag">${esc(t)}</span>`);
  tagsEl.innerHTML = [...facetPills, ...metaPills].join('');

  $('inspector-title').textContent = entry.title;
  const subEl = $('inspector-subtitle');
  if (entry.subtitle) {
    subEl.textContent = entry.subtitle;
    subEl.hidden = false;
  } else {
    subEl.hidden = true;
  }

  $('inspector-pitch').textContent = entry.one_line_summary || entry.abstract || '';

  const launch = $('inspector-launch');
  launch.href = entry.href;

  const videoBtn = $('inspector-video');
  if (videoBtn) {
    videoBtn.hidden = !entry.video;
  }

  const presLink = $('inspector-presentation');
  if (presLink) {
    if (entry.presentation) {
      presLink.href = entry.presentation;
      presLink.hidden = false;
    } else {
      presLink.hidden = true;
    }
  }
}

/* ── Search Matching, Ranking & Highlighting ── */
function tokenizeQuery(rawQuery) {
  return String(rawQuery || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightText(text, tokens) {
  const safe = esc(text);
  if (!tokens || !tokens.length) return safe;
  const usable = tokens.filter((t) => t.length >= 2 || tokens.length === 1);
  if (!usable.length) return safe;
  const pattern = usable
    .slice()
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join('|');
  try {
    const re = new RegExp(`(${pattern})`, 'gi');
    return safe.replace(re, '<mark class="search-hl">$1</mark>');
  } catch {
    return safe;
  }
}

function scoreEssayMatch(entry, rawQuery) {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return { entry, score: 0, matchedFields: new Set() };
  const tokens = tokenizeQuery(q);
  if (!tokens.length) return { entry, score: 0, matchedFields: new Set() };

  const slugRaw = `${entry.slug || ''} ${entry.id || ''} ${entry.dir || ''} ${entry.href || ''} ${entry.contentFile || ''}`.toLowerCase();
  const slugWords = slugRaw.replace(/[-_/?=&.]+/g, ' ');
  const title = (entry.title || '').toLowerCase();
  const subtitle = (entry.subtitle || '').toLowerCase();
  const summary = (entry.one_line_summary || '').toLowerCase();
  const abstract = (entry.abstract || '').toLowerCase();
  const question = (entry.central_question || '').toLowerCase();
  const thesis = (entry.thesis?.statement || '').toLowerCase();
  const dom = domainMap.get(entry.domain);
  const meta = `${(entry.topics || []).join(' ')} ${(entry.tags || []).join(' ')} ${dom?.label || ''} ${dom?.shortLabel || ''} ${entry.domain || ''}`.toLowerCase();

  let score = 0;
  const matchedFields = new Set();

  for (const t of tokens) {
    let tokenHit = false;
    if (slugRaw.includes(t) || slugWords.includes(t)) {
      score += 42;
      matchedFields.add('slug');
      tokenHit = true;
    }
    if (title.includes(t)) {
      score += 40;
      matchedFields.add('title');
      tokenHit = true;
    }
    if (subtitle.includes(t)) {
      score += 22;
      matchedFields.add('subtitle');
      tokenHit = true;
    }
    if (summary.includes(t)) {
      score += 20;
      matchedFields.add('description');
      tokenHit = true;
    }
    if (abstract.includes(t) || question.includes(t) || thesis.includes(t)) {
      score += 14;
      matchedFields.add('description');
      tokenHit = true;
    }
    if (meta.includes(t)) {
      score += 8;
      matchedFields.add('tags');
      tokenHit = true;
    }
    if (!tokenHit) return null;
  }

  // Exact / phrase boosts
  if (entry.slug?.toLowerCase() === q || title === q) score += 200;
  else if (slugRaw.includes(q) || slugWords.includes(q)) score += 90;
  if (title.includes(q)) score += 85;
  if (subtitle.includes(q)) score += 45;
  if (summary.includes(q)) score += 40;
  if (abstract.includes(q) || question.includes(q) || thesis.includes(q)) score += 25;

  return { entry, score, matchedFields };
}

function searchEssays(entries, rawQuery) {
  const results = [];
  for (let i = 0; i < entries.length; i++) {
    const match = scoreEssayMatch(entries[i], rawQuery);
    if (match) results.push({ ...match, originalIndex: i });
  }
  results.sort((a, b) => b.score - a.score || a.originalIndex - b.originalIndex);
  return results;
}

function pickDescriptionSnippet(entry, tokens) {
  const primary = entry.one_line_summary || entry.subtitle || entry.abstract || '';
  if (!tokens.length) return primary;
  const lowerPrimary = primary.toLowerCase();
  if (tokens.some((t) => lowerPrimary.includes(t))) return primary;

  const secondarySources = [entry.subtitle, entry.abstract, entry.central_question, entry.thesis?.statement].filter(Boolean);
  for (const src of secondarySources) {
    const lower = src.toLowerCase();
    const hitToken = tokens.find((t) => lower.includes(t));
    if (hitToken) {
      const idx = lower.indexOf(hitToken);
      if (src.length <= 180) return src;
      const start = Math.max(0, idx - 55);
      const end = Math.min(src.length, idx + 125);
      return `${start > 0 ? '…' : ''}${src.slice(start, end).trim()}${end < src.length ? '…' : ''}`;
    }
  }
  return primary;
}

/* ── Live Search & Results Panel ── */
function setActiveResultIndex(nextIdx) {
  if (!activeSearchResults.length) {
    activeResultIndex = -1;
    library3d?.setExternalHover(null);
    return;
  }
  activeResultIndex = ((nextIdx % activeSearchResults.length) + activeSearchResults.length) % activeSearchResults.length;
  const listEl = $('search-results-list');
  if (!listEl) return;
  const cards = listEl.querySelectorAll('.search-result-card');
  cards.forEach((card, idx) => {
    const active = idx === activeResultIndex;
    card.classList.toggle('is-active', active);
    card.setAttribute('aria-selected', String(active));
    if (active) card.scrollIntoView({ block: 'nearest' });
  });
  const activeEntry = activeSearchResults[activeResultIndex]?.entry;
  library3d?.setExternalHover(activeEntry?.id || null);
}

function renderSearchResults() {
  const panel = $('search-results-panel');
  const listEl = $('search-results-list');
  const summaryEl = $('search-results-summary');
  const countBtn = $('library-search-count');
  if (!panel || !listEl) return;

  const q = activeSearchQuery;
  if (!q) {
    panel.hidden = true;
    if (countBtn) countBtn.hidden = true;
    library3d?.setExternalHover(null);
    return;
  }

  const total = allEntries.length;
  const count = activeSearchResults.length;
  if (countBtn) {
    countBtn.hidden = false;
    countBtn.textContent = `${count}/${total}`;
    countBtn.classList.toggle('is-empty', count === 0);
  }

  if (summaryEl) {
    summaryEl.textContent =
      count === 0
        ? `No matches for “${q}”`
        : `${count} ${count === 1 ? 'essay' : 'essays'} matching “${q}”`;
  }

  panel.hidden = searchPanelDismissed;
  if (searchPanelDismissed) {
    library3d?.setExternalHover(null);
    return;
  }

  const tokens = tokenizeQuery(q);

  if (count === 0) {
    listEl.innerHTML = `
      <div class="search-result-empty">
        <div>No essays matched <strong>“${esc(q)}”</strong> across titles, URL slugs, descriptions, or tags.</div>
        <button type="button" class="deck-btn" id="search-empty-clear">Clear search</button>
      </div>`;
    return;
  }

  listEl.innerHTML = activeSearchResults
    .map(({ entry: e }, idx) => {
      const dom = domainMap.get(e.domain);
      const accent = dom?.accent || '#38bdf8';
      const slugDisplay = e.dir || e.slug;
      const snippet = pickDescriptionSnippet(e, tokens);
      const isActive = idx === activeResultIndex;
      return `
        <div
          class="search-result-card${isActive ? ' is-active' : ''}"
          role="option"
          aria-selected="${isActive ? 'true' : 'false'}"
          data-search-slug="${esc(e.slug)}"
          data-search-index="${idx}"
          style="--entry-accent:${esc(accent)}"
        >
          <div class="search-result-top">
            <div class="search-result-badges">
              <span class="deck-badge">${esc(dom?.shortLabel || e.type)}</span>
              ${renderFacetBadges(e, { max: 3 })}
            </div>
            <span class="deck-tag">${esc(e.reading_minutes || 10)} min</span>
          </div>
          <h3 class="search-result-title">${highlightText(e.title, tokens)}</h3>
          <div class="search-result-slug">${highlightText(slugDisplay, tokens)}</div>
          ${snippet ? `<p class="search-result-desc">${highlightText(snippet, tokens)}</p>` : ''}
          <div class="search-result-actions">
            <a class="btn-launch-hero btn-sm" href="${esc(e.href)}">Read ↗</a>
            <button type="button" class="deck-btn" data-search-focus="${esc(e.slug)}">Focus 3D</button>
            <button type="button" class="deck-btn" data-search-dossier="${esc(e.slug)}">Dossier</button>
          </div>
        </div>`;
    })
    .join('');
}

function applyLibrarySearch(rawQuery) {
  const q = rawQuery.trim();
  activeSearchQuery = q;
  activeResultIndex = -1;
  searchPanelDismissed = false;

  const clearBtn = $('library-search-clear');
  if (clearBtn) clearBtn.hidden = !q;
  updateUrlParam('q', q);

  if (!q) {
    activeSearchResults = [];
    library3d?.setSearchFilter(null);
    library3d?.setExternalHover(null);
    renderSearchResults();
    document.querySelectorAll('.fallback-essay-card').forEach((el) => {
      el.hidden = false;
    });
    return;
  }

  activeSearchResults = searchEssays(allEntries, q);
  const orderedIds = activeSearchResults.map((r) => r.entry.id);
  const matchedSet = new Set(orderedIds);

  if (selectedEntry && !matchedSet.has(selectedEntry.id)) {
    renderInspector(null);
  }

  library3d?.setSearchFilter(orderedIds);
  renderSearchResults();

  document.querySelectorAll('.fallback-essay-card').forEach((el) => {
    el.hidden = !matchedSet.has(el.dataset.slug);
  });
}

/* ── Flat Catalog Drawer ── */
function openCatalog() {
  const drawer = $('catalog-drawer');
  if (!drawer) return;
  drawer.hidden = false;
  renderCatalogFilters();
  renderCatalogGrid();
  $('catalog-search')?.focus();
}

function closeCatalog() {
  const drawer = $('catalog-drawer');
  if (drawer) drawer.hidden = true;
}

function renderCatalogFilters() {
  const wrap = $('catalog-filters');
  if (!wrap) return;
  const facetChips = getFacetTypes()
    .map((ft) => ({
      id: `has-facet:${ft.id}`,
      label: `${ft.icon} ${ft.shortLabel} (${allEntries.filter((e) => Boolean(e.facets?.[ft.id])).length})`,
      count: allEntries.filter((e) => Boolean(e.facets?.[ft.id])).length,
    }))
    .filter((c) => c.count > 0);
  const chips = [
    { id: 'all', label: `All (${allEntries.length})` },
    ...(manifest.domains || []).map((d) => ({
      id: d.id,
      label: `${d.shortLabel} (${allEntries.filter((e) => e.domain === d.id).length})`,
    })),
    ...facetChips,
  ];

  wrap.innerHTML = chips
    .map(
      (c) =>
        `<button type="button" class="filter-chip${catalogDomain === c.id ? ' is-active' : ''}" data-domain="${esc(c.id)}">${esc(c.label)}</button>`
    )
    .join('');
}

function renderCatalogGrid() {
  const grid = $('catalog-grid');
  const countEl = $('catalog-count');
  if (!grid) return;

  const q = ($('catalog-search')?.value || '').trim();
  const tokens = tokenizeQuery(q);
  const sort = $('catalog-sort')?.value || 'curated';

  let domainFiltered = allEntries.filter((e) => {
    if (catalogDomain.startsWith('has-facet:')) {
      const fid = catalogDomain.slice('has-facet:'.length);
      if (!e.facets?.[fid]) return false;
    } else if (catalogDomain === 'has-video') {
      if (!e.video) return false;
    } else if (catalogDomain === 'has-presentation') {
      if (!e.presentation) return false;
    } else if (catalogDomain !== 'all' && e.domain !== catalogDomain) {
      return false;
    }
    return true;
  });

  let list = q ? searchEssays(domainFiltered, q).map((r) => r.entry) : domainFiltered;

  if (sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  else if (sort === 'za') list = [...list].sort((a, b) => b.title.localeCompare(a.title));
  else if (sort === 'longest') list = [...list].sort((a, b) => (b.word_count || 0) - (a.word_count || 0));
  else if (sort === 'shortest') list = [...list].sort((a, b) => (a.word_count || 0) - (b.word_count || 0));
  else if (sort === 'claims')
    list = [...list].sort((a, b) => (b.counts?.claims || 0) - (a.counts?.claims || 0));

  if (countEl) {
    const words = list.reduce((s, e) => s + (e.word_count || 0), 0);
    countEl.textContent = `${list.length} of ${allEntries.length} essays · ${words.toLocaleString()} words`;
  }

  grid.innerHTML = list
    .map((e) => {
      const dom = domainMap.get(e.domain);
      const entryFacets = getEntryFacets(e);
      const nonMediaFacets = entryFacets.filter((f) => f.id !== 'video' && f.id !== 'presentation');
      return `
        <article class="catalog-card${e.video || e.presentation ? ' has-companion-media' : ''}">
          <div class="catalog-card-top">
            <div class="catalog-card-badges">
              <span class="deck-badge" style="--entry-accent:${esc(dom?.accent || '#38bdf8')}">${esc(dom?.shortLabel || e.type)}</span>
              ${renderFacetBadges(e, { max: 3 })}
            </div>
            <span class="deck-tag">${esc(e.reading_minutes || 10)} min · ${esc((e.word_count || 0).toLocaleString())}w</span>
          </div>
          ${
            e.video
              ? `<button type="button" class="catalog-video-preview" data-video="${esc(e.slug)}" aria-label="Watch video for ${esc(e.title)}">
                  <video src="${esc(e.video)}" muted playsinline preload="metadata"></video>
                  <span class="catalog-video-overlay">
                    <span class="catalog-video-play" aria-hidden="true">▶</span>
                    <span>Watch Essay Video</span>
                  </span>
                </button>`
              : ''
          }
          <div class="catalog-card-head${e.emblem ? ' has-emblem' : ''}">
            ${
              e.emblem
                ? `<img class="catalog-card-emblem" src="${esc(e.emblem)}" alt="" width="54" height="54" loading="lazy" decoding="async" />`
                : ''
            }
            <div class="catalog-card-head-text">
              <h3 class="catalog-card-title">${q ? highlightText(e.title, tokens) : esc(e.title)}</h3>
              <div class="catalog-card-slug">${q ? highlightText(e.dir || e.slug, tokens) : esc(e.dir || e.slug)}</div>
            </div>
          </div>
          <p class="catalog-card-summary">${q ? highlightText(pickDescriptionSnippet(e, tokens), tokens) : esc(e.one_line_summary || e.abstract || '')}</p>
          <div class="catalog-card-meta">
            ${(e.topics || [])
              .slice(0, 3)
              .map((t) => `<span>#${esc(t)}</span>`)
              .join('')}
          </div>
          <div class="catalog-card-actions">
            <a class="btn-launch-hero btn-sm" href="${esc(e.href)}">Read ↗</a>
            ${
              e.presentation
                ? `<a class="btn-media-cta btn-presentation-cta btn-sm" href="${esc(e.presentation)}">◫ Presentation ↗</a>`
                : ''
            }
            ${
              e.video
                ? `<button type="button" class="btn-media-cta btn-video-cta btn-sm" data-video="${esc(e.slug)}">▶ Video</button>`
                : ''
            }
            ${nonMediaFacets
              .slice(0, 2)
              .map(
                (f) =>
                  `<a class="deck-btn" href="${esc(facetHref(f.data))}">${esc(f.meta.icon)} ${esc(f.meta.shortLabel)} ↗</a>`
              )
              .join('')}
            <button type="button" class="deck-btn" data-dossier="${esc(e.slug)}">Dossier</button>
            <button type="button" class="deck-btn" data-locate="${esc(e.slug)}">3D</button>
          </div>
        </article>`;
    })
    .join('');
}

/* ── Rich Essay Dossier Modal (reads full essay.json) ── */
async function loadFullEssay(entry) {
  if (fullEssayCache.has(entry.slug)) return fullEssayCache.get(entry.slug);
  const res = await fetch(entry.manifest);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  fullEssayCache.set(entry.slug, data);
  return data;
}

async function openDossier(entry) {
  if (!entry) return;
  const modal = $('dossier-modal');
  if (!modal) return;
  modal.hidden = false;

  $('dossier-title').textContent = entry.title;
  const dossierEmblemEl = $('dossier-emblem');
  if (dossierEmblemEl) {
    if (entry.emblem) {
      dossierEmblemEl.src = entry.emblem;
      dossierEmblemEl.alt = '';
      dossierEmblemEl.hidden = false;
    } else {
      dossierEmblemEl.removeAttribute('src');
      dossierEmblemEl.hidden = true;
    }
  }
  $('dossier-sub').textContent =
    entry.subtitle ||
    `${domainMap.get(entry.domain)?.label || entry.type} · ${entry.reading_minutes} min read · ${(entry.word_count || 0).toLocaleString()} words`;
  $('dossier-launch').href = entry.href;
  $('dossier-json').href = entry.manifest;

  const dossierVideoBtn = $('dossier-video');
  if (dossierVideoBtn) {
    dossierVideoBtn.hidden = !entry.video;
    dossierVideoBtn.onclick = entry.video
      ? () => {
          closeDossier();
          openVideoModal(entry);
        }
      : null;
  }

  const dossierPresLink = $('dossier-presentation');
  if (dossierPresLink) {
    if (entry.presentation) {
      dossierPresLink.href = entry.presentation;
      dossierPresLink.hidden = false;
    } else {
      dossierPresLink.hidden = true;
    }
  }

  const body = $('dossier-body');
  const tabsEl = $('dossier-tabs');
  body.innerHTML = '<p>Loading structured dossier from <code>essay.json</code>…</p>';
  tabsEl.innerHTML = '';

  let full;
  try {
    full = await loadFullEssay(entry);
  } catch (err) {
    body.innerHTML = `<p>Could not load full manifest (${esc(err.message)}).</p>`;
    return;
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'arguments', label: `Arguments (${(full.points || []).length})` },
    { id: 'outline', label: `Outline (${(full.sections || []).length})` },
    { id: 'claims', label: `Claims Ledger (${(full.claims || []).length})` },
    { id: 'connections', label: `Connections (${(entry.related || []).length})` },
  ];

  let activeTab = 'overview';

  function renderTab() {
    tabsEl.innerHTML = tabs
      .map(
        (t) =>
          `<button type="button" class="dossier-tab${activeTab === t.id ? ' is-active' : ''}" data-tab="${t.id}">${esc(t.label)}</button>`
      )
      .join('');

    if (activeTab === 'overview') {
      const otherFacets = getEntryFacets(entry).filter(
        (f) => f.id !== 'video' && f.id !== 'presentation'
      );
      body.innerHTML = `
        ${
          entry.video
            ? `<div class="dossier-video-wrap">
                <div class="dossier-callout-label">Narrated Essay Video</div>
                <video class="dossier-video-player" controls playsinline preload="metadata" src="${esc(entry.video)}"></video>
              </div>`
            : ''
        }
        ${
          entry.presentation
            ? `<div class="dossier-presentation-callout">
                <div>
                  <div class="dossier-callout-label">Interactive Presentation</div>
                  <div>Explore the companion slide deck with speaker notes and structured visuals.</div>
                </div>
                <a class="btn-media-cta btn-presentation-cta" href="${esc(entry.presentation)}">◫ Open Presentation ↗</a>
              </div>`
            : ''
        }
        ${
          otherFacets.length
            ? `<div class="dossier-callout">
                <div class="dossier-callout-label">Companion Analyses &amp; Facets</div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">
                  ${otherFacets
                    .map((f) => {
                      let stat = '';
                      if (f.data.summary?.claims) stat = ` (${f.data.summary.claims} claims)`;
                      else if (f.data.summary?.questions) stat = ` (${f.data.summary.questions}q)`;
                      else if (f.data.summary?.perspectives) stat = ` (${f.data.summary.perspectives})`;
                      else if (f.data.summary?.modules) stat = ` (${f.data.summary.modules})`;
                      else if (f.data.summary?.rounds) stat = ` (${f.data.summary.rounds} rounds)`;
                      else if (f.data.summary?.loops) stat = ` (${f.data.summary.loops} loops)`;
                      else if (f.data.summary?.precursors) stat = ` (${f.data.summary.precursors})`;
                      return `<a class="deck-btn" href="${esc(facetHref(f.data))}">${esc(f.meta.icon)} ${esc(f.meta.label)}${esc(stat)} ↗</a>`;
                    })
                    .join('')}
                </div>
              </div>`
            : ''
        }
        ${
          full.central_question
            ? `<div class="dossier-callout"><div class="dossier-callout-label">Central Question</div><div>${esc(full.central_question)}</div></div>`
            : ''
        }
        ${
          full.thesis?.statement
            ? `<div class="dossier-callout"><div class="dossier-callout-label">Thesis (${esc(full.thesis.epistemic_status || 'argument')})</div><div>${esc(full.thesis.statement)}</div></div>`
            : ''
        }
        <p>${esc(full.abstract || full.one_line_summary || '')}</p>
        <div class="inspector-meta" style="margin-top:16px">
          ${(full.topics || []).map((t) => `<span class="deck-tag">#${esc(t)}</span>`).join('')}
          ${(full.tags || []).slice(0, 8).map((t) => `<span class="deck-tag">${esc(t)}</span>`).join('')}
        </div>`;
    } else if (activeTab === 'arguments') {
      const pts = full.points || [];
      const kps = full.counterpoints || [];
      const fals = full.falsifiers || [];
      if (!pts.length && !kps.length) {
        body.innerHTML =
          '<p>This piece is non-argumentative (narrative fiction or reflective prose) and has no formal argument points.</p>';
        return;
      }
      body.innerHTML = `
        <div class="dossier-list">
          ${pts
            .map(
              (p) => `
            <div class="dossier-item">
              <div class="dossier-item-head">
                <span>${esc(p.id)} · ${esc(p.role || 'point')}</span>
                <span class="status-pill">${esc(p.epistemic_status || '')}</span>
              </div>
              <div>${esc(p.statement)}</div>
              ${p.source_quote ? `<blockquote class="dossier-quote">“${esc(p.source_quote)}”</blockquote>` : ''}
            </div>`
            )
            .join('')}
          ${
            kps.length
              ? `<h3 style="margin:14px 0 4px">Counterpoints &amp; Limits</h3>` +
                kps
                  .map(
                    (k) => `
                  <div class="dossier-item">
                    <div class="dossier-item-head">
                      <span>${esc(k.id)} · ${esc(k.kind || 'counterpoint')}</span>
                      <span class="status-pill">${esc(k.resolution || '')}</span>
                    </div>
                    <div>${esc(k.statement)}</div>
                    ${k.author_response ? `<div style="margin-top:6px;color:var(--color-text-muted);font-size:0.84rem"><strong>Response:</strong> ${esc(k.author_response)}</div>` : ''}
                  </div>`
                  )
                  .join('')
              : ''
          }
          ${
            fals.length
              ? `<h3 style="margin:14px 0 4px">Falsifiers</h3>` +
                fals
                  .map(
                    (f) => `
                  <div class="dossier-item">
                    <div class="dossier-item-head"><span>${esc(f.id || 'Falsifier')}</span></div>
                    <div>${esc(f.observation || f.condition || f.statement || JSON.stringify(f))}</div>
                  </div>`
                  )
                  .join('')
              : ''
          }
        </div>`;
    } else if (activeTab === 'outline') {
      const secs = full.sections || [];
      body.innerHTML = secs.length
        ? `<div class="dossier-list">${secs
            .map(
              (s) => `
            <div class="dossier-item">
              <div class="dossier-item-head"><span>${esc(s.index)}. ${esc(s.heading)}</span></div>
              <div style="color:var(--color-text-muted)">${esc(s.summary || '')}</div>
            </div>`
            )
            .join('')}</div>`
        : '<p>No section outline recorded.</p>';
    } else if (activeTab === 'claims') {
      const claims = full.claims || [];
      body.innerHTML = claims.length
        ? `<div class="dossier-list">${claims
            .map(
              (c) => `
            <div class="dossier-item">
              <div class="dossier-item-head">
                <span>${esc(c.id)}</span>
                <span class="status-pill">${esc(c.status || 'claim')}</span>
              </div>
              <div>${esc(c.claim)}</div>
              ${c.check ? `<div style="margin-top:6px;font-size:0.8rem;color:var(--color-text-muted)"><strong>Check:</strong> ${esc(c.check)}</div>` : ''}
            </div>`
            )
            .join('')}</div>`
        : '<p>No epistemic claims ledger recorded for this work.</p>';
    } else if (activeTab === 'connections') {
      const relEntries = (entry.related || [])
        .map((slug) => allEntries.find((e) => e.slug === slug))
        .filter(Boolean);
      const missing = full.cross_references?.mentions_missing_works || [];
      body.innerHTML = `
        <h3 style="margin-top:0">Linked Essays in Collection</h3>
        ${
          relEntries.length
            ? `<div class="dossier-links-grid">${relEntries
                .map(
                  (r) =>
                    `<button type="button" class="deck-btn" data-jump="${esc(r.slug)}">${esc(r.title)} →</button>`
                )
                .join('')}</div>`
            : '<p style="color:var(--color-text-muted)">No direct cross-references resolved inside the catalog yet.</p>'
        }
        ${
          missing.length
            ? `<h3 style="margin-top:18px">Referenced Companion Works Not Yet Ingested</h3><ul>${missing
                .map((m) => `<li>${esc(typeof m === 'string' ? m : m.title || JSON.stringify(m))}</li>`)
                .join('')}</ul>`
            : ''
        }`;
    }
  }

  tabsEl.onclick = (ev) => {
    const btn = ev.target.closest('[data-tab]');
    if (!btn) return;
    activeTab = btn.dataset.tab;
    renderTab();
  };

  body.onclick = (ev) => {
    const jump = ev.target.closest('[data-jump]');
    if (!jump) return;
    const target = allEntries.find((e) => e.slug === jump.dataset.jump);
    if (target) {
      closeDossier();
      selectEntry(target);
    }
  };

  renderTab();
}

function closeDossier() {
  const modal = $('dossier-modal');
  if (modal) modal.hidden = true;
}

/* ── Essay Video Modal ── */
function openVideoModal(entry) {
  if (!entry?.video) return;
  const modal = $('video-modal');
  const player = $('video-player');
  if (!modal || !player) return;

  $('video-modal-title').textContent = entry.title;
  $('video-modal-sub').textContent =
    entry.subtitle ||
    `${domainMap.get(entry.domain)?.label || entry.type} · ${entry.reading_minutes || 10} min read`;
  $('video-modal-read').href = entry.href;
  $('video-modal-raw').href = entry.video;

  const presLink = $('video-modal-presentation');
  if (presLink) {
    if (entry.presentation) {
      presLink.href = entry.presentation;
      presLink.hidden = false;
    } else {
      presLink.hidden = true;
    }
  }

  if (player.getAttribute('src') !== entry.video) {
    player.setAttribute('src', entry.video);
    player.load();
  }
  modal.hidden = false;
  player.play().catch(() => {
    /* autoplay with sound may be blocked; user can click play */
  });
}

function closeVideoModal() {
  const modal = $('video-modal');
  const player = $('video-player');
  if (player) {
    player.pause();
  }
  if (modal) modal.hidden = true;
}

/* ── Selection & Stepping ── */
function selectEntry(entry) {
  if (!entry) {
    renderInspector(null);
    library3d?.fitView();
    return;
  }
  renderInspector(entry);
  library3d?.focusEntry(entry.id);
}

function stepEntry(delta) {
  const pool =
    activeSearchQuery && activeSearchResults.length > 0
      ? activeSearchResults.map((r) => r.entry)
      : allEntries;
  if (!pool.length) return;
  const idx = selectedEntry ? pool.findIndex((e) => e.id === selectedEntry.id) : -1;
  const nextIdx =
    idx === -1
      ? delta > 0
        ? 0
        : pool.length - 1
      : (idx + delta + pool.length) % pool.length;
  selectEntry(pool[nextIdx]);
}

/* ── Popouts ── */
function setupPopouts() {
  const pairs = [
    ['settings-toggle', 'settings-menu'],
    ['about-toggle', 'about-menu'],
  ];
  const closeAll = () => {
    for (const [btnId, panelId] of pairs) {
      const p = $(panelId);
      if (p) p.hidden = true;
      $(btnId)?.setAttribute('aria-expanded', 'false');
    }
  };
  for (const [btnId, panelId] of pairs) {
    const btn = $(btnId);
    const panel = $(panelId);
    if (!btn || !panel) continue;
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const willOpen = panel.hidden;
      closeAll();
      panel.hidden = !willOpen;
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  }
  document.addEventListener('click', (ev) => {
    if (ev.target.closest('.nav-popout')) return;
    closeAll();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      closeAll();
      return;
    }
    if (ev.key === 't' && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
      if (document.body.classList.contains('modal-open')) return;
      ev.preventDefault();
      $('settings-toggle')?.click();
    }
  });
}

/* ── Fallback 2D Grid when WebGL fails ── */
function renderFallbackGrid() {
  const stage = $('library-stage');
  if (!stage) return;
  const wrap = document.createElement('div');
  wrap.className = 'fallback-library';
  wrap.innerHTML = allEntries
    .map(
      (e) => `
      <button type="button" class="fallback-essay-card" data-slug="${esc(e.slug)}">
        <div class="catalog-card-badges">
          <span class="deck-badge">${esc(domainMap.get(e.domain)?.shortLabel || e.type)}</span>
          ${e.video ? `<span class="deck-tag deck-tag-media">▶ Video</span>` : ''}
          ${e.presentation ? `<span class="deck-tag deck-tag-media">◫ Slides</span>` : ''}
        </div>
        <strong style="font-family:var(--font-serif);font-size:1.05rem">${esc(e.title)}</strong>
        <span style="font-size:0.82rem;color:var(--color-text-muted)">${esc(e.one_line_summary || '')}</span>
      </button>`
    )
    .join('');
  wrap.addEventListener('click', (ev) => {
    const card = ev.target.closest('[data-slug]');
    if (!card) return;
    const entry = allEntries.find((e) => e.slug === card.dataset.slug);
    if (entry) renderInspector(entry);
  });
  stage.appendChild(wrap);
}

/* ── Boot ── */
async function init() {
  setupPopouts();

  const res = await fetch('manifest.json');
  manifest = await res.json();
  allEntries = manifest.entries || [];
  domainMap = new Map((manifest.domains || []).map((d) => [d.id, d]));

  const statsEl = $('about-stats');
  if (statsEl && manifest.stats) {
    const parts = [
      `${manifest.stats.essay_count} essays`,
      `${manifest.stats.total_words.toLocaleString()} words`,
      `${manifest.stats.total_claims} tracked claims`,
    ];
    if (manifest.stats.presentation_count) {
      parts.push(
        `${manifest.stats.presentation_count} presentation${manifest.stats.presentation_count === 1 ? '' : 's'}`
      );
    }
    if (manifest.stats.video_count) {
      parts.push(
        `${manifest.stats.video_count} video${manifest.stats.video_count === 1 ? '' : 's'}`
      );
    }
    statsEl.textContent = parts.join(' · ');
  }

  const canvas = $('library-canvas');
  const callout = $('hover-callout');
  const calloutTitle = $('hover-callout-title');
  const calloutTag = $('hover-callout-tag');
  const wingNav = $('wing-nav');

  function updateWingNavState(activeWingId) {
    if (!wingNav) return;
    wingNav.querySelectorAll('.wing-pill').forEach((btn) => {
      const id = btn.dataset.wing || '';
      const active = activeWingId ? id === activeWingId : id === '';
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function renderWingNav(wings) {
    if (!wingNav || !wings?.length) return;
    const total = allEntries.length;
    wingNav.innerHTML = [
      `<button type="button" class="wing-pill is-active" data-wing="" aria-pressed="true"><span>All Wings</span><span class="wing-count">${total}</span></button>`,
      ...wings.map(
        (w) =>
          `<button type="button" class="wing-pill" data-wing="${esc(w.id)}" aria-pressed="false" style="--wing-accent:${esc(w.accent)}"><span class="wing-dot" aria-hidden="true"></span><span>${esc(w.shortLabel || w.label)}</span><span class="wing-count">${w.count}</span></button>`
      ),
    ].join('');
    wingNav.hidden = false;
  }

  try {
    library3d = new EssaysLibrary3D(canvas, manifest, {
      onHover(entry, x, y) {
        if (!callout) return;
        if (!entry) {
          callout.hidden = true;
          return;
        }
        calloutTitle.textContent = entry.title;
        const calloutBadges = [`${entry.reading_minutes || 10} min`];
        if (entry.video) calloutBadges.push('▶ Video');
        if (entry.presentation) calloutBadges.push('◫ Slides');
        calloutTag.textContent = calloutBadges.join(' · ');
        callout.style.left = `${Math.min(window.innerWidth - 220, x)}px`;
        callout.style.top = `${Math.max(76, y)}px`;
        callout.hidden = false;
      },
      onSelect(entry, alreadySelected) {
        if (entry && alreadySelected) {
          window.location.href = entry.href;
          return;
        }
        selectEntry(entry);
      },
      onWingChange(wingId) {
        updateWingNavState(wingId);
      },
    });
    renderWingNav(library3d.getWings());
  } catch (err) {
    console.warn('WebGL unavailable, falling back to 2D library grid:', err);
    renderFallbackGrid();
  }

  wingNav?.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-wing]');
    if (!btn) return;
    const wingId = btn.dataset.wing || null;
    if (selectedEntry) renderInspector(null);
    library3d?.focusWing(wingId);
  });

  document.addEventListener('themechange', () => library3d?.syncTheme());

  // Layout switcher
  document.querySelectorAll('.layout-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.layout-btn').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      const nextLayout = btn.dataset.layout;
      library3d?.setLayout(nextLayout);
      if (wingNav) wingNav.hidden = nextLayout !== 'library';
    });
  });

  // Search & live results panel
  const searchInput = $('library-search');
  searchInput?.addEventListener('input', () => applyLibrarySearch(searchInput.value));
  searchInput?.addEventListener('focus', () => {
    if (activeSearchQuery && searchPanelDismissed) {
      searchPanelDismissed = false;
      renderSearchResults();
    }
  });
  searchInput?.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown') {
      if (!activeSearchResults.length) return;
      ev.preventDefault();
      if (searchPanelDismissed) {
        searchPanelDismissed = false;
        renderSearchResults();
      }
      setActiveResultIndex(activeResultIndex + 1);
    } else if (ev.key === 'ArrowUp') {
      if (!activeSearchResults.length) return;
      ev.preventDefault();
      if (searchPanelDismissed) {
        searchPanelDismissed = false;
        renderSearchResults();
      }
      setActiveResultIndex(activeResultIndex <= 0 ? activeSearchResults.length - 1 : activeResultIndex - 1);
    } else if (ev.key === 'Enter') {
      if (!activeSearchResults.length) return;
      ev.preventDefault();
      const target = activeSearchResults[activeResultIndex >= 0 ? activeResultIndex : 0]?.entry;
      if (!target) return;
      if (ev.metaKey || ev.ctrlKey) {
        window.location.href = target.href;
        return;
      }
      selectEntry(target);
      if (window.innerWidth <= 820) {
        searchPanelDismissed = true;
        renderSearchResults();
      }
    }
  });
  $('library-search-count')?.addEventListener('click', () => {
    if (!activeSearchQuery) return;
    searchPanelDismissed = !searchPanelDismissed;
    renderSearchResults();
  });
  $('library-search-clear')?.addEventListener('click', () => {
    searchInput.value = '';
    applyLibrarySearch('');
    searchInput.focus();
  });
  $('search-results-hide')?.addEventListener('click', () => {
    searchPanelDismissed = true;
    renderSearchResults();
  });
  $('search-open-catalog')?.addEventListener('click', () => {
    const catSearch = $('catalog-search');
    if (catSearch) catSearch.value = activeSearchQuery;
    searchPanelDismissed = true;
    renderSearchResults();
    openCatalog();
  });
  $('search-results-list')?.addEventListener('pointerover', (ev) => {
    const card = ev.target.closest('[data-search-slug]');
    if (!card) return;
    library3d?.setExternalHover(card.dataset.searchSlug);
  });
  $('search-results-list')?.addEventListener('pointerleave', () => {
    library3d?.setExternalHover(null);
  });
  $('search-results-list')?.addEventListener('click', (ev) => {
    if (ev.target.closest('#search-empty-clear')) {
      if (searchInput) searchInput.value = '';
      applyLibrarySearch('');
      searchInput?.focus();
      return;
    }
    if (ev.target.closest('a[href]')) return;
    const dBtn = ev.target.closest('[data-search-dossier]');
    if (dBtn) {
      const entry = allEntries.find((x) => x.slug === dBtn.dataset.searchDossier);
      if (entry) openDossier(entry);
      return;
    }
    const fBtn = ev.target.closest('[data-search-focus]');
    const card = ev.target.closest('[data-search-slug]');
    const slug = fBtn?.dataset.searchFocus || card?.dataset.searchSlug;
    if (!slug) return;
    const entry = allEntries.find((x) => x.slug === slug);
    if (entry) {
      selectEntry(entry);
      if (window.innerWidth <= 820) {
        searchPanelDismissed = true;
        renderSearchResults();
      }
    }
  });

  // Stage controls
  $('btn-prev-essay')?.addEventListener('click', () => stepEntry(-1));
  $('btn-next-essay')?.addEventListener('click', () => stepEntry(1));
  $('btn-fit-stage')?.addEventListener('click', () => selectEntry(null));
  $('btn-zoom-in')?.addEventListener('click', () => library3d?.zoomBy(-2.0));
  $('btn-zoom-out')?.addEventListener('click', () => library3d?.zoomBy(2.0));

  const driftBtn = $('btn-toggle-drift');
  driftBtn?.addEventListener('click', () => {
    const next = !driftBtn.classList.contains('is-active');
    driftBtn.classList.toggle('is-active', next);
    driftBtn.setAttribute('aria-pressed', String(next));
    library3d?.setAutoDrift(next);
  });

  $('btn-surprise')?.addEventListener('click', () => {
    if (!allEntries.length) return;
    const pick = allEntries[Math.floor(Math.random() * allEntries.length)];
    selectEntry(pick);
  });

  // Inspector actions
  $('inspector-video')?.addEventListener('click', () => openVideoModal(selectedEntry));
  $('inspector-dossier')?.addEventListener('click', () => openDossier(selectedEntry));
  $('inspector-close')?.addEventListener('click', () => selectEntry(null));
  $('inspector-share')?.addEventListener('click', () => {
    if (!selectedEntry) return;
    const url = new URL(window.location.href);
    url.searchParams.set('essay', selectedEntry.slug);
    shareUrl(selectedEntry.title, selectedEntry.one_line_summary, url.toString());
  });
  $('share-site-btn')?.addEventListener('click', () =>
    shareUrl('Cognotik Essays', 'Essays on Systems, Incentives, and the Things We Build', window.location.origin + window.location.pathname)
  );

  // Catalog drawer
  $('open-catalog-btn')?.addEventListener('click', openCatalog);
  $('catalog-close')?.addEventListener('click', closeCatalog);
  $('catalog-drawer')?.addEventListener('click', (ev) => {
    if (ev.target.id === 'catalog-drawer') closeCatalog();
  });
  $('catalog-search')?.addEventListener('input', renderCatalogGrid);
  $('catalog-sort')?.addEventListener('change', renderCatalogGrid);
  $('catalog-filters')?.addEventListener('click', (ev) => {
    const chip = ev.target.closest('[data-domain]');
    if (!chip) return;
    catalogDomain = chip.dataset.domain;
    renderCatalogFilters();
    renderCatalogGrid();
  });
  $('catalog-grid')?.addEventListener('click', (ev) => {
    const vBtn = ev.target.closest('[data-video]');
    if (vBtn) {
      const e = allEntries.find((x) => x.slug === vBtn.dataset.video);
      if (e) openVideoModal(e);
      return;
    }
    const dBtn = ev.target.closest('[data-dossier]');
    if (dBtn) {
      const e = allEntries.find((x) => x.slug === dBtn.dataset.dossier);
      closeCatalog();
      if (e) openDossier(e);
      return;
    }
    const lBtn = ev.target.closest('[data-locate]');
    if (lBtn) {
      const e = allEntries.find((x) => x.slug === lBtn.dataset.locate);
      closeCatalog();
      if (e) selectEntry(e);
    }
  });

  // Dossier modal
  $('dossier-close')?.addEventListener('click', closeDossier);
  $('dossier-modal')?.addEventListener('click', (ev) => {
    if (ev.target.id === 'dossier-modal') closeDossier();
  });

  // Video modal
  $('video-modal-close')?.addEventListener('click', closeVideoModal);
  $('video-modal')?.addEventListener('click', (ev) => {
    if (ev.target.id === 'video-modal') closeVideoModal();
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (ev) => {
    const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    if (ev.key === 'Escape') {
      if (!$('video-modal').hidden) closeVideoModal();
      else if (!$('dossier-modal').hidden) closeDossier();
      else if (!$('catalog-drawer').hidden) closeCatalog();
      else if (activeSearchQuery && !searchPanelDismissed) {
        searchPanelDismissed = true;
        renderSearchResults();
      } else if (selectedEntry) selectEntry(null);
      else if (activeSearchQuery) {
        if (searchInput) searchInput.value = '';
        applyLibrarySearch('');
      }
      return;
    }
    if (inInput) return;
    if (ev.key === '/') {
      ev.preventDefault();
      searchInput?.focus();
    } else if (ev.key === 'ArrowRight') {
      stepEntry(1);
    } else if (ev.key === 'ArrowLeft') {
      stepEntry(-1);
    } else if (ev.key === '0') {
      selectEntry(null);
    } else if (ev.key.toLowerCase() === 'r') {
      $('btn-surprise')?.click();
    } else if (ev.key.toLowerCase() === 'i' && selectedEntry) {
      openDossier(selectedEntry);
    }
  });

  // Hydrate URL params (?essay=... & ?q=...)
  const params = new URLSearchParams(window.location.search);
  const qParam = params.get('q');
  if (qParam && searchInput) {
    searchInput.value = qParam;
    applyLibrarySearch(qParam);
  }
  const essayParam = params.get('essay');
  if (essayParam) {
    const found = allEntries.find((e) => e.slug === essayParam);
    if (found) selectEntry(found);
  }
}

init().catch((err) => console.error('Failed to initialize Essays Library Gateway:', err));
