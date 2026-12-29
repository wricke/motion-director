import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pointerFile = path.resolve(__dirname, '..', '.engine-root');
const ENGINE_ROOT = fs.existsSync(pointerFile)
  ? fs.readFileSync(pointerFile, 'utf-8').trim()
  : path.resolve(__dirname, '..', '..', '..');

const engineRequire = createRequire(path.join(ENGINE_ROOT, 'package.json'));
const { MsEdgeTTS, OUTPUT_FORMAT } = engineRequire('msedge-tts');

export const VOICE_PRESETS = {
  'zh-tech-male': { voiceName: 'zh-CN-YunxiNeural', rate: '+8%' },
  'zh-warm-female': { voiceName: 'zh-CN-XiaoxiaoNeural', rate: '+6%' },
  'zh-epic-male': { voiceName: 'zh-CN-YunjianNeural', rate: '+5%' },
  'en-multilingual-male': { voiceName: 'en-US-AndrewMultilingualNeural', rate: '+4%' },
  'en-tech-female': { voiceName: 'en-US-AvaMultilingualNeural', rate: '+4%' },
};

function resolveVoiceConfig(voicePresetOrName, rateOverride) {
  const preset = VOICE_PRESETS[voicePresetOrName || 'zh-tech-male'];
  if (preset) {
    return {
      voiceName: preset.voiceName,
      rate: rateOverride || preset.rate,
    };
  }
  return {
    voiceName: voicePresetOrName || 'zh-CN-YunxiNeural',
    rate: rateOverride || '+6%',
  };
}

/**
 * Splits a narration sentence into punchy single-line cinema clauses (6-24 chars),
 * stripping trailing commas/periods while keeping expressive `?` and `!`.
 */
