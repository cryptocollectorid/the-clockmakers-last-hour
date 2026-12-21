// The Clockmaker's Last Hour — entry point (Node 22, standard library only).
//
// The game itself is the static site under game/: plain HTML and ES
// modules that a desktop browser plays offline, with every brushstroke
// drawn in Canvas 2D and every sound synthesized in WebAudio. This
// program hands the entry in: it copies game/ and screenshots/ from
// beside this file into the output directory (/output in the grader,
// or $MAKEFUN_OUTPUT_DIR when run locally) and writes dossier.json,
// the summary the judge reads, using the vendored make.fun library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// To play locally instead: node serve.ts, then open the printed URL.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps, mirrored so a local run refuses exactly what the
// scorer would refuse: at most 4 screenshots of 256 KiB each, a bounded
// game tree, and dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier.json written to ${join(out, 'dossier.json')} (${dossier.length} bytes)`);
  console.log('game/ and screenshots/ copied alongside it. The study door is ready to open.');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    console.error('Fix the entry and run again; nothing was submitted.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
