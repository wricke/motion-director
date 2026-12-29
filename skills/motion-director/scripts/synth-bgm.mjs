import fs from 'node:fs';
import path from 'node:path';

/**
 * Pure Node.js 44.1kHz 16-bit Stereo Procedural Electronic Music & Transition SFX Synthesizer.
 * Generates copyright-free, sidechain-pumped launch trailer music synced to exact scene cut frames.
 */
export function synthesizePromoSoundtrack({
  durationSec = 15,
  bpm = 124,
  mood = 'cyber-drive',
  transitionTimesSec = [],
  popTimesSec = [],
  speechSegmentsSec = [],
  outPath,
}) {
  const sampleRate = 44100;
  const totalSamples = Math.max(1, Math.ceil(durationSec * sampleRate));
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const beatDur = 60 / bpm;
  const step16Dur = beatDur / 4;

  const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // Modern tech-launch chord progressions (Fmaj7 -> G6 -> Em7 -> Am9)
  const progressions = {
    'cyber-drive': [
      { bass: 41, notes: [53, 57, 60, 64, 69] }, // Fmaj9
      { bass: 43, notes: [55, 59, 62, 67, 71] }, // G6/9
      { bass: 40, notes: [52, 55, 59, 64, 67] }, // Em7
      { bass: 45, notes: [57, 60, 64, 67, 71] }, // Am9
    ],
    'minimal-tech': [
      { bass: 45, notes: [57, 60, 64, 69] },
      { bass: 41, notes: [53, 57, 60, 64] },
      { bass: 48, notes: [60, 64, 67, 71] },
      { bass: 43, notes: [55, 59, 62, 67] },
    ],
    'upbeat-launch': [
      { bass: 48, notes: [60, 64, 67, 72] },
      { bass: 43, notes: [55, 59, 62, 67] },
      { bass: 45, notes: [57, 60, 64, 69] },
      { bass: 41, notes: [53, 57, 60, 65] },
    ],
  };

  const chords = progressions[mood] ?? progressions['cyber-drive'];
  const arpPattern = [0, 1, 2, 4, 3, 2, 1, 3];

  // Deterministic PRNG for clean noise hats & whooshes
  let seed = 0x12345678;
  const randNoise = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  let lpPadL = 0;
  let lpPadR = 0;
  let hpNoiseState = 0;

  // Merge nearby speech segments (<0.55s gap) so BGM auto-ducking glides smoothly without pumping between short pauses
  const mergedSpeech = [];
  for (const seg of [...speechSegmentsSec].sort((a, b) => a[0] - b[0])) {
    if (
      mergedSpeech.length > 0 &&
      seg[0] - mergedSpeech[mergedSpeech.length - 1][1] < 0.55
    ) {
      mergedSpeech[mergedSpeech.length - 1][1] = Math.max(
        mergedSpeech[mergedSpeech.length - 1][1],
        seg[1]
      );
    } else {
      mergedSpeech.push([seg[0], seg[1]]);
    }
  }

  function getVocalPresence(t) {
    let maxP = 0;
    const attack = 0.2;
    const release = 0.42;
    for (let s = 0; s < mergedSpeech.length; s++) {
      const [start, end] = mergedSpeech[s];
      if (t >= start && t <= end) return 1;
      if (t >= start - attack && t < start) {
        maxP = Math.max(maxP, (t - (start - attack)) / attack);
      } else if (t > end && t <= end + release) {
        maxP = Math.max(maxP, 1 - (t - end) / release);
      }
    }
    return maxP;
  }

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const beatFloat = t / beatDur;
    const beatIndex = Math.floor(beatFloat);
    const beatPhase = beatFloat - beatIndex; // 0..1 within quarter note

    // Change chord every 4 beats (1 bar)
    const barIndex = Math.floor(beatFloat / 4);
    const chord = chords[barIndex % chords.length];

    // 1. Sidechain pumping envelope (ducks pad & bass on kick transient)
    const sidechain = 1.0 - 0.52 * Math.exp(-beatPhase * 6.5);

    // 2. Warm Stereo Detuned Chord Pad
    let padL = 0;
    let padR = 0;
    for (let n = 0; n < chord.notes.length; n++) {
      const fCenter = midiToHz(chord.notes[n]);
      const fL = fCenter * 0.9975;
      const fR = fCenter * 1.0025;
      const oscL = Math.sin(2 * Math.PI * fL * t) + 0.35 * Math.sin(4 * Math.PI * fL * t);
      const oscR = Math.sin(2 * Math.PI * fR * t + 0.4) + 0.35 * Math.sin(4 * Math.PI * fR * t + 0.4);
      padL += oscL;
      padR += oscR;
    }
    padL *= (0.055 / chord.notes.length) * sidechain;
    padR *= (0.055 / chord.notes.length) * sidechain;

    // Gentle 1-pole low-pass filter on pad
    lpPadL += 0.08 * (padL - lpPadL);
    lpPadR += 0.08 * (padR - lpPadR);

    // 3. Warm Driving Sub-Bass (8th note pulse)
    const eighthPhase = (beatFloat * 2) % 1;
    const bassFreq = midiToHz(chord.bass);
    const bassEnv = Math.exp(-eighthPhase * 3.2) * sidechain;
    const bassSample =
      Math.tanh(
        (Math.sin(2 * Math.PI * bassFreq * t) +
          0.45 * Math.sin(4 * Math.PI * bassFreq * t)) *
          1.4
      ) *
      0.22 *
      bassEnv;

    // 4. Punchy Electronic Kick Drum on every beat
    const kickTime = beatPhase * beatDur;
    let kickSample = 0;
    if (kickTime < 0.18) {
      // Pitch sweep 145 Hz -> 46 Hz
      const kickPhase =
        2 * Math.PI * (46 * kickTime + (105 / 38) * (1 - Math.exp(-38 * kickTime)));
      const kickAmp = Math.exp(-kickTime * 21);
      kickSample = Math.tanh(Math.sin(kickPhase) * 1.6) * 0.42 * kickAmp;
    }

    // 5. Crisp 16th-note Hi-Hats & Off-beat Open Hat
    const step16Index = Math.floor(t / step16Dur);
    const step16Time = t - step16Index * step16Dur;
    const isOffBeat = step16Index % 4 === 2;
    const hatDecay = isOffBeat ? 36 : 95;
    const hatGain = isOffBeat ? 0.075 : step16Index % 2 === 0 ? 0.038 : 0.022;
    const rawNoise = randNoise();
    const highPassedNoise = rawNoise - hpNoiseState;
    hpNoiseState = rawNoise * 0.82;
    const hatSample = highPassedNoise * hatGain * Math.exp(-step16Time * hatDecay);

    // 6. Crystalline 8th-Note Stereo Pluck Arpeggio
    const arpStep = Math.floor(t / (step16Dur * 2));
    const arpTime = t - arpStep * (step16Dur * 2);
    const noteIdx = arpPattern[arpStep % arpPattern.length] % chord.notes.length;
    const arpFreq = midiToHz(chord.notes[noteIdx] + 12);
    const arpEnv = Math.exp(-arpTime * 16);
    const arpTone =
      (Math.sin(2 * Math.PI * arpFreq * t) +
        0.3 * Math.sin(2 * Math.PI * arpFreq * 2 * t) * Math.exp(-arpTime * 35)) *
      0.085 *
      arpEnv;
    const pan = (arpStep % 2 === 0 ? -0.35 : 0.35);

    // Broadcast Vocal Auto-Ducking: carve mid/high synth space when narrator speaks, swell in gaps
    const vocalP = getVocalPresence(t);
    const midGain = 1 - vocalP * 0.76; // ducks chords/arp/hats to 24% under voice
    const lowGain = 1 - vocalP * 0.62; // keeps gentle 38% rhythmic low-end pulse under voice

    left[i] =
      (lpPadL + hatSample * 0.9 + arpTone * (1 - pan)) * midGain +
      (bassSample + kickSample) * lowGain;
    right[i] =
      (lpPadR + hatSample * 1.1 + arpTone * (1 + pan)) * midGain +
      (bassSample + kickSample) * lowGain;
  }

  // 7. Overlay Frame-Exact Scene Transition Whoosh + Sub-Impact Chimes
  for (const cutSec of transitionTimesSec) {
    // Pre-cut riser whoosh (0.32s leading into cut)
    const riserDur = 0.32;
    const startSample = Math.max(0, Math.floor((cutSec - riserDur) * sampleRate));
    const cutSample = Math.min(totalSamples - 1, Math.floor(cutSec * sampleRate));
    let bpState = 0;
    for (let s = startSample; s < cutSample; s++) {
      const p = (s - startSample) / Math.max(1, cutSample - startSample); // 0..1
      const n = randNoise();
      bpState += (0.06 + p * 0.38) * (n - bpState);
      const whoosh = (n - bpState) * p * p * 0.16;
      left[s] += whoosh * (1 - p * 0.3);
      right[s] += whoosh * (0.7 + p * 0.3);
    }

    // Post-cut cinematic sub-boom + bright shimmer fifth
    const boomSamples = Math.min(totalSamples - cutSample, Math.floor(0.55 * sampleRate));
    for (let k = 0; k < boomSamples; k++) {
      const dt = k / sampleRate;
      const boomPhase = 2 * Math.PI * (38 * dt + (90 / 24) * (1 - Math.exp(-24 * dt)));
      const boom = Math.sin(boomPhase) * Math.exp(-dt * 7.5) * 0.28;
      const shimmer =
        (Math.sin(2 * Math.PI * 880 * dt) + Math.sin(2 * Math.PI * 1318.5 * dt)) *
        Math.exp(-dt * 9) *
        0.055;
      left[cutSample + k] += boom + shimmer * 1.1;
      right[cutSample + k] += boom + shimmer * 0.9;
    }
  }

  // 8. Subtle UI Pop / Keystroke Ticks
  for (const popSec of popTimesSec) {
    const pStart = Math.floor(popSec * sampleRate);
    const pLen = Math.floor(0.035 * sampleRate);
    for (let k = 0; k < pLen && pStart + k < totalSamples; k++) {
      const dt = k / sampleRate;
      const click = Math.sin(2 * Math.PI * 1420 * dt) * Math.exp(-dt * 140) * 0.08;
      left[pStart + k] += click;
      right[pStart + k] += click;
    }
  }

  // 9. Stereo Ping-Pong Echo (3/16th beat delay) + Master Soft Limiter + Fade In/Out
  const delaySamples = Math.floor(step16Dur * 3 * sampleRate);
  for (let i = delaySamples; i < totalSamples; i++) {
    left[i] += right[i - delaySamples] * 0.18;
    right[i] += left[i - delaySamples] * 0.18;
  }

  const fadeInSamples = Math.floor(0.18 * sampleRate);
  const fadeOutSamples = Math.floor(0.85 * sampleRate);

  const pcmBuf = Buffer.alloc(44 + totalSamples * 4);
  // RIFF WAVE header
  pcmBuf.write('RIFF', 0, 'ascii');
  pcmBuf.writeUInt32LE(36 + totalSamples * 4, 4);
  pcmBuf.write('WAVE', 8, 'ascii');
  pcmBuf.write('fmt ', 12, 'ascii');
  pcmBuf.writeUInt32LE(16, 16); // PCM chunk size
  pcmBuf.writeUInt16LE(1, 20); // AudioFormat = 1 (PCM)
  pcmBuf.writeUInt16LE(2, 22); // NumChannels = 2 (Stereo)
  pcmBuf.writeUInt32LE(sampleRate, 24);
  pcmBuf.writeUInt32LE(sampleRate * 4, 28); // ByteRate
  pcmBuf.writeUInt16LE(4, 32); // BlockAlign
  pcmBuf.writeUInt16LE(16, 34); // BitsPerSample
  pcmBuf.write('data', 36, 'ascii');
  pcmBuf.writeUInt32LE(totalSamples * 4, 40);

  for (let i = 0; i < totalSamples; i++) {
    let env = 1.0;
    if (i < fadeInSamples) env = i / fadeInSamples;
    else if (i > totalSamples - fadeOutSamples) {
      env = Math.max(0, (totalSamples - i) / fadeOutSamples);
    }

    const outL = Math.tanh(left[i] * env * 1.15) * 0.92;
    const outR = Math.tanh(right[i] * env * 1.15) * 0.92;

    const sL = Math.max(-32767, Math.min(32767, Math.round(outL * 32767)));
    const sR = Math.max(-32767, Math.min(32767, Math.round(outR * 32767)));

    const offset = 44 + i * 4;
    pcmBuf.writeInt16LE(sL, offset);
    pcmBuf.writeInt16LE(sR, offset + 2);
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, pcmBuf);
  return { outPath, durationSec, sampleRate, bytes: pcmBuf.length };
}
