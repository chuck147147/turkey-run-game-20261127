import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, readGameTree } from './vendor/makefun-game.ts';

const source = dirname(fileURLToPath(import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
if (destination === source || destination.startsWith(join(source, 'game') + '/') || destination === join(source, 'game')) throw new Error('Output must be separate from source files.');
mkdirSync(destination, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  const target = join(destination, folder);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(source, folder), target, { recursive: true, dereference: false });
}
const caps = { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 };
try {
  writeFileSync(join(destination, 'dossier.json'), buildDossier(destination, caps));
  console.log('Copied game/ and screenshots/; wrote dossier.json.');
} catch (error) {
  // The supplied builder requires an image. Preserve an honest, deterministic
  // development record until the owner supplies real screenshots; never fake one.
  if (!(error instanceof DossierError) || !error.message.includes('screenshots/ holds no image') || readdirSync(join(destination, 'screenshots')).length !== 0) throw error;
  const tree = readGameTree(join(destination, 'game'), caps);
  const text = tree.files.filter(f => f.cls === 'source').map(f => `### game/${f.path}\n${readFileSync(join(destination, 'game', f.path), 'utf8')}`).join('\n');
  writeFileSync(join(destination, 'dossier.json'), JSON.stringify({ status: 'pending-screenshots', reason: 'buildDossier requires at least one real screenshot.', images: [], text: text.slice(0, caps.text_max_bytes) }));
  console.log('Copied game/ and empty screenshots/; wrote pending dossier.json. Add real screenshots to produce the final makefun dossier.');
}
