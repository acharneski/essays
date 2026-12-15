#!/usr/bin/env node
/**
 * Zero-dependency CLI for the cognotik-essay-argument-analysis skill (Node.js >= 20).
 *
 * Subcommands:
 *   extract <article-dir|essay.md> [options]
 *       Extract embedded ## Limits, ## Claim Ledger, and inline [status:Cn] tags
 *       into articles/<slug>/argument-analysis/argument-analysis.json, and clean essay.md.
 *       Options:
 *         --out-dir <path>      Output directory (default: <article-dir>/argument-analysis)
 *         --dry-run             Preview extraction & cleanup without writing any files
 *         --no-clean            Extract analysis without modifying essay.md
 *         --render              Also render argument-analysis.md and index.html
 *         --theme <name>        Default HTML theme (default: "dark")
 *         --essay-url <url>     Back-link URL in rendered HTML (default: "../index.html")
 *
 *   validate <argument-analysis.json> [options]
 *       Validate schema v1.0.0, epistemic status taxonomy, ID uniqueness, and stats.
 *       Options:
 *         --fix-stats           Recompute and write exact stats back to the JSON file
 *
 *   render <argument-analysis.json> [options]
 *       Render argument-analysis.md and interactive standalone index.html.
 *       Options:
 *         --out-dir <path>      Output directory (default: directory of input JSON)
 *         --theme <name>        Default HTML theme (default: "dark")
 *         --essay-url <url>     Back-link URL in rendered HTML (default: "../index.html")
 *         --sync-stats          Recompute exact stats before rendering (updates JSON in place)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { parseArgs } from 'node:util';

const SCHEMA_VERSION = '1.0.0';

const CANONICAL_STATUSES = [
  'fact',
  'estimate',
  'secondhand',
  'interpretation',
  'contested',
  'hypothesis',
  'conjecture',
  'guess',
  'derived',
  'definition',
  'model',
  'normative',
  'in-world',
  'needs-source',
];

const VALID_STATUS_SET = new Set(CANONICAL_STATUSES);

const STATUS_META = {
  fact: { label: 'fact', category: 'Empirical', color: '#34d399', desc: 'Documented in checkable sources' },
  estimate: { label: 'estimate', category: 'Empirical', color: '#2dd4bf', desc: 'Quantity with method or range' },
  secondhand: { label: 'secondhand', category: 'Empirical', color: '#fbbf24', desc: 'Reported by another party, unchecked' },
  interpretation: { label: 'interpretation', category: 'Analytical', color: '#60a5fa', desc: 'Reading of documented facts' },
  contested: { label: 'contested', category: 'Analytical', color: '#fb923c', desc: 'Qualified sources disagree' },
  hypothesis: { label: 'hypothesis', category: 'Speculative', color: '#a78bfa', desc: 'Testable, not yet adequately tested' },
  conjecture: { label: 'conjecture', category: 'Speculative', color: '#c084fc', desc: 'Not currently testable / no evidence' },
  guess: { label: 'guess', category: 'Speculative', color: '#e879f9', desc: 'Author bet with thin support' },
  derived: { label: 'derived', category: 'Formal', color: '#38bdf8', desc: 'Follows from stated premises' },
  definition: { label: 'definition', category: 'Formal', color: '#818cf8', desc: 'Stipulated meaning for this piece' },
  model: { label: 'model', category: 'Formal', color: '#22d3ee', desc: 'Analogy or idealization used as a lens' },
  normative: { label: 'normative', category: 'Prescriptive', color: '#f472b6', desc: 'Claim about what ought to be done/valued' },
  'in-world': { label: 'in-world', category: 'Frame', color: '#94a3b8', desc: 'True only inside fictional/persona frame' },
  'needs-source': { label: 'needs-source', category: 'Editorial', color: '#f87171', desc: 'Placeholder; needs citation before publish' },
};

const INLINE_TAG_RE = new RegExp(
  `\\[(${CANONICAL_STATUSES.join('|')})(?::(C\\d+))?\\]`,
  'g'
);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj, null, 2).replace(/<\/script>/gi, '<\\/script>');
}

function computeStats(claims, unnumberedTags = []) {
  const byStatus = {};
  for (const c of claims) {
    const s = c.status || 'unknown';
    byStatus[s] = (byStatus[s] || 0) + 1;
  }
  return {
    total_claims: claims.length,
    by_status: byStatus,
    needs_source_count: byStatus['needs-source'] || 0,
    unnumbered_tag_count: Array.isArray(unnumberedTags) ? unnumberedTags.length : 0,
  };
}

/**
 * Parse YAML front matter at the top of a Markdown file (line-oriented, zero-dep).
 */
function parseFrontMatter(text) {
  const normalized = text.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { frontMatterRaw: null, frontMatter: {}, bodyStartLine: 0, lines: normalized.split('\n') };
  }
  const lines = normalized.split('\n');
  let endIdx = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') {
      endIdx = i;
      break;
    }
  }
  if (endIdx === -1) {
    return { frontMatterRaw: null, frontMatter: {}, bodyStartLine: 0, lines };
  }
  const fmLines = lines.slice(1, endIdx);
  const fm = {};
  for (const line of fmLines) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    let val = m[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    fm[key] = val;
  }
  return {
    frontMatterRaw: lines.slice(0, endIdx + 1).join('\n'),
    frontMatter: fm,
    bodyStartLine: endIdx + 1,
    lines,
  };
}

/**
 * Split a Markdown pipe-table row into cells, respecting escaped pipes (\|).
 */
function splitPipeRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|') && !trimmed.endsWith('\\|')) trimmed = trimmed.slice(0, -1);
  const cells = [];
  let current = '';
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed[i] === '\\' && trimmed[i + 1] === '|') {
      current += '|';
      i += 1;
    } else if (trimmed[i] === '|') {
      cells.push(current.trim());
      current = '';
    } else {
      current += trimmed[i];
    }
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Parse ## Claim Ledger pipe table rows into claim objects.
 */
function parseClaimLedgerTable(sectionLines) {
  const claims = [];
  const warnings = [];
  let inTable = false;
  let headerSeen = false;

  for (const rawLine of sectionLines) {
    const line = rawLine.trim();
    if (!line.startsWith('|')) {
      if (inTable && line === '') continue;
      continue;
    }
    const cells = splitPipeRow(line);
    if (!headerSeen) {
      if (cells[0] && cells[0].toLowerCase() === 'id') {
        headerSeen = true;
        inTable = true;
      }
      continue;
    }
    // Skip alignment row (e.g. |---|---|---|---|---|)
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    if (cells.length < 3) {
      warnings.push(`Skipped malformed ledger row: ${line}`);
      continue;
    }
    const id = cells[0];
    const claimText = cells[1] || '';
    const statusRaw = cells[2] || '';
    const basis = cells[3] || '';
    const check = cells[4] || '';

    const semiIdx = statusRaw.indexOf(';');
    const statusWord = (semiIdx === -1 ? statusRaw : statusRaw.slice(0, semiIdx)).trim().toLowerCase();
    const statusNote = semiIdx === -1 ? '' : statusRaw.slice(semiIdx + 1).trim();

    if (!VALID_STATUS_SET.has(statusWord)) {
      warnings.push(`Claim ${id} has non-canonical status "${statusWord}" (raw: "${statusRaw}")`);
    }

    const entry = {
      id,
      claim: claimText,
      status: statusWord,
    };
    if (statusNote) entry.status_note = statusNote;
    if (basis) entry.basis = basis;
    if (check) entry.check = check;
    claims.push(entry);
  }
  return { claims, warnings };
}

