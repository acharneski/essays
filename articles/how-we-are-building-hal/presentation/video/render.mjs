#!/usr/bin/env node
/**
 * render.mjs
 *
 * Zero-agent Node.js runner: rebuilds index.html from the latest Playwright
 * recording + timeline.json, runs HyperFrames lint check, and renders the
 * single final MP4 video.
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const VIDEO_DIR = import.meta.dirname;
const HF_CLI = path.resolve(VIDEO_DIR, "../../../../.agents/skills/hyperframes/scripts/plugin-cli.mjs");
const config = JSON.parse(readFileSync(path.join(VIDEO_DIR, 'video.config.json'), 'utf8'));
const outPath = config.outputPath || '../presentation.mp4';

function runNode(script, args = []) {
  execFileSync(process.execPath, [script, ...args], {
    cwd: VIDEO_DIR,
    stdio: 'inherit',
  });
}

runNode(path.join(VIDEO_DIR, 'build-composition.mjs'));
runNode(HF_CLI, ['check', '--json']);
runNode(HF_CLI, ['render', '--output', outPath]);
console.log(`[presentation-video] Rendered ${path.resolve(VIDEO_DIR, outPath)}`);
