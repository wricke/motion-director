---
name: motion-director
description: >-
  Direct and render 1080p 60fps product launch promo videos, open-source repo trailers,
  and 9:16 social shorts (.mp4) locally with beat-synced procedural stereo music via Remotion.
  Use this skill whenever the user asks to generate a promo video, explainer clip, launch trailer,
  or short motion-graphics MP4 from a codebase, product, URL, or script.
---

# Motion Director — Local 60fps AI Motion Video + Neural Voiceover Workflow

Turn any codebase, product, or script into a finished **1080p 60fps H.264 `.mp4`** complete with **realistic neural voiceover narration (`msedge-tts`), word-synced cinema subtitles, and broadcast auto-ducked stereo electronic music** — 100% locally with zero paid APIs.

## Workflow Steps

### 1. Gather Authentic Hooks & Proof Points
If the user points to a local project or GitHub repo, inspect its `README.md` / `package.json` / core features first. Extract:
- **1 Sharp Hook Question** (the everyday frustration the audience immediately recognizes).
- **2–3 Concrete Messy "Before" Pain Examples** and **"After" Transformations**.
- **1 Hard Proof Metric** (e.g. bundle size `1.06 MB` vs `145 MB`, latency `0.4s`, `0 bytes uploaded`) or **3–4 Bento Feature Highlights**.
- **Clear Finale CTA** (repo URL, `npx` install command, or website).

### 2. Draft the Storyboard JSON (with Conversational Voiceover)
Read [storyboard-schema.md](./references/storyboard-schema.md) for the full schema of the **9 composable 60fps scene archetypes** (`hook-kinetic`, `pain-chaos`, `live-transform`, `screenshot-showcase` with automatic live webpage Retina capture & 3D zoom focus, `architecture-flow` with animated glowing data packets, `trend-chart` with smooth animated SVG growth curves, `metric-shock`, `bento-features`, `cta-finale`), 4 art themes, 3 aspect ratios (`16:9`, `9:16`, `1:1`), 5 neural voice presets, and 3 soundtrack moods.

Write a natural, spoken `"narration"` line (15–38 Chinese chars or 10–22 English words) on each scene. Do **not** worry if the spoken narration is slightly longer than `durationInFrames`: [synth-voiceover.mjs](./scripts/synth-voiceover.mjs) automatically measures exact audio duration and extends `durationInFrames` ("以音定画") so speech is never cut off!

### 3. Synthesize Voiceover, Ducked Soundtrack & Render 60fps MP4 (+ QA Keyframes)
Run [render-video.mjs](./scripts/render-video.mjs) (which automatically runs [synth-voiceover.mjs](./scripts/synth-voiceover.mjs) for neural narration + `WordBoundary` dynamic subtitles, then [synth-bgm.mjs](./scripts/synth-bgm.mjs) with broadcast vocal auto-ducking, and renders the `.mp4` via local Chrome/Edge):

```bash
node "<path-to-this-skill>/scripts/render-video.mjs" \
  --storyboard "./storyboard.json" \
  --out "./promo.mp4" \
  --keyframes "./promo-keyframes"
```
*(Pass `--no-voice` for instrumental-only BGM videos, or `--silent` for silent renders.)*

### 4. Visual QA & Refinement
Inspect the generated PNGs inside `--keyframes` (or read `./promo.mp4`) to verify:
- No text overflows or clips against card edges (especially in `9:16` vertical mode).
- Headline highlights and metrics read clearly at a glance.
If any line wraps awkwardly, tighten the wording in `storyboard.json` and re-render.
