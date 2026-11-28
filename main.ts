// main.ts — entrypoint: copies game/ + screenshots/ into the output directory
// and writes dossier.json from them with the kit's buildDossier.
// Run: MAKEFUN_OUTPUT_DIR=out node main.ts   (default output dir: out)
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || 'out');

const gameSrc = join(here, 'game');
const shotsSrc = join(here, 'screenshots');
if (!existsSync(gameSrc)) throw new Error(`main.ts: no game/ directory next to ${here}`);
if (!existsSync(shotsSrc)) throw new Error(`main.ts: no screenshots/ directory next to ${here}`);

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`turkey-run-game-01: wrote ${outDir} (dossier.json ${dossier.length} bytes)`);
