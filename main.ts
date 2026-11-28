import { cpSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const sourceDirectory = fileURLToPath(new URL('.', import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
if (destination === sourceDirectory.replace(/\/$/, '')) throw new Error('Output must differ from the source directory.');
mkdirSync(destination, { recursive: true });
for (const directory of ['game', 'screenshots']) {
  const target = join(destination, directory);
  mkdirSync(target, { recursive: true });
  const source = join(sourceDirectory, directory);
  if (existsSync(source)) cpSync(source, target, { recursive: true });
}
const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  const dossier = buildDossier(destination, limits);
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log(`Packaged Gobble Dash: ${dossier.length} dossier bytes.`);
} catch (error) {
  console.error(`Packaging incomplete: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
