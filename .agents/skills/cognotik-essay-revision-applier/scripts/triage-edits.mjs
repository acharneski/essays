#!/usr/bin/env node
/**
 * triage-edits.mjs
 *
 * Scans articles/<slug>/ for all suggested-edits.md (and legacy integration-guide.md)
 * files across companion facets, parses Edit IDs (E1, E2, ...), priorities (P0/P1/P2),
 * and verbatim anchor quotes, and checks whether each anchor matches essay.md.
 *
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const opts = { article: '', json: false, markdown: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--article') opts.article = argv[++i] || '';
    else if (a === '--json') opts.json = true;
    else if (a === '--markdown') opts.markdown = true;
    else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function discoverEditFiles(articleDir) {
  const found = [];
  const entries = fs.readdirSync(articleDir, { withFileTypes: true });
  for (const e of entries) {
    if (e.isFile() && /-suggested-edits\.md$/i.test(e.name)) {
      found.push({ facet: e.name.replace(/-suggested-edits\.md$/i, ''), file: e.name, abs: path.join(articleDir, e.name) });
    } else if (e.isDirectory() && !e.name.startsWith('.')) {
      const subDir = path.join(articleDir, e.name);
      const suggested = path.join(subDir, 'suggested-edits.md');
      const legacy = path.join(subDir, 'integration-guide.md');
      if (fs.existsSync(suggested)) {
        found.push({ facet: e.name, file: `${e.name}/suggested-edits.md`, abs: suggested });
      } else if (fs.existsSync(legacy)) {
        found.push({ facet: e.name, file: `${e.name}/integration-guide.md`, abs: legacy });
      }
    }
  }
  return found.sort((a, b) => a.facet.localeCompare(b.facet));
}

function parseProposals(md, facet, file, essayText) {
  const proposals = [];
  const headingRe = /^###\s+(E\d+)\s*(?:\(([^)]+)\))?\s*[:\-—]?\s*(.*)$/gm;
  const matches = [...md.matchAll(headingRe)];
  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const start = m.index + m[0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : md.length;
    const block = md.slice(start, end);
    const id = m[1];
    const meta = m[2] || '';
    const title = (m[3] || '').trim();
    const prioMatch = meta.match(/\b(P[012])\b/i) || block.match(/\b(P[012])\b/i);
    const priority = prioMatch ? prioMatch[1].toUpperCase() : 'P2';
    const sectionMatch = block.match(/\*\*Target File:\*\*[^\n]*Section:\s*`?([^`\n)]+)`?/i) || block.match(/\*\*Target Section:\*\*\s*`?([^`\n]+)`?/i);
    const anchorMatch = block.match(/\*\*Anchor Quote[^:]*:\*\*\s*\n\s*>\s*"?([^"\n]+)"?/i);
    const anchor = anchorMatch ? anchorMatch[1].trim() : null;
    const anchorFound = anchor ? essayText.includes(anchor) : null;
    const applied = /\[APPLIED\b/i.test(m[0]) || /\[APPLIED\b/i.test(block.slice(0, 120));

    proposals.push({
      key: `${facet}:${id}`,
      facet,
      file,
      id,
      priority,
      title,
      section: sectionMatch ? sectionMatch[1].trim() : null,
      anchor,
      anchorFound,
      applied,
    });
  }
  return proposals;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.article) {
    console.log('Usage: node triage-edits.mjs --article <articles/<slug>> [--json | --markdown]');
    process.exit(opts.help ? 0 : 1);
  }
  const articleDir = path.resolve(opts.article);
  if (!fs.existsSync(articleDir)) {
    console.error(`Error: Article directory not found: ${articleDir}`);
    process.exit(1);
  }
  const essayPath = path.join(articleDir, 'essay.md');
  const essayText = fs.existsSync(essayPath) ? fs.readFileSync(essayPath, 'utf8') : '';
  const files = discoverEditFiles(articleDir);

  const proposals = [];
  for (const f of files) {
    const md = fs.readFileSync(f.abs, 'utf8');
    proposals.push(...parseProposals(md, f.facet, f.file, essayText));
  }

  const prioRank = { P0: 0, P1: 1, P2: 2 };
  proposals.sort((a, b) => (prioRank[a.priority] ?? 9) - (prioRank[b.priority] ?? 9) || a.key.localeCompare(b.key));

  const report = {
    articleDir,
    slug: path.basename(articleDir),
    editFilesFound: files.map((f) => f.file),
    totalProposals: proposals.length,
    pendingProposals: proposals.filter((p) => !p.applied).length,
    proposals,
  };

  if (opts.json || !opts.markdown) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log(`# Suggested Edits Triage — ${report.slug}\n`);
  console.log(`- **Sources Found:** ${files.length ? files.map((f) => `\`${f.file}\``).join(', ') : 'None'}`);
  console.log(`- **Total Proposals:** ${report.totalProposals} (${report.pendingProposals} pending)\n`);
  if (proposals.length === 0) {
    console.log('_No structured `### E1 (...)` edit proposals found yet._');
    return;
  }
  console.log('| Key | Priority | Title | Section | Anchor Match | Status |');
  console.log('| :--- | :---: | :--- | :--- | :---: | :---: |');
  for (const p of proposals) {
    const anchorState = p.anchorFound === true ? 'exact' : p.anchorFound === false ? 'STALE' : 'n/a';
    console.log(`| \`${p.key}\` | \`${p.priority}\` | ${p.title || '—'} | ${p.section || '—'} | ${anchorState} | ${p.applied ? 'applied' : 'pending'} |`);
  }
}

main();