/**
 * Parse ## References lines of the form: - [@key] Citation text...
 */
function parseReferencesSection(sectionLines) {
  const refMap = new Map();
  for (const rawLine of sectionLines) {
    const m = rawLine.trim().match(/^-\s+\[@([^\]]+)\]\s+(.+)$/);
    if (m) {
      refMap.set(m[1].trim(), m[2].trim());
    }
  }
  return refMap;
}

/**
 * Process a single prose line outside code blocks: find inline claim tags (skipping
 * inline backtick spans) and return both the extracted tag occurrences and the cleaned line.
 */
function processProseLine(line) {
  // Split line into alternating non-code and inline-code (`...`) segments
  const segments = [];
  let i = 0;
  let buf = '';
  while (i < line.length) {
    if (line[i] === '`') {
      if (buf) {
        segments.push({ code: false, text: buf });
        buf = '';
      }
      let ticks = 1;
      while (i + ticks < line.length && line[i + ticks] === '`') ticks++;
      const fence = '`'.repeat(ticks);
      const end = line.indexOf(fence, i + ticks);
      if (end === -1) {
        buf += line.slice(i);
        break;
      }
      segments.push({ code: true, text: line.slice(i, end + ticks) });
      i = end + ticks;
    } else {
      buf += line[i];
      i++;
    }
  }
  if (buf) segments.push({ code: false, text: buf });

  const tagsFound = [];
  const cleanedSegments = segments.map((seg) => {
    if (seg.code) return seg.text;
    let out = seg.text;
    // Collect tags in order
    INLINE_TAG_RE.lastIndex = 0;
    let m;
    while ((m = INLINE_TAG_RE.exec(seg.text)) !== null) {
      tagsFound.push({
        status: m[1],
        id: m[2] || null,
        raw: m[0],
      });
    }
    if (tagsFound.length > 0) {
      // Remove optional single leading space + tag
      out = out.replace(
        new RegExp(` ?\\[(?:${CANONICAL_STATUSES.join('|')})(?::C\\d+)?\\]`, 'g'),
        ''
      );
      // Clean up any double spaces created mid-line (preserving leading indentation/blockquote)
      out = out.replace(/([^ \t>]) {2,}/g, '$1 ');
    }
    return out;
  });

  const cleanedLine = tagsFound.length > 0 ? cleanedSegments.join('').replace(/[ \t]+$/, '') : line;
  return { tagsFound, cleanedLine };
}

/**
 * Extract a concise clean quote from a prose line for anchoring a claim.
 */
function makeAnchorQuote(cleanedLine) {
  let q = cleanedLine.trim().replace(/^>\s*/, '').replace(/^[-*]\s+/, '').trim();
  if (q.length <= 280) return q;
  // Try to cut cleanly at a sentence boundary near 240 chars
  const slice = q.slice(0, 260);
  const lastPeriod = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('? '), slice.lastIndexOf('! '));
  if (lastPeriod > 100) return slice.slice(0, lastPeriod + 1).trim();
  return `${slice.trim()}...`;
}

/**
 * Clean a `> Reader note:` line. Returns null if the line should be removed entirely,
 * or the cleaned replacement line if a non-ledger disclosure (e.g. persona) should remain.
 */
function cleanReaderNote(line) {
  if (!/^>\s*Reader note:/i.test(line.trim())) return line;
  const lower = line.toLowerCase();
  const mentionsLedgerOrTags =
    lower.includes('claim ledger') ||
    lower.includes('claim status') ||
    lower.includes('[brackets]') ||
    lower.includes('[in-world]') ||
    lower.includes('tagged by status');
  if (!mentionsLedgerOrTags) return line;

  // Preserve persona disclosure if present
  if (lower.includes('written in a persona')) {
    return '> Reader note: Written in a persona.';
  }
  return null;
}

/**
 * Extract argument analysis from an article directory or essay.md path.
 */
