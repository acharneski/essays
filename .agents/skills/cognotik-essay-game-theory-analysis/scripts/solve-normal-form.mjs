#!/usr/bin/env node
/**
 * solve-normal-form.mjs
 *
 * Zero-dependency Node.js solver for 2-player finite normal-form games.
 * Computes:
 *   - Strictly dominated strategies (single-pass & iterated IEDS)
 *   - Pure-Strategy Nash Equilibria (PSNE)
 *   - Interior 2x2 Mixed-Strategy Nash Equilibrium (MSNE) when applicable
 *   - Pareto-efficient outcomes (Pareto frontier) & PSNE efficiency flags
 *   - Maximin (security) strategies and security levels
 *
 * Input JSON format:
 *   {
 *     "name": "Prisoner's Dilemma",
 *     "rowPlayer": "Player A",
 *     "colPlayer": "Player B",
 *     "rowStrategies": ["Cooperate", "Defect"],
 *     "colStrategies": ["Cooperate", "Defect"],
 *     "payoffs": [ [[3,3], [1,4]], [[4,1], [2,2]] ]
 *   }
 * Or { "games": [ ... ] } for multiple games.
 */

import fs from 'node:fs';
import path from 'node:path';

const EPS = 1e-12;

function printHelp() {
  console.log(`Usage:
  node solve-normal-form.mjs --file <game.json> [--markdown | --json]

Options:
  --file <path>   Path to normal-form game JSON file (required)
  --markdown      Format output as Markdown (default is JSON)
  --json          Format output as JSON
  --help          Show this help message
`);
}

