#!/usr/bin/env node
/**
 * ingest.mjs
 *
 * Extracts unformatted plain text from an essay file or directory, auto-names
 * a canonical kebab-case slug, and scaffolds articles/<slug>/ for structured
 * parsing, discovery, and cataloging.
 *
 * Usage:
 *   node .agents/skills/cognotik-essay-ingest/scripts/ingest.mjs \
 *     --input <file-or-dir> \
 *     [--out-root articles] \
 *     [--slug <override-slug>] \
 *     [--mode auto|batch|bundle] \
 *     [--overwrite] \
 *     [--dry-run]
 */

import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const SUPPORTED_EXTS = new Set([
  '.md',
  '.markdown',
  '.html',
  '.htm',
  '.txt',
  '.pdf',
  '.docx',
  '.rtf',
  '.odt',
  '.epub',
]);

const GENERIC_STEMS = new Set([
  'index',
  'page',
  'essay',
  'article',
  'draft',
  'document',
  'doc',
  'untitled',
  'readme',
  'notes',
  'text',
  'source',
  'main',
]);

function getArg(flag, fallback = undefined) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  return fallback;
}

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`Usage:
  node ingest.mjs --input <file-or-dir> [--out-root articles] [--slug <slug>] [--mode auto|batch|bundle] [--overwrite] [--dry-run]`);
  process.exit(0);
}

const inputArg = getArg('--input');
const outRoot = path.resolve(getArg('--out-root', 'articles'));
const slugOverride = getArg('--slug');
const mode = getArg('--mode', 'auto');
const overwrite = process.argv.includes('--overwrite');
const dryRun = process.argv.includes('--dry-run');

if (!inputArg) {
  console.error('Error: --input <file-or-dir> is required.');
  process.exit(1);
}

const inputPath = path.resolve(inputArg);
if (!fs.existsSync(inputPath)) {
  console.error(`Error: Input path not found: ${inputPath}`);
  process.exit(1);
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function slugify(raw, maxLen = 72) {
  const ascii = String(raw || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
  if (!ascii) return 'untitled-essay';
  if (ascii.length <= maxLen) return ascii;
  const cut = ascii.slice(0, maxLen);
  const lastDash = cut.lastIndexOf('-');
  return (lastDash > 16 ? cut.slice(0, lastDash) : cut).replace(/-+$/g, '');
}

function decodeHtmlEntities(str) {
  const named = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    mdash: ' — ',
    ndash: ' - ',
    hellip: '...',
    lsquo: "'",
    rsquo: "'",
    ldquo: '"',
    rdquo: '"',
    copy: '(c)',
    bull: '-',
    middot: '·',
  };
  return str
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&([a-zA-Z]+);/g, (m, name) => (name in named ? named[name] : m));
}

function parseSimpleYamlFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { frontmatter: null, body: text };
  const fm = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    let val = kv[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    } else if (val.startsWith('[') && val.endsWith(']')) {
      val = val
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
    } else if (val === 'true') {
      val = true;
    } else if (val === 'false') {
      val = false;
    }
    fm[kv[1]] = val;
  }
  return { frontmatter: fm, body: text.slice(match[0].length) };
}

