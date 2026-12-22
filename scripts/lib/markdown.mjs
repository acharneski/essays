/**
 * scripts/lib/markdown.mjs
 *
 * Lightweight, zero-dependency GFM Markdown-to-HTML renderer tailored for
 * static pre-rendering of Cognotik Essays at build time.
 *
 * Supports:
 * - YAML frontmatter stripping
 * - ATX headings (# .. ######) with unique slug IDs and TOC extraction
 * - Fenced code blocks (``` / ~~~)
 * - GFM pipe tables (with column alignment)
 * - Blockquotes (multi-line & nested paragraphs)
 * - Unordered & ordered lists (including simple nested lists)
 * - Horizontal rules
 * - Inline code, links, images, bold, italic, strikethrough, autolinks
 * - Preserves LaTeX math spans ($...$ and $$...$$) without mangling underscores
 */

export function escapeHtml(str) {
  return String(str ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

export function slugifyHeading(text) {
  return (
    String(text || '')
      .toLowerCase()
      .replace(/`[^`]*`/g, (m) => m.slice(1, -1))
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_~]+/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-') || 'section'
  );
}

function sanitizeUrl(url) {
  const trimmed = String(url || '').trim();
  if (/^(javascript|vbscript|data:text\/html):/i.test(trimmed)) return '#';
  return trimmed;
}

function renderInline(raw) {
  if (!raw) return '';

  // Protect code spans and math spans with placeholders so emphasis rules don't touch them
  const tokens = [];
  const hold = (html) => {
    const idx = tokens.length;
    tokens.push(html);
    return `\u0000T${idx}\u0000`;
  };

  let s = String(raw);

  // 1. Inline code spans (`code` or ``code``)
  s = s.replace(/(`+)([\s\S]*?)\1/g, (_, _ticks, code) => hold(`<code>${escapeHtml(code.trim())}</code>`));

  // 2. Display math $$...$$ and inline math $...$
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, (m) => hold(`<span class="math-display">${escapeHtml(m)}</span>`));
  s = s.replace(/(^|[^\\$])\$([^\s$](?:[^$\n]*?[^\s$])?)\$(?!\d)/g, (_, pre, expr) => {
    return pre + hold(`<span class="math-inline">$${escapeHtml(expr)}$</span>`);
  });

  // 3. Images ![alt](url "title")
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, alt, url, title) => {
    const safeUrl = escapeHtml(sanitizeUrl(url));
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
    return hold(`<img src="${safeUrl}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async"${titleAttr} />`);
  });

  // 4. Links [label](url "title")
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, label, url, title) => {
    const safeUrl = sanitizeUrl(url);
    const isExt = /^https?:\/\//i.test(safeUrl);
    const extAttrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
    // Render nested inline formatting inside link label
    const inner = renderInline(label);
    return hold(`<a href="${escapeHtml(safeUrl)}"${titleAttr}${extAttrs}>${inner}</a>`);
  });

  // 5. Autolinks <https://...>
  s = s.replace(/<(https?:\/\/[^>\s]+)>/g, (_, url) => {
    const safeUrl = escapeHtml(sanitizeUrl(url));
    return hold(`<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeUrl}</a>`);
  });

  // 6. Escape remaining HTML characters
  s = escapeHtml(s);

  // 7. Strikethrough ~~text~~
  s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  // 8. Bold + Italic ***text***
  s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');

  // 9. Bold **text** and __text__
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^\w])__([^_]+)__(?=[^\w]|$)/g, '$1<strong>$2</strong>');

  // 10. Italic *text* and _text_
  s = s.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  s = s.replace(/(^|[^\w])_([^_\n]+)_(?=[^\w]|$)/g, '$1<em>$2</em>');

  // 11. Restore placeholders
  s = s.replace(/\u0000T(\d+)\u0000/g, (_, idx) => tokens[Number(idx)]);
  return s;
}

function isTableSeparator(line) {
  return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  // Split on unescaped pipes
  const cells = [];
  let cur = '';
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed[i] === '\\' && trimmed[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (trimmed[i] === '|') {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += trimmed[i];
    }
  }
  cells.push(cur.trim());
  return cells;
}

function parseAlignments(sepLine) {
  return splitTableRow(sepLine).map((cell) => {
    const left = cell.startsWith(':');
    const right = cell.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    if (left) return 'left';
    return null;
  });
}

