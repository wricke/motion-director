import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { synthesizePromoSoundtrack } from './synth-bgm.mjs';
import { synthesizeStoryboardVoiceovers } from './synth-voiceover.mjs';
import { prepareStoryboardScreenshots } from './capture-url.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pointerFile = path.resolve(__dirname, '..', '.engine-root');
const ENGINE_ROOT = fs.existsSync(pointerFile)
  ? fs.readFileSync(pointerFile, 'utf-8').trim()
  : path.resolve(__dirname, '..', '..', '..');

const engineRequire = createRequire(path.join(ENGINE_ROOT, 'package.json'));
const { bundle } = engineRequire('@remotion/bundler');
const { renderMedia, renderStill, selectComposition } = engineRequire('@remotion/renderer');

function parseArgs(argv) {
  const args = {
    storyboard: '',
    out: '',
    keyframesDir: '',
    silent: false,
    noVoice: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--storyboard' && argv[i + 1]) args.storyboard = argv[++i];
    else if (a === '--out' && argv[i + 1]) args.out = argv[++i];
    else if (a === '--keyframes' && argv[i + 1]) args.keyframesDir = argv[++i];
    else if (a === '--silent') args.silent = true;
    else if (a === '--no-voice') args.noVoice = true;
  }
  return args;
}

function detectLocalBrowserExecutable() {
  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        ]
      : process.platform === 'darwin'
        ? [
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
            '/Applications/Chromium.app/Contents/MacOS/Chromium',
          ]
        : [
            '/usr/bin/google-chrome',
            '/usr/bin/google-chrome-stable',
            '/usr/bin/chromium',
            '/usr/bin/chromium-browser',
          ];

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.storyboard || !args.out) {
    console.error(
      'Usage: node render-video.mjs --storyboard <storyboard.json> --out <output.mp4> [--keyframes <dir>] [--no-voice] [--silent]'
    );
    process.exit(1);
  }

  const storyboardPath = path.resolve(process.cwd(), args.storyboard);
  const outMp4Path = path.resolve(process.cwd(), args.out);
  const storyboard = JSON.parse(fs.readFileSync(storyboardPath, 'utf-8'));

  const publicDir = path.join(ENGINE_ROOT, 'public');
  fs.mkdirSync(publicDir, { recursive: true });

  const browserExecutable = detectLocalBrowserExecutable();

  // Step 0: Prepare any `screenshot-showcase` scenes (local images or live headless Chrome Retina URL captures)
  const capturedShots = await prepareStoryboardScreenshots({
    storyboard,
    storyboardDir: path.dirname(storyboardPath),
    publicDir,
    browserExecutable,
  });
  if (capturedShots > 0) {
    console.log(
      `[0/4] Prepared ${capturedShots} high-DPI screenshot asset(s) via local browser/disk.`
    );
  }

  // Step 1: Synthesize Neural Voiceover Narration + WordBoundary Captions + Auto-Lock Scene Durations ("以音定画")
  let speechSegmentsSec = [];
  if (!args.silent && !args.noVoice) {
    const hasNarration = storyboard.scenes.some(
      (s) => typeof s.narration === 'string' && s.narration.trim().length > 0
    );
    if (hasNarration) {
      console.log(
        `[1/4] Synthesizing neural voiceover narration (voice=${storyboard.voice || 'zh-tech-male'})...`
      );
      const voRes = await synthesizeStoryboardVoiceovers(storyboard, publicDir);
      speechSegmentsSec = voRes.speechSegmentsSec;
      console.log(
        `      Generated ${voRes.synthesizedCount} voiceover clips (${voRes.voiceName}) with word-level dynamic captions.`
      );
    }
  }

  const fps = storyboard.fps || 60;
  const totalFrames = storyboard.scenes.reduce(
    (sum, s) => sum + Math.max(30, s.durationInFrames),
    0
  );
  const durationSec = totalFrames / fps;

  // Step 2: Compute post-voiceover exact scene transition timestamps & synthesize ducked stereo BGM
  const transitionTimesSec = [];
  const popTimesSec = [];
  let accFrames = 0;
  for (let i = 0; i < storyboard.scenes.length; i++) {
    const scene = storyboard.scenes[i];
    if (i > 0) {
      transitionTimesSec.push(accFrames / fps);
    }
    popTimesSec.push((accFrames + 12) / fps);
    popTimesSec.push((accFrames + Math.round(scene.durationInFrames * 0.42)) / fps);
    accFrames += scene.durationInFrames;
  }

  if (!args.silent) {
    const audioFileName = 'generated-bgm.wav';
    const wavOut = path.join(publicDir, audioFileName);
    console.log(
      `[2/4] Synthesizing ${durationSec.toFixed(1)}s stereo soundtrack (${storyboard.bpm || 124} BPM, auto-ducked across ${speechSegmentsSec.length} vocal segments)...`
    );
    synthesizePromoSoundtrack({
      durationSec,
      bpm: storyboard.bpm || 124,
      mood: storyboard.musicMood || 'cyber-drive',
      transitionTimesSec,
      popTimesSec,
      speechSegmentsSec,
      outPath: wavOut,
    });
    storyboard.audioFileName = audioFileName;
  } else {
    delete storyboard.audioFileName;
  }

  if (browserExecutable) {
    console.log(`[3/4] Using local browser engine: ${browserExecutable}`);
  }

  const entryPoint = path.join(ENGINE_ROOT, 'src', 'index.ts');
  const bundleLocation = await bundle({
    entryPoint,
    publicDir,
  });

  const inputProps = { storyboard };
  const composition = await selectComposition({
    serveUrl: bundleLocation,
    id: 'PromoVideo',
    inputProps,
    browserExecutable,
  });

  fs.mkdirSync(path.dirname(outMp4Path), { recursive: true });
  console.log(
    `[4/4] Rendering ${composition.width}x${composition.height} @ ${composition.fps}fps (${composition.durationInFrames} frames = ${(composition.durationInFrames / composition.fps).toFixed(1)}s) -> ${outMp4Path}`
  );

  let lastLoggedDecile = -1;
  await renderMedia({
    composition,
    serveUrl: bundleLocation,
    codec: 'h264',
    outputLocation: outMp4Path,
    inputProps,
    browserExecutable,
    onProgress: ({ progress }) => {
      const decile = Math.floor(progress * 10);
      if (decile > lastLoggedDecile) {
        lastLoggedDecile = decile;
        console.log(`      Render progress: ${Math.round(progress * 100)}%`);
      }
    },
  });

  if (args.keyframesDir) {
    const kfDir = path.resolve(process.cwd(), args.keyframesDir);
    fs.mkdirSync(kfDir, { recursive: true });
    let sceneStart = 0;
    for (let idx = 0; idx < storyboard.scenes.length; idx++) {
      const s = storyboard.scenes[idx];
      const sampleFrame = Math.min(
        composition.durationInFrames - 1,
        sceneStart + Math.round(s.durationInFrames * 0.58)
      );
      const stillPath = path.join(kfDir, `scene-${idx + 1}-${s.type}.png`);
      await renderStill({
        composition,
        serveUrl: bundleLocation,
        output: stillPath,
        frame: sampleFrame,
        inputProps,
        browserExecutable,
      });
      sceneStart += s.durationInFrames;
    }
    console.log(`Saved ${storyboard.scenes.length} scene QA keyframes to ${kfDir}`);
  }

  const stat = fs.statSync(outMp4Path);
  console.log(
    `DONE! Rendered MP4: ${outMp4Path} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`
  );
}

main().catch((err) => {
  console.error('Motion Director render failed:', err);
  process.exit(1);
});