function stripMarkdownToPlainText(raw) {
  const { frontmatter, body } = parseSimpleYamlFrontmatter(raw);
  const h1Match = body.match(/^#\s+(.+)$/m);
  const detectedTitle =
    (frontmatter && typeof frontmatter.title === 'string' && frontmatter.title) ||
    (h1Match ? h1Match[1].trim() : null);

  let text = body.replace(/\r\n/g, '\n');
  // Remove HTML comments
  text = text.replace(/<!--[\s\S]*?-->/g, '');
  // Unwrap fenced code blocks (keep inner content, drop fence markers)
  text = text.replace(/^[`~]{3,}[^\n]*\n([\s\S]*?)^[`~]{3,}\s*$/gm, '$1');
  // Strip heading hashes while keeping heading text
  text = text.replace(/^#{1,6}\s+(.+?)\s*#*$/gm, '$1');
  // Strip horizontal rules
  text = text.replace(/^\s*(?:---+|\*\*\*+|___+)\s*$/gm, '');
  // Strip blockquote markers
  text = text.replace(/^>\s?/gm, '');
  // Convert markdown images ![alt](url) -> alt
  text = text.replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1');
  // Convert markdown links [label](url) -> label
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  // Strip inline emphasis & code backticks
  text = text.replace(/`([^`]+)`/g, '$1');
  text = text.replace(/\*\*([^*]+)\*\*/g, '$1');
  text = text.replace(/__([^_]+)__/g, '$1');
  text = text.replace(/(?<!\w)\*([^*\n]+)\*(?!\w)/g, '$1');
  text = text.replace(/(?<!\w)_([^_\n]+)_(?!\w)/g, '$1');
  // Normalize pipe table rows into readable lines (drop alignment rows)
  text = text.replace(/^\s*\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?\s*$/gm, '');
  text = text.replace(/^\s*\|(.+)\|\s*$/gm, (_, row) =>
    row
      .split('|')
      .map((c) => c.trim())
      .filter(Boolean)
      .join(' | ')
  );
  // Strip list bullets/numbers gently while preserving text
  text = text.replace(/^\s*[-*+]\s+/gm, '');
  text = text.replace(/^\s*\d+\.\s+/gm, '');
  // Collapse excessive blank lines
  text = text
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return {
    plainText: text + '\n',
    detectedTitle,
    frontmatter,
  };
}

function stripHtmlToPlainText(raw) {
  const titleMatch = raw.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const h1Match = raw.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const cleanInline = (s) =>
    decodeHtmlEntities(String(s || '').replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim();
  const detectedTitle = cleanInline(h1Match?.[1]) || cleanInline(titleMatch?.[1]) || null;

  // Prefer <main> or <article> or <body>
  const bodyMatch =
    raw.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i) ||
    raw.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i) ||
    raw.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  let html = bodyMatch ? bodyMatch[1] : raw;

  // Remove non-content blocks
  html = html.replace(/<(script|style|noscript|svg|template|nav|footer|aside)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  html = html.replace(/<!--[\s\S]*?-->/g, '');
  // Block boundaries -> newlines
  html = html.replace(/<br\s*\/?>/gi, '\n');
  html = html.replace(/<\/(p|div|section|article|h[1-6]|li|blockquote|pre|tr|header|figcaption)>/gi, '\n\n');
  html = html.replace(/<(td|th)\b[^>]*>/gi, ' | ');
  // Strip remaining tags
  html = html.replace(/<[^>]+>/g, '');
  html = decodeHtmlEntities(html);

  const plainText =
    html
      .replace(/\r\n/g, '\n')
      .split(/\n{2,}/)
      .map((block) => block.replace(/[ \t\n]+/g, ' ').trim())
      .filter(Boolean)
      .join('\n\n') + '\n';

  return { plainText, detectedTitle, frontmatter: null };
}

function extractFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const rawBuf = fs.readFileSync(filePath);
  const sha256 = sha256Buffer(rawBuf);

  if (ext === '.md' || ext === '.markdown') {
    const res = stripMarkdownToPlainText(rawBuf.toString('utf8'));
    return { ...res, format: 'markdown', sha256, ext };
  }
  if (ext === '.html' || ext === '.htm') {
    const res = stripHtmlToPlainText(rawBuf.toString('utf8'));
    return { ...res, format: 'html', sha256, ext };
  }
  if (ext === '.txt') {
    const plainText =
      rawBuf
        .toString('utf8')
        .replace(/\r\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim() + '\n';
    return { plainText, detectedTitle: null, frontmatter: null, format: 'text', sha256, ext };
  }
  if (ext === '.pdf') {
    const out = execFileSync('pdftotext', [filePath, '-'], { encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 });
    const plainText = out.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
    return { plainText, detectedTitle: null, frontmatter: null, format: 'pdf', sha256, ext };
  }
  if (['.docx', '.rtf', '.odt', '.epub'].includes(ext)) {
    const out = execFileSync('pandoc', [filePath, '-t', 'plain', '--wrap=none'], {
      encoding: 'utf8',
      maxBuffer: 50 * 1024 * 1024,
    });
    const plainText = out.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
    const format = ext === '.docx' ? 'docx' : ext === '.rtf' ? 'rtf' : 'other';
    return { plainText, detectedTitle: null, frontmatter: null, format, sha256, ext };
  }
  throw new Error(`Unsupported file extension: ${ext}`);
}

function chooseTitleAndSlug({ explicitSlug, frontmatter, detectedTitle, sourceName, plainText }) {
  const firstLine =
    plainText
      .split('\n')
      .map((l) => l.trim())
      .find((l) => l.length >= 4 && !/^reader note:/i.test(l)) || 'Untitled Essay';
  const cleanFirstLine = firstLine.split(/\s+/).slice(0, 10).join(' ');
  const stem = path.basename(sourceName, path.extname(sourceName));
  const stemClean = stem.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();

  const title =
    (frontmatter && typeof frontmatter.title === 'string' && frontmatter.title.trim()) ||
    (detectedTitle && detectedTitle.trim()) ||
    (!GENERIC_STEMS.has(stem.toLowerCase()) ? stemClean : cleanFirstLine);

  if (explicitSlug) {
    return { title, baseSlug: slugify(explicitSlug), autoNameSource: 'cli-flag' };
  }
  if (frontmatter && typeof frontmatter.slug === 'string' && frontmatter.slug.trim()) {
    return { title, baseSlug: slugify(frontmatter.slug), autoNameSource: 'frontmatter-slug' };
  }
  if (detectedTitle && detectedTitle.trim()) {
    return { title, baseSlug: slugify(detectedTitle), autoNameSource: 'detected-title' };
  }
  if (!GENERIC_STEMS.has(stem.toLowerCase())) {
    return { title, baseSlug: slugify(stem), autoNameSource: 'filename' };
  }
  return { title, baseSlug: slugify(cleanFirstLine), autoNameSource: 'first-line' };
}

function resolveUniqueSlug(baseSlug, sha256) {
  let candidate = baseSlug;
  let counter = 2;
  while (true) {
    const dir = path.join(outRoot, candidate);
    if (!fs.existsSync(dir)) return candidate;
    if (overwrite) return candidate;
    const metaPath = path.join(dir, 'ingest-meta.json');
    if (fs.existsSync(metaPath)) {
      try {
        const existing = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
        if (existing.sha256 === sha256) return candidate;
      } catch {
        // fall through to suffix
      }
    }
    candidate = `${baseSlug}-${counter++}`;
  }
}

function countWords(text) {
  const m = text.trim().match(/\S+/g);
  return m ? m.length : 0;
}

function buildEssayJsonSkeleton({ slug, title, frontmatter, meta }) {
  const fm = frontmatter || {};
  const today = new Date().toISOString().slice(0, 10);
  return {
    schema_version: '1.1.0',
    slug,
    title,
    subtitle: typeof fm.subtitle === 'string' ? fm.subtitle : null,
    authors: [],
    in_language: 'en',
    date_created: typeof fm.date_created === 'string' ? fm.date_created : today,
    date_updated: typeof fm.date_updated === 'string' ? fm.date_updated : today,
    classification: {
      type: typeof fm.type === 'string' ? fm.type : 'essay',
      mode: typeof fm.mode === 'string' ? fm.mode : 'argumentative',
      voice: typeof fm.voice === 'string' ? fm.voice : 'author',
      persona: typeof fm.persona === 'string' ? fm.persona : null,
      numbering: typeof fm.numbering === 'string' ? fm.numbering : 'roman',
      ledger: typeof fm.ledger === 'string' ? fm.ledger : 'required',
      math: Boolean(fm.math),
      code_languages: Array.isArray(fm.code) ? fm.code : [],
      lifecycle: 'ingested',
      content_flags: Array.isArray(fm.content_flags) ? fm.content_flags.map((s) => slugify(s)) : [],
    },
    abstract: 'TODO: Replace with 2-4 sentence summary after parsing extracted.txt.',
    one_line_summary: 'TODO: Replace with single-sentence catalog summary.',
    central_question: null,
    topics: Array.isArray(fm.topics) ? fm.topics.map((s) => slugify(s)) : [],
    tags: [],
    thesis: {
      statement: 'TODO: Extract primary thesis statement.',
      epistemic_status: 'interpretation',
      qualifiers: [],
      underlying_assumptions: [],
    },
    points: [],
    counterpoints: [],
    examples: [],
    falsifiers: [],
    definitions: [],
    claims: [],
    argument_graph: [],
    sections: [],
    citations: [],
    cross_references: {
      responds_to: Array.isArray(fm.responds_to) ? fm.responds_to : [],
      see_also: Array.isArray(fm.see_also) ? fm.see_also : [],
      mentions_missing_works: [],
    },
    source: {
      original_path: meta.original_path,
      format: meta.format,
      sha256: meta.sha256,
      ingested_at: meta.ingested_at,
      word_count: meta.word_count,
      auto_name_source: meta.auto_name_source,
      extracted_text_path: 'extracted.txt',
    },
    schema_feedback: {
      fit_rating: 'clean',
      notes: 'TODO: Record any schema friction or deficiencies observed during parsing.',
      deficiencies: [],
      unmapped_elements: [],
    },
  };
}

function ingestSingleFile(filePath, explicitSlug) {
  const extracted = extractFile(filePath);
  const relOriginal = path.relative(process.cwd(), filePath) || filePath;
  const { title, baseSlug, autoNameSource } = chooseTitleAndSlug({
    explicitSlug,
    frontmatter: extracted.frontmatter,
    detectedTitle: extracted.detectedTitle,
    sourceName: path.basename(filePath),
    plainText: extracted.plainText,
  });
  const slug = resolveUniqueSlug(baseSlug, extracted.sha256);
  const articleDir = path.join(outRoot, slug);
  const ingestedAt = new Date().toISOString();
  const wordCount = countWords(extracted.plainText);
  const savedSourceName = extracted.format === 'markdown' ? 'essay.md' : `source${extracted.ext}`;

  const meta = {
    slug,
    title,
    original_path: relOriginal,
    saved_source_path: savedSourceName,
    format: extracted.format,
    sha256: extracted.sha256,
    ingested_at: ingestedAt,
    word_count: wordCount,
    auto_name_source: autoNameSource,
    detected_title: extracted.detectedTitle,
    detected_frontmatter: extracted.frontmatter,
    extracted_text_path: 'extracted.txt',
  };

  if (!dryRun) {
    fs.mkdirSync(articleDir, { recursive: true });
    fs.copyFileSync(filePath, path.join(articleDir, savedSourceName));
    fs.writeFileSync(path.join(articleDir, 'extracted.txt'), extracted.plainText, 'utf8');
    fs.writeFileSync(path.join(articleDir, 'ingest-meta.json'), JSON.stringify(meta, null, 2) + '\n', 'utf8');
    const jsonPath = path.join(articleDir, 'essay.json');
    if (overwrite || !fs.existsSync(jsonPath)) {
      const skeleton = buildEssayJsonSkeleton({ slug, title, frontmatter: extracted.frontmatter, meta });
      fs.writeFileSync(jsonPath, JSON.stringify(skeleton, null, 2) + '\n', 'utf8');
    }
  }

  return {
    slug,
    title,
    article_dir: path.relative(process.cwd(), articleDir),
    original_path: relOriginal,
    format: extracted.format,
    word_count: wordCount,
    auto_name_source: autoNameSource,
    dry_run: dryRun,
  };
}

function listSupportedFiles(dirPath) {
  const results = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dirPath, entry.name);
    if (entry.isFile() && SUPPORTED_EXTS.has(path.extname(entry.name).toLowerCase())) {
      results.push(full);
    }
  }
  return results;
}

function ingestDirectoryBundle(dirPath, explicitSlug) {
  const files = listSupportedFiles(dirPath);
  if (files.length === 0) {
    throw new Error(`No supported essay files found in directory: ${dirPath}`);
  }
  const parts = files.map((f) => ({ file: f, ...extractFile(f) }));
  const combinedText = parts.map((p) => p.plainText.trim()).join('\n\n') + '\n';
  const sha256 = sha256Buffer(Buffer.from(combinedText, 'utf8'));
  const relOriginal = path.relative(process.cwd(), dirPath) || dirPath;
  const firstTitled = parts.find((p) => p.detectedTitle || p.frontmatter?.title);

  const { title, baseSlug, autoNameSource } = chooseTitleAndSlug({
    explicitSlug,
    frontmatter: firstTitled?.frontmatter || null,
    detectedTitle: firstTitled?.detectedTitle || null,
    sourceName: path.basename(dirPath),
    plainText: combinedText,
  });
  const slug = resolveUniqueSlug(baseSlug, sha256);
  const articleDir = path.join(outRoot, slug);
  const ingestedAt = new Date().toISOString();
  const wordCount = countWords(combinedText);

  const meta = {
    slug,
    title,
    original_path: relOriginal,
    format: 'directory',
    sha256,
    ingested_at: ingestedAt,
    word_count: wordCount,
    auto_name_source: autoNameSource,
    bundle_files: files.map((f) => path.relative(process.cwd(), f)),
    extracted_text_path: 'extracted.txt',
  };

  if (!dryRun) {
    fs.mkdirSync(articleDir, { recursive: true });
    fs.writeFileSync(
      path.join(articleDir, 'source-manifest.json'),
      JSON.stringify({ directory: relOriginal, files: meta.bundle_files }, null, 2) + '\n',
      'utf8'
    );
    fs.writeFileSync(path.join(articleDir, 'extracted.txt'), combinedText, 'utf8');
    fs.writeFileSync(path.join(articleDir, 'ingest-meta.json'), JSON.stringify(meta, null, 2) + '\n', 'utf8');
    const jsonPath = path.join(articleDir, 'essay.json');
    if (overwrite || !fs.existsSync(jsonPath)) {
      const skeleton = buildEssayJsonSkeleton({ slug, title, frontmatter: firstTitled?.frontmatter, meta });
      fs.writeFileSync(jsonPath, JSON.stringify(skeleton, null, 2) + '\n', 'utf8');
    }
  }

  return {
    slug,
    title,
    article_dir: path.relative(process.cwd(), articleDir),
    original_path: relOriginal,
    format: 'directory',
    word_count: wordCount,
    bundle_file_count: files.length,
    auto_name_source: autoNameSource,
    dry_run: dryRun,
  };
}

const stat = fs.statSync(inputPath);
const ingested = [];

if (stat.isFile()) {
  ingested.push(ingestSingleFile(inputPath, slugOverride));
} else if (stat.isDirectory()) {
  const effectiveMode = mode === 'auto' ? 'batch' : mode;
  if (effectiveMode === 'bundle') {
    ingested.push(ingestDirectoryBundle(inputPath, slugOverride));
  } else {
    const files = listSupportedFiles(inputPath);
    if (files.length === 0) {
      console.error(`Error: No supported essay files found in ${inputPath}`);
      process.exit(1);
    }
    for (const f of files) {
      ingested.push(ingestSingleFile(f, files.length === 1 ? slugOverride : undefined));
    }
  }
}

console.log(JSON.stringify({ ok: true, count: ingested.length, articles: ingested }, null, 2));