function extractFromEssay(inputPath) {
  const absInput = path.resolve(inputPath);
  const essayMdPath = absInput.endsWith('.md') ? absInput : path.join(absInput, 'essay.md');
  const articleDir = path.dirname(essayMdPath);
  const slug = path.basename(articleDir);

  if (!existsSync(essayMdPath)) {
    throw new Error(`essay.md not found at: ${essayMdPath}`);
  }

  const rawText = readFileSync(essayMdPath, 'utf8');
  const { frontMatter, bodyStartLine, lines } = parseFrontMatter(rawText);

  // Locate H2 sections while respecting fenced code blocks
  const sections = [];
  let inFence = null;
  let currentSection = { heading: null, startLine: bodyStartLine, endLine: lines.length };

  for (let i = bodyStartLine; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!inFence) {
      const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
      if (fenceMatch) {
        inFence = fenceMatch[1][0];
        continue;
      }
      const h2Match = lines[i].match(/^##\s+(.+?)\s*$/);
      if (h2Match) {
        currentSection.endLine = i;
        sections.push(currentSection);
        currentSection = { heading: h2Match[1].trim(), startLine: i, endLine: lines.length };
      }
    } else if (trimmed.startsWith(inFence.repeat(3))) {
      inFence = null;
    }
  }
  currentSection.endLine = lines.length;
  sections.push(currentSection);

  const limitsSec = sections.find((s) => s.heading && s.heading.toLowerCase() === 'limits');
  const ledgerSec = sections.find((s) => s.heading && s.heading.toLowerCase() === 'claim ledger');
  const refsSec = sections.find((s) => s.heading && s.heading.toLowerCase() === 'references');

  const warnings = [];

  // Parse Limits paragraphs
  const limitsParagraphs = [];
  if (limitsSec) {
    const block = lines
      .slice(limitsSec.startLine + 1, limitsSec.endLine)
      .join('\n')
      .replace(/\n---\s*$/, '')
      .trim();
    if (block) {
      for (const para of block.split(/\n{2,}/)) {
        const cleaned = para.trim();
        if (cleaned && cleaned !== '---') limitsParagraphs.push(cleaned);
      }
    }
  }

  // Parse Claim Ledger
  let claims = [];
  if (ledgerSec) {
    const parsed = parseClaimLedgerTable(lines.slice(ledgerSec.startLine + 1, ledgerSec.endLine));
    claims = parsed.claims;
    warnings.push(...parsed.warnings);
  }

  // Parse References
  const allRefsMap = refsSec
    ? parseReferencesSection(lines.slice(refsSec.startLine + 1, refsSec.endLine))
    : new Map();

  // Scan body lines for inline claim tags & build cleaned essay lines
  const inlineById = new Map();
  const unnumberedTags = [];
  let activeHeading = 'Introduction';
  let inCodeFence = null;
  let totalInlineTagsStripped = 0;
  let readerNoteAction = 'none';

  // Determine line ranges to remove (Limits & Claim Ledger + immediately preceding ---)
  const removeRanges = [];
  for (const sec of [limitsSec, ledgerSec]) {
    if (!sec) continue;
    let start = sec.startLine;
    // Walk backward over blank lines to see if a standalone `---` precedes this section
    let probe = start - 1;
    while (probe >= bodyStartLine && lines[probe].trim() === '') probe--;
    if (probe >= bodyStartLine && lines[probe].trim() === '---') {
      start = probe;
    }
    removeRanges.push([start, sec.endLine]);
  }
  const isRemovedLine = (idx) => removeRanges.some(([s, e]) => idx >= s && idx < e);

  // Build cleaned front matter
  const cleanedLines = [];
  for (let i = 0; i < bodyStartLine; i++) {
    let fmLine = lines[i];
    if (/^ledger:\s*(required|optional)\s*$/i.test(fmLine)) {
      fmLine = 'ledger: external';
    }
    cleanedLines.push(fmLine);
  }

  // Process body lines
  for (let i = bodyStartLine; i < lines.length; i++) {
    if (isRemovedLine(i)) continue;
    const line = lines[i];
    const trimmed = line.trim();

    if (!inCodeFence) {
      const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
      if (fenceMatch) {
        inCodeFence = fenceMatch[1][0];
        cleanedLines.push(line);
        continue;
      }
      const h2Match = line.match(/^##\s+(.+?)\s*$/);
      if (h2Match) {
        activeHeading = h2Match[1].trim();
        cleanedLines.push(line);
        continue;
      }
      if (/^#{1,6}\s/.test(line)) {
        cleanedLines.push(line);
        continue;
      }
      if (/^>\s*Reader note:/i.test(trimmed)) {
        const replaced = cleanReaderNote(line);
        if (replaced === null) {
          readerNoteAction = 'removed';
          continue;
        }
        if (replaced !== line) {
          readerNoteAction = 'trimmed-persona';
        }
        cleanedLines.push(replaced);
        continue;
      }

      const { tagsFound, cleanedLine } = processProseLine(line);
      if (tagsFound.length > 0) {
        totalInlineTagsStripped += tagsFound.length;
        const quote = makeAnchorQuote(cleanedLine);
        for (const t of tagsFound) {
          if (t.id) {
            if (!inlineById.has(t.id)) {
              inlineById.set(t.id, {
                status: t.status,
                section: activeHeading,
                quote,
                count: 1,
              });
            } else {
              inlineById.get(t.id).count += 1;
            }
          } else {
            unnumberedTags.push({
              status: t.status,
              section: activeHeading,
              quote,
            });
          }
        }
      }
      cleanedLines.push(cleanedLine);
    } else {
      if (trimmed.startsWith(inCodeFence.repeat(3))) {
        inCodeFence = null;
      }
      cleanedLines.push(line);
    }
  }

  // Collapse 3+ consecutive blank lines and trim trailing blank lines / dangling ---
  const normalizedCleaned = cleanedLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\n---\n*$/, '\n')
    .trimEnd() + '\n';

  // Attach inline section/quote anchors to ledger claims
  const claimIdSet = new Set();
  for (const c of claims) {
    claimIdSet.add(c.id);
    const hit = inlineById.get(c.id);
    if (hit) {
      c.section = hit.section;
      c.quote = hit.quote;
      c.inline_occurrences = hit.count;
      if (hit.status !== c.status) {
        warnings.push(`Status mismatch for ${c.id}: inline [${hit.status}] vs ledger "${c.status}"`);
      }
    } else {
      c.inline_occurrences = 0;
    }
  }

  // Warn if any numbered inline tag had no matching ledger row
  for (const [id, info] of inlineById.entries()) {
    if (!claimIdSet.has(id)) {
      warnings.push(`Inline tag [${info.status}:${id}] in "${info.section}" has no matching row in Claim Ledger`);
    }
  }

  // Collect references cited in Limits or Claims
  const citedKeys = new Set();
  const scanForCiteKeys = (str) => {
    if (!str) return;
    const re = /\[@([^\]]+)\]/g;
    let m;
    while ((m = re.exec(str)) !== null) citedKeys.add(m[1].trim());
  };
  limitsParagraphs.forEach(scanForCiteKeys);
  claims.forEach((c) => {
    scanForCiteKeys(c.claim);
    scanForCiteKeys(c.basis);
    scanForCiteKeys(c.check);
  });
  const references = [];
  for (const key of citedKeys) {
    if (allRefsMap.has(key)) {
      references.push({ key, citation: allRefsMap.get(key) });
    }
  }

  // Pull optional metadata + thesis from sibling essay.json if available
  let essayJson = null;
  const essayJsonPath = path.join(articleDir, 'essay.json');
  if (existsSync(essayJsonPath)) {
    try {
      essayJson = JSON.parse(readFileSync(essayJsonPath, 'utf8'));
    } catch {
      /* ignore malformed essay.json */
    }
  }

  // Fallback H1 title if front matter lacks title
  const h1Match = rawText.match(/^#\s+(.+?)\s*$/m);
  const title = frontMatter.title || essayJson?.title || h1Match?.[1] || slug;
  const subtitle = frontMatter.subtitle || essayJson?.subtitle || undefined;

  const analysis = {
    schema_version: SCHEMA_VERSION,
    slug: frontMatter.slug || essayJson?.slug || slug,
    title,
    ...(subtitle ? { subtitle } : {}),
    source: {
      essay_path: '../essay.md',
      mode: 'extracted',
      generated_at: new Date().toISOString(),
    },
    ...(essayJson?.thesis ? { thesis: essayJson.thesis } : {}),
    limits: {
      paragraphs: limitsParagraphs,
      rival_accounts: [],
      falsifiers: [],
    },
    claims,
    ...(unnumberedTags.length > 0 ? { unnumbered_tags: unnumberedTags } : {}),
    ...(references.length > 0 ? { references } : {}),
    stats: computeStats(claims, unnumberedTags),
  };

  return {
    essayMdPath,
    articleDir,
    analysis,
    cleanedMarkdown: normalizedCleaned,
    summary: {
      slug: analysis.slug,
      title: analysis.title,
      hasLimits: Boolean(limitsSec),
      limitsParagraphCount: limitsParagraphs.length,
      hasClaimLedger: Boolean(ledgerSec),
      claimCount: claims.length,
      inlineTagsStripped: totalInlineTagsStripped,
      unnumberedTagCount: unnumberedTags.length,
      referencesExtracted: references.length,
      thesisCarriedFromEssayJson: Boolean(essayJson?.thesis),
      readerNoteAction,
      warnings,
    },
  };
}

/**
 * Validate an argument-analysis.json object against schema v1.0.0.
 */
