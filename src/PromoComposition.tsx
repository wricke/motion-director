import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SceneSpec, StoryboardSpec } from './types';
import { MOTION_THEMES, MotionTheme } from './themes';
import { HookKineticScene } from './scenes/HookKineticScene';
import { PainChaosScene } from './scenes/PainChaosScene';
import { LiveTransformScene } from './scenes/LiveTransformScene';
import { MetricShockScene } from './scenes/MetricShockScene';
import { BentoFeaturesScene } from './scenes/BentoFeaturesScene';
import { ScreenshotShowcaseScene } from './scenes/ScreenshotShowcaseScene';
import { ArchitectureFlowScene } from './scenes/ArchitectureFlowScene';
import { TrendChartScene } from './scenes/TrendChartScene';
import { CtaFinaleScene } from './scenes/CtaFinaleScene';
import { CaptionOverlay } from './components/CaptionOverlay';

function renderScene(scene: SceneSpec, theme: MotionTheme) {
  switch (scene.type) {
    case 'hook-kinetic':
      return <HookKineticScene spec={scene} theme={theme} />;
    case 'pain-chaos':
      return <PainChaosScene spec={scene} theme={theme} />;
    case 'live-transform':
      return <LiveTransformScene spec={scene} theme={theme} />;
    case 'metric-shock':
      return <MetricShockScene spec={scene} theme={theme} />;
    case 'bento-features':
      return <BentoFeaturesScene spec={scene} theme={theme} />;
    case 'screenshot-showcase':
      return <ScreenshotShowcaseScene spec={scene} theme={theme} />;
    case 'architecture-flow':
      return <ArchitectureFlowScene spec={scene} theme={theme} />;
    case 'trend-chart':
      return <TrendChartScene spec={scene} theme={theme} />;
    case 'cta-finale':
      return <CtaFinaleScene spec={scene} theme={theme} />;
  }
}

export const PromoComposition: React.FC<{ storyboard: StoryboardSpec }> = ({
  storyboard,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const isVertical = height > width;
  const theme = MOTION_THEMES[storyboard.theme] ?? MOTION_THEMES['linear-dark'];

  const showSubtitles = storyboard.showSubtitles !== false;
  const hasAnyCaptions =
    showSubtitles &&
    storyboard.scenes.some((s) => s.captions && s.captions.length > 0);

  // Subtle deterministic ambient orb drift across the full video timeline
  const orbAX = interpolate(frame, [0, durationInFrames], [18, 74]);
  const orbAY = interpolate(frame, [0, durationInFrames], [16, 42]);
  const orbBX = interpolate(frame, [0, durationInFrames], [82, 26]);
  const orbBY = interpolate(frame, [0, durationInFrames], [78, 56]);

  let cursorFrame = 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bgBase,
        fontFamily:
          'Inter, -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Procedural Stereo Soundtrack (with Broadcast Vocal Auto-Ducking baked in) */}
      {storyboard.audioFileName && (
        <Audio src={staticFile(storyboard.audioFileName)} volume={0.85} />
      )}

      {/* Ambient Studio Radial Orbs */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${orbAX}% ${orbAY}%, ${theme.bgOrbA} 0%, transparent 48%), radial-gradient(circle at ${orbBX}% ${orbBY}%, ${theme.bgOrbB} 0%, transparent 52%)`,
        }}
      />

      {/* Architectural Subtle Grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(to right, ${theme.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${theme.gridColor} 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
          maskImage:
            'radial-gradient(ellipse at center, rgba(0,0,0,0.9) 25%, transparent 82%)',
          WebkitMaskImage:
            'radial-gradient(ellipse at center, rgba(0,0,0,0.9) 25%, transparent 82%)',
        }}
      />

      {/* Sequenced Storyboard Scenes + Synchronized Per-Scene Voiceover & Subtitles */}
      {storyboard.scenes.map((scene, idx) => {
        const from = cursorFrame;
        cursorFrame += scene.durationInFrames;
        const voiceOffset = scene.voiceStartFrame ?? 10;

        return (
          <Sequence
            key={idx}
            from={from}
            durationInFrames={scene.durationInFrames}
            name={`${idx + 1}-${scene.type}`}
          >
            {/* Lift visual content slightly when cinema subtitles are active so bottom badges never collide */}
            <AbsoluteFill
              style={{
                paddingBottom: hasAnyCaptions ? (isVertical ? 115 : 46) : 0,
              }}
            >
              {renderScene(scene, theme)}
            </AbsoluteFill>

            {/* Scene Neural Voiceover Audio */}
            {scene.voiceFileName && (
              <Sequence
                from={voiceOffset}
                durationInFrames={Math.max(1, scene.durationInFrames - voiceOffset)}
                name={`voice-${idx + 1}`}
              >
                <Audio src={staticFile(scene.voiceFileName)} volume={1.0} />
              </Sequence>
            )}

            {/* Synchronized Cinema Dynamic Subtitle Capsule */}
            {showSubtitles && scene.captions && scene.captions.length > 0 && (
              <CaptionOverlay captions={scene.captions} theme={theme} />
            )}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