function isBlockStart(line, nextLine) {
  const t = line.trim();
  if (!t) return true;
  if (/^(```|~~~)/.test(t)) return true;
  if (/^#{1,6}\s+/.test(t)) return true;
  if (/^(\*{3,}|-{3,}|_{3,})$/.test(t)) return true;
  if (/^>\s?/.test(t)) return true;
  if (/^[-*+]\s+/.test(t)) return true;
  if (/^\d+\.\s+/.test(t)) return true;
  if (t.includes('|') && nextLine && isTableSeparator(nextLine)) return true;
  return false;
}

/**
 * Render Markdown to HTML.
 *
 * @param {string} markdown
 * @param {{ demoteH1?: boolean, stripLeadingH1?: boolean }} [options]
 * @returns {{ html: string, headings: Array<{ level: number, id: string, text: string }> }}
 */
export function renderMarkdown(markdown, options = {}) {
  const { demoteH1 = true, stripLeadingH1 = true } = options;

  // Strip UTF-8 BOM and YAML frontmatter
  let src = String(markdown || '')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .replace(/^---\n[\s\S]*?\n---\n+/, '');

  const lines = src.split('\n');
  const out = [];
  const headings = [];
  const usedIds = new Map();
  let strippedFirstH1 = false;
  let i = 0;

  function uniqueId(rawText) {
    const base = slugifyHeading(rawText);
    const count = usedIds.get(base) || 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  }

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Blank line
    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    const fenceMatch = trimmed.match(/^(```+|~~~+)\s*([^\s`]*)/);
    if (fenceMatch) {
      const fence = fenceMatch[1][0];
      const fenceLen = fenceMatch[1].length;
      const lang = fenceMatch[2] || '';
      i++;
      const codeLines = [];
      const closeRe = new RegExp(`^\\s*${fence}{${fenceLen},}\\s*$`);
      while (i < lines.length && !closeRe.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const langClass = lang ? ` class="language-${escapeHtml(lang)}"` : '';
      out.push(`<pre><code${langClass}>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    // Display math block ($$ on its own line)
    if (trimmed === '$$') {
      i++;
      const mathLines = [];
      while (i < lines.length && lines[i].trim() !== '$$') {
        mathLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      out.push(`<p class="math-block">$$\n${escapeHtml(mathLines.join('\n'))}\n$$</p>`);
      continue;
    }

    // ATX Heading
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*?)\s*#*$/);
    if (headingMatch) {
      const rawLevel = headingMatch[1].length;
      const rawText = headingMatch[2].trim();
      i++;
      if (rawLevel === 1 && stripLeadingH1 && !strippedFirstH1 && out.length === 0) {
        strippedFirstH1 = true;
        continue;
      }
      const level = demoteH1 && rawLevel === 1 ? 2 : Math.min(6, rawLevel);
      const id = uniqueId(rawText);
      const plainText = rawText
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[`*_~]/g, '')
        .trim();
      if (level <= 3) {
        headings.push({ level, id, text: plainText });
      }
      out.push(`<h${level} id="${escapeHtml(id)}">${renderInline(rawText)}</h${level}>`);
      continue;
    }

    // Horizontal rule
    if (/^(\*{3,}|-{3,}|_{3,})$/.test(trimmed)) {
      out.push('<hr />');
      i++;
      continue;
    }

    // GFM Table
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(lines[i]);
      const aligns = parseAlignments(lines[i + 1]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      const thHtml = headers
        .map((cell, idx) => {
          const align = aligns[idx] ? ` style="text-align:${aligns[idx]}"` : '';
          return `<th${align}>${renderInline(cell)}</th>`;
        })
        .join('');
      const trHtml = rows
        .map((row) => {
          const tds = headers
            .map((_, idx) => {
              const align = aligns[idx] ? ` style="text-align:${aligns[idx]}"` : '';
              return `<td${align}>${renderInline(row[idx] ?? '')}</td>`;
            })
            .join('');
          return `<tr>${tds}</tr>`;
        })
        .join('\n');
      out.push(
        `<div class="table-wrap"><table><thead><tr>${thHtml}</tr></thead><tbody>${trHtml}</tbody></table></div>`
      );
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(trimmed)) {
      const quoteLines = [];
      while (i < lines.length && (/^\s*>\s?/.test(lines[i]) || (lines[i].trim() && quoteLines.length > 0 && !isBlockStart(lines[i], lines[i + 1])))) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      const inner = renderMarkdown(quoteLines.join('\n'), {
        demoteH1: true,
        stripLeadingH1: false,
      });
      out.push(`<blockquote>${inner.html}</blockquote>`);
      continue;
    }

    // Unordered or Ordered List
    const ulMatch = line.match(/^(\s*)[-*+]\s+(.*)$/);
    const olMatch = line.match(/^(\s*)\d+\.\s+(.*)$/);
    if (ulMatch || olMatch) {
      const isOrdered = Boolean(olMatch);
      const tag = isOrdered ? 'ol' : 'ul';
      const itemRe = isOrdered ? /^\s*\d+\.\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
      const items = [];
      while (i < lines.length) {
        const m = lines[i].match(itemRe);
        if (m) {
          items.push(m[1]);
          i++;
          // Continuation lines indented under the list item
          while (
            i < lines.length &&
            lines[i].trim() &&
            !itemRe.test(lines[i]) &&
            /^\s{2,}/.test(lines[i])
          ) {
            items[items.length - 1] += ' ' + lines[i].trim();
            i++;
          }
        } else if (!lines[i].trim() && i + 1 < lines.length && itemRe.test(lines[i + 1])) {
          i++;
        } else {
          break;
        }
      }
      const liHtml = items.map((item) => `<li>${renderInline(item)}</li>`).join('\n');
      out.push(`<${tag}>\n${liHtml}\n</${tag}>`);
      continue;
    }

    // Paragraph
    const paraLines = [];
    while (i < lines.length && lines[i].trim()) {
      if (paraLines.length > 0 && isBlockStart(lines[i], lines[i + 1])) break;
      paraLines.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${renderInline(paraLines.join(' '))}</p>`);
  }

  return { html: out.join('\n'), headings };
}