function validateAnalysis(data) {
  const errors = [];
  const warnings = [];

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { valid: false, errors: ['$: root must be a JSON object'], warnings, stats: null };
  }
  if (data.schema_version !== SCHEMA_VERSION) {
    errors.push(`$.schema_version: expected "${SCHEMA_VERSION}", got "${String(data.schema_version)}"`);
  }
  if (typeof data.slug !== 'string' || !data.slug.trim()) {
    errors.push('$.slug: required non-empty string');
  }
  if (typeof data.title !== 'string' || !data.title.trim()) {
    errors.push('$.title: required non-empty string');
  }
  if (!data.source || typeof data.source !== 'object') {
    errors.push('$.source: required object');
  } else if (!['extracted', 'authored'].includes(data.source.mode)) {
    errors.push(`$.source.mode: expected "extracted" or "authored", got "${String(data.source.mode)}"`);
  }

  if (!data.limits || typeof data.limits !== 'object') {
    errors.push('$.limits: required object');
  } else {
    const paras = Array.isArray(data.limits.paragraphs) ? data.limits.paragraphs : [];
    if (paras.length === 0) {
      warnings.push('$.limits.paragraphs: empty (consider authoring a Limits / Where This Could Be Wrong section)');
    }
  }

  if (!Array.isArray(data.claims) || data.claims.length === 0) {
    errors.push('$.claims: required non-empty array');
    return { valid: false, errors, warnings, stats: null };
  }

  const seenIds = new Set();
  for (let i = 0; i < data.claims.length; i++) {
    const c = data.claims[i];
    const loc = `$.claims[${i}]`;
    if (!c || typeof c !== 'object') {
      errors.push(`${loc}: must be an object`);
      continue;
    }
    if (typeof c.id !== 'string' || !/^C\d+$/.test(c.id)) {
      errors.push(`${loc}.id: expected "C<number>", got "${String(c.id)}"`);
    } else if (seenIds.has(c.id)) {
      errors.push(`${loc}.id: duplicate claim id "${c.id}"`);
    } else {
      seenIds.add(c.id);
    }

    if (typeof c.claim !== 'string' || !c.claim.trim()) {
      errors.push(`${loc}.claim: required non-empty string`);
    }
    if (typeof c.status !== 'string' || !VALID_STATUS_SET.has(c.status)) {
      errors.push(`${loc}.status: invalid epistemic status "${String(c.status)}"`);
    }
    if (!c.basis || !String(c.basis).trim()) {
      warnings.push(`${loc}.basis (${c.id}): missing basis`);
    }
    if (!c.check || !String(c.check).trim()) {
      warnings.push(`${loc}.check (${c.id}): missing check`);
    }
  }

  const computed = computeStats(data.claims, data.unnumbered_tags || []);
  if (computed.needs_source_count > 0) {
    warnings.push(`${computed.needs_source_count} claim(s) marked "needs-source"`);
  }

  if (!data.stats || typeof data.stats !== 'object') {
    warnings.push('$.stats: missing (run validate --fix-stats or render --sync-stats)');
  } else if (data.stats.total_claims !== computed.total_claims) {
    errors.push(
      `$.stats.total_claims: expected ${computed.total_claims}, got ${String(data.stats.total_claims)} (run --fix-stats)`
    );
  }

  return { valid: errors.length === 0, errors, warnings, stats: computed };
}

/**
 * Render clean human-readable Markdown (argument-analysis.md) from argument-analysis.json.
 */
function renderMarkdown(data) {
  const stats = computeStats(data.claims || [], data.unnumbered_tags || []);
  const lines = [];
  lines.push(`# Argument Analysis: ${data.title}`);
  lines.push('');
  if (data.subtitle) {
    lines.push(`*${data.subtitle}*`);
    lines.push('');
  }
  lines.push(`> Companion epistemic audit for [${data.title}](${data.source?.essay_path || '../essay.md'}) · ${stats.total_claims} tracked claims · Mode: \`${data.source?.mode || 'authored'}\``);
  lines.push('');

  // Epistemic Summary
  lines.push('## Epistemic Profile');
  lines.push('');
  lines.push('| Status | Count | Share | Category |');
  lines.push('|---|---:|---:|---|');
  const sortedStatuses = Object.entries(stats.by_status).sort((a, b) => b[1] - a[1]);
  for (const [st, count] of sortedStatuses) {
    const pct = stats.total_claims > 0 ? `${Math.round((count / stats.total_claims) * 100)}%` : '0%';
    const cat = STATUS_META[st]?.category || 'Other';
    lines.push(`| \`${st}\` | ${count} | ${pct} | ${cat} |`);
  }
  lines.push('');

  // Thesis
  if (data.thesis && data.thesis.statement) {
    lines.push('---');
    lines.push('');
    lines.push('## Thesis');
    lines.push('');
    const tStatus = data.thesis.epistemic_status ? ` (\`${data.thesis.epistemic_status}\`)` : '';
    lines.push(`**Central Claim${tStatus}:** ${data.thesis.statement}`);
    lines.push('');
    if (Array.isArray(data.thesis.qualifiers) && data.thesis.qualifiers.length > 0) {
      lines.push('### Qualifiers & Scope');
      lines.push('');
      for (const q of data.thesis.qualifiers) lines.push(`- ${q}`);
      lines.push('');
    }
    if (Array.isArray(data.thesis.underlying_assumptions) && data.thesis.underlying_assumptions.length > 0) {
      lines.push('### Underlying Assumptions');
      lines.push('');
      for (const a of data.thesis.underlying_assumptions) lines.push(`- ${a}`);
      lines.push('');
    }
  }

  // Limits
  lines.push('---');
  lines.push('');
  lines.push('## Limits');
  lines.push('');
  if (data.limits?.summary) {
    lines.push(`> ${data.limits.summary}`);
    lines.push('');
  }
  for (const p of data.limits?.paragraphs || []) {
    lines.push(p);
    lines.push('');
  }
  if (Array.isArray(data.limits?.rival_accounts) && data.limits.rival_accounts.length > 0) {
    lines.push('### Rival Accounts');
    lines.push('');
    for (const r of data.limits.rival_accounts) lines.push(`- ${r}`);
    lines.push('');
  }
  if (Array.isArray(data.limits?.falsifiers) && data.limits.falsifiers.length > 0) {
    lines.push('### Falsifiers');
    lines.push('');
    for (const f of data.limits.falsifiers) lines.push(`- ${f}`);
    lines.push('');
  }

  // Claim Ledger
  lines.push('---');
  lines.push('');
  lines.push('## Claim Ledger');
  lines.push('');
  lines.push('| ID | Claim | Status | Basis | Check |');
  lines.push('|---|---|---|---|---|');
  const escCell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n+/g, ' ');
  for (const c of data.claims || []) {
    const st = c.status_note ? `${c.status}; ${c.status_note}` : c.status;
    lines.push(
      `| ${escCell(c.id)} | ${escCell(c.claim)} | ${escCell(st)} | ${escCell(c.basis)} | ${escCell(c.check)} |`
    );
  }
  lines.push('');

  // Unnumbered inline tags if present
  if (Array.isArray(data.unnumbered_tags) && data.unnumbered_tags.length > 0) {
    lines.push('---');
    lines.push('');
    lines.push('## Unnumbered Inline Annotations');
    lines.push('');
    lines.push('| Status | Section | Excerpt |');
    lines.push('|---|---|---|');
    for (const u of data.unnumbered_tags) {
      lines.push(`| \`${escCell(u.status)}\` | ${escCell(u.section)} | ${escCell(u.quote)} |`);
    }
    lines.push('');
  }

  // References
  if (Array.isArray(data.references) && data.references.length > 0) {
    lines.push('---');
    lines.push('');
    lines.push('## References');
    lines.push('');
    for (const r of data.references) {
      lines.push(`- [@${r.key}] ${r.citation}`);
    }
    lines.push('');
  }

  return lines.join('\n').trimEnd() + '\n';
}

