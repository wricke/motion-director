export type ThemeId = 'linear-dark' | 'apple-light' | 'cyber-emerald' | 'warm-sunset';

export type AspectRatioId = '16:9' | '9:16' | '1:1';

export type MusicMood = 'cyber-drive' | 'minimal-tech' | 'upbeat-launch';

export type VoicePresetId =
  | 'zh-tech-male'
  | 'zh-warm-female'
  | 'zh-epic-male'
  | 'en-multilingual-male'
  | 'en-tech-female'
  | string;

export interface CaptionCue {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface SceneVoiceMetadata {
  narration?: string;
  voiceFileName?: string;
  voiceStartFrame?: number;
  captions?: CaptionCue[];
}

export interface HookKineticSceneSpec {
  type: 'hook-kinetic';
  durationInFrames: number;
  badge?: string;
  headlineWords: string[];
  highlightWord?: string;
  subheadline?: string;
}

export interface PainChaosSceneSpec {
  type: 'pain-chaos';
  durationInFrames: number;
  sectionTag?: string;
  title: string;
  pains: Array<{
    tag: string;
    messySample: string;
  }>;
  strikeLabel?: string;
}

export interface LiveTransformSceneSpec {
  type: 'live-transform';
  durationInFrames: number;
  windowTitle: string;
  badge: string;
  beforeLabel: string;
  beforeLines: string[];
  afterLabel: string;
  afterLines: string[];
  actionPill: string;
}

export interface MetricShockSceneSpec {
  type: 'metric-shock';
  durationInFrames: number;
  eyebrow?: string;
  headline: string;
  legacyLabel: string;
  legacyValue: number;
  heroLabel: string;
  heroValue: number;
  unit: string;
  caption?: string;
}

export interface BentoFeaturesSceneSpec {
  type: 'bento-features';
  durationInFrames: number;
  headline: string;
  cards: Array<{
    tag: string;
    title: string;
    desc: string;
    accent?: 'primary' | 'secondary' | 'emerald' | 'amber';
  }>;
}

export interface ScreenshotFocusPoint {
  /** Target focal X percentage (0..100) on the screenshot */
  xPercent: number;
  /** Target focal Y percentage (0..100) on the screenshot */
  yPercent: number;
  /** Zoom multiplier during focus push-in (e.g. 1.5 - 1.9) */
  zoom?: number;
  /** Optional spotlight callout badge displayed near the focal area */
  callout?: string;
}

export interface ScreenshotShowcaseSceneSpec {
  type: 'screenshot-showcase';
  durationInFrames: number;
  badge?: string;
  headline?: string;
  windowTitle?: string;
  /** Local image path (relative to storyboard.json or absolute) */
  imagePath?: string;
  /** Live webpage URL to auto-screenshot at 2x Retina DPI via local headless Chrome */
  captureUrl?: string;
  /** Optional button/tab text to auto-click on the live webpage before capturing */
  captureClickText?: string;
  /** Capture mobile viewport (430x860 @ 2x) instead of desktop (1440x900 @ 2x) */
  captureMobile?: boolean;
  /** Populated automatically by render-video.mjs */
  resolvedImageFile?: string;
  /** Optional 3D camera push-in focus target */
  focusPoint?: ScreenshotFocusPoint;
}

export interface ArchitectureFlowNode {
  tag: string;
  title: string;
  subtitle: string;
  accent?: 'primary' | 'secondary' | 'emerald' | 'amber';
}

export interface ArchitectureFlowSceneSpec {
  type: 'architecture-flow';
  durationInFrames: number;
  eyebrow?: string;
  headline: string;
  nodes: ArchitectureFlowNode[];
  footerNote?: string;
}

export interface TrendChartPoint {
  label: string;
  value: number;
}

export interface TrendChartSceneSpec {
  type: 'trend-chart';
  durationInFrames: number;
  eyebrow?: string;
  headline: string;
  unit?: string;
  peakBadge?: string;
  points: TrendChartPoint[];
  caption?: string;
}

export interface CtaFinaleSceneSpec {
  type: 'cta-finale';
  durationInFrames: number;
  brandName: string;
  tagline: string;
  commandOrUrl: string;
  badges?: string[];
}

export type SceneSpec = (
  | HookKineticSceneSpec
  | PainChaosSceneSpec
  | LiveTransformSceneSpec
  | MetricShockSceneSpec
  | BentoFeaturesSceneSpec
  | ScreenshotShowcaseSceneSpec
  | ArchitectureFlowSceneSpec
  | TrendChartSceneSpec
  | CtaFinaleSceneSpec
) &
  SceneVoiceMetadata;

export interface StoryboardSpec {
  title: string;
  theme: ThemeId;
  aspectRatio: AspectRatioId;
  fps: number;
  bpm: number;
  musicMood: MusicMood;
  voice?: VoicePresetId;
  voiceRate?: string;
  showSubtitles?: boolean;
  audioFileName?: string;
  scenes: SceneSpec[];
}
