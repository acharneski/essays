#!/usr/bin/env node
/**
 * scripts/build-manifest.mjs
 *
 * Recursively walks the repository, discovers every `essay.json` manifest
 * sidecar, validates it, resolves content paths and cross-references, and
 * writes a unified `manifest.json` for the Essays 3D Library Gateway.
 *
 * Usage:
 *   node scripts/build-manifest.mjs
 *   node scripts/build-manifest.mjs --check      # CI: exit 1 if manifest.json would change
 *   node scripts/build-manifest.mjs --quiet      # minimal output
 *   node scripts/build-manifest.mjs --out=manifest.json
 *   node scripts/build-manifest.mjs --roots=articles
 */

import { promises as fs } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) =>
  argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(opt('root', path.join(HERE, '..')));
const OUT = opt('out', 'manifest.json');
const CHECK = flag('check');
const QUIET = flag('quiet');
const ROOTS = opt('roots', '')
  .split(',')
  .map((s) => s.trim().replace(/^\.\/+/, '').replace(/\/+$/, ''))
  .filter(Boolean);

const SCAN_ROOTS = ROOTS.length > 0 ? ROOTS : [''];
const MAX_DEPTH = 6;
const MANIFEST_FILENAME = 'essay.json';

const IGNORED_DIRS = new Set([
  '.git',
  '.github',
  '.agents',
  '.idea',
  '.vscode',
  'node_modules',
  'terraform',
  'scripts',
  'input',
  'catalog',
  'schema',
  'css',
  'js',
  'lib',
  'dist',
  'build',
  'out',
]);

/**
 * Curated shelf domains for the 3D Library Wall and catalog filters.
 * Essays are classified into one of these four domains based on their
 * topics, tags, and classification.type.
 */
const DOMAINS = [
  {
    id: 'institutions',
    label: 'Institutions & Law',
    shortLabel: 'Institutions',
    accent: '#f59e0b',
    description: 'Incentives, courts, accountability, authority guilds, and reputation systems',
    keywords: [
      'institutions',
      'incentives',
      'blame-avoidance',
      'family-law',
      'ohio',
      'custody',
      'political-philosophy',
      'reputation',
      'records',
      'expungement',
      'law',
      'promises',
      'forgiveness',
      'authority',
      'courts',
      'decision-fatigue',
      'productivity',
      'organization',
    ],
  },
  {
    id: 'minds-and-ai',
    label: 'Minds, Agents & Learning',
    shortLabel: 'Minds & AI',
    accent: '#38bdf8',
    description: 'Language models, agentic alignment, Socratic pedagogy, cognition, and stigmergy',
    keywords: [
      'artificial-intelligence',
      'agents',
      'goodhart',
      'delegation',
      'education',
      'socratic-method',
      'language',
      'stigmergy',
      'machine-learning',
      'cognition',
      'prediction-error',
      'golem',
      'halting-problem',
      'philosophy-of-mind',
      'meaning-of-life',
    ],
  },
  {
    id: 'physics-and-cs',
    label: 'Physics & Computation',
    shortLabel: 'Physics & CS',
    accent: '#a78bfa',
    description: 'Emergent spacetime, Lorentzian embeddings, databases, and formal structures',
    keywords: [
      'foundations-of-physics',
      'constraint-networks',
      'emergent-spacetime',
      'embeddings',
      'lorentzian-geometry',
      'causality',
      'databases',
      'postgresql',
      'data-structures',
      'mathematics',
      'distributed-systems',
      'algorithms',
    ],
  },
  {
    id: 'myth-and-fiction',
    label: 'Myth, Ethics & Fiction',
    shortLabel: 'Myth & Fiction',
    accent: '#34d399',
    description: 'Speculative fiction, dialogues, cultural myths, and reflective replies',
    keywords: [
      'post-apocalypse',
      'speculative-fiction',
      'short-story',
      'christmas',
      'santa-claus',
      'socrates',
      'frankenstein',
      'uncertainty',
      'writing',
      'annotation',
      'animals',
    ],
  },
];