function parseArgs(argv) {
  const opts = { file: '', format: 'json', help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--markdown' || arg === '--md') {
      opts.format = 'markdown';
    } else if (arg === '--json') {
      opts.format = 'json';
    } else if (arg === '--file') {
      if (i + 1 >= argv.length) throw new Error('Missing value for --file');
      opts.file = argv[++i];
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

function validateGame(g, index) {
  const label = g?.name || `Game #${index + 1}`;
  if (!Array.isArray(g?.rowStrategies) || g.rowStrategies.length === 0) {
    throw new Error(`${label}: rowStrategies must be a non-empty array.`);
  }
  if (!Array.isArray(g?.colStrategies) || g.colStrategies.length === 0) {
    throw new Error(`${label}: colStrategies must be a non-empty array.`);
  }
  if (!Array.isArray(g?.payoffs) || g.payoffs.length !== g.rowStrategies.length) {
    throw new Error(`${label}: payoffs must have ${g.rowStrategies.length} rows.`);
  }
  for (let r = 0; r < g.rowStrategies.length; r++) {
    const row = g.payoffs[r];
    if (!Array.isArray(row) || row.length !== g.colStrategies.length) {
      throw new Error(`${label}: payoffs[${r}] must have ${g.colStrategies.length} columns.`);
    }
    for (let c = 0; c < g.colStrategies.length; c++) {
      const cell = row[c];
      if (
        !Array.isArray(cell) ||
        cell.length !== 2 ||
        typeof cell[0] !== 'number' ||
        typeof cell[1] !== 'number'
      ) {
        throw new Error(`${label}: payoffs[${r}][${c}] must be a [rowPayoff, colPayoff] number pair.`);
      }
    }
  }
}

function findStrictlyDominated(payoffs, activeRows, activeCols) {
  const domRows = [];
  for (const r1 of activeRows) {
    for (const r2 of activeRows) {
      if (r1 === r2) continue;
      if (activeCols.every((c) => payoffs[r2][c][0] > payoffs[r1][c][0] + EPS)) {
        domRows.push({ eliminated: r1, dominatedBy: r2 });
        break;
      }
    }
  }

  const domCols = [];
  for (const c1 of activeCols) {
    for (const c2 of activeCols) {
      if (c1 === c2) continue;
      if (activeRows.every((r) => payoffs[r][c2][1] > payoffs[r][c1][1] + EPS)) {
        domCols.push({ eliminated: c1, dominatedBy: c2 });
        break;
      }
    }
  }

  return { domRows, domCols };
}

function solveGame(game) {
  const rowPlayer = game.rowPlayer || 'Row Player';
  const colPlayer = game.colPlayer || 'Column Player';
  const rows = game.rowStrategies;
  const cols = game.colStrategies;
  const payoffs = game.payoffs;
  const R = rows.length;
  const C = cols.length;

  // 1. Single-pass strict dominance
  const allRows = Array.from({ length: R }, (_, i) => i);
  const allCols = Array.from({ length: C }, (_, i) => i);
  const initialDom = findStrictlyDominated(payoffs, allRows, allCols);

  // 2. Iterated Elimination of Strictly Dominated Strategies (IEDS)
  let activeRows = [...allRows];
  let activeCols = [...allCols];
  const iedsSteps = [];
  let changed = true;
  while (changed) {
    changed = false;
    const { domRows, domCols } = findStrictlyDominated(payoffs, activeRows, activeCols);
    if (domRows.length > 0) {
      for (const d of domRows) {
        iedsSteps.push({
          player: rowPlayer,
          eliminated: rows[d.eliminated],
          dominatedBy: rows[d.dominatedBy],
        });
      }
      const elimSet = new Set(domRows.map((d) => d.eliminated));
      activeRows = activeRows.filter((r) => !elimSet.has(r));
      changed = true;
    }
    if (domCols.length > 0) {
      for (const d of domCols) {
        iedsSteps.push({
          player: colPlayer,
          eliminated: cols[d.eliminated],
          dominatedBy: cols[d.dominatedBy],
        });
      }
      const elimSet = new Set(domCols.map((d) => d.eliminated));
      activeCols = activeCols.filter((c) => !elimSet.has(c));
      changed = true;
    }
  }

  // 3. Pareto-efficient outcomes
  const paretoOptimal = [];
  const paretoSet = new Set();
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      const [uR, uC] = payoffs[r][c];
      let isDominated = false;
      for (let r2 = 0; r2 < R && !isDominated; r2++) {
        for (let c2 = 0; c2 < C; c2++) {
          const [vR, vC] = payoffs[r2][c2];
          if (
            vR >= uR - EPS &&
            vC >= uC - EPS &&
            (vR > uR + EPS || vC > uC + EPS)
          ) {
            isDominated = true;
            break;
          }
        }
      }
      if (!isDominated) {
        paretoSet.add(`${r},${c}`);
        paretoOptimal.push({
          rowStrategy: rows[r],
          colStrategy: cols[c],
          payoffs: [uR, uC],
        });
      }
    }
  }

  // 4. Pure-Strategy Nash Equilibria (PSNE)
  const colMaxForRow = allCols.map((c) =>
    Math.max(...allRows.map((r) => payoffs[r][c][0]))
  );
  const rowMaxForCol = allRows.map((r) =>
    Math.max(...allCols.map((c) => payoffs[r][c][1]))
  );

  const pureNashEquilibria = [];
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      const [uR, uC] = payoffs[r][c];
      const isRowBR = uR >= colMaxForRow[c] - EPS;
      const isColBR = uC >= rowMaxForCol[r] - EPS;
      if (isRowBR && isColBR) {
        pureNashEquilibria.push({
          rowStrategy: rows[r],
          colStrategy: cols[c],
          payoffs: [uR, uC],
          paretoEfficient: paretoSet.has(`${r},${c}`),
        });
      }
    }
  }

  // 5. Interior 2x2 Mixed-Strategy Nash Equilibrium (MSNE)
  let mixedNash2x2 = null;
  if (R === 2 && C === 2) {
    const a00 = payoffs[0][0][0];
    const a01 = payoffs[0][1][0];
    const a10 = payoffs[1][0][0];
    const a11 = payoffs[1][1][0];
    const b00 = payoffs[0][0][1];
    const b01 = payoffs[0][1][1];
    const b10 = payoffs[1][0][1];
    const b11 = payoffs[1][1][1];

    const denomQ = (a00 - a10) - (a01 - a11);
    const denomP = (b00 - b01) - (b10 - b11);

    if (Math.abs(denomQ) > EPS && Math.abs(denomP) > EPS) {
      const q = (a11 - a01) / denomQ;
      const p = (b11 - b10) / denomP;
      if (p > EPS && p < 1 - EPS && q > EPS && q < 1 - EPS) {
        const expectedRow = q * a00 + (1 - q) * a01;
        const expectedCol = p * b00 + (1 - p) * b10;
        mixedNash2x2 = {
          rowMix: {
            [rows[0]]: Number(p.toFixed(4)),
            [rows[1]]: Number((1 - p).toFixed(4)),
          },
          colMix: {
            [cols[0]]: Number(q.toFixed(4)),
            [cols[1]]: Number((1 - q).toFixed(4)),
          },
          expectedPayoffs: [
            Number(expectedRow.toFixed(4)),
            Number(expectedCol.toFixed(4)),
          ],
        };
      }
    }
  }

  // 6. Maximin (Security) strategies
  const rowMins = allRows.map((r) => Math.min(...allCols.map((c) => payoffs[r][c][0])));
  const rowSecurityValue = Math.max(...rowMins);
  const rowMaximin = allRows
    .filter((r) => rowMins[r] >= rowSecurityValue - EPS)
    .map((r) => rows[r]);

  const colMins = allCols.map((c) => Math.min(...allRows.map((r) => payoffs[r][c][1])));
  const colSecurityValue = Math.max(...colMins);
  const colMaximin = allCols
    .filter((c) => colMins[c] >= colSecurityValue - EPS)
    .map((c) => cols[c]);

  return {
    name: game.name || 'Unnamed Game',
    rowPlayer,
    colPlayer,
    dimensions: `${R}x${C}`,
    strictlyDominated: {
      [rowPlayer]: initialDom.domRows.map((d) => ({
        strategy: rows[d.eliminated],
        dominatedBy: rows[d.dominatedBy],
      })),
      [colPlayer]: initialDom.domCols.map((d) => ({
        strategy: cols[d.eliminated],
        dominatedBy: cols[d.dominatedBy],
      })),
    },
    ieds: {
      steps: iedsSteps,
      survivingRowStrategies: activeRows.map((r) => rows[r]),
      survivingColStrategies: activeCols.map((c) => cols[c]),
    },
    pureNashEquilibria,
    mixedNash2x2,
    paretoOptimal,
    maximin: {
      [rowPlayer]: { strategies: rowMaximin, securityValue: rowSecurityValue },
      [colPlayer]: { strategies: colMaximin, securityValue: colSecurityValue },
    },
  };
}

