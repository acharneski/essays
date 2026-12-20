#!/usr/bin/env node
/**
 * verify-research-pack.mjs
 *
 * Verifies a completed essay deep-research pack directory:
 *  - research-agenda.json exists and is valid
 *  - research-brief.md exists and is non-empty
 *  - report.md exists and is non-empty
 *  - integration-guide.md exists, is non-empty, has an H1 heading, and links to
 *    both research-brief.md and report.md
 *  - all relative Markdown links in integration-guide.md and research-brief.md
 *    resolve to existing files on disk
 *  - warns if any Priority-1 claim IDs from research-agenda.json are not
 *    mentioned in integration-guide.md
 *
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function printHelp() {
  console.log(`Usage:
  node verify-research-pack.mjs --dir <research-dir> [--json]

Options:
  --dir <path>   Path to the essay research output directory (required)
  --json         Print machine-readable JSON output
  --help         Show this help message
`);
}

function parseArgs(argv) {
  const opts = { dir: '', json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--dir') {
      if (i + 1 >= argv.length) throw new Error('Missing value for --dir');
      opts.dir = argv[++i];
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

function extractRelativeLinks(markdown) {
  const stripped = markdown.replace(/```[\s\S]*?```/g, '');
  const links = [];
  const regex = /(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let match;
  while ((match = regex.exec(stripped)) !== null) {
    let target = match[1].trim();
    if (
      !target ||
      target.startsWith('#') ||
      /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target)
    ) {
      continue;
    }
    target = target.split('#')[0].split('?')[0];
    if (!target) continue;
    links.push(decodeURIComponent(target));
  }
  return links;
}

function checkLinks(absFile, label, errors) {
  const content = fs.readFileSync(absFile, 'utf8');
  const resolved = new Set();
  for (const target of extractRelativeLinks(content)) {
    const absTarget = path.resolve(path.dirname(absFile), target);
    resolved.add(absTarget);
    if (!fs.existsSync(absTarget)) {
      errors.push(`Broken link in "${label}": "${target}" -> ${absTarget}`);
    }
  }
  return { content: content.trim(), resolved };
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }

  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  if (!opts.dir) {
    console.error('Error: --dir is required.');
    process.exit(1);
  }

  const outDir = path.resolve(opts.dir);
  const agendaPath = path.join(outDir, 'research-agenda.json');
  const briefPath = path.join(outDir, 'research-brief.md');
  const reportPath = path.join(outDir, 'report.md');
  const suggestedEditsPath = path.join(outDir, 'suggested-edits.md');
  const legacyGuidePath = path.join(outDir, 'integration-guide.md');
  const guidePath = fs.existsSync(suggestedEditsPath) ? suggestedEditsPath : legacyGuidePath;
  const guideLabel = path.basename(guidePath);
  const indexHtmlPath = path.join(outDir, 'index.html');

  const errors = [];
  const warnings = [];
  let agenda = null;

  if (!fs.existsSync(agendaPath)) {
    errors.push(`Missing research-agenda.json at ${agendaPath}`);
  } else {
    try {
      agenda = JSON.parse(fs.readFileSync(agendaPath, 'utf8'));
    } catch (err) {
      errors.push(`Invalid JSON in research-agenda.json: ${err.message}`);
    }
  }

  if (!fs.existsSync(briefPath)) {
    errors.push('Missing research-brief.md');
  } else {
    const { content } = checkLinks(briefPath, 'research-brief.md', errors);
    if (content.length < 80) errors.push(`research-brief.md is too short (${content.length} chars).`);
  }

  if (!fs.existsSync(reportPath)) {
    errors.push('Missing report.md (Deep Research output)');
  } else {
    const content = fs.readFileSync(reportPath, 'utf8').trim();
    if (content.length < 100) errors.push(`report.md is too short (${content.length} chars).`);
  }

  if (!fs.existsSync(guidePath)) {
    errors.push('Missing suggested-edits.md (or integration-guide.md)');
  } else {
    const { content, resolved } = checkLinks(guidePath, guideLabel, errors);
    if (content.length < 100) {
      errors.push(`${guideLabel} is too short (${content.length} chars).`);
    }
    if (!/^#\s+.+/m.test(content)) {
      errors.push(`${guideLabel} is missing an H1 heading.`);
    }
    if (!resolved.has(briefPath)) {
      errors.push(`${guideLabel} is missing a link to research-brief.md.`);
    }
    if (!resolved.has(reportPath)) {
      errors.push(`${guideLabel} is missing a link to report.md.`);
    }

    // Warn on uncovered Priority-1 claims
    if (Array.isArray(agenda?.claims)) {
      const p1Claims = agenda.claims.filter((c) => c.priority === 1 && c.id);
      for (const c of p1Claims) {
        const idPattern = new RegExp(`\\b${c.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
        if (!idPattern.test(content)) {
          warnings.push(
            `High-priority claim "${c.id}" (${c.status}) is not referenced in ${guideLabel}.`
          );
        }
      }
    }
  }

  if (!fs.existsSync(indexHtmlPath)) {
    warnings.push('Missing index.html interactive viewer (run render-research-pack.mjs --dir <out>).');
  }

  const passed = errors.length === 0;
  const result = {
    passed,
    outputDir: outDir,
    title: agenda?.title ?? null,
    claimCount: agenda?.claims?.length ?? 0,
    errorCount: errors.length,
    warningCount: warnings.length,
    errors,
    warnings,
  };

  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    if (passed) {
      console.log(
        `PASS: Essay research pack verified (${result.claimCount} claims tracked, ${warnings.length} warning(s)).`
      );
    } else {
      console.error(`FAIL: ${errors.length} error(s) found in ${outDir}:`);
      for (const err of errors) console.error(`  - [ERROR] ${err}`);
    }
    for (const warn of warnings) console.warn(`  - [WARN]  ${warn}`);
  }

  process.exit(passed ? 0 : 1);
}

main();
