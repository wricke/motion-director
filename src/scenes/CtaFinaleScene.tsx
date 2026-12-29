import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CtaFinaleSceneSpec } from '../types';
import { MotionTheme } from '../themes';

export const CtaFinaleScene: React.FC<{
  spec: CtaFinaleSceneSpec;
  theme: MotionTheme;
}> = ({ spec, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const brandPop = spring({ frame, fps, config: { damping: 12, stiffness: 155 } });
  const pillPop = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  // Typewriter reveal for URL / CLI command
  const typedLen = Math.floor(
    interpolate(frame, [18, 54], [0, spec.commandOrUrl.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const cursorVisible = Math.floor(frame / 15) % 2 === 0;

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: isVertical ? '80px 60px' : '80px 140px',
      }}
    >
      {/* Glowing Emblem */}
      <div
        style={{
          width: 108,
          height: 108,
          borderRadius: 28,
          background: theme.accentGradient,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: 54,
          fontWeight: 900,
          color: '#ffffff',
          marginBottom: 32,
          boxShadow: `0 24px 70px ${theme.bgOrbA}`,
          transform: `scale(${brandPop}) rotate(${interpolate(brandPop, [0, 1], [-12, 0])}deg)`,
        }}
      >
        ✦
      </div>

      <div
        style={{
          fontSize: isVertical ? 82 : 104,
          fontWeight: 900,
          letterSpacing: '-0.03em',
          color: theme.textPrimary,
          transform: `translateY(${interpolate(brandPop, [0, 1], [36, 0])}px)`,
          opacity: brandPop,
          textAlign: 'center',
        }}
      >
        {spec.brandName}
      </div>

      <div
        style={{
          marginTop: 18,
          fontSize: isVertical ? 32 : 38,
          fontWeight: 500,
          color: theme.textSecondary,
          textAlign: 'center',
          maxWidth: 1200,
          opacity: brandPop,
        }}
      >
        {spec.tagline}
      </div>

      {/* Terminal / URL Pill */}
      <div
        style={{
          marginTop: 48,
          padding: '22px 42px',
          borderRadius: 20,
          background: theme.surfaceElevated,
          border: `2px solid ${theme.borderStrong}`,
          fontFamily: '"JetBrains Mono", Consolas, monospace',
          fontSize: isVertical ? 32 : 34,
          fontWeight: 800,
          color: theme.isDark ? theme.accentSecondary : theme.accentPrimary,
          boxShadow: theme.isDark
            ? '0 26px 64px rgba(0,0,0,0.45)'
            : '0 20px 48px rgba(37, 99, 235, 0.12)',
          transform: `scale(${pillPop})`,
          opacity: pillPop,
        }}
      >
        {spec.commandOrUrl.slice(0, typedLen)}
        <span style={{ opacity: cursorVisible ? 1 : 0, color: theme.accentPrimary }}>▋</span>
      </div>

      {spec.badges && spec.badges.length > 0 && (
        <div
          style={{
            marginTop: 38,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 16,
            opacity: interpolate(frame, [34, 52], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          {spec.badges.map((b, idx) => (
            <span
              key={idx}
              style={{
                padding: '8px 20px',
                borderRadius: 999,
                background: theme.surface,
                border: `1px solid ${theme.border}`,
                color: theme.textSecondary,
                fontSize: 21,
                fontWeight: 600,
              }}
            >
              {b}
            </span>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};