function formatMarkdown(results) {
  const blocks = [];
  for (const r of results) {
    const lines = [];
    lines.push(`### Normal-Form Solver Results: ${r.name} (${r.dimensions})`);
    lines.push('');
    lines.push(`- **Players:** ${r.rowPlayer} (rows) vs. ${r.colPlayer} (columns)`);

    // Pure Nash
    if (r.pureNashEquilibria.length === 0) {
      lines.push('- **Pure-Strategy Nash Equilibria (PSNE):** None');
    } else {
      const list = r.pureNashEquilibria
        .map(
          (eq) =>
            `(${eq.rowStrategy}, ${eq.colStrategy}) -> payoffs (${eq.payoffs[0]}, ${eq.payoffs[1]}) [${eq.paretoEfficient ? 'Pareto-efficient' : 'Pareto-inefficient'}]`
        )
        .join('; ');
      lines.push(`- **Pure-Strategy Nash Equilibria (PSNE):** ${list}`);
    }

    // 2x2 Mixed Nash
    if (r.mixedNash2x2) {
      const rMix = Object.entries(r.mixedNash2x2.rowMix)
        .map(([k, v]) => `${k}: ${(v * 100).toFixed(1)}%`)
        .join(', ');
      const cMix = Object.entries(r.mixedNash2x2.colMix)
        .map(([k, v]) => `${k}: ${(v * 100).toFixed(1)}%`)
        .join(', ');
      lines.push(
        `- **Interior 2×2 Mixed Nash Equilibrium (MSNE):** ${r.rowPlayer} (${rMix}); ${r.colPlayer} (${cMix}); expected payoffs (${r.mixedNash2x2.expectedPayoffs[0]}, ${r.mixedNash2x2.expectedPayoffs[1]})`
      );
    }

    // Pareto frontier
    const paretoList = r.paretoOptimal
      .map((p) => `(${p.rowStrategy}, ${p.colStrategy}) -> (${p.payoffs[0]}, ${p.payoffs[1]})`)
      .join('; ');
    lines.push(`- **Pareto-Efficient Outcomes:** ${paretoList}`);

    // IEDS
    if (r.ieds.steps.length === 0) {
      lines.push('- **Iterated Elimination (IEDS):** No strictly dominated strategies eliminated.');
    } else {
      const elim = r.ieds.steps
        .map((s) => `${s.player} eliminates "${s.eliminated}" (dominated by "${s.dominatedBy}")`)
        .join('; ');
      lines.push(`- **Iterated Elimination (IEDS):** ${elim}`);
      lines.push(
        `  - Surviving strategies: ${r.rowPlayer} [${r.ieds.survivingRowStrategies.join(', ')}], ${r.colPlayer} [${r.ieds.survivingColStrategies.join(', ')}]`
      );
    }

    // Maximin
    const rSec = r.maximin[r.rowPlayer];
    const cSec = r.maximin[r.colPlayer];
    lines.push(
      `- **Maximin (Security) Strategies:** ${r.rowPlayer} -> [${rSec.strategies.join(', ')}] (min payoff ${rSec.securityValue}); ${r.colPlayer} -> [${cSec.strategies.join(', ')}] (min payoff ${cSec.securityValue})`
    );

    blocks.push(lines.join('\n'));
  }
  return blocks.join('\n\n');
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

  if (!opts.file) {
    console.error('Error: --file is required.');
    process.exit(1);
  }

  const absPath = path.resolve(opts.file);
  if (!fs.existsSync(absPath)) {
    console.error(`Error: File not found: ${absPath}`);
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(absPath, 'utf8'));
  const games = Array.isArray(raw.games) ? raw.games : [raw];
  games.forEach(validateGame);

  const results = games.map(solveGame);

  if (opts.format === 'markdown') {
    console.log(formatMarkdown(results));
  } else {
    console.log(JSON.stringify(results.length === 1 ? results[0] : { games: results }, null, 2));
  }
}

main();
