// Hand-in entrypoint for The Keeper's Cat (Node 22, no dependencies).
//
// The playable game is plain static files in game/ — index.html and its
// ES modules, playable offline in a desktop browser. Grading runs this
// file in a sandbox: it mirrors game/ and screenshots/ into /output and
// asks the vendored make.fun library to summarise them as dossier.json,
// the document the judge compares against other entries.
//
// Try it locally first:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// then read out/dossier.json. Two runs must produce identical bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Mirror the deliverables. screenshots/ is created even when empty so the
// dossier builder always finds the folder it expects.
function mirror(folder: string): void {
  const from = join(here, folder);
  const to = join(destination, folder);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(destination, { recursive: true });
mirror('game');
mirror('screenshots');

// The gate's limits, restated: a 160 KiB text budget for the source
// outline, up to four screenshots at 256 KiB each, and the ceilings on
// the game/ tree (993 entries, 48 MiB, 1000-byte paths).
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossierBytes = buildDossier(destination, gateCaps);
writeFileSync(join(destination, 'dossier.json'), dossierBytes);
console.log(`The Keeper's Cat dossier: ${dossierBytes.length} bytes -> ${join(destination, 'dossier.json')}`);
