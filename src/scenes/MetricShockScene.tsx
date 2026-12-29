import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { MetricShockSceneSpec } from '../types';
import { MotionTheme } from '../themes';

export const MetricShockScene: React.FC<{
  spec: MetricShockSceneSpec;
  theme: MotionTheme;
}> = ({ spec, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const headPop = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });
  const barGrow = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 15, stiffness: 120 },
  });
  const heroPop = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 12, stiffness: 175 },
  });

  const maxVal = Math.max(spec.legacyValue, spec.heroValue, 1);
  const legacyRatio = Math.max(0.08, spec.legacyValue / maxVal);
  const heroRatio = Math.max(0.035, spec.heroValue / maxVal);

  const animatedHeroVal = interpolate(heroPop, [0, 1], [spec.legacyValue * 0.4, spec.heroValue]);
  const formattedHero =
    Number.isInteger(spec.heroValue)
      ? Math.round(animatedHeroVal).toString()
      : animatedHeroVal.toFixed(2);

  const exitOpacity = interpolate(
    frame,
    [spec.durationInFrames - 12, spec.durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: isVertical ? '80px 64px' : '70px 150px',
        opacity: exitOpacity,
      }}
    >
      {spec.eyebrow && (
        <div
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: theme.accentPrimary,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: 14,
            opacity: headPop,
          }}
        >
          {spec.eyebrow}
        </div>
      )}

      <div
        style={{
          fontSize: isVertical ? 54 : 64,
          fontWeight: 900,
          color: theme.textPrimary,
          marginBottom: 56,
          textAlign: 'center',
          transform: `translateY(${interpolate(headPop, [0, 1], [28, 0])}px)`,
          opacity: headPop,
        }}
      >
        {spec.headline}
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: 1380,
          display: 'flex',
          flexDirection: 'column',
          gap: 34,
        }}
      >
        {/* Legacy Heavy Bar */}
        <div
          style={{
            background: theme.surface,
            border: `1px solid ${theme.border}`,
            borderRadius: 22,
            padding: '26px 32px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 26,
              fontWeight: 600,
              color: theme.textMuted,
              marginBottom: 16,
            }}
          >
            <span>{spec.legacyLabel}</span>
            <span>
              {spec.legacyValue} {spec.unit}
            </span>
          </div>
          <div
            style={{
              height: 28,
              width: `${legacyRatio * barGrow * 100}%`,
              borderRadius: 99,
              background: 'rgba(148, 163, 184, 0.32)',
            }}
          />
        </div>

        {/* Hero Ultra-Light Glowing Card */}
        <div
          style={{
            background: theme.surfaceElevated,
            border: `2px solid ${theme.borderStrong}`,
            borderRadius: 26,
            padding: '32px 36px',
            boxShadow: `0 24px 70px ${theme.bgOrbA}`,
            transform: `scale(${interpolate(heroPop, [0, 1], [0.92, 1])})`,
            opacity: heroPop,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: 18,
            }}
          >
            <span
              style={{
                fontSize: 34,
                fontWeight: 800,
                color: theme.textPrimary,
              }}
            >
              ⚡ {spec.heroLabel}
            </span>
            <span
              style={{
                fontSize: isVertical ? 68 : 82,
                fontWeight: 900,
                background: theme.accentGradient,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontFamily: '"JetBrains Mono", Inter, sans-serif',
              }}
            >
              {formattedHero} {spec.unit}
            </span>
          </div>
          <div
            style={{
              height: 30,
              width: `${Math.max(4, heroRatio * heroPop * 100)}%`,
              borderRadius: 99,
              background: theme.accentGradient,
              boxShadow: `0 0 28px ${theme.accentPrimary}`,
            }}
          />
        </div>
      </div>

      {spec.caption && (
        <div
          style={{
            marginTop: 38,
            fontSize: 26,
            fontWeight: 600,
            color: theme.textSecondary,
            opacity: heroPop,
          }}
        >
          {spec.caption}
        </div>
      )}
    </AbsoluteFill>
  );
};