const FACET_TYPES = [
  {
    id: 'argumentAnalysis',
    label: 'Argument Analysis',
    shortLabel: 'Claims',
    icon: '⚖',
    description: 'Epistemic claim ledger, thesis decomposition, and limits',
  },
  {
    id: 'presentation',
    label: 'Interactive Presentation',
    shortLabel: 'Slides',
    icon: '◫',
    description: 'Structured visual slide deck with speaker notes',
  },
  {
    id: 'video',
    label: 'Narrated Video',
    shortLabel: 'Video',
    icon: '▶',
    description: 'Full-length narrated video walkthrough',
  },
  {
    id: 'quiz',
    label: 'Interactive Quiz',
    shortLabel: 'Quiz',
    icon: '✓',
    description: 'Graded comprehension quiz with explanations',
  },
  {
    id: 'multiperspective',
    label: 'Multiperspective Analysis',
    shortLabel: 'Perspectives',
    icon: '◈',
    description: 'Siloed multi-lens critique and synthesis',
  },
  {
    id: 'gameTheory',
    label: 'Game Theory Analysis',
    shortLabel: 'Game Theory',
    icon: '♟',
    description: 'Formal game model, equilibria, and mechanism design',
  },
  {
    id: 'deepResearch',
    label: 'Deep Research',
    shortLabel: 'Research',
    icon: '⌕',
    description: 'External fact-checking, citations, and evidence review',
  },
  {
    id: 'steelmanDebate',
    label: 'Steelman Debate',
    shortLabel: 'Debate',
    icon: '⚔',
    description: 'Multi-round Advocate vs. Adversary dialectic and crux map',
  },
  {
    id: 'causalSystems',
    label: 'Causal Systems',
    shortLabel: 'Systems',
    icon: '⟲',
    description: 'Stocks, flows, feedback loops, delays, and leverage points',
  },
  {
    id: 'intellectualLineage',
    label: 'Intellectual Lineage',
    shortLabel: 'Lineage',
    icon: '⌘',
    description: 'Chronological precursors, parallel traditions, and novelty map',
  },
  {
    id: 'interactiveLab',
    label: 'Interactive Lab',
    shortLabel: 'Lab',
    icon: '⚗',
    description: 'Playable micro-simulation of the essay mechanism',
  },
  {
    id: 'conceptMap',
    label: 'Concept & Argument Map',
    shortLabel: 'Concept Map',
    icon: '⊞',
    description: 'Rotatable multidimensional Rotor cube of concepts, roles, and tensions',
  },
  {
    id: 'richReport',
    label: 'Rich Markdown2 Report',
    shortLabel: 'Report',
    icon: '▤',
    description: 'Interactive Markdown2 report with diagrams, charts, calculators, and live tables',
  },
];

const CURATED_ORDER = [
  'divine-apprentice',
  'new-adventures-of-socrates',
  'new-adventures-of-frankenstien',
  'the-letter-that-makes-no-sound',
  'new-adventures-of-mr-meeseeks',
  'cover-our-ass',
  'genocide-of-fathers',
  'least-entropy-morality',
  'right-to-be-recomputed',
  'the-right-to-make-promises',
  'the-collapse-of-authority-guilds',
  'socratic-education',
  'the-trail-that-learned-to-walk',
  'unwrapping-christmas',
  'uninvited-guest-soft-rings',
  'after-man',
  'local-physics',
  'embedding-and-physics',
  'the-aggregated-b-tree-implementing-native-prefix-aggregate-indexes-in',
  'how-to-clean-your-room-like-a-champion',
];

const log = (...args) => {
  if (!QUIET) console.log(...args);
};

async function walkForManifests(dir, relBase = '', depth = 0, acc = []) {
  if (depth > MAX_DEPTH) return acc;
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return acc;
  }

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (entry.name.startsWith('.') || IGNORED_DIRS.has(entry.name)) continue;
      const nextRel = relBase ? `${relBase}/${entry.name}` : entry.name;
      await walkForManifests(path.join(dir, entry.name), nextRel, depth + 1, acc);
    } else if (entry.isFile() && entry.name === MANIFEST_FILENAME) {
      acc.push({
        absPath: path.join(dir, entry.name),
        relDir: relBase,
        relPath: relBase ? `${relBase}/${entry.name}` : entry.name,
      });
    }
  }
  return acc;
}

