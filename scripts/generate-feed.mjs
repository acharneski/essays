#!/usr/bin/env node
/**
 * scripts/generate-feed.mjs
 *
 * Generates syndication & discovery files from manifest.json:
 *   - feed.xml  (RSS 2.0 with Atom self-link)
 *   - llms.txt  (structured Markdown directory for AI assistants & search engines)
 *
 * Usage:
 *   node scripts/generate-feed.mjs [--base https://essays.cognotik.com]
 */

import { createRequire } from 'node:module';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { canonicalSlug } = require('./url-routes.cjs');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const baseArgIdx = process.argv.indexOf('--base');
const BASE_URL = (
  baseArgIdx !== -1 && process.argv[baseArgIdx + 1]
    ? process.argv[baseArgIdx + 1]
    : 'https://essays.cognotik.com'
).replace(/\/+$/, '');

function xmlEscape(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc2822(isoDate) {
  if (!isoDate) return new Date().toUTCString();
  const d = new Date(`${isoDate}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? new Date().toUTCString() : d.toUTCString();
}

async function main() {
  const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'manifest.json'), 'utf8'));
  const entries = manifest.entries || [];
  const domains = manifest.domains || [];
  const domainMap = new Map(domains.map((d) => [d.id, d]));

  // Sort RSS items newest first, then curated order
  const rssEntries = [...entries].sort((a, b) => {
    const da = a.date_updated || a.date_created || '1970-01-01';
    const db = b.date_updated || b.date_created || '1970-01-01';
    if (db !== da) return db.localeCompare(da);
    return (a.order || 999) - (b.order || 999);
  });

  const itemsXml = rssEntries
    .map((e) => {
      const link = `${BASE_URL}/${canonicalSlug(e.dir)}/`;
      const dom = domainMap.get(e.domain);
      const cats = [dom?.label, ...(e.topics || []).slice(0, 4)].filter(Boolean);
      const catXml = cats.map((c) => `      <category>${xmlEscape(c)}</category>`).join('\n');
      const desc = e.abstract || e.one_line_summary || e.subtitle || e.title;
      return (
        '    <item>\n' +
        `      <title>${xmlEscape(e.title)}</title>\n` +
        `      <link>${xmlEscape(link)}</link>\n` +
        `      <guid isPermaLink="true">${xmlEscape(link)}</guid>\n` +
        `      <pubDate>${xmlEscape(toRfc2822(e.date_updated || e.date_created))}</pubDate>\n` +
        `      <description>${xmlEscape(desc)}</description>\n` +
        (catXml ? `${catXml}\n` : '') +
        '    </item>'
      );
    })
    .join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlEscape(manifest.site?.name || 'Cognotik Essays')}</title>
    <link>${xmlEscape(BASE_URL)}/</link>
    <atom:link href="${xmlEscape(BASE_URL)}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${xmlEscape(
      'Speculative, structural, and technical essays on systems, incentives, institutions, mathematics, physics, and minds.'
    )}</description>
    <language>en-us</language>
    <lastBuildDate>${xmlEscape(new Date().toUTCString())}</lastBuildDate>
    <image>
      <url>${xmlEscape(BASE_URL)}/og-image.png</url>
      <title>${xmlEscape(manifest.site?.name || 'Cognotik Essays')}</title>
      <link>${xmlEscape(BASE_URL)}/</link>
    </image>
${itemsXml}
  </channel>
</rss>
`;

  await fs.writeFile(path.join(ROOT, 'feed.xml'), rssXml, 'utf8');

  // Generate llms.txt
  const llmsLines = [
    '# Cognotik Essays',
    '',
    '> Speculative, structural, and technical essays asking one recurring question: what does a structure reward, and what does it quietly stop counting?',
    '',
    `- Home (3D Library): ${BASE_URL}/`,
    `- Complete Archive: ${BASE_URL}/archive/`,
    `- Machine-Readable Catalog: ${BASE_URL}/manifest.json`,
    `- RSS Feed: ${BASE_URL}/feed.xml`,
    `- Sitemap: ${BASE_URL}/sitemap.xml`,
    '',
  ];

  for (const dom of domains) {
    const domEntries = entries.filter((e) => e.domain === dom.id);
    if (domEntries.length === 0) continue;
    llmsLines.push(`## ${dom.label}`);
    llmsLines.push('');
    llmsLines.push(`${dom.description}`);
    llmsLines.push('');
    for (const e of domEntries) {
      const summary = (e.one_line_summary || e.abstract || '').replace(/\s+/g, ' ').trim();
      llmsLines.push(
        `- [${e.title}](${BASE_URL}/${canonicalSlug(e.dir)}/) (${e.reading_minutes || 10} min, ${(e.word_count || 0).toLocaleString()} words): ${summary}`
      );
    }
    llmsLines.push('');
  }

  llmsLines.push('## Sister Sites');
  llmsLines.push('');
  llmsLines.push('- [Cognotik Games](https://games.cognotik.com/)');
  llmsLines.push('- [Mathematical Explorations](https://math.cognotik.com/)');
  llmsLines.push('- [Cognotik Tools](https://tools.cognotik.com/)');
  llmsLines.push('');

  await fs.writeFile(path.join(ROOT, 'llms.txt'), llmsLines.join('\n'), 'utf8');
  console.log(`Generated feed.xml (${rssEntries.length} items) and llms.txt.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
