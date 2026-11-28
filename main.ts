// DealHound entry for make.fun's "Build the best real Black Friday deal
// finder" bounty (black-friday-deal-finder-01). Node 22, standard library
// only, plus the vendored make.fun library for the dossier.
//
// The site is the static files in app/ beside this file: index.html, its
// styles, its scripts and its deal data and photos. This program copies app/
// and screenshots/ to /output and writes /output/dossier.json, the summary
// the scorer reads, using buildDossier from vendor/makefun-frontend.ts.
// Nothing here is computed from the clock or from randomness, so two runs
// over the same files write the same bytes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps for this bounty: at most 4 screenshots of 256 KiB each,
// app/ at most 993 entries and 16 MiB, dossier text at most 160 KiB.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: no dossier.json written: ' + err.message);
  process.exitCode = 1;
}

// A plain sanity report on a successful run: the output holds the site, the
// screenshots and the dossier, so a local run shows the hand-in is complete.
if (process.exitCode !== 1) {
  const shots = existsSync(join(out, 'screenshots')) ? readdirSync(join(out, 'screenshots')).length : 0;
  console.log('main.ts: wrote ' + out + ' (app/, ' + shots + ' screenshot(s), dossier.json)');
}
