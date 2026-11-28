// Render the four dossier screenshots of Gobble Dash with Playwright.
// Serves game/ over localhost, opens each ?shot= scene, waits for the
// shotReady marker, and saves a 1280x720 PNG into screenshots/.
// Usage: node serve.ts --port 8901 & node render.mjs ; kill %1
import { mkdir, stat } from 'node:fs/promises';
import { chromium } from '/home/hatch/workspace/tools/playwright-lab/node_modules/playwright/index.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 8901);
const shots = [
  ['1-title.png', 'start'],
  ['2-play.png', 'play'],
  ['3-kitchen.png', 'kitchen'],
  ['4-end.png', 'end'],
];
await mkdir(join(here, 'screenshots'), { recursive: true });
const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args: ['--no-sandbox'],
});
for (const [file, shot] of shots) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.goto(`http://127.0.0.1:${port}/index.html?shot=${shot}&seed=2026`);
  await page.waitForFunction(
    () => document.documentElement.dataset.shotReady === 'true',
    { timeout: 30000 },
  );
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(here, 'screenshots', file) });
  await page.close();
  const size = (await stat(join(here, 'screenshots', file))).size;
  console.log('shot', file, size, 'bytes', errors.length ? `ERRORS: ${errors.join(' | ')}` : 'ok');
}
await browser.close();
console.log('done');
