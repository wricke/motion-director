# Storyboard JSON Schema & Director Reference

## Top-Level Fields

```json
{
  "title": "My Product Launch",
  "theme": "linear-dark",
  "aspectRatio": "16:9",
  "fps": 60,
  "bpm": 124,
  "musicMood": "cyber-drive",
  "voice": "zh-tech-male",
  "voiceRate": "+10%",
  "showSubtitles": true,
  "scenes": [ ... ]
}
```

- `theme`: `"linear-dark"` | `"cyber-emerald"` | `"apple-light"` | `"warm-sunset"`
- `aspectRatio`: `"16:9"` (`1920x1080`) | `"9:16"` (`1080x1920` vertical shorts) | `"1:1"` (`1080x1080`)
- `fps`: `60` (recommended for smooth spring motion)
- `bpm`: `108`–`132` (locks kick drum, sidechain pump, and arpeggio pulse)
- `musicMood`: `"cyber-drive"` | `"minimal-tech"` | `"upbeat-launch"`
- `voice`: `"zh-tech-male"` (`zh-CN-YunxiNeural`) | `"zh-warm-female"` (`zh-CN-XiaoxiaoNeural`) | `"zh-epic-male"` (`zh-CN-YunjianNeural`) | `"en-multilingual-male"` (`en-US-AndrewMultilingualNeural`) | `"en-tech-female"` (`en-US-AvaMultilingualNeural`) | any Edge Neural Voice ID
- `voiceRate`: Optional rate string such as `"+8%"` or `"+10%"`
- `showSubtitles`: `true` (default) renders word-boundary synced cinema subtitle capsules
- Every scene object accepts `"narration": "Spoken line for this scene..."` (auto-extends `durationInFrames` if needed and auto-ducks BGM while speaking)

---

## Scene Archetypes (`scenes[]`)

### 1. `hook-kinetic` (Recommended: `135`–`165` frames)
Staggered spring word-by-word reveal with gradient highlight phrase.
```json
{
  "type": "hook-kinetic",
  "durationInFrames": 150,
  "badge": "OPEN SOURCE · LOCAL-FIRST",
  "headlineWords": ["Stop", "pasting", "broken", "formatting."],
  "highlightWord": "broken",
  "subheadline": "One hotkey cleans PDFs, tracking URLs, and AI tables."
}
```

### 2. `pain-chaos` (Recommended: `150`–`180` frames)
2–3 tilted real-world pain cards struck down by an animated action pill at 62% of scene duration.
```json
{
  "type": "pain-chaos",
  "durationInFrames": 165,
  "title": "Three daily copy-paste disasters",
  "pains": [
    { "tag": "Broken PDF wraps", "messySample": "trans-\nformer architec-\ntures" },
    { "tag": "Tracking tails", "messySample": "https://site.com?utm_source=x&spm=y" }
  ],
  "strikeLabel": "Alt + Shift + C Purifies Instantly!"
}
```

### 3. `live-transform` (Recommended: `180`–`240` frames)
3D perspective macOS studio window morphing messy left input into purified right output.
```json
{
  "type": "live-transform",
  "durationInFrames": 210,
  "badge": "100% Offline · 0 Bytes Uploaded",
  "windowTitle": "App — Studio",
  "actionPill": "✓ Copied to Clipboard",
  "beforeLabel": "Raw Input",
  "beforeLines": ["line 1", "line 2"],
  "afterLabel": "Clean Output",
  "afterLines": ["clean line 1", "clean line 2"]
}
```

### 4. `metric-shock` (Recommended: `150`–`195` frames)
Dramatic animated spring counter comparing bloated legacy baseline against hero metric.
```json
{
  "type": "metric-shock",
  "durationInFrames": 180,
  "eyebrow": "RUST + TAURI V2",
  "headline": "136x Smaller Than Electron",
  "legacyLabel": "Typical Electron Utility",
  "legacyValue": 145,
  "heroLabel": "Our Native Installer",
  "heroValue": 1.06,
  "unit": "MB",
  "caption": "Windows · macOS · Linux"
}
```

### 5. `bento-features` (Recommended: `180`–`225` frames)
2×2 (or vertical stack in `9:16`) cascading glassmorphic Bento feature cards.
```json
{
  "type": "bento-features",
  "durationInFrames": 195,
  "headline": "Everything Built In",
  "cards": [
    { "tag": "PDF", "title": "Academic Reflow", "desc": "Preserves compound hyphens & lists.", "accent": "primary" },
    { "tag": "Tables", "title": "AI → Excel Native", "desc": "Writes dual TSV + HTML <table>.", "accent": "emerald" }
  ]
}
```

### 6. `screenshot-showcase` (Recommended: `180`–`240` frames)
Embeds a local screenshot (`imagePath`) OR auto-captures a live URL (`captureUrl` + optional `captureClickText`) at `2880x1800` Retina DPI via local headless Chrome, then executes a 3D camera push-in & spotlight zoom onto `focusPoint`!
```json
{
  "type": "screenshot-showcase",
  "durationInFrames": 210,
  "badge": "REAL LIVE PRODUCT UI",
  "headline": "Instant Table Grid Preview",
  "windowTitle": "wricke.github.io/purepaste",
  "captureUrl": "https://wricke.github.io/purepaste/",
  "captureClickText": "AI 表格转 Excel",
  "focusPoint": {
    "xPercent": 73,
    "yPercent": 54,
    "zoom": 1.62,
    "callout": "Dual TSV + HTML Table Ready!"
  }
}
```

### 7. `architecture-flow` (Recommended: `180`–`240` frames)
3–5 node pipeline / system architecture diagram with SVG glowing connectors and continuous 60fps traveling energy packets.
```json
{
  "type": "architecture-flow",
  "durationInFrames": 210,
  "eyebrow": "SYSTEM ARCHITECTURE",
  "headline": "Zero-Latency Local Pipeline",
  "nodes": [
    { "tag": "01 INPUT", "title": "OS Clipboard", "subtitle": "PDF / URL / Table", "accent": "amber" },
    { "tag": "02 ENGINE", "title": "Rust + TS Parser", "subtitle": "RFC-4180 & Regex", "accent": "primary" },
    { "tag": "03 OUTPUT", "title": "Dual MIME Write", "subtitle": "TSV + HTML Table", "accent": "emerald" }
  ],
  "footerNote": "< 1.2ms In-Memory · Zero Network Calls"
}
```

### 8. `trend-chart` (Recommended: `180`–`225` frames)
Smooth animated SVG cubic-bezier curve & gradient area chart with popping milestone values.
```json
{
  "type": "trend-chart",
  "durationInFrames": 195,
  "eyebrow": "EFFICIENCY COMPOUNDING",
  "headline": "Cumulative Time Saved",
  "unit": "m",
  "peakBadge": "⚡ +180 mins saved / mo",
  "points": [
    { "label": "Day 1", "value": 8 },
    { "label": "Week 1", "value": 42 },
    { "label": "Week 2", "value": 95 },
    { "label": "Month 1", "value": 180 }
  ],
  "caption": "Zero manual reformatting across PDFs & spreadsheets"
}
```

### 9. `cta-finale` (Recommended: `165`–`210` frames)
Spring brand emblem pop + typewriter CLI/URL reveal + summary pills.
```json
{
  "type": "cta-finale",
  "durationInFrames": 195,
  "brandName": "Product Name",
  "tagline": "One-sentence memorable value proposition",
  "commandOrUrl": "github.com/owner/repo",
  "badges": ["MIT License", "100% Local", "Free Forever"]
}
```
