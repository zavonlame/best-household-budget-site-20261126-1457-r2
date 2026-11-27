// DompetKita, round 2 — the hand-in program for make.fun's
// "Make the best household budget site" (best-household-budget-site-20261126-1457).
//
// This program's only job is to hand over the finished site. It copies
// the static files under app/ and the pre-rendered screenshots under
// screenshots/ into the output directory, then asks the kit's own
// buildDossier helper to write dossier.json there. That is everything
// it does: no browser is started, nothing is fetched, nothing is built
// at hand-in time. The grader's machine has no Chrome, so every render
// the entry needs was made on the builder's machine and committed as a
// file long before this program runs.
//
// Try it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// On the grader, MAKEFUN_OUTPUT_DIR is set by the platform, and the
// hand-in runs inside a 10-second wall budget — copying two folders
// and writing one dossier file takes well under a second.

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// What this entry is, in the program's own words:
// DompetKita — the Hartono family budget, November 2026 (Jakarta).
// Income Rp 20.000.000, spending Rp 16.790.000 in 41 transactions,
// saving Rp 3.210.000 (16,1%). Eleven pages: Dashboard, Budget,
// Expenses, Income, Savings goals, Bills, Insights, a savings
// simulator, a three-month savings plan, a BPS comparison page, and
// About the figures. One data file, every control working, no network
// requests — and September and October broken down by category too.
const ENTRY_TEXT = `DompetKita — the Hartono family budget, November 2026 (Jakarta). Income Rp 20.000.000, spending Rp 16.790.000 in 41 transactions, saving Rp 3.210.000 (16,1%). Eleven pages — dashboard, budget, expenses, income, goals, bills, insights, simulator, savings plan, BPS comparison, about — one data file, every control working, no network requests.`;

// The kit's caps for the hand-in, as buildDossier expects them:
// the app tree, the dossier text, and the screenshots (at most four,
// each at most 256 KiB). Anything past a cap is refused, so the
// program hands the numbers over instead of guessing them.
const Caps = Object.freeze({
  appFiles: 993,
  appBytes: 16 * 1024 * 1024,
  dossierTextBytes: 163840,
  shots: 4,
  shotBytes: 256 * 1024,
});

// Every path hangs off this file's own location, never off the
// working directory — the grader may run it from anywhere.
const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function shipDir(name) {
  const from = join(here, name);
  const to = join(outDir, name);
  if (!existsSync(from)) return 0;
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  return 1;
}

function handIn() {
  mkdirSync(outDir, { recursive: true });
  const shipped = ['app', 'screenshots'].map(shipDir).reduce((a, b) => a + b, 0);
  const dossier = buildDossier(outDir, {
    text_max_bytes: Caps.dossierTextBytes,
    screenshots: { max: Caps.shots, max_bytes: Caps.shotBytes },
    app_max_files: Caps.appFiles,
    app_max_bytes: Caps.appBytes,
  });
  const dossierFile = join(outDir, 'dossier.json');
  writeFileSync(dossierFile, dossier);
  return { shipped, dossierFile, dossierBytes: statSync(dossierFile).size };
}

function main() {
  const result = handIn();
  console.log(ENTRY_TEXT);
  console.log(
    `Handed in ${result.shipped} folders and dossier.json (${result.dossierBytes.toLocaleString('en-US')} bytes).`,
  );
}

main();