/**
 * Render self-contained interactive standalone HTML viewer (index.html).
 */
function renderHtml(data, { theme = 'dark', essayUrl = '../index.html' } = {}) {
  const stats = computeStats(data.claims || [], data.unnumbered_tags || []);
  const payload = { ...data, stats };
  const titleEsc = escapeHtml(data.title);
  const subtitleEsc = escapeHtml(data.subtitle || '');
  const essayUrlEsc = escapeHtml(essayUrl);

  return `<!DOCTYPE html>
<html lang="en" data-theme="${escapeHtml(theme)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Argument Analysis — ${titleEsc}</title>
  <style>
    :root, [data-theme="dark"] {
      --bg: #0f1219;
      --surface-1: #161b26;
      --surface-2: #1e2536;
      --border: #2e384d;
      --text: #e8edf5;
      --text-muted: #98a4bc;
      --brand: #60a5fa;
      --brand-soft: rgba(96, 165, 250, 0.14);
      --danger: #f87171;
      --radius: 12px;
      --font-sans: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --font-serif: Georgia, "Iowan Old Style", "Times New Roman", serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    [data-theme="light"] {
      --bg: #f6f8fb;
      --surface-1: #ffffff;
      --surface-2: #eef2f8;
      --border: #d4dce8;
      --text: #161d2b;
      --text-muted: #52607a;
      --brand: #2563eb;
      --brand-soft: rgba(37, 99, 235, 0.10);
      --danger: #dc2626;
    }
    [data-theme="warm"] {
      --bg: #f7f3eb;
      --surface-1: #fdfaf4;
      --surface-2: #efe8da;
      --border: #d8ccb8;
      --text: #27211a;
      --text-muted: #665a4b;
      --brand: #b45309;
      --brand-soft: rgba(180, 83, 9, 0.10);
      --danger: #b91c1c;
    }
    [data-theme="nordic"] {
      --bg: #1e2736;
      --surface-1: #253042;
      --surface-2: #2e3c52;
      --border: #435570;
      --text: #edf2f7;
      --text-muted: #a6b7cc;
      --brand: #67e8f9;
      --brand-soft: rgba(103, 232, 249, 0.14);
      --danger: #fca5a5;
    }
    [data-theme="solarized"] {
      --bg: #002b36;
      --surface-1: #073642;
      --surface-2: #0d4554;
      --border: #2a5d6b;
      --text: #eee8d5;
      --text-muted: #93a1a1;
      --brand: #2aa198;
      --brand-soft: rgba(42, 161, 152, 0.16);
      --danger: #dc322f;
    }
    [data-theme="highContrast"] {
      --bg: #000000;
      --surface-1: #0d0d0d;
      --surface-2: #1a1a1a;
      --border: #ffffff;
      --text: #ffffff;
      --text-muted: #d4d4d4;
      --brand: #fde047;
      --brand-soft: rgba(253, 224, 71, 0.18);
      --danger: #ff6b6b;
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: var(--font-sans);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    a { color: var(--brand); text-decoration: none; }
    a:hover { text-decoration: underline; }

    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: color-mix(in srgb, var(--surface-1) 92%, transparent);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border);
      padding: 0.7rem 1.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .topbar-left, .topbar-right {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .pill-link {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.32rem 0.7rem;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      font-size: 0.82rem;
      font-weight: 500;
    }
    .pill-link:hover { border-color: var(--brand); text-decoration: none; }
    select.theme-select {
      background: var(--surface-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 0.32rem 0.7rem;
      font-size: 0.82rem;
      cursor: pointer;
    }

    .container {
      max-width: 1120px;
      margin: 0 auto;
      padding: 2rem 1.25rem 4rem;
    }

    .hero {
      margin-bottom: 2rem;
    }
    .eyebrow {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--brand);
      font-weight: 700;
      margin-bottom: 0.4rem;
    }
    h1 {
      margin: 0 0 0.4rem;
      font-family: var(--font-serif);
      font-size: clamp(1.8rem, 3.2vw, 2.5rem);
      line-height: 1.2;
    }
    .subtitle {
      margin: 0 0 1.25rem;
      color: var(--text-muted);
      font-size: 1.05rem;
      font-style: italic;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 0.85rem;
      margin-bottom: 1.25rem;
    }
    .kpi-card {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 0.9rem 1.05rem;
    }
    .kpi-label {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
    }
    .kpi-value {
      font-size: 1.65rem;
      font-weight: 700;
      margin-top: 0.2rem;
      font-variant-numeric: tabular-nums;
    }
    .kpi-value.warn { color: var(--danger); }

    .card {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.35rem 1.5rem;
      margin-bottom: 1.5rem;
    }
    .card h2 {
      margin: 0 0 0.85rem;
      font-size: 1.15rem;
      letter-spacing: -0.01em;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }
    .card h3 {
      margin: 1.15rem 0 0.45rem;
      font-size: 0.92rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
    }
    .prose p {
      margin: 0 0 0.9rem;
      font-family: var(--font-serif);
      font-size: 1.02rem;
      line-height: 1.72;
    }
    .prose p:last-child { margin-bottom: 0; }
    .bullet-list {
      margin: 0;
      padding-left: 1.25rem;
    }
    .bullet-list li { margin-bottom: 0.45rem; }

    .dist-bar {
      display: flex;
      height: 14px;
      border-radius: 999px;
      overflow: hidden;
      background: var(--surface-2);
      border: 1px solid var(--border);
      margin-bottom: 0.85rem;
    }
    .dist-seg {
      height: 100%;
      cursor: pointer;
      transition: opacity 0.15s ease;
    }
    .dist-seg:hover { opacity: 0.82; }

    .filter-bar {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      margin-bottom: 1.15rem;
    }
    .search-row {
      display: flex;
      gap: 0.65rem;
      flex-wrap: wrap;
      align-items: center;
    }
    .search-input {
      flex: 1 1 260px;
      background: var(--surface-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 0.55rem 0.85rem;
      font-size: 0.92rem;
    }
    .search-input:focus { outline: 2px solid var(--brand); border-color: var(--brand); }
    .view-toggle {
      display: inline-flex;
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
    }
    .view-toggle button {
      background: var(--surface-2);
      color: var(--text-muted);
      border: none;
      padding: 0.48rem 0.8rem;
      font-size: 0.82rem;
      cursor: pointer;
    }
    .view-toggle button.active {
      background: var(--brand);
      color: #0b111e;
      font-weight: 600;
    }

    .status-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
    }
    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.28rem 0.68rem;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      font-size: 0.8rem;
      cursor: pointer;
      transition: transform 0.1s ease, border-color 0.15s ease;
    }
    .status-pill:hover { border-color: var(--brand); }
    .status-pill.active {
      border-color: var(--brand);
      background: var(--brand-soft);
      font-weight: 600;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .claim-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .claim-card {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 0.95rem 1.1rem;
    }
    .claim-head {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      flex-wrap: wrap;
      margin-bottom: 0.45rem;
    }
    .claim-id {
      font-family: var(--font-mono);
      font-size: 0.8rem;
      font-weight: 700;
      padding: 0.12rem 0.48rem;
      border-radius: 6px;
      background: var(--surface-1);
      border: 1px solid var(--border);
    }
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-family: var(--font-mono);
      font-size: 0.76rem;
      font-weight: 600;
      padding: 0.14rem 0.55rem;
      border-radius: 999px;
      border: 1px solid currentColor;
    }
    .status-note {
      font-size: 0.8rem;
      color: var(--text-muted);
      font-style: italic;
    }
    .claim-section {
      margin-left: auto;
      font-size: 0.78rem;
      color: var(--text-muted);
    }
    .claim-text {
      font-size: 0.98rem;
      margin: 0 0 0.65rem;
      font-weight: 500;
    }
    .claim-meta {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 0.5rem 1.1rem;
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    .claim-meta strong { color: var(--text); font-weight: 600; }
    .claim-quote {
      margin-top: 0.65rem;
      padding: 0.55rem 0.8rem;
      border-left: 3px solid var(--brand);
      background: var(--surface-1);
      border-radius: 0 6px 6px 0;
      font-family: var(--font-serif);
      font-size: 0.88rem;
      color: var(--text-muted);
    }

    .table-wrap { overflow-x: auto; }
    table.ledger-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.87rem;
    }
    table.ledger-table th, table.ledger-table td {
      text-align: left;
      padding: 0.65rem 0.75rem;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
    }
    table.ledger-table th {
      font-size: 0.76rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      background: var(--surface-2);
    }

    .empty-state {
      text-align: center;
      padding: 2rem 1rem;
      color: var(--text-muted);
    }
    .results-count {
      font-size: 0.84rem;
      color: var(--text-muted);
      font-weight: 400;
    }
    @media (max-width: 640px) {
      .container { padding: 1.25rem 0.85rem 3rem; }
      .card { padding: 1rem; }
      .claim-section { margin-left: 0; width: 100%; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-left">
      <a class="pill-link" href="${essayUrlEsc}">← Back to Essay</a>
      <span class="results-count" id="mode-badge"></span>
    </div>
    <div class="topbar-right">
      <a class="pill-link" href="./argument-analysis.md">Markdown</a>
      <a class="pill-link" href="./argument-analysis.json">JSON</a>
      <select id="theme-select" class="theme-select" aria-label="Color theme">
        <option value="dark">Dark</option>
        <option value="light">Light</option>
        <option value="warm">Warm</option>
        <option value="nordic">Nordic</option>
        <option value="solarized">Solarized</option>
        <option value="highContrast">High Contrast</option>
      </select>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <div class="eyebrow">Argument Analysis &amp; Epistemic Ledger</div>
      <h1>${titleEsc}</h1>
      ${subtitleEsc ? `<p class="subtitle">${subtitleEsc}</p>` : ''}
      <div class="kpi-grid" id="kpi-grid"></div>
      <div class="dist-bar" id="dist-bar" aria-label="Epistemic status distribution"></div>
    </section>

    <section class="card" id="thesis-card" hidden>
      <h2>Central Thesis</h2>
      <div id="thesis-body"></div>
    </section>

    <section class="card" id="limits-card" hidden>
      <h2>Limits — Where This Could Be Wrong</h2>
      <div id="limits-body"></div>
    </section>

    <section class="card">
      <h2>
        <span>Claim Ledger</span>
        <span class="results-count" id="results-count"></span>
      </h2>
      <div class="filter-bar">
        <div class="search-row">
          <input id="search-input" class="search-input" type="search" placeholder="Search claims, IDs (e.g. C12), basis, check, section, or quote..." aria-label="Search claims">
          <div class="view-toggle" role="group" aria-label="Display mode">
            <button type="button" id="btn-cards" class="active">Cards</button>
            <button type="button" id="btn-table">Table</button>
          </div>
        </div>
        <div class="status-pills" id="status-pills"></div>
      </div>
      <div id="ledger-container"></div>
    </section>

    <section class="card" id="unnumbered-card" hidden>
      <h2>Unnumbered Inline Annotations</h2>
      <div id="unnumbered-body"></div>
    </section>

    <section class="card" id="refs-card" hidden>
      <h2>References Cited in Analysis</h2>
      <ul class="bullet-list" id="refs-body"></ul>
    </section>
  </main>

  <script id="analysis-data" type="application/json">${safeJsonForScript(payload)}</script>
  <script>
    (function () {
      const STATUS_META = ${JSON.stringify(STATUS_META)};
      const data = JSON.parse(document.getElementById('analysis-data').textContent);

      // Theme sync (cognotik:theme + ?theme=)
      const themeSelect = document.getElementById('theme-select');
      const params = new URLSearchParams(window.location.search);
      const validThemes = ['dark', 'light', 'warm', 'nordic', 'solarized', 'highContrast'];
      const storedTheme = (() => { try { return localStorage.getItem('cognotik:theme'); } catch { return null; } })();
      const initialTheme = [params.get('theme'), storedTheme, document.documentElement.dataset.theme]
        .find((t) => validThemes.includes(t)) || 'dark';
      function applyTheme(t) {
        document.documentElement.dataset.theme = t;
        themeSelect.value = t;
        try { localStorage.setItem('cognotik:theme', t); } catch {}
      }
      applyTheme(initialTheme);
      themeSelect.addEventListener('change', (e) => applyTheme(e.target.value));

      function esc(s) {
        return String(s ?? '')
          .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      }

      document.getElementById('mode-badge').textContent =
        data.source && data.source.mode === 'extracted' ? 'Extracted from essay' : 'Authored analysis';

      // KPIs
      const total = data.stats?.total_claims ?? (data.claims || []).length;
      const byStatus = data.stats?.by_status || {};
      const distinctStatuses = Object.keys(byStatus).length;
      const needsSource = data.stats?.needs_source_count || 0;
      const limitsCount = (data.limits?.paragraphs || []).length;

      document.getElementById('kpi-grid').innerHTML = [
        { label: 'Tracked Claims', value: total },
        { label: 'Epistemic Categories', value: distinctStatuses },
        { label: 'Limits Sections', value: limitsCount },
        { label: 'Needs Source', value: needsSource, warn: needsSource > 0 },
      ].map((k) =>
        '<div class="kpi-card"><div class="kpi-label">' + esc(k.label) +
        '</div><div class="kpi-value' + (k.warn ? ' warn' : '') + '">' + esc(k.value) + '</div></div>'
      ).join('');

      // Distribution bar
      const sortedStatuses = Object.entries(byStatus).sort((a, b) => b[1] - a[1]);
      let activeStatus = 'all';
      let searchQuery = '';
      let viewMode = 'cards';

      const distBar = document.getElementById('dist-bar');
      distBar.innerHTML = sortedStatuses.map(([st, count]) => {
        const pct = total > 0 ? (count / total) * 100 : 0;
        const color = STATUS_META[st]?.color || '#94a3b8';
        return '<div class="dist-seg" data-status="' + esc(st) + '" style="width:' + pct.toFixed(2) +
          '%;background:' + color + '" title="' + esc(st + ': ' + count + ' (' + Math.round(pct) + '%)') + '"></div>';
      }).join('');
      distBar.addEventListener('click', (e) => {
        const seg = e.target.closest('.dist-seg');
        if (!seg) return;
        const st = seg.dataset.status;
        activeStatus = activeStatus === st ? 'all' : st;
        renderPills();
        renderLedger();
      });

      // Thesis
      if (data.thesis && data.thesis.statement) {
        const tc = document.getElementById('thesis-card');
        tc.hidden = false;
        let html = '<div class="prose"><p>' + esc(data.thesis.statement) + '</p></div>';
        if (Array.isArray(data.thesis.qualifiers) && data.thesis.qualifiers.length) {
          html += '<h3>Qualifiers &amp; Scope</h3><ul class="bullet-list">' +
            data.thesis.qualifiers.map((q) => '<li>' + esc(q) + '</li>').join('') + '</ul>';
        }
        if (Array.isArray(data.thesis.underlying_assumptions) && data.thesis.underlying_assumptions.length) {
          html += '<h3>Underlying Assumptions</h3><ul class="bullet-list">' +
            data.thesis.underlying_assumptions.map((a) => '<li>' + esc(a) + '</li>').join('') + '</ul>';
        }
        document.getElementById('thesis-body').innerHTML = html;
      }

      // Limits
      const hasLimits = (data.limits?.paragraphs?.length || 0) > 0 ||
        (data.limits?.rival_accounts?.length || 0) > 0 ||
        (data.limits?.falsifiers?.length || 0) > 0;
      if (hasLimits) {
        const lc = document.getElementById('limits-card');
        lc.hidden = false;
        let html = '';
        if (data.limits.summary) {
          html += '<p><strong>' + esc(data.limits.summary) + '</strong></p>';
        }
        if (data.limits.paragraphs?.length) {
          html += '<div class="prose">' + data.limits.paragraphs.map((p) => '<p>' + esc(p) + '</p>').join('') + '</div>';
        }
        if (data.limits.rival_accounts?.length) {
          html += '<h3>Rival Accounts</h3><ul class="bullet-list">' +
            data.limits.rival_accounts.map((r) => '<li>' + esc(r) + '</li>').join('') + '</ul>';
        }
        if (data.limits.falsifiers?.length) {
          html += '<h3>Falsifiers</h3><ul class="bullet-list">' +
            data.limits.falsifiers.map((f) => '<li>' + esc(f) + '</li>').join('') + '</ul>';
        }
        document.getElementById('limits-body').innerHTML = html;
      }

      // Status filter pills
      const pillsEl = document.getElementById('status-pills');
      function renderPills() {
        const allBtn = '<button type="button" class="status-pill' + (activeStatus === 'all' ? ' active' : '') +
          '" data-status="all">All (' + total + ')</button>';
        const btns = sortedStatuses.map(([st, count]) => {
          const color = STATUS_META[st]?.color || '#94a3b8';
          const desc = STATUS_META[st]?.desc || '';
          return '<button type="button" class="status-pill' + (activeStatus === st ? ' active' : '') +
            '" data-status="' + esc(st) + '" title="' + esc(desc) + '">' +
            '<span class="dot" style="background:' + color + '"></span>' +
            esc(st) + ' (' + count + ')</button>';
        });
        pillsEl.innerHTML = allBtn + btns.join('');
      }
      pillsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.status-pill');
        if (!btn) return;
        activeStatus = btn.dataset.status;
        renderPills();
        renderLedger();
      });

      // Ledger rendering
      const ledgerEl = document.getElementById('ledger-container');
      const countEl = document.getElementById('results-count');

      function getFilteredClaims() {
        const q = searchQuery.trim().toLowerCase();
        return (data.claims || []).filter((c) => {
          if (activeStatus !== 'all' && c.status !== activeStatus) return false;
          if (!q) return true;
          const hay = [c.id, c.claim, c.status, c.status_note, c.basis, c.check, c.section, c.quote]
            .filter(Boolean).join(' ').toLowerCase();
          return hay.includes(q);
        });
      }

      function renderBadge(st) {
        const color = STATUS_META[st]?.color || '#94a3b8';
        return '<span class="status-badge" style="color:' + color + '">' + esc(st) + '</span>';
      }

      function renderLedger() {
        const items = getFilteredClaims();
        countEl.textContent = items.length === total
          ? total + ' claims'
          : 'Showing ' + items.length + ' of ' + total;

        if (items.length === 0) {
          ledgerEl.innerHTML = '<div class="empty-state">No claims match the current filter.</div>';
          return;
        }

        if (viewMode === 'table') {
          ledgerEl.innerHTML = '<div class="table-wrap"><table class="ledger-table">' +
            '<thead><tr><th>ID</th><th>Status</th><th>Claim</th><th>Basis</th><th>Check</th></tr></thead><tbody>' +
            items.map((c) =>
              '<tr><td><span class="claim-id">' + esc(c.id) + '</span></td>' +
              '<td>' + renderBadge(c.status) + (c.status_note ? '<div class="status-note">' + esc(c.status_note) + '</div>' : '') + '</td>' +
              '<td>' + esc(c.claim) + (c.section ? '<div class="status-note">' + esc(c.section) + '</div>' : '') + '</td>' +
              '<td>' + esc(c.basis || '') + '</td>' +
              '<td>' + esc(c.check || '') + '</td></tr>'
            ).join('') +
            '</tbody></table></div>';
          return;
        }

        ledgerEl.innerHTML = '<div class="claim-list">' + items.map((c) =>
          '<article class="claim-card">' +
            '<div class="claim-head">' +
              '<span class="claim-id">' + esc(c.id) + '</span>' +
              renderBadge(c.status) +
              (c.status_note ? '<span class="status-note">' + esc(c.status_note) + '</span>' : '') +
              (c.section ? '<span class="claim-section">' + esc(c.section) + '</span>' : '') +
            '</div>' +
            '<p class="claim-text">' + esc(c.claim) + '</p>' +
            '<div class="claim-meta">' +
              (c.basis ? '<div><strong>Basis:</strong> ' + esc(c.basis) + '</div>' : '') +
              (c.check ? '<div><strong>Check:</strong> ' + esc(c.check) + '</div>' : '') +
            '</div>' +
            (c.quote ? '<blockquote class="claim-quote">“' + esc(c.quote) + '”</blockquote>' : '') +
          '</article>'
        ).join('') + '</div>';
      }

      // Unnumbered tags
      if (Array.isArray(data.unnumbered_tags) && data.unnumbered_tags.length) {
        document.getElementById('unnumbered-card').hidden = false;
        document.getElementById('unnumbered-body').innerHTML =
          '<div class="claim-list">' + data.unnumbered_tags.map((u) =>
            '<article class="claim-card"><div class="claim-head">' + renderBadge(u.status) +
            '<span class="claim-section">' + esc(u.section) + '</span></div>' +
            '<blockquote class="claim-quote">“' + esc(u.quote) + '”</blockquote></article>'
          ).join('') + '</div>';
      }

      // References
      if (Array.isArray(data.references) && data.references.length) {
        document.getElementById('refs-card').hidden = false;
        document.getElementById('refs-body').innerHTML = data.references.map((r) =>
          '<li><code>[@' + esc(r.key) + ']</code> ' + esc(r.citation) + '</li>'
        ).join('');
      }

      document.getElementById('search-input').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderLedger();
      });
      const btnCards = document.getElementById('btn-cards');
      const btnTable = document.getElementById('btn-table');
      btnCards.addEventListener('click', () => {
        viewMode = 'cards';
        btnCards.classList.add('active');
        btnTable.classList.remove('active');
        renderLedger();
      });
      btnTable.addEventListener('click', () => {
        viewMode = 'table';
        btnTable.classList.add('active');
        btnCards.classList.remove('active');
        renderLedger();
      });

      renderPills();
      renderLedger();
    })();
  </script>
</body>
</html>
`;
}

