'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Single source of truth for canonical URL path mapping on essays.cognotik.com.
 *
 * Maps repository/build paths to clean, flat public S3 keys / URLs:
 *   articles/index.html                               -> archive/index.html                (/archive/)
 *   articles/<slug>/presentation/presentation.html    -> <pubSlug>/presentation/index.html (/<pubSlug>/presentation/)
 *   articles/<slug>/lab.html                          -> <pubSlug>/lab/index.html          (/<pubSlug>/lab/)
 *   articles/<slug>/quiz.html                         -> <pubSlug>/quiz/index.html         (/<pubSlug>/quiz/)
 *   articles/<slug>/<rest>                            -> <pubSlug>/<rest>                  (/<pubSlug>/<rest>)
 */

let UNTITLED_MAP = {};
try {
  UNTITLED_MAP = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'slug-redirects.json'), 'utf8')
  );
} catch {
  UNTITLED_MAP = {};
}

function canonicalSlug(slug) {
  const s = String(slug || '').trim().replace(/^articles\//, '').replace(/\/+$/, '');
  const m = s.match(/^untitled-essay-(\d+)$/);
  if (m && UNTITLED_MAP[m[1]]) return UNTITLED_MAP[m[1]];
  return s;
}

function mapLocalPathToPublicKey(relPosix) {
  const p = String(relPosix || '').replace(/^\/+/, '');
  if (!p) return p;

  if (p === 'articles/index.html') return 'archive/index.html';

  const artMatch = p.match(/^articles\/([^/]+)\/(.+)$/);
  if (artMatch) {
    const slug = canonicalSlug(artMatch[1]);
    const rest = artMatch[2];
    if (rest === 'presentation/presentation.html') return `${slug}/presentation/index.html`;
    if (rest === 'lab.html') return `${slug}/lab/index.html`;
    if (rest === 'quiz.html') return `${slug}/quiz/index.html`;
    return `${slug}/${rest}`;
  }

  return p;
}

function publicKeyToUrlPath(key) {
  let k = String(key || '').replace(/^\/+/, '');
  if (!k || k === 'index.html') return '/';
  if (k.endsWith('/index.html')) {
    return '/' + k.slice(0, -'index.html'.length);
  }
  return '/' + k;
}

function localPathToUrlPath(relPosix) {
  const key = mapLocalPathToPublicKey(relPosix);
  if (!key) return null;
  return publicKeyToUrlPath(key);
}

module.exports = {
  UNTITLED_MAP,
  canonicalSlug,
  mapLocalPathToPublicKey,
  publicKeyToUrlPath,
  localPathToUrlPath,
};
