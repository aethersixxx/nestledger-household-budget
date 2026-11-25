// NestLedger's entrypoint (Node 22, standard library only): the site is the
// app/ folder beside this file, plain static files a browser opens at
// app/index.html (ES modules, hand-rolled SVG charts, no build step, no
// network). This program hands the entry in: it copies app/ and screenshots/
// to /output and writes /output/dossier.json with buildDossier from the kit's
// vendored library — the summary the judge reads. vendor/makefun-frontend.ts
// stays byte-for-byte the kit's copy.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const appDir = join(here, 'app');
const shotsDir = join(here, 'screenshots');
if (!existsSync(join(appDir, 'index.html'))) {
  console.error('NestLedger: app/index.html missing — run from the repository root.');
  process.exit(1);
}
const shots = existsSync(shotsDir) ? readdirSync(shotsDir) : [];
if (shots.length < 3) {
  console.error(`NestLedger: expected 3-4 screenshots, found ${shots.length}.`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's caps: the dossier text budget, and the limits that would refuse
// the entry outright (4 screenshots at most, 256 KiB each, 993 entries and
// 16 MiB of app files).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
console.log('NestLedger entry written to', out);
