// Entry point for the Harlow household budget site (Node 22, stdlib only).
//
// What it does, in plain terms: it takes the finished site — the app/
// folder and the screenshots/ folder that sit next to this file — and
// lays them out in the output directory, then adds a dossier.json that
// describes the site for the judge (its first load, its source files and
// its screenshots). The dossier is built by the vendored make.fun
// library; this file must not edit that library, so the dossier the
// scorer rebuilds matches this one byte for byte.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader the output directory is /output instead, which is
// what MAKEFUN_OUTPUT_DIR falls back to when it is not set.
//
// The run is deterministic: same files in, same bytes out, every time.
// Nothing here reads the network, the clock or the environment beyond
// the output directory, so two runs of the same commit agree exactly.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The repository root is the folder holding this file.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));

// The grader hands us /output; local runs point MAKEFUN_OUTPUT_DIR
// somewhere handy instead. Either way the result is the same layout.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps the scorer enforces on a handed-in entry. They are passed to the
// dossier builder so a site that is too big fails here, loudly, instead
// of silently reaching the scorer: 160 KiB of dossier text, at most four
// screenshots of at most 256 KiB each, and an app/ of at most 993
// entries and 16 MiB in total.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function handIn() {
  // Start from a clean output directory so a stale file from an older
  // run can never ride along with the new one.
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });

  // The site itself, exactly as it sits in the repository.
  cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

  // The screenshots, when they exist. (They always do for a finished
  // entry; the guard is here so a partial tree still produces output.)
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), {
      recursive: true,
    });
  }

  // The dossier is written from the copied files, so it describes
  // exactly what was handed in — nothing more, nothing less.
  const dossier = buildDossier(outputDir, DOSSIER_LIMITS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

handIn();
