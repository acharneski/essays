#!/usr/bin/env node
/**
 * dispatch-deep-research.mjs
 *
 * Dispatches a background Deep Research agent via the `gemini-api` CLI,
 * polls its status until `completed`, retrieves the generated report text,
 * and saves `report.md` and `dispatch-meta.json`.
 *
 * Mirrors the canonical gemini-api workflow:
 *   INTERACTION_ID=$(gemini-api agent run "<prompt>" \
 *     --agent deep-research-preview-04-2026 --background --stream=false --jq '.id')
 *   gemini-api agent status "$INTERACTION_ID" --jq '.status'
 *   gemini-api agent status "$INTERACTION_ID" \
 *     --jq '[.steps[]? | select(.type == "model_output") | .content[]? | select(.type == "text") | .text] | join("")'
 *
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const DEFAULT_AGENT = 'deep-research-preview-04-2026';
const REPORT_JQ =
  '[.steps[]? | select(.type == "model_output") | .content[]? | select(.type == "text") | .text] | join("")';

function printHelp() {
  console.log(`Usage:
  node dispatch-deep-research.mjs --dir <research-dir> [options]

Options:
  --dir <path>          Research directory containing prompt.txt (required unless --prompt is set)
  --prompt <path>       Custom prompt file path (default: <dir>/prompt.txt)
  --out <path>          Output report path (default: <dir>/report.md)
  --agent <name>        Gemini API agent name (default: ${DEFAULT_AGENT})
  --submit-only         Submit the background interaction, save dispatch-meta.json, and exit immediately
  --poll-id <id>        Skip submission and poll an existing interaction ID (or read from dispatch-meta.json with --resume)
  --resume              Resume polling the interactionId recorded in <dir>/dispatch-meta.json
  --interval <sec>      Polling interval in seconds (default: 15)
  --timeout <sec>       Maximum polling wait time in seconds (default: 1800)
  --dry-run             Print the exact gemini-api commands and prompt stats without executing
  --help                Show this help message
`);
}

function parseArgs(argv) {
  const opts = {
    dir: '',
    prompt: '',
    out: '',
    agent: DEFAULT_AGENT,
    submitOnly: false,
    pollId: '',
    resume: false,
    interval: 15,
    timeout: 1800,
    dryRun: false,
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
      case '--dir':
        opts.dir = next();
        break;
      case '--prompt':
        opts.prompt = next();
        break;
      case '--out':
        opts.out = next();
        break;
      case '--agent':
        opts.agent = next();
        break;
      case '--submit-only':
        opts.submitOnly = true;
        break;
      case '--poll-id':
        opts.pollId = next();
        break;
      case '--resume':
        opts.resume = true;
        break;
      case '--interval':
        opts.interval = Math.max(2, Number(next()) || 15);
        break;
      case '--timeout':
        opts.timeout = Math.max(10, Number(next()) || 1800);
        break;
      case '--dry-run':
        opts.dryRun = true;
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

function unquoteJqString(raw) {
  const trimmed = String(raw || '').trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return trimmed.slice(1, -1);
    }
  }
  return trimmed;
}

function runGeminiApi(args) {
  const res = spawnSync('gemini-api', args, {
    encoding: 'utf8',
    maxBuffer: 50 * 1024 * 1024,
  });
  if (res.error) {
    throw new Error(`Failed to execute gemini-api: ${res.error.message}`);
  }
  return res;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function saveMeta(metaPath, meta) {
  fs.writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`, 'utf8');
}

async function main() {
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

  const baseDir = opts.dir
    ? path.resolve(opts.dir)
    : opts.prompt
      ? path.dirname(path.resolve(opts.prompt))
      : '';

  if (!baseDir) {
    console.error('Error: --dir or --prompt is required.');
    process.exit(1);
  }

  const promptPath = path.resolve(opts.prompt || path.join(baseDir, 'prompt.txt'));
  const reportPath = path.resolve(opts.out || path.join(baseDir, 'report.md'));
  const metaPath = path.join(baseDir, 'dispatch-meta.json');

  let existingMeta = null;
  if (fs.existsSync(metaPath)) {
    try {
      existingMeta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    } catch {
      existingMeta = null;
    }
  }

  let interactionId = opts.pollId || (opts.resume ? existingMeta?.interactionId || '' : '');

  if (opts.dryRun) {
    const promptExists = fs.existsSync(promptPath);
    const promptBytes = promptExists ? fs.statSync(promptPath).size : 0;
    console.log(
      JSON.stringify(
        {
          dryRun: true,
          agent: opts.agent,
          promptPath,
          promptExists,
          promptBytes,
          reportPath,
          metaPath,
          commands: {
            submit: [
              'gemini-api',
              'agent',
              'run',
              '<contents of prompt.txt>',
              '--agent',
              opts.agent,
              '--background',
              '--stream=false',
              '--jq',
              '.id',
            ],
            status: ['gemini-api', 'agent', 'status', '<INTERACTION_ID>', '--jq', '.status'],
            fetchReport: ['gemini-api', 'agent', 'status', '<INTERACTION_ID>', '--jq', REPORT_JQ],
          },
        },
        null,
        2
      )
    );
    process.exit(0);
  }

  let meta = existingMeta || {
    agent: opts.agent,
    promptPath,
    reportPath,
  };

  // 1. Submit interaction if not polling an existing ID
  if (!interactionId) {
    if (!fs.existsSync(promptPath)) {
      console.error(`Error: Prompt file not found: ${promptPath}`);
      process.exit(1);
    }
    const promptText = fs.readFileSync(promptPath, 'utf8').trim();
    if (!promptText) {
      console.error(`Error: Prompt file is empty: ${promptPath}`);
      process.exit(1);
    }

    const submitRes = runGeminiApi([
      'agent',
      'run',
      promptText,
      '--agent',
      opts.agent,
      '--background',
      '--stream=false',
      '--jq',
      '.id',
    ]);

    if (submitRes.status !== 0) {
      console.error(`Error submitting research interaction (exit ${submitRes.status}):`);
      console.error(submitRes.stderr || submitRes.stdout);
      process.exit(1);
    }

    interactionId = unquoteJqString(submitRes.stdout);
    if (!interactionId) {
      console.error('Error: gemini-api returned an empty interaction ID.');
      process.exit(1);
    }

    meta = {
      interactionId,
      agent: opts.agent,
      status: 'submitted',
      submittedAt: new Date().toISOString(),
      promptPath,
      reportPath,
    };
    saveMeta(metaPath, meta);
    console.log(`Research started: ${interactionId}`);

    if (opts.submitOnly) {
      console.log(JSON.stringify(meta, null, 2));
      process.exit(0);
    }
  } else {
    console.log(`Polling existing research interaction: ${interactionId}`);
  }

  // 2. Poll until completed, failed, or cancelled
  const deadline = Date.now() + opts.timeout * 1000;
  let status = meta.status || 'in_progress';

  while (true) {
    const statusRes = runGeminiApi(['agent', 'status', interactionId, '--jq', '.status']);
    const parsedStatus = unquoteJqString(statusRes.stdout).toLowerCase();

    // Note: gemini-api agent status exits with code 1 when interaction is "failed" or "cancelled"
    if (parsedStatus) {
      status = parsedStatus;
    } else if (statusRes.status !== 0) {
      console.error(`Warning: status check exited ${statusRes.status}: ${statusRes.stderr.trim()}`);
    }

    meta.status = status;
    meta.lastCheckedAt = new Date().toISOString();
    saveMeta(metaPath, meta);

    if (status === 'completed') {
      break;
    }
    if (status === 'failed' || status === 'cancelled') {
      console.error(`Research interaction ${interactionId} ended with status: ${status}`);
      if (statusRes.stderr) console.error(statusRes.stderr.trim());
      process.exit(1);
    }

    if (Date.now() >= deadline) {
      console.error(
        `Timed out after ${opts.timeout}s waiting for ${interactionId} (last status: ${status}). Resume later with: --dir "${baseDir}" --resume`
      );
      process.exit(2);
    }

    console.log(`[${new Date().toISOString()}] Status: ${status || 'pending'} — waiting ${opts.interval}s...`);
    await sleep(opts.interval * 1000);
  }

  // 3. Retrieve report text
  const reportRes = runGeminiApi(['agent', 'status', interactionId, '--jq', REPORT_JQ]);
  if (reportRes.status !== 0) {
    console.error(`Error fetching report for ${interactionId} (exit ${reportRes.status}):`);
    console.error(reportRes.stderr || reportRes.stdout);
    process.exit(1);
  }

  const reportText = unquoteJqString(reportRes.stdout);
  if (!reportText.trim()) {
    console.error(`Error: Retrieved empty report for interaction ${interactionId}.`);
    process.exit(1);
  }

  const finalContent = reportText.endsWith('\n') ? reportText : `${reportText}\n`;
  fs.writeFileSync(reportPath, finalContent, 'utf8');

  meta.status = 'completed';
  meta.completedAt = new Date().toISOString();
  meta.reportBytes = Buffer.byteLength(finalContent, 'utf8');
  saveMeta(metaPath, meta);

  console.log(
    JSON.stringify(
      {
        status: 'completed',
        interactionId,
        reportPath,
        reportBytes: meta.reportBytes,
        metaPath,
      },
      null,
      2
    )
  );
}

main();