function splitIntoCinemaClauses(narration) {
  // Split at CJK/sentence punctuation, while NEVER splitting inside decimal numbers like `1.06` or `12,800`
  const rawParts = narration
    .trim()
    .split(/(?<=[，。！？；：!?;:]|(?<!\d)[,.](?!\d))\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  const merged = [];
  for (const part of rawParts) {
    const cleanDisplay = part.replace(/[，。；：、,.;:]+$/g, '').trim();
    if (!cleanDisplay) continue;
    if (
      merged.length > 0 &&
      (merged[merged.length - 1].display.length < 5 || cleanDisplay.length < 4) &&
      merged[merged.length - 1].display.length + cleanDisplay.length <= 22
    ) {
      merged[merged.length - 1].raw += part;
      merged[merged.length - 1].display += ` ${cleanDisplay}`;
    } else {
      merged.push({ raw: part, display: cleanDisplay });
    }
  }

  return merged.length > 0
    ? merged
    : [{ raw: narration.trim(), display: narration.trim() }];
}

const normAlnumCjk = (s) =>
  (s || '').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();

/**
 * Aligns cinema clauses against MsEdgeTTS WordBoundary timestamps (100ns ticks),
 * falling back smoothly to character-weighted distribution.
 */
function buildCaptionCues(narration, wordBoundaries, audioDurationSec, voiceStartFrame, fps) {
  const clauses = splitIntoCinemaClauses(narration);
  if (clauses.length === 0) return [];

  if (!wordBoundaries || wordBoundaries.length === 0) {
    const totalChars = Math.max(
      1,
      clauses.reduce((sum, c) => sum + c.display.length, 0)
    );
    let cursorSec = 0;
    return clauses.map((c) => {
      const dur = (c.display.length / totalChars) * audioDurationSec;
      const cue = {
        text: c.display,
        startFrame: voiceStartFrame + Math.round(cursorSec * fps),
        endFrame: voiceStartFrame + Math.round((cursorSec + dur) * fps),
      };
      cursorSec += dur;
      return cue;
    });
  }

  // Build per-character timeline from WordBoundary items
  const charTimes = [];
  for (const wb of wordBoundaries) {
    const startSec = (wb.Offset ?? 0) / 1e7;
    const durSec = (wb.Duration ?? 0) / 1e7;
    const cleanWord = normAlnumCjk(wb.text?.Text ?? '');
    const len = Math.max(1, cleanWord.length);
    for (let i = 0; i < len; i++) {
      charTimes.push({
        start: startSec + (i / len) * durSec,
        end: startSec + ((i + 1) / len) * durSec,
      });
    }
  }

  if (charTimes.length === 0) {
    return [
      {
        text: clauses.map((c) => c.display).join(' '),
        startFrame: voiceStartFrame,
        endFrame: voiceStartFrame + Math.round(audioDurationSec * fps),
      },
    ];
  }

  const cues = [];
  let charCursor = 0;
  for (let idx = 0; idx < clauses.length; idx++) {
    const clause = clauses[idx];
    const charLen = Math.max(1, normAlnumCjk(clause.raw).length);
    const firstIdx = Math.min(charTimes.length - 1, charCursor);
    const lastIdx =
      idx === clauses.length - 1
        ? charTimes.length - 1
        : Math.min(charTimes.length - 1, charCursor + charLen - 1);

    const startSec = idx === 0 ? 0 : charTimes[firstIdx].start;
    const endSec =
      idx === clauses.length - 1
        ? Math.max(charTimes[lastIdx].end, audioDurationSec)
        : charTimes[lastIdx].end;

    cues.push({
      text: clause.display,
      startFrame: voiceStartFrame + Math.round(startSec * fps),
      endFrame: Math.max(
        voiceStartFrame + Math.round(startSec * fps) + 12,
        voiceStartFrame + Math.round(endSec * fps)
      ),
    });

    charCursor = lastIdx + 1;
  }

  return cues;
}

/**
 * Synthesizes neural voiceovers for all scenes that define `narration`,
 * writes MP3s into `publicDir`, auto-extends `scene.durationInFrames` ("以音定画"),
 * attaches `captions` cues, and returns global `speechSegmentsSec` for BGM auto-ducking!
 */
export async function synthesizeStoryboardVoiceovers(storyboard, publicDir) {
  const scenesWithNarration = storyboard.scenes.filter(
    (s) => typeof s.narration === 'string' && s.narration.trim().length > 0
  );
  if (scenesWithNarration.length === 0) {
    return { speechSegmentsSec: [], synthesizedCount: 0 };
  }

  const fps = storyboard.fps || 60;
  const { voiceName, rate } = resolveVoiceConfig(
    storyboard.voice,
    storyboard.voiceRate
  );

  const tts = new MsEdgeTTS();
  await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, {
    wordBoundaryEnabled: true,
  });

  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'md-tts-'));
  const perSceneResults = new Map();

  try {
    for (let i = 0; i < storyboard.scenes.length; i++) {
      const scene = storyboard.scenes[i];
      const text = scene.narration?.trim();
      if (!text) continue;

      const sceneTmpDir = path.join(tmpBase, `scene-${i}`);
      fs.mkdirSync(sceneTmpDir, { recursive: true });

      const { audioFilePath, metadataFilePath } = await tts.toFile(
        sceneTmpDir,
        text,
        { rate }
      );

      const voiceFileName = `generated-voice-${i}.mp3`;
      const destMp3 = path.join(publicDir, voiceFileName);
      fs.copyFileSync(audioFilePath, destMp3);

      const mp3Bytes = fs.statSync(destMp3).size;
      // 48kbps CBR MP3 = 6000 bytes/sec exact duration
      const cbrDurationSec = mp3Bytes / 6000;

      let wordBoundaries = [];
      let maxMetaEndSec = 0;
      if (metadataFilePath && fs.existsSync(metadataFilePath)) {
        const rawMeta = JSON.parse(fs.readFileSync(metadataFilePath, 'utf-8'));
        wordBoundaries = (rawMeta.Metadata || [])
          .filter((m) => m.Type === 'WordBoundary' && m.Data)
          .map((m) => m.Data);
        for (const wb of wordBoundaries) {
          const endS = ((wb.Offset ?? 0) + (wb.Duration ?? 0)) / 1e7;
          if (endS > maxMetaEndSec) maxMetaEndSec = endS;
        }
      }

      const audioDurationSec = Math.max(cbrDurationSec, maxMetaEndSec + 0.05);
      const voiceStartFrame = 10; // 0.16s breathing room after scene cut

      // Audio-Driven Timeline Locking ("以音定画"): ensure scene never cuts off narration mid-word!
      const minRequiredFrames =
        voiceStartFrame + Math.ceil((audioDurationSec + 0.36) * fps);
      if (scene.durationInFrames < minRequiredFrames) {
        scene.durationInFrames = minRequiredFrames;
      }

      scene.voiceFileName = voiceFileName;
      scene.voiceStartFrame = voiceStartFrame;
      scene.captions = buildCaptionCues(
        text,
        wordBoundaries,
        audioDurationSec,
        voiceStartFrame,
        fps
      );

      perSceneResults.set(i, {
        voiceStartSecInScene: voiceStartFrame / fps,
        audioDurationSec,
      });
    }
  } finally {
    tts.close();
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }

  // Compute global timeline speech intervals AFTER all scene durations are finalized
  const speechSegmentsSec = [];
  let cursorFrames = 0;
  for (let i = 0; i < storyboard.scenes.length; i++) {
    const scene = storyboard.scenes[i];
    const info = perSceneResults.get(i);
    if (info) {
      const globalStart = cursorFrames / fps + info.voiceStartSecInScene;
      const globalEnd = globalStart + info.audioDurationSec;
      speechSegmentsSec.push([globalStart, globalEnd]);
    }
    cursorFrames += scene.durationInFrames;
  }

  return {
    speechSegmentsSec,
    synthesizedCount: perSceneResults.size,
    voiceName,
  };
}