function classifyDomain(essay) {
  const type = essay.classification?.type || 'essay';
  if (type === 'fiction' || type === 'reply') return 'myth-and-fiction';
  if (type === 'technical') return 'physics-and-cs';

  const bag = new Set([
    ...(essay.topics || []).map((s) => String(s).toLowerCase()),
    ...(essay.tags || []).map((s) => String(s).toLowerCase()),
  ]);

  let bestId = 'institutions';
  let bestScore = -1;
  for (const dom of DOMAINS) {
    let score = 0;
    for (const kw of dom.keywords) {
      if (bag.has(kw)) score += 2;
      else {
        for (const token of bag) {
          if (token.includes(kw) || kw.includes(token)) {
            score += 0.5;
            break;
          }
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = dom.id;
    }
  }
  return bestId;
}

async function resolveContentFile(articleAbsDir, relDir) {
  const candidates = [
    { file: 'essay.md', format: 'markdown' },
    { file: 'source.html', format: 'html' },
    { file: 'index.html', format: 'html' },
  ];
  for (const c of candidates) {
    try {
      await fs.access(path.join(articleAbsDir, c.file));
      const contentPath = relDir ? `${relDir}/${c.file}` : c.file;
      const href = relDir ? `${relDir}/` : c.file;
      return { contentFile: contentPath, format: c.format, href };
    } catch {
      /* continue */
    }
  }
  return null;
}

async function isFile(absPath) {
  try {
    const st = await fs.stat(absPath);
    return st.isFile();
  } catch {
    return false;
  }
}

async function findDirectMp4(absDir) {
  let dirEntries;
  try {
    dirEntries = await fs.readdir(absDir, { withFileTypes: true });
  } catch {
    return null;
  }
  const mp4s = dirEntries
    .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.mp4'))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b));
  return mp4s.length > 0 ? path.join(absDir, mp4s[0]) : null;
}

function toRepoRel(absPath) {
  return path.relative(ROOT, absPath).split(path.sep).join('/');
}

async function readJsonSafe(absPath) {
  try {
    return JSON.parse(await fs.readFile(absPath, 'utf8'));
  } catch {
    return null;
  }
}

async function resolveCompanionMedia(articleAbsDir) {
  const presDir = path.join(articleAbsDir, 'presentation');
  const videoDir = path.join(presDir, 'video');

  // 1. Presentation deck: presentation/presentation.html
  const presHtmlAbs = path.join(presDir, 'presentation.html');
  const presentation = (await isFile(presHtmlAbs)) ? toRepoRel(presHtmlAbs) : null;

  // 2. Essay video:
  //    a) presentation/video/*.mp4 (direct child, ignoring intermediate assets/ and report/ subdirs)
  //    b) outputPath configured in presentation/video/video.config.json (resolved within article dir)
  //    c) presentation/*.mp4 (direct child rendered alongside presentation.html)
  let videoAbs = await findDirectMp4(videoDir);

  if (!videoAbs) {
    const configAbs = path.join(videoDir, 'video.config.json');
    if (await isFile(configAbs)) {
      const cfg = await readJsonSafe(configAbs);
      if (cfg && typeof cfg.outputPath === 'string' && cfg.outputPath.trim()) {
        const candidate = path.resolve(videoDir, cfg.outputPath.trim());
        const relFromArticle = path.relative(articleAbsDir, candidate);
        if (
          !relFromArticle.startsWith('..') &&
          !path.isAbsolute(relFromArticle) &&
          candidate.toLowerCase().endsWith('.mp4') &&
          (await isFile(candidate))
        ) {
          videoAbs = candidate;
        }
      }
    }
  }

  if (!videoAbs) {
    videoAbs = await findDirectMp4(presDir);
  }

  const video = videoAbs ? toRepoRel(videoAbs) : null;
  return { presentation, video };
}

async function resolveArticleFacets(articleAbsDir, slug, media) {
  const facets = {};

  // 1. Argument Analysis (articles/<slug>/argument-analysis/)
  const argDir = path.join(articleAbsDir, 'argument-analysis');
  const argHtml = path.join(argDir, 'index.html');
  const argJson = path.join(argDir, 'argument-analysis.json');
  const argMd = path.join(argDir, 'argument-analysis.md');
  const argEdits = path.join(argDir, 'suggested-edits.md');
  const hasArgHtml = await isFile(argHtml);
  const hasArgMd = await isFile(argMd);
  if (hasArgHtml || hasArgMd) {
    const data = await readJsonSafe(argJson);
    const totalClaims =
      typeof data?.stats?.total_claims === 'number'
        ? data.stats.total_claims
        : Array.isArray(data?.claims)
          ? data.claims.length
          : null;
    const needsSource =
      typeof data?.stats?.by_status?.['needs-source'] === 'number'
        ? data.stats.by_status['needs-source']
        : Array.isArray(data?.claims)
          ? data.claims.filter((c) => c.status === 'needs-source').length
          : null;
    facets.argumentAnalysis = {
      href: hasArgHtml ? `${toRepoRel(argDir)}/` : toRepoRel(argMd),
      format: hasArgHtml ? 'html' : 'markdown',
      ...(await isFile(argJson) ? { data: toRepoRel(argJson) } : {}),
      ...(hasArgMd ? { markdown: toRepoRel(argMd) } : {}),
      ...(await isFile(argEdits) ? { suggestedEdits: toRepoRel(argEdits) } : {}),
      ...(totalClaims !== null ? { summary: { claims: totalClaims, ...(needsSource ? { needsSource } : {}) } } : {}),
    };
  }

  // 2. Presentation (articles/<slug>/presentation/presentation.html)
  if (media.presentation) {
    facets.presentation = {
      href: media.presentation,
      format: 'html',
    };
  }

  // 3. Video (articles/<slug>/presentation/*.mp4 or presentation/video/*.mp4)
  if (media.video) {
    facets.video = {
      href: media.video,
      format: 'video',
    };
  }

  // 4. Interactive Quiz (articles/<slug>/quiz.html or articles/<slug>/quiz/index.html)
  const quizHtmlCandidates = [
    path.join(articleAbsDir, 'quiz.html'),
    path.join(articleAbsDir, 'quiz', 'index.html'),
  ];
  let quizHtmlAbs = null;
  for (const c of quizHtmlCandidates) {
    if (await isFile(c)) {
      quizHtmlAbs = c;
      break;
    }
  }
  if (quizHtmlAbs) {
    const quizJsonCandidates = [
      path.join(articleAbsDir, 'quiz.json'),
      path.join(articleAbsDir, `${slug}.quiz.json`),
      path.join(articleAbsDir, 'quiz', 'quiz.json'),
    ];
    let quizJsonAbs = null;
    for (const c of quizJsonCandidates) {
      if (await isFile(c)) {
        quizJsonAbs = c;
        break;
      }
    }
    const qData = quizJsonAbs ? await readJsonSafe(quizJsonAbs) : null;
    let qCount = null;
    let points = null;
    if (qData) {
      const qs = Array.isArray(qData.questions)
        ? qData.questions
        : Array.isArray(qData.sections)
          ? qData.sections.flatMap((s) => (Array.isArray(s.questions) ? s.questions : []))
          : [];
      if (qs.length > 0) {
        qCount = qs.length;
        points = qs.reduce((sum, q) => sum + (Number(q.answerKey?.points) || 1), 0);
      }
    }
    facets.quiz = {
      href: quizHtmlAbs.endsWith('/index.html')
        ? `${toRepoRel(path.dirname(quizHtmlAbs))}/`
        : toRepoRel(quizHtmlAbs),
      format: 'html',
      ...(quizJsonAbs ? { data: toRepoRel(quizJsonAbs) } : {}),
      ...(qCount !== null ? { summary: { questions: qCount, ...(points ? { points } : {}) } } : {}),
    };
  }

  // 5. Multiperspective Analysis (articles/<slug>/multiperspective-analysis/)
  const mpDir = path.join(articleAbsDir, 'multiperspective-analysis');
  const mpHtml = path.join(mpDir, 'index.html');
  const mpSummary = path.join(mpDir, 'summary.md');
  const mpManifest = path.join(mpDir, 'manifest.json');
  const mpEdits = path.join(mpDir, 'suggested-edits.md');
  const hasMpHtml = await isFile(mpHtml);
  const hasMpSummary = await isFile(mpSummary);
  if (hasMpHtml || hasMpSummary) {
    const mData = await readJsonSafe(mpManifest);
    const pCount = Array.isArray(mData?.perspectives) ? mData.perspectives.length : null;
    facets.multiperspective = {
      href: hasMpHtml ? `${toRepoRel(mpDir)}/` : toRepoRel(mpSummary),
      format: hasMpHtml ? 'html' : 'markdown',
      ...(hasMpSummary ? { markdown: toRepoRel(mpSummary) } : {}),
      ...(await isFile(mpManifest) ? { data: toRepoRel(mpManifest) } : {}),
      ...(await isFile(mpEdits) ? { suggestedEdits: toRepoRel(mpEdits) } : {}),
      ...(pCount !== null ? { summary: { perspectives: pCount } } : {}),
    };
  }

  // 6. Game Theory Analysis (articles/<slug>/game-theory-analysis/)
  const gtDir = path.join(articleAbsDir, 'game-theory-analysis');
  const gtHtml = path.join(gtDir, 'index.html');
  const gtSummary = path.join(gtDir, 'summary.md');
  const gtManifest = path.join(gtDir, 'manifest.json');
  const gtEdits = path.join(gtDir, 'suggested-edits.md');
  const hasGtHtml = await isFile(gtHtml);
  const hasGtSummary = await isFile(gtSummary);
  if (hasGtHtml || hasGtSummary) {
    const gData = await readJsonSafe(gtManifest);
    const modList = Array.isArray(gData?.battery)
      ? gData.battery
      : Array.isArray(gData?.modules)
        ? gData.modules
        : null;
    const modCount = modList ? modList.length : null;
    facets.gameTheory = {
      href: hasGtHtml ? `${toRepoRel(gtDir)}/` : toRepoRel(gtSummary),
      format: hasGtHtml ? 'html' : 'markdown',
      ...(hasGtSummary ? { markdown: toRepoRel(gtSummary) } : {}),
      ...(await isFile(gtManifest) ? { data: toRepoRel(gtManifest) } : {}),
      ...(await isFile(gtEdits) ? { suggestedEdits: toRepoRel(gtEdits) } : {}),
      ...(modCount !== null ? { summary: { modules: modCount } } : {}),
    };
  }

  // 7. Deep Research (articles/<slug>/deep-research/ or articles/<slug>/research/)
  for (const dirName of ['deep-research', 'research']) {
    const drDir = path.join(articleAbsDir, dirName);
    const drHtml = path.join(drDir, 'index.html');
    const drReport = path.join(drDir, 'report.md');
    const drGuide = path.join(drDir, 'integration-guide.md');
    const drEdits = path.join(drDir, 'suggested-edits.md');
    const drAgenda = path.join(drDir, 'research-agenda.json');
    const hasDrHtml = await isFile(drHtml);
    const hasDrReport = await isFile(drReport);
    const hasDrEdits = await isFile(drEdits);
    const hasDrGuide = await isFile(drGuide);
    if (hasDrHtml || hasDrReport || hasDrEdits || hasDrGuide) {
      const aData = await readJsonSafe(drAgenda);
      const claimCount = Array.isArray(aData?.claims) ? aData.claims.length : null;
      facets.deepResearch = {
        href: hasDrHtml
          ? `${toRepoRel(drDir)}/`
          : hasDrReport
            ? toRepoRel(drReport)
            : toRepoRel(hasDrEdits ? drEdits : drGuide),
        format: hasDrHtml ? 'html' : 'markdown',
        ...(hasDrReport ? { markdown: toRepoRel(drReport) } : {}),
        ...(await isFile(drAgenda) ? { data: toRepoRel(drAgenda) } : {}),
        ...(hasDrEdits
          ? { suggestedEdits: toRepoRel(drEdits) }
          : hasDrGuide
            ? { suggestedEdits: toRepoRel(drGuide) }
            : {}),
        ...(claimCount !== null ? { summary: { claimsChecked: claimCount } } : {}),
      };
      break;
    }
  }

  // 8. Steelman Debate (articles/<slug>/steelman-debate/)
  const sdDir = path.join(articleAbsDir, 'steelman-debate');
  const sdHtml = path.join(sdDir, 'index.html');
  const sdCruxes = path.join(sdDir, 'cruxes.md');
  const sdManifest = path.join(sdDir, 'manifest.json');
  const sdEdits = path.join(sdDir, 'suggested-edits.md');
  const hasSdHtml = await isFile(sdHtml);
  const hasSdCruxes = await isFile(sdCruxes);
  if (hasSdHtml || hasSdCruxes) {
    const sData = await readJsonSafe(sdManifest);
    const roundCount = Array.isArray(sData?.rounds) ? sData.rounds.length : null;
    facets.steelmanDebate = {
      href: hasSdHtml ? `${toRepoRel(sdDir)}/` : toRepoRel(sdCruxes),
      format: hasSdHtml ? 'html' : 'markdown',
      ...(hasSdCruxes ? { markdown: toRepoRel(sdCruxes) } : {}),
      ...(await isFile(sdManifest) ? { data: toRepoRel(sdManifest) } : {}),
      ...(await isFile(sdEdits) ? { suggestedEdits: toRepoRel(sdEdits) } : {}),
      ...(roundCount !== null ? { summary: { rounds: roundCount } } : {}),
    };
  }

  // 9. Causal Systems (articles/<slug>/causal-systems/)
  const csDir = path.join(articleAbsDir, 'causal-systems');
  const csHtml = path.join(csDir, 'index.html');
  const csSummary = path.join(csDir, 'summary.md');
  const csModel = path.join(csDir, 'causal-model.json');
  const csEdits = path.join(csDir, 'suggested-edits.md');
  const hasCsHtml = await isFile(csHtml);
  const hasCsSummary = await isFile(csSummary);
  if (hasCsHtml || hasCsSummary) {
    const cData = await readJsonSafe(csModel);
    const loopCount = Array.isArray(cData?.loops) ? cData.loops.length : null;
    facets.causalSystems = {
      href: hasCsHtml ? `${toRepoRel(csDir)}/` : toRepoRel(csSummary),
      format: hasCsHtml ? 'html' : 'markdown',
      ...(hasCsSummary ? { markdown: toRepoRel(csSummary) } : {}),
      ...(await isFile(csModel) ? { data: toRepoRel(csModel) } : {}),
      ...(await isFile(csEdits) ? { suggestedEdits: toRepoRel(csEdits) } : {}),
      ...(loopCount !== null ? { summary: { loops: loopCount } } : {}),
    };
  }

  // 10. Intellectual Lineage (articles/<slug>/intellectual-lineage/)
  const ilDir = path.join(articleAbsDir, 'intellectual-lineage');
  const ilHtml = path.join(ilDir, 'index.html');
  const ilSummary = path.join(ilDir, 'summary.md');
  const ilJson = path.join(ilDir, 'lineage.json');
  const ilEdits = path.join(ilDir, 'suggested-edits.md');
  const hasIlHtml = await isFile(ilHtml);
  const hasIlSummary = await isFile(ilSummary);
  if (hasIlHtml || hasIlSummary) {
    const lData = await readJsonSafe(ilJson);
    const precursorCount = Array.isArray(lData?.precursors) ? lData.precursors.length : null;
    facets.intellectualLineage = {
      href: hasIlHtml ? `${toRepoRel(ilDir)}/` : toRepoRel(ilSummary),
      format: hasIlHtml ? 'html' : 'markdown',
      ...(hasIlSummary ? { markdown: toRepoRel(ilSummary) } : {}),
      ...(await isFile(ilJson) ? { data: toRepoRel(ilJson) } : {}),
      ...(await isFile(ilEdits) ? { suggestedEdits: toRepoRel(ilEdits) } : {}),
      ...(precursorCount !== null ? { summary: { precursors: precursorCount } } : {}),
    };
  }

  // 11. Interactive Lab (articles/<slug>/lab.html)
  const labHtml = path.join(articleAbsDir, 'lab.html');
  if (await isFile(labHtml)) {
    const labSpec = path.join(articleAbsDir, 'lab-spec.json');
    const labEdits = path.join(articleAbsDir, 'lab-suggested-edits.md');
    const specData = await readJsonSafe(labSpec);
    const presetCount = Array.isArray(specData?.presets) ? specData.presets.length : null;
    facets.interactiveLab = {
      href: toRepoRel(labHtml),
      format: 'html',
      ...(await isFile(labSpec) ? { data: toRepoRel(labSpec) } : {}),
      ...(await isFile(labEdits) ? { suggestedEdits: toRepoRel(labEdits) } : {}),
      ...(presetCount !== null ? { summary: { presets: presetCount } } : {}),
    };
  }

  // 12. Multidimensional Concept & Argument Map (articles/<slug>/concept-map/)
  const cmDir = path.join(articleAbsDir, 'concept-map');
  const cmHtml = path.join(cmDir, 'index.html');
  const cmSummary = path.join(cmDir, 'summary.md');
  const cmRotor = path.join(cmDir, 'concept-map.rotor');
  const cmEdits = path.join(cmDir, 'suggested-edits.md');
  const hasCmHtml = await isFile(cmHtml);
  const hasCmSummary = await isFile(cmSummary);
  if (hasCmHtml || hasCmSummary) {
    const rData = await readJsonSafe(cmRotor);
    const itemCount = Array.isArray(rData?.items) ? rData.items.length : null;
    const dimCount = Array.isArray(rData?.dimensions) ? rData.dimensions.length : null;
    facets.conceptMap = {
      href: hasCmHtml ? `${toRepoRel(cmDir)}/` : toRepoRel(cmSummary),
      format: hasCmHtml ? 'html' : 'markdown',
      ...(hasCmSummary ? { markdown: toRepoRel(cmSummary) } : {}),
      ...(await isFile(cmRotor) ? { data: toRepoRel(cmRotor) } : {}),
      ...(await isFile(cmEdits) ? { suggestedEdits: toRepoRel(cmEdits) } : {}),
      ...(itemCount !== null ? { summary: { items: itemCount, ...(dimCount ? { dimensions: dimCount } : {}) } } : {}),
    };
  }

  // 13. Rich Markdown2 Report (articles/<slug>/rich-report/)
  const repDir = path.join(articleAbsDir, 'rich-report');
  const repHtml = path.join(repDir, 'index.html');
  const repMd = path.join(repDir, 'report.md');
  const repManifest = path.join(repDir, 'manifest.json');
  const repEdits = path.join(repDir, 'suggested-edits.md');
  const hasRepHtml = await isFile(repHtml);
  const hasRepMd = await isFile(repMd);
  if (hasRepHtml || hasRepMd) {
    const repData = await readJsonSafe(repManifest);
    const comp = repData?.components || null;
    const summary = comp
      ? {
          resources: comp.totalResources ?? 0,
          ...(comp.diagrams ? { diagrams: comp.diagrams } : {}),
          ...(comp.plots ? { plots: comp.plots } : {}),
          ...(comp.interactive ? { interactive: comp.interactive } : {}),
        }
      : null;
    facets.richReport = {
      href: hasRepHtml ? `${toRepoRel(repDir)}/` : toRepoRel(repMd),
      format: hasRepHtml ? 'html' : 'markdown',
      ...(hasRepMd ? { markdown: toRepoRel(repMd) } : {}),
      ...(await isFile(repManifest) ? { data: toRepoRel(repManifest) } : {}),
      ...(await isFile(repEdits) ? { suggestedEdits: toRepoRel(repEdits) } : {}),
      ...(summary ? { summary } : {}),
    };
  }

  return facets;
}

function normalizeText(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function resolveCrossReferences(entries) {
  const bySlug = new Map(entries.map((e) => [e.slug, e]));
  const titleMatchers = entries.map((e) => ({
    slug: e.slug,
    normTitle: normalizeText(e.title),
    normSlug: normalizeText(e.slug),
  }));

  const aliasHints = [
    { match: /\bgolem\b|\baleph\b|\bsabbath\b/i, slug: 'the-letter-that-makes-no-sound' },
    { match: /\bdivine apprentice\b|\bapprenticeship\b/i, slug: 'divine-apprentice' },
    { match: /\bsocrates\b/i, slug: 'new-adventures-of-socrates' },
    { match: /\bfrankenstein\b/i, slug: 'new-adventures-of-frankenstien' },
    { match: /\bchurch of cya\b/i, slug: 'cover-our-ass' },
    { match: /\bwho decides who counts\b/i, slug: 'genocide-of-fathers' },
    { match: /\baggregated b[- ]?tree\b/i, slug: 'the-aggregated-b-tree-implementing-native-prefix-aggregate-indexes-in' },
    { match: /\bsocratic education\b|\bsocratic machine\b/i, slug: 'socratic-education' },
    { match: /\bright to be recomputed\b/i, slug: 'right-to-be-recomputed' },
    { match: /\bincentive alignment\b|\balignment manifesto\b/i, slug: 'least-entropy-morality' },
    { match: /\blorentzian\b|\bembedding\b/i, slug: 'embedding-and-physics' },
    { match: /\bprecipitation\b|\bspacetime\b|\bphysics\b/i, slug: 'local-physics' },
  ];

  function resolveOne(raw, selfSlug) {
    if (!raw || typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (bySlug.has(trimmed) && trimmed !== selfSlug) return trimmed;
    const norm = normalizeText(trimmed);
    for (const m of titleMatchers) {
      if (m.slug === selfSlug) continue;
      if (norm === m.normTitle || norm === m.normSlug) return m.slug;
      if (m.normTitle.length >= 10 && (norm.includes(m.normTitle) || m.normTitle.includes(norm))) {
        return m.slug;
      }
    }
    for (const hint of aliasHints) {
      if (hint.slug !== selfSlug && bySlug.has(hint.slug) && hint.match.test(trimmed)) {
        return hint.slug;
      }
    }
    return null;
  }

  for (const entry of entries) {
    const related = new Set();
    for (const ref of [...entry.cross_references.responds_to, ...entry.cross_references.see_also]) {
      const target = resolveOne(ref, entry.slug);
      if (target) related.add(target);
    }
    entry.related = [...related].sort();
  }
}

async function main() {
  const discovered = [];
  for (const r of SCAN_ROOTS) {
    const startDir = r ? path.join(ROOT, r) : ROOT;
    await walkForManifests(startDir, r, 0, discovered);
  }

  discovered.sort((a, b) => a.relPath.localeCompare(b.relPath));

  const entries = [];
  const errors = [];
  const seenSlugs = new Set();

  for (const item of discovered) {
    let raw;
    try {
      raw = JSON.parse(await fs.readFile(item.absPath, 'utf8'));
    } catch (err) {
      errors.push(`${item.relPath}: invalid JSON (${err.message})`);
      continue;
    }

    const slug = raw.slug || path.basename(item.relDir);
    if (!slug) {
      errors.push(`${item.relPath}: missing slug`);
      continue;
    }
    if (seenSlugs.has(slug)) {
      errors.push(`${item.relPath}: duplicate slug "${slug}"`);
      continue;
    }
    seenSlugs.add(slug);

    if (!raw.title || typeof raw.title !== 'string') {
      errors.push(`${item.relPath}: missing title`);
      continue;
    }

    const articleAbsDir = path.dirname(item.absPath);
    const resolved = await resolveContentFile(articleAbsDir, item.relDir, slug);
    if (!resolved) {
      errors.push(`${item.relPath}: no essay.md, index.html, or source.html found in ${item.relDir}`);
      continue;
    }

    const media = await resolveCompanionMedia(articleAbsDir);
    const facets = await resolveArticleFacets(articleAbsDir, slug, media);
    const emblemAbs = path.join(articleAbsDir, 'emblem.svg');
    const emblem = (await isFile(emblemAbs)) ? toRepoRel(emblemAbs) : null;

    const wordCount = Number(raw.source?.word_count || 0);
    const readingMinutes = Math.max(1, Math.round(wordCount / 230));
    const domain = classifyDomain(raw);
    const orderIdx = CURATED_ORDER.indexOf(slug);

    entries.push({
      id: slug,
      slug,
      dir: item.relDir,
      manifest: item.relPath,
      href: resolved.href,
      contentFile: resolved.contentFile,
      format: resolved.format,
      presentation: media.presentation,
      video: media.video,
      emblem,
      facets,
      title: raw.title,
      subtitle: raw.subtitle || null,
      one_line_summary: raw.one_line_summary || raw.abstract || '',
      abstract: raw.abstract || '',
      central_question: raw.central_question || null,
      domain,
      order: orderIdx === -1 ? 999 : orderIdx + 1,
      type: raw.classification?.type || 'essay',
      mode: raw.classification?.mode || 'argumentative',
      voice: raw.classification?.voice || 'author',
      lifecycle: raw.classification?.lifecycle || 'ingested',
      math: Boolean(raw.classification?.math),
      content_flags: raw.classification?.content_flags || [],
      word_count: wordCount,
      reading_minutes: readingMinutes,
      date_created: raw.date_created || null,
      date_updated: raw.date_updated || null,
      topics: raw.topics || [],
      tags: raw.tags || [],
      thesis: raw.thesis
        ? {
            statement: raw.thesis.statement,
            epistemic_status: raw.thesis.epistemic_status || null,
          }
        : null,
      counts: {
        points: Array.isArray(raw.points) ? raw.points.length : 0,
        counterpoints: Array.isArray(raw.counterpoints) ? raw.counterpoints.length : 0,
        examples: Array.isArray(raw.examples) ? raw.examples.length : 0,
        falsifiers: Array.isArray(raw.falsifiers) ? raw.falsifiers.length : 0,
        definitions: Array.isArray(raw.definitions) ? raw.definitions.length : 0,
        claims: Array.isArray(raw.claims) ? raw.claims.length : 0,
        sections: Array.isArray(raw.sections) ? raw.sections.length : 0,
        citations: Array.isArray(raw.citations) ? raw.citations.length : 0,
      },
      cross_references: {
        responds_to: raw.cross_references?.responds_to || [],
        see_also: raw.cross_references?.see_also || [],
        mentions_missing_works: raw.cross_references?.mentions_missing_works || [],
      },
      related: [],
    });
  }

  if (errors.length > 0) {
    console.error('Manifest validation errors:');
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  entries.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  resolveCrossReferences(entries);

  const totalWords = entries.reduce((sum, e) => sum + (e.word_count || 0), 0);
  const totalClaims = entries.reduce((sum, e) => sum + (e.counts?.claims || 0), 0);
  const presentationCount = entries.filter((e) => Boolean(e.presentation)).length;
  const videoCount = entries.filter((e) => Boolean(e.video)).length;
  const emblemCount = entries.filter((e) => Boolean(e.emblem)).length;
  const facetCounts = {};
  for (const ft of FACET_TYPES) {
    facetCounts[ft.id] = entries.filter((e) => Boolean(e.facets?.[ft.id])).length;
  }

  const manifest = {
    version: 1,
    site: {
      name: 'Cognotik Essays',
      tagline: 'Essays on Systems, Incentives, and the Things We Build',
      url: 'https://essays.cognotik.com/',
      source_manifest_filename: MANIFEST_FILENAME,
    },
    stats: {
      essay_count: entries.length,
      total_words: totalWords,
      total_claims: totalClaims,
      presentation_count: presentationCount,
      video_count: videoCount,
      emblem_count: emblemCount,
      facets: facetCounts,
    },
    facetTypes: FACET_TYPES,
    domains: DOMAINS.map(({ id, label, shortLabel, accent, description }) => ({
      id,
      label,
      shortLabel,
      accent,
      description,
    })),
    entries,
  };

  const outAbs = path.resolve(ROOT, OUT);
  const serialized = JSON.stringify(manifest, null, 2) + '\n';

  if (CHECK) {
    let existing = '';
    try {
      existing = await fs.readFile(outAbs, 'utf8');
    } catch {
      console.error(`${OUT} does not exist. Run: npm run manifest:build`);
      process.exit(1);
    }
    if (existing !== serialized) {
      console.error(`${OUT} is out of date. Run: npm run manifest:build`);
      process.exit(1);
    }
    log(`OK: ${OUT} is up to date (${entries.length} essays).`);
    return;
  }

  await fs.writeFile(outAbs, serialized, 'utf8');
  const facetSummary = Object.entries(facetCounts)
    .filter(([, count]) => count > 0)
    .map(([id, count]) => `${count} ${id}`)
    .join(', ');
  log(
    `Built ${OUT}: ${entries.length} essays (${totalWords.toLocaleString()} words, ${totalClaims} tracked claims${facetSummary ? `, facets: ${facetSummary}` : ''}).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
