#!/usr/bin/env node
/**
 * extract-research-agenda.mjs
 *
 * Extracts claims (prioritized by epistemic urgency), falsifiers, counterpoints,
 * underlying assumptions, open questions, and existing citations from an essay
 * (articles/<slug>/essay.json, markdown, and optional companion analyses).
 *
 * Outputs:
 *   - <out>/research-agenda.json   Machine-readable research agenda
 *   - <out>/research-brief.md      Human-readable research brief
 *   - <out>/prompt.txt             Ready-to-dispatch Deep Research prompt
 *
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

const PRIORITY_MAP = {
  'needs-source': 1,
  contested: 1,
  secondhand: 1,
  estimate: 1,
  guess: 1,
  hypothesis: 2,
  conjecture: 2,
  model: 2,
  fact: 2,
  interpretation: 3,
  derived: 3,
  definition: 3,
  normative: 3,
  'in-world': 3,
};

function printHelp() {
  console.log(`Usage:
  node extract-research-agenda.mjs --essay <path> [options]

Options:
  --essay <path>       Path to essay.json, articles/<slug>/ directory, or markdown file (required)
  --out <dir>          Output directory (default: articles/<slug>/research or research/<slug>)
  --analysis <path>    Optional companion analysis markdown file (repeatable)
  --question <text>    Additional user-specified research question (repeatable)
  --focus <text>       Optional research focus / steering instructions
  --max-claims <n>     Max claims included in prompt.txt (default: 20)
  --help               Show this help message
`);
}

function slugify(value) {
  return (
    String(value)
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'essay'
  );
}

function parseArgs(argv) {
  const opts = {
    essay: '',
    out: '',
    analyses: [],
    questions: [],
    focus: '',
    maxClaims: 20,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    switch (arg) {
      case '--help':
      case '-h':
        opts.help = true;
        break;
      case '--essay':
        opts.essay = next();
        break;
      case '--out':
        opts.out = next();
        break;
      case '--analysis':
        opts.analyses.push(next());
        break;
      case '--question':
        opts.questions.push(next());
        break;
      case '--focus':
        opts.focus = next();
        break;
      case '--max-claims':
        opts.maxClaims = Number(next()) || 20;
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

function extractSectionBullets(markdown, headingRegex) {
  const lines = markdown.split(/\r?\n/);
  const items = [];
  let inSection = false;
  let sectionLevel = 0;

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      if (headingRegex.test(text)) {
        inSection = true;
        sectionLevel = level;
        continue;
      }
      if (inSection && level <= sectionLevel) {
        inSection = false;
      }
      continue;
    }

    if (inSection) {
      const bulletMatch = line.match(/^\s*(?:[-*]|\d+\.)\s+(.+)$/);
      if (bulletMatch) {
        items.push(bulletMatch[1].trim());
      }
    }
  }
  return items;
}

function extractClaimsFromMarkdown(mdText) {
  const claims = [];
  const seen = new Set();

  // 1. Parse Claim Ledger markdown table rows if present: | C1 | claim text | status | ...
  const lines = mdText.split(/\r?\n/);
  let inLedger = false;
  for (const line of lines) {
    if (/^##+\s+.*Claim\s+Ledger/i.test(line)) {
      inLedger = true;
      continue;
    }
    if (inLedger && /^##+\s+/.test(line)) {
      inLedger = false;
      continue;
    }
    if (inLedger && line.trim().startsWith('|')) {
      const cells = line
        .trim()
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((c) => c.trim());
      if (
        cells.length >= 3 &&
        /^C\d+$/i.test(cells[0]) &&
        !/^[-:]+$/.test(cells[1])
      ) {
        const id = cells[0].toUpperCase();
        const status = cells[2].replace(/[`*]/g, '').toLowerCase();
        if (!seen.has(id)) {
          seen.add(id);
          claims.push({
            id,
            claim: cells[1],
            status,
            basis: cells[3] || null,
            check: cells[4] || null,
            priority: PRIORITY_MAP[status] ?? 2,
          });
        }
      }
    }
  }

  // 2. Also scan for inline epistemic tags like [needs-source:C12] or [hypothesis:C4]
  const inlineRegex =
    /\[(needs-source|contested|secondhand|estimate|guess|hypothesis|conjecture|fact|model)(?::(C\d+))?\]/gi;
  let match;
  let autoIdx = 1;
  while ((match = inlineRegex.exec(mdText)) !== null) {
    const status = match[1].toLowerCase();
    const id = match[2] ? match[2].toUpperCase() : `M${autoIdx++}`;
    if (seen.has(id)) continue;
    const start = Math.max(0, match.index - 180);
    const snippet = mdText
      .slice(start, match.index + match[0].length)
      .replace(/\s+/g, ' ')
      .trim();
    seen.add(id);
    claims.push({
      id,
      claim: snippet,
      status,
      basis: null,
      check: null,
      priority: PRIORITY_MAP[status] ?? 2,
    });
  }

  return claims;
}

function buildResearchBriefMarkdown(agenda) {
  const lines = [];
  lines.push(`# Research Brief: ${agenda.title}`);
  lines.push('');
  lines.push(`- **Slug:** \`${agenda.slug}\``);
  lines.push(`- **Generated:** ${agenda.createdAt.slice(0, 10)}`);
  lines.push(`- **Primary Sources:** ${agenda.sources.map((s) => `\`${s.relativeToOutput}\``).join(', ')}`);
  if (agenda.focus) {
    lines.push(`- **Focus Guidance:** ${agenda.focus}`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');

  if (agenda.thesis?.statement) {
    lines.push('## Core Thesis');
    lines.push('');
    lines.push(`> ${agenda.thesis.statement}`);
    if (agenda.thesis.epistemic_status) {
      lines.push(`> *(Epistemic status: \`${agenda.thesis.epistemic_status}\`)*`);
    }
    lines.push('');
  }

  if (agenda.centralQuestion) {
    lines.push('## Central Question');
    lines.push('');
    lines.push(`- ${agenda.centralQuestion}`);
    lines.push('');
  }

  lines.push(`## Prioritized Claims to Verify (${agenda.claims.length})`);
  lines.push('');
  if (agenda.claims.length === 0) {
    lines.push('*No structured claims extracted; rely on open questions and source essay text.*');
  } else {
    lines.push('| Priority | ID | Status | Claim | Suggested Check |');
    lines.push('| :---: | :--- | :--- | :--- | :--- |');
    for (const c of agenda.claims) {
      const pLabel = c.priority === 1 ? 'P1 (High)' : c.priority === 2 ? 'P2 (Med)' : 'P3 (Low)';
      const claimEsc = String(c.claim || '').replace(/\|/g, '\\|');
      const checkEsc = String(c.check || 'Find primary source').replace(/\|/g, '\\|');
      lines.push(`| ${pLabel} | \`${c.id}\` | \`${c.status}\` | ${claimEsc} | ${checkEsc} |`);
    }
  }
  lines.push('');

  if (agenda.falsifiers.length > 0) {
    lines.push(`## Falsifiers to Stress-Test (${agenda.falsifiers.length})`);
    lines.push('');
    for (const f of agenda.falsifiers) {
      const targets = Array.isArray(f.targets) && f.targets.length ? ` *(targets: ${f.targets.join(', ')})*` : '';
      lines.push(`- ${f.criterion}${targets}`);
    }
    lines.push('');
  }

  if (agenda.counterpoints.length > 0) {
    lines.push(`## Counterpoints & Limits to Investigate (${agenda.counterpoints.length})`);
    lines.push('');
    for (const k of agenda.counterpoints) {
      const tag = k.resolution ? ` [${k.kind || 'counterpoint'} / ${k.resolution}]` : '';
      lines.push(`- **${k.id || 'K'}**${tag}: ${k.statement}`);
    }
    lines.push('');
  }

  if (agenda.assumptions.length > 0) {
    lines.push(`## Underlying Assumptions (${agenda.assumptions.length})`);
    lines.push('');
    for (const a of agenda.assumptions) {
      lines.push(`- ${a}`);
    }
    lines.push('');
  }

  if (agenda.openQuestions.length > 0) {
    lines.push(`## Open Questions (${agenda.openQuestions.length})`);
    lines.push('');
    for (const q of agenda.openQuestions) {
      lines.push(`- ${q.question}${q.source ? ` *(from \`${q.source}\`)*` : ''}`);
    }
    lines.push('');
  }

  if (agenda.existingCitations.length > 0) {
    lines.push(`## Already Cited in Essay (${agenda.existingCitations.length})`);
    lines.push('');
    for (const cit of agenda.existingCitations) {
      lines.push(`- \`${cit.key || 'ref'}\`: ${cit.title || cit.raw || JSON.stringify(cit)}`);
    }
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

function buildDeepResearchPrompt(agenda, maxClaims) {
  const lines = [];
  lines.push(`You are conducting deep, primary-source research to fact-check, strengthen, and stress-test an essay titled "${agenda.title}".`);
  if (agenda.subtitle) {
    lines.push(`Subtitle: "${agenda.subtitle}"`);
  }
  lines.push('');
  if (agenda.abstract) {
    lines.push('## Essay Context');
    lines.push(agenda.abstract);
    lines.push('');
  }
  if (agenda.thesis?.statement) {
    lines.push('## Core Thesis');
    lines.push(agenda.thesis.statement);
    lines.push('');
  }
  if (agenda.focus) {
    lines.push('## Special Research Focus');
    lines.push(agenda.focus);
    lines.push('');
  }

  const selectedClaims = agenda.claims.slice(0, maxClaims);
  if (selectedClaims.length > 0) {
    lines.push('## 1. Claims to Fact-Check & Source');
    lines.push('For each claim ID below, find authoritative primary sources (peer-reviewed papers, official records, empirical studies, or canonical texts), state whether the claim is Confirmed, Nuanced, Contradicted, or Inconclusive, and provide full citations with URLs:');
    for (const c of selectedClaims) {
      const checkPart = c.check ? ` [Verification hint: ${c.check}]` : '';
      lines.push(`- [${c.id} | current status: ${c.status}] ${c.claim}${checkPart}`);
    }
    lines.push('');
  }

  if (agenda.falsifiers.length > 0) {
    lines.push('## 2. Falsifiers & Empirical Stress-Tests');
    lines.push('Actively search for real-world evidence or counter-examples that would trigger or refute each falsifier below:');
    for (const f of agenda.falsifiers) {
      lines.push(`- ${f.criterion}`);
    }
    lines.push('');
  }

  if (agenda.counterpoints.length > 0) {
    lines.push('## 3. Counterpoints, Limits & Rival Accounts');
    lines.push('Research the strongest empirical or scholarly literature behind these counterpoints and limits:');
    for (const k of agenda.counterpoints.slice(0, 12)) {
      lines.push(`- [${k.id || 'K'}] ${k.statement}`);
    }
    lines.push('');
  }

  if (agenda.openQuestions.length > 0 || agenda.centralQuestion) {
    lines.push('## 4. Open Questions to Answer');
    if (agenda.centralQuestion) {
      lines.push(`- Central question: ${agenda.centralQuestion}`);
    }
    for (const q of agenda.openQuestions.slice(0, 12)) {
      lines.push(`- ${q.question}`);
    }
    lines.push('');
  }

  if (agenda.assumptions.length > 0) {
    lines.push('## 5. Underlying Assumptions to Examine');
    for (const a of agenda.assumptions) {
      lines.push(`- ${a}`);
    }
    lines.push('');
  }

  lines.push('## Required Output Format (Markdown)');
  lines.push('Organize your final report in clean Markdown so it can be directly re-integrated into the essay:');
  lines.push('1. **Executive Findings**: Top confirmations, biggest surprises/contradictions, and highest-value new evidence.');
  lines.push('2. **Claim-by-Claim Verification**: Indexed by Claim ID (`C1`, `C2`, ...) with verdict (`Confirmed` / `Nuanced` / `Contradicted` / `Inconclusive`), evidence summary, and primary citations.');
  lines.push('3. **Falsifier & Counterpoint Assessment**: What empirical literature supports or weakens the essay\'s thesis.');
  lines.push('4. **Answers to Open Questions**: Synthesized evidence for each open question.');
  lines.push('5. **Recommended Additions & Bibliography**: Concrete real-world examples/data points to add, plus a complete reference list with authors, years, titles, publishers/journals, and URLs.');

  return `${lines.join('\n')}\n`;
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

  if (!opts.essay) {
    console.error('Error: --essay is required.');
    process.exit(1);
  }

  const inputAbs = path.resolve(opts.essay);
  if (!fs.existsSync(inputAbs)) {
    console.error(`Error: Essay path does not exist: ${inputAbs}`);
    process.exit(1);
  }

  const stat = fs.statSync(inputAbs);
  let essayJsonPath = null;
  let essayMdPath = null;
  let slug = '';

  if (stat.isDirectory()) {
    slug = slugify(path.basename(inputAbs));
    for (const f of ['essay.json']) {
      const p = path.join(inputAbs, f);
      if (fs.existsSync(p)) essayJsonPath = p;
    }
    for (const f of ['essay.md', 'source.md']) {
      const p = path.join(inputAbs, f);
      if (fs.existsSync(p)) {
        essayMdPath = p;
        break;
      }
    }
  } else if (inputAbs.endsWith('.json')) {
    essayJsonPath = inputAbs;
    for (const f of ['essay.md', 'source.md']) {
      const p = path.join(path.dirname(inputAbs), f);
      if (fs.existsSync(p)) {
        essayMdPath = p;
        break;
      }
    }
  } else {
    essayMdPath = inputAbs;
    slug = slugify(path.basename(inputAbs, path.extname(inputAbs)));
    const siblingJson = path.join(path.dirname(inputAbs), 'essay.json');
    if (fs.existsSync(siblingJson)) essayJsonPath = siblingJson;
  }

  const essayData = essayJsonPath
    ? JSON.parse(fs.readFileSync(essayJsonPath, 'utf8'))
    : null;
  const mdText = essayMdPath ? fs.readFileSync(essayMdPath, 'utf8') : '';

  if (essayData?.slug) slug = essayData.slug;
  const title =
    essayData?.title ||
    (mdText.match(/^#\s+(.+)$/m)?.[1]?.trim()) ||
    slug;

  let defaultOut;
  if (essayJsonPath && path.basename(path.dirname(path.dirname(essayJsonPath))) === 'articles') {
    defaultOut = path.join(path.dirname(essayJsonPath), 'research');
  } else {
    defaultOut = path.resolve('research', slug);
  }
  const outDir = path.resolve(opts.out || defaultOut);
  fs.mkdirSync(outDir, { recursive: true });

  // Collect claims
  let claims = [];
  if (Array.isArray(essayData?.claims) && essayData.claims.length > 0) {
    claims = essayData.claims.map((c) => ({
      id: c.id,
      claim: c.claim,
      status: c.status || 'needs-source',
      status_note: c.status_note ?? null,
      basis: c.basis ?? null,
      check: c.check ?? null,
      priority: PRIORITY_MAP[c.status] ?? 2,
    }));
  } else if (mdText) {
    claims = extractClaimsFromMarkdown(mdText);
  }

  // Sort claims: P1 first, then P2, then P3, preserving relative order within priority
  claims.sort((a, b) => a.priority - b.priority);

  const falsifiers = Array.isArray(essayData?.falsifiers) ? essayData.falsifiers : [];
  const counterpoints = Array.isArray(essayData?.counterpoints) ? essayData.counterpoints : [];
  const assumptions = Array.isArray(essayData?.thesis?.underlying_assumptions)
    ? essayData.thesis.underlying_assumptions
    : [];
  const existingCitations = Array.isArray(essayData?.citations) ? essayData.citations : [];

  // Open questions from user flags, markdown Limits/Open Questions, and companion analyses
  const openQuestions = [];
  for (const q of opts.questions) {
    openQuestions.push({ question: q, source: 'user' });
  }
  if (mdText) {
    const mdQs = extractSectionBullets(mdText, /open\s+questions/i);
    for (const q of mdQs) {
      openQuestions.push({ question: q, source: path.basename(essayMdPath) });
    }
  }
  const sources = [];
  const registerSource = (abs) => {
    sources.push({
      absolutePath: abs,
      relativeToOutput: path.relative(outDir, abs).split(path.sep).join('/'),
    });
  };
  if (essayJsonPath) registerSource(essayJsonPath);
  if (essayMdPath) registerSource(essayMdPath);

  for (const aPath of opts.analyses) {
    const abs = path.resolve(aPath);
    if (!fs.existsSync(abs)) {
      console.error(`Error: Analysis file does not exist: ${abs}`);
      process.exit(1);
    }
    registerSource(abs);
    const aText = fs.readFileSync(abs, 'utf8');
    const qs = extractSectionBullets(aText, /(open\s+questions|blind\s+spots|model\s+limits)/i);
    for (const q of qs) {
      openQuestions.push({ question: q, source: path.basename(abs) });
    }
  }

  const agenda = {
    schemaVersion: 1,
    kind: 'essay-deep-research',
    slug,
    title,
    subtitle: essayData?.subtitle ?? null,
    abstract: essayData?.abstract ?? null,
    centralQuestion: essayData?.central_question ?? null,
    thesis: essayData?.thesis ?? null,
    focus: opts.focus || null,
    createdAt: new Date().toISOString(),
    outputDir: outDir,
    sources,
    stats: {
      totalClaims: claims.length,
      p1Claims: claims.filter((c) => c.priority === 1).length,
      p2Claims: claims.filter((c) => c.priority === 2).length,
      p3Claims: claims.filter((c) => c.priority === 3).length,
      falsifiers: falsifiers.length,
      counterpoints: counterpoints.length,
      openQuestions: openQuestions.length,
      existingCitations: existingCitations.length,
    },
    claims,
    falsifiers,
    counterpoints,
    assumptions,
    openQuestions,
    existingCitations,
    files: {
      agenda: path.join(outDir, 'research-agenda.json'),
      brief: path.join(outDir, 'research-brief.md'),
      prompt: path.join(outDir, 'prompt.txt'),
      dispatchMeta: path.join(outDir, 'dispatch-meta.json'),
      report: path.join(outDir, 'report.md'),
      integrationGuide: path.join(outDir, 'integration-guide.md'),
    },
  };

  fs.writeFileSync(agenda.files.agenda, `${JSON.stringify(agenda, null, 2)}\n`, 'utf8');
  fs.writeFileSync(agenda.files.brief, buildResearchBriefMarkdown(agenda), 'utf8');
  fs.writeFileSync(agenda.files.prompt, buildDeepResearchPrompt(agenda, opts.maxClaims), 'utf8');

  console.log(
    JSON.stringify(
      {
        status: 'extracted',
        slug,
        title,
        outputDir: outDir,
        stats: agenda.stats,
        files: agenda.files,
      },
      null,
      2
    )
  );
}

main();
