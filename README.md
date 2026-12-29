# 🎬 Motion Director

[![CI](https://github.com/wricke/motion-director/actions/workflows/ci.yml/badge.svg)](https://github.com/wricke/motion-director/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Remotion 4](https://img.shields.io/badge/Remotion-60fps%201080p-7c3aed)](https://www.remotion.dev/)
[![Zero Paid APIs](https://img.shields.io/badge/Cost-100%25%20Local%20%26%20Free-10b981)](#)

**Local-First AI Motion Video Director Plugin & Skill for Antigravity, Claude Code, and Cursor.**

[简体中文文档](./README.zh-CN.md)

Turn any codebase, live website URL, product brief, or topic into a finished **1080p 60fps H.264 `.mp4`** complete with **neural human voiceover narration, word-synced cinema captions, live Retina webpage 3D camera zoom, and broadcast auto-ducked stereo electronic music** — rendered 100% locally via Remotion + Chrome/Edge with **zero paid APIs**.

---

## ✨ Key Capabilities

1. **🎥 9 Composable 60fps Cinema Scene Archetypes** (No cheap slideshow templates):
   - `hook-kinetic` — Spring-physics word-by-word kinetic typography opener
   - `pain-chaos` — Stacked tilted pain-point cards shattered by a sweep transition
   - `live-transform` — 3D macOS window *Before → After* live transformation showcase
   - `screenshot-showcase` — Headless Chrome CDP Retina (`2x` DPI) live URL capture (with optional auto-click interaction) + smooth 3D perspective camera zoom & callout badge
   - `architecture-flow` — Glowing multi-stage pipeline graph with animated flowing data packets
   - `trend-chart` — Smooth Catmull-Rom SVG growth curve with animated gradient fill & peak badge
   - `metric-shock` — High-impact spring-animated benchmark comparison bars & counters
   - `bento-features` — Glassmorphic 4-card Bento feature highlight grid
   - `cta-finale` — Spring brand badge + terminal typewriter CTA command/URL
2. **🎙️ Realistic Neural Voiceover + Word-Synced Subtitles ("以音定画")**:
   - Powered by `msedge-tts` (`zh-tech-male`, `zh-warm-female`, `zh-news-male`, `en-tech-male`, `en-warm-female`) with exact `WordBoundary` timestamp extraction.
   - Automatically locks each scene's `durationInFrames` to the true spoken narration duration so voiceovers never clip or rush.
3. **🎵 Procedural Stereo DSP Soundtrack with Broadcast Vocal Auto-Ducking (`synth-bgm.mjs`)**:
   - Pure Node.js 44.1kHz 16-bit stereo synthesizer generating sidechain-pumped chords, sub-bass, ping-pong arpeggio delay, and frame-exact transition risers/booms (`cyber-drive`, `minimal-tech`, `upbeat-launch`).
   - Automatically ducks BGM volume smoothly (`-11 dB`) whenever voiceover narration speaks and swells back up during scene transitions.
4. **📱 Multi-Aspect & Curated Design Systems**:
   - Supports `16:9` (GitHub / YouTube / Bilibili / Launch Keynotes), `9:16` (TikTok / Xiaohongshu / Shorts / Reels), and `1:1` across 4 anti-slop color themes (`linear-dark`, `cyber-emerald`, `apple-light`, `warm-sunset`).

---

## 🚀 2-Minute Setup

```bash
# 1. Clone & install dependencies
git clone https://github.com/wricke/motion-director.git
cd motion-director
npm install

# 2. One-click install plugin/skill into Antigravity, Claude Code, and Cursor
npm run install:plugin
```

### Talk to Your AI Agent in Plain Language

Once installed, open **Antigravity**, **Claude Code**, or **Cursor** in any project and simply ask:

- *"Make a 15-second 1080p 60fps launch trailer MP4 for my current repo with voiceover and architecture flow."*
- *"Create a 9:16 Apple-light vertical short video introducing iPhone 18 Pro Max key specs with female voiceover."*
- *"Capture `https://wricke.github.io/purepaste/` and render a product walkthrough video zooming into the table preview."*

### Or Render Built-In Examples Directly via CLI

```bash
# 16:9 Open-Source Product Launch Trailer
npm run render:demo

# 16:9 Live Webpage Retina Capture + Architecture Flow + Growth Curve
npm run render:arch

# 9:16 Vertical Apple-Light Social Short (Xiaohongshu / TikTok style)
npm run render:xhs

# Open interactive Remotion Studio timeline in browser
npm run studio
```

---

## 📂 Repository Layout

```text
motion-director/
├── plugin.json                              # Antigravity plugin manifest
├── rules/AGENTS.md                          # Pacing, copy & keyframe visual QA rules
├── skills/motion-director/
│   ├── SKILL.md                             # Agent workflow instructions
│   ├── references/storyboard-schema.md      # Complete JSON storyboard specification
│   └── scripts/
│       ├── render-video.mjs                 # End-to-end orchestrator (CDP capture -> TTS -> BGM -> MP4 + QA stills)
│       ├── synth-voiceover.mjs              # Neural Edge-TTS + WordBoundary dynamic caption engine
│       ├── synth-bgm.mjs                    # 44.1kHz stereo procedural DSP music & vocal auto-ducker
│       └── capture-url.mjs                  # Headless Chrome/Edge CDP 2x Retina webpage screenshotter
├── src/                                     # Remotion 60fps React cinema compositions & 9 scene archetypes
└── examples/                                # Ready-to-render 16:9 and 9:16 storyboard JSONs
```

---

## 📄 License

[MIT](./LICENSE)
