import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pointerFile = path.resolve(__dirname, '..', '.engine-root');
const ENGINE_ROOT = fs.existsSync(pointerFile)
  ? fs.readFileSync(pointerFile, 'utf-8').trim()
  : path.resolve(__dirname, '..', '..', '..');

const engineRequire = createRequire(path.join(ENGINE_ROOT, 'package.json'));
const { openBrowser } = engineRequire('@remotion/renderer');

/**
 * Prepares all `screenshot-showcase` scenes in a storyboard:
 * - Copies local `imagePath` files into `publicDir` so Remotion `staticFile()` serves them cleanly.
 * - Captures live `captureUrl` pages at 2x Retina DPI via local Chrome CDP (with optional `captureClickText` interaction!).
 */
export async function prepareStoryboardScreenshots({
  storyboard,
  storyboardDir,
  publicDir,
  browserExecutable,
}) {
  const shotScenes = storyboard.scenes
    .map((scene, index) => ({ scene, index }))
    .filter(({ scene }) => scene.type === 'screenshot-showcase');

  if (shotScenes.length === 0) return 0;

  let browser = null;
  let capturedCount = 0;

  try {
    for (const { scene, index } of shotScenes) {
      // Case A: Local image file path
      if (scene.imagePath) {
        const absImg = path.resolve(storyboardDir, scene.imagePath);
        if (!fs.existsSync(absImg)) {
          throw new Error(`Screenshot file not found: ${absImg}`);
        }
        const ext = path.extname(absImg) || '.png';
        const destName = `generated-shot-${index}${ext}`;
        fs.copyFileSync(absImg, path.join(publicDir, destName));
        scene.resolvedImageFile = destName;
        capturedCount++;
        continue;
      }

      // Case B: Live URL auto-screenshot via local headless Chrome CDP
      if (scene.captureUrl) {
        if (!browser) {
          browser = await openBrowser('chrome', { browserExecutable });
        }
        const page = await browser.newPage({
          logLevel: 'warn',
          indent: false,
          pageIndex: index,
        });
        const client = page.mainFrame()._client();

        const vpW = scene.captureMobile ? 430 : 1440;
        const vpH = scene.captureMobile ? 860 : 900;
        await client.send('Emulation.setDeviceMetricsOverride', {
          width: vpW,
          height: vpH,
          deviceScaleFactor: 2,
          mobile: Boolean(scene.captureMobile),
        });

        await page.goto({ url: scene.captureUrl, timeout: 30000 });
        await new Promise((r) => setTimeout(r, 1100));

        // Optional: automatically click a button/tab by text before snapping!
        if (scene.captureClickText) {
          await page.evaluate((targetText) => {
            const els = Array.from(
              document.querySelectorAll('button, a, [role="tab"], [role="button"]')
            );
            const match = els.find(
              (el) => el.textContent && el.textContent.includes(targetText)
            );
            if (match && typeof match.click === 'function') {
              match.click();
            }
          }, scene.captureClickText);
          await new Promise((r) => setTimeout(r, 650));
        }

        const { value } = await client.send('Page.captureScreenshot', {
          format: 'png',
        });
        const destName = `generated-shot-${index}.png`;
        fs.writeFileSync(
          path.join(publicDir, destName),
          Buffer.from(value.data, 'base64')
        );
        scene.resolvedImageFile = destName;
        capturedCount++;
      }
    }
  } finally {
    if (browser) {
      await browser.close({ silent: true });
    }
  }

  return capturedCount;
}
