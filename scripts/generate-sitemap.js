#!/usr/bin/env node
/**
 * Sitemap generator for Cognotik Essays.
 * - Reads manifest.json and emits sitemap.xml with root, archive hub,
 *   all canonical essay URLs (with Video Sitemap entries when present),
 *   and companion presentations / interactive HTML editions.
 * - Zero runtime dependencies (Node core only).
 *
 * Usage:
 *   node scripts/generate-sitemap.js [--base https://essays.cognotik.com]
 */

import { createRequire } from 'node:module';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { mapLocalPathToPublicKey, publicKeyToUrlPath } = require('./url-routes.cjs');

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

async function main() {
  const manifestPath = path.join(ROOT, 'manifest.json');
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  const today = new Date().toISOString().split('T')[0];

  const urls = [
    {
      loc: `${BASE_URL}/`,
      localFile: 'index.html',
      lastmod: today,
      changefreq: 'weekly',
      priority: '1.0',
    },
    {
      loc: `${BASE_URL}/archive/`,
      localFile: 'articles/index.html',
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.9',
    },
  ];

  let hasVideos = false;

  for (const entry of manifest.entries || []) {
    const lastmod = entry.date_updated || entry.date_created || today;
    const entryLocal = `${entry.dir}/index.html`;
    const loc = `${BASE_URL}${publicKeyToUrlPath(mapLocalPathToPublicKey(entryLocal))}`;
    const urlItem = {
      loc,
      localFile: entryLocal,
      lastmod,
      changefreq: 'monthly',
      priority: '0.8',
    };

    if (entry.video) {
      hasVideos = true;
      urlItem.video = {
        thumbnail_loc: `${BASE_URL}/og-image.png`,
        title: `${entry.title} — Narrated Video`,
        description: entry.one_line_summary || entry.abstract || entry.title,
        content_loc: `${BASE_URL}/${mapLocalPathToPublicKey(entry.video)}`,
        publication_date: lastmod,
      };
    }

    urls.push(urlItem);

    if (entry.format === 'html' && entry.contentFile && !entry.contentFile.endsWith('/index.html')) {
      urls.push({
        loc: `${BASE_URL}${publicKeyToUrlPath(mapLocalPathToPublicKey(entry.contentFile))}`,
        localFile: entry.contentFile,
        lastmod,
        changefreq: 'monthly',
        priority: '0.7',
      });
    }

    const seenFacetLocs = new Set();
    if (entry.presentation) {
      const presLoc = `${BASE_URL}${publicKeyToUrlPath(mapLocalPathToPublicKey(entry.presentation))}`;
      seenFacetLocs.add(presLoc);
      urls.push({
        loc: presLoc,
        localFile: entry.presentation,
        lastmod,
        changefreq: 'monthly',
        priority: '0.7',
      });
    }

    for (const [facetId, facet] of Object.entries(entry.facets || {})) {
      if (!facet || facet.format !== 'html' || !facet.href || facetId === 'presentation') continue;
      const facetLocal = facet.href.endsWith('/') ? `${facet.href}index.html` : facet.href;
      const facetLoc = `${BASE_URL}${publicKeyToUrlPath(mapLocalPathToPublicKey(facetLocal))}`;
      if (seenFacetLocs.has(facetLoc)) continue;
      seenFacetLocs.add(facetLoc);
      urls.push({
        loc: facetLoc,
        localFile: facetLocal,
        lastmod,
        changefreq: 'monthly',
        priority: '0.6',
      });
    }
  }

  // Verify every emitted URL maps to an existing, canonical, indexable file
  const verifiedUrls = [];
  const skipped = [];
  for (const u of urls) {
    const rel = u.loc.startsWith(`${BASE_URL}/`) ? u.loc.slice(BASE_URL.length + 1) : '';
    if (rel.endsWith('/index.html') || rel === 'index.html') {
      skipped.push({ loc: u.loc, reason: 'non-canonical /index.html' });
      continue;
    }
    const filePath = path.join(ROOT, u.localFile);
    try {
      const html = await fs.readFile(filePath, 'utf8');
      if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html)) {
        skipped.push({ loc: u.loc, reason: 'noindex' });
        continue;
      }
      if (/<meta[^>]+http-equiv=["']refresh["']/i.test(html)) {
        skipped.push({ loc: u.loc, reason: 'meta-refresh redirect' });
        continue;
      }
      verifiedUrls.push(u);
    } catch {
      skipped.push({ loc: u.loc, reason: `missing file (${path.relative(ROOT, filePath)})` });
    }
  }
  if (skipped.length > 0) {
    console.warn(`Skipped ${skipped.length} non-indexable/missing sitemap URL(s):`, skipped);
  }

  const body = verifiedUrls
    .map((u) => {
      const videoBlock = u.video
        ? '\n    <video:video>\n' +
          `      <video:thumbnail_loc>${xmlEscape(u.video.thumbnail_loc)}</video:thumbnail_loc>\n` +
          `      <video:title>${xmlEscape(u.video.title)}</video:title>\n` +
          `      <video:description>${xmlEscape(u.video.description)}</video:description>\n` +
          `      <video:content_loc>${xmlEscape(u.video.content_loc)}</video:content_loc>\n` +
          `      <video:publication_date>${xmlEscape(u.video.publication_date)}</video:publication_date>\n` +
          '    </video:video>'
        : '';
      return (
        '  <url>\n' +
        `    <loc>${xmlEscape(u.loc)}</loc>\n` +
        `    <lastmod>${xmlEscape(u.lastmod)}</lastmod>\n` +
        `    <changefreq>${u.changefreq}</changefreq>\n` +
        `    <priority>${u.priority}</priority>` +
        videoBlock +
        '\n  </url>'
      );
    })
    .join('\n');

  const ns = hasVideos
    ? 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"'
    : 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    `<urlset ${ns}>\n` +
    body +
    '\n</urlset>\n';

  await fs.writeFile(path.join(ROOT, 'sitemap.xml'), xml, 'utf8');
  console.log(`Generated sitemap.xml with ${verifiedUrls.length} URLs.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
