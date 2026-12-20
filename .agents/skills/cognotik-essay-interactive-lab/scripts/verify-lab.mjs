#!/usr/bin/env node
/**
 * verify-lab.mjs
 * Audits articles/<slug>/lab.html for self-containment, theme sync, back-link, controls, and limits disclosure.
 * Zero external dependencies (Node.js ESM).
 */

import fs from 'node:fs';
import path from 'node:path';

function main() {
  const args = process.argv.slice(2);
  const idx = args.indexOf('--file');
  if (args.includes('--help') || idx === -1 || !args[idx + 1]) {
    console.log('Usage: node verify-lab.mjs --file <articles/<slug>/lab.html>');
    process.exit(args.includes('--help') ? 0 : 1);
  }
  const file = path.resolve(args[idx + 1]);
  if (!fs.existsSync(file)) {
    console.error(`FAIL: File not found: ${file}`);
    process.exit(1);
  }
  const html = fs.readFileSync(file, 'utf8');
  const errors = [];
  const warnings = [];

  if (html.length < 400) errors.push('lab.html is too small to be a complete interactive lab.');
  if (/<script[^>]+src=["']https?:\/\//i.test(html) || /<link[^>]+href=["']https?:\/\//i.test(html)) {
    errors.push('lab.html must be self-contained with zero external runtime script/stylesheet URLs.');
  }
  if (!html.includes('cognotik:theme')) errors.push('Missing cognotik:theme localStorage synchronization.');
  if (!/href=["'](\.\/|\.\.\/)/.test(html)) errors.push('Missing relative back-link to the source essay.');
  if (!/<(input|select|button)\b/i.test(html)) errors.push('Missing interactive controls (<input>, <select>, or <button>).');
  if (!/<(svg|canvas)\b/i.test(html)) warnings.push('No <svg> or <canvas> visualization detected.');
  if (!/What This Toy Model Leaves Out|Model Limits/i.test(html)) {
    errors.push('Missing "What This Toy Model Leaves Out" disclosure section.');
  }
  if (/TODO:/i.test(html)) errors.push('Unresolved TODO placeholder found in lab.html.');

  if (errors.length > 0) {
    console.error(`FAIL: ${errors.length} error(s) in ${file}:`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`PASS: Interactive lab verified (${warnings.length} warning(s)).`);
  for (const w of warnings) console.warn(`  - [WARN] ${w}`);
}

main();