// ---------------------------------------------------------------------------
// CLI Entrypoint
// ---------------------------------------------------------------------------
function printUsage() {
  console.log(`Usage:
  node build-argument-analysis.mjs extract <article-dir|essay.md> [--out-dir <dir>] [--dry-run] [--no-clean] [--render] [--theme <name>] [--essay-url <url>]
  node build-argument-analysis.mjs validate <argument-analysis.json> [--fix-stats]
  node build-argument-analysis.mjs render <argument-analysis.json> [--out-dir <dir>] [--theme <name>] [--essay-url <url>] [--sync-stats]`);
}

function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (!cmd || cmd === '-h' || cmd === '--help') {
    printUsage();
    process.exit(0);
  }

  if (cmd === 'extract') {
    const { values, positionals } = parseArgs({
      args: rest,
      allowPositionals: true,
      options: {
        'out-dir': { type: 'string' },
        'dry-run': { type: 'boolean', default: false },
        'no-clean': { type: 'boolean', default: false },
        render: { type: 'boolean', default: false },
        theme: { type: 'string', default: 'dark' },
        'essay-url': { type: 'string', default: '../index.html' },
      },
    });
    const target = positionals[0];
    if (!target) {
      console.error('Error: extract requires <article-dir|essay.md>');
      process.exit(1);
    }
    const res = extractFromEssay(target);
    const outDir = values['out-dir']
      ? path.resolve(values['out-dir'])
      : path.join(res.articleDir, 'argument-analysis');
    const jsonPath = path.join(outDir, 'argument-analysis.json');

    console.log(JSON.stringify({
      ...res.summary,
      outDir,
      dryRun: values['dry-run'],
      cleanEssay: !values['no-clean'],
      render: values.render,
    }, null, 2));

    if (values['dry-run']) return;

    mkdirSync(outDir, { recursive: true });
    writeFileSync(jsonPath, JSON.stringify(res.analysis, null, 2) + '\n', 'utf8');
    console.log(`Wrote ${jsonPath}`);

    if (!values['no-clean']) {
      writeFileSync(res.essayMdPath, res.cleanedMarkdown, 'utf8');
      console.log(`Cleaned ${res.essayMdPath}`);
    }

    if (values.render) {
      const mdPath = path.join(outDir, 'argument-analysis.md');
      const htmlPath = path.join(outDir, 'index.html');
      writeFileSync(mdPath, renderMarkdown(res.analysis), 'utf8');
      writeFileSync(htmlPath, renderHtml(res.analysis, { theme: values.theme, essayUrl: values['essay-url'] }), 'utf8');
      console.log(`Rendered ${mdPath}`);
      console.log(`Rendered ${htmlPath}`);
    }
    return;
  }

  if (cmd === 'validate') {
    const { values, positionals } = parseArgs({
      args: rest,
      allowPositionals: true,
      options: {
        'fix-stats': { type: 'boolean', default: false },
      },
    });
    const file = positionals[0];
    if (!file) {
      console.error('Error: validate requires <argument-analysis.json>');
      process.exit(1);
    }
    const absFile = path.resolve(file);
    const data = JSON.parse(readFileSync(absFile, 'utf8'));
    if (values['fix-stats'] && Array.isArray(data.claims)) {
      data.stats = computeStats(data.claims, data.unnumbered_tags || []);
      writeFileSync(absFile, JSON.stringify(data, null, 2) + '\n', 'utf8');
    }
    const result = validateAnalysis(data);
    console.log(JSON.stringify(result, null, 2));
    process.exit(result.valid ? 0 : 1);
  }

  if (cmd === 'render') {
    const { values, positionals } = parseArgs({
      args: rest,
      allowPositionals: true,
      options: {
        'out-dir': { type: 'string' },
        theme: { type: 'string', default: 'dark' },
        'essay-url': { type: 'string', default: '../index.html' },
        'sync-stats': { type: 'boolean', default: false },
      },
    });
    const file = positionals[0];
    if (!file) {
      console.error('Error: render requires <argument-analysis.json>');
      process.exit(1);
    }
    const absFile = path.resolve(file);
    const data = JSON.parse(readFileSync(absFile, 'utf8'));
    if (values['sync-stats'] && Array.isArray(data.claims)) {
      data.stats = computeStats(data.claims, data.unnumbered_tags || []);
      writeFileSync(absFile, JSON.stringify(data, null, 2) + '\n', 'utf8');
    }
    const check = validateAnalysis(data);
    if (!check.valid) {
      console.error('Validation failed:', JSON.stringify(check.errors, null, 2));
      process.exit(1);
    }
    const outDir = values['out-dir'] ? path.resolve(values['out-dir']) : path.dirname(absFile);
    mkdirSync(outDir, { recursive: true });
    const mdPath = path.join(outDir, 'argument-analysis.md');
    const htmlPath = path.join(outDir, 'index.html');
    writeFileSync(mdPath, renderMarkdown(data), 'utf8');
    writeFileSync(htmlPath, renderHtml(data, { theme: values.theme, essayUrl: values['essay-url'] }), 'utf8');
    console.log(`Rendered ${mdPath}`);
    console.log(`Rendered ${htmlPath}`);
    return;
  }

  console.error(`Unknown subcommand: ${cmd}`);
  printUsage();
  process.exit(1);
}

main();
