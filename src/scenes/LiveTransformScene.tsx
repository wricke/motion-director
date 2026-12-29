import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LiveTransformSceneSpec } from '../types';
import { MotionTheme } from '../themes';

export const LiveTransformScene: React.FC<{
  spec: LiveTransformSceneSpec;
  theme: MotionTheme;
}> = ({ spec, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const enterSpring = spring({ frame, fps, config: { damping: 15, stiffness: 140 } });
  const morphStart = Math.round(spec.durationInFrames * 0.34);
  const morphSpring = spring({
    frame: Math.max(0, frame - morphStart),
    fps,
    config: { damping: 14, stiffness: 150 },
  });

  const rotateY = interpolate(frame, [0, spec.durationInFrames], [-5, 4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rotateX = interpolate(enterSpring, [0, 1], [12, 2]);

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
        padding: isVertical ? '60px 48px' : '56px 110px',
        perspective: 1600,
        opacity: exitOpacity,
      }}
    >
      {/* Top Floating Badge */}
      <div
        style={{
          marginBottom: 28,
          padding: '8px 22px',
          borderRadius: 999,
          background: theme.surfaceElevated,
          border: `1.5px solid ${theme.borderStrong}`,
          color: theme.accentSecondary,
          fontSize: 23,
          fontWeight: 700,
          opacity: enterSpring,
          transform: `translateY(${interpolate(enterSpring, [0, 1], [-20, 0])}px)`,
        }}
      >
        {spec.badge}
      </div>

      {/* 3D Studio macOS Window */}
      <div
        style={{
          width: '100%',
          maxWidth: 1640,
          borderRadius: 28,
          background: theme.surfaceElevated,
          border: `1.5px solid ${theme.borderStrong}`,
          boxShadow: '0 40px 95px rgba(0, 0, 0, 0.55)',
          overflow: 'hidden',
          transform: `translateY(${interpolate(enterSpring, [0, 1], [70, 0])}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          opacity: enterSpring,
        }}
      >
        {/* Window Titlebar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 28px',
            borderBottom: `1px solid ${theme.border}`,
            background: theme.isDark ? 'rgba(9, 10, 15, 0.75)' : '#f1f5f9',
          }}
        >
          <div style={{ display: 'flex', gap: 10 }}>
            <span style={{ width: 14, height: 14, borderRadius: 99, background: '#ff5f56' }} />
            <span style={{ width: 14, height: 14, borderRadius: 99, background: '#ffbd2e' }} />
            <span style={{ width: 14, height: 14, borderRadius: 99, background: '#27c93f' }} />
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: theme.textMuted }}>
            {spec.windowTitle}
          </div>
          <div
            style={{
              padding: '6px 16px',
              borderRadius: 999,
              background: morphSpring > 0.2 ? theme.accentGradient : theme.surface,
              color: '#ffffff',
              fontSize: 18,
              fontWeight: 700,
              transform: `scale(${1 + morphSpring * 0.05})`,
            }}
          >
            {spec.actionPill}
          </div>
        </div>

        {/* Split Before -> After Panels */}
        <div
          style={{
            display: 'flex',
            flexDirection: isVertical ? 'column' : 'row',
            padding: 32,
            gap: 28,
          }}
        >
          {/* Left: Raw Messy Input */}
          <div
            style={{
              flex: 1,
              borderRadius: 18,
              padding: 26,
              background: theme.isDark ? 'rgba(9, 9, 14, 0.7)' : '#f8fafc',
              border: `1px solid ${theme.border}`,
              opacity: interpolate(morphSpring, [0, 1], [1, 0.55]),
            }}
          >
            <div
              style={{
                fontSize: 19,
                fontWeight: 700,
                color: theme.danger,
                marginBottom: 16,
              }}
            >
              {spec.beforeLabel}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {spec.beforeLines.map((line, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: '"JetBrains Mono", Consolas, "PingFang SC", monospace',
                    fontSize: 21,
                    lineHeight: 1.45,
                    color: theme.textSecondary,
                    wordBreak: 'break-all',
                  }}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Purified / Converted Output */}
          <div
            style={{
              flex: 1.12,
              borderRadius: 18,
              padding: 26,
              background: theme.isDark
                ? 'rgba(16, 185, 129, 0.07)'
                : 'rgba(16, 185, 129, 0.08)',
              border: `2px solid ${
                morphSpring > 0.15 ? theme.success : theme.border
              }`,
              transform: `scale(${interpolate(morphSpring, [0, 1], [0.95, 1])})`,
              opacity: interpolate(morphSpring, [0, 0.15, 1], [0.25, 0.6, 1]),
            }}
          >
            <div
              style={{
                fontSize: 19,
                fontWeight: 800,
                color: theme.success,
                marginBottom: 16,
              }}
            >
              ✓ {spec.afterLabel}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {spec.afterLines.map((line, i) => {
                const linePop = spring({
                  frame: Math.max(0, frame - (morphStart + i * 5)),
                  fps,
                  config: { damping: 15, stiffness: 190 },
                });
                return (
                  <div
                    key={i}
                    style={{
                      fontFamily: '"JetBrains Mono", Consolas, "PingFang SC", monospace',
                      fontSize: 22,
                      fontWeight: 600,
                      lineHeight: 1.48,
                      color: theme.textPrimary,
                      opacity: linePop,
                      transform: `translateX(${interpolate(linePop, [0, 1], [24, 0])}px)`,
                      wordBreak: 'break-all',
                    }}
                  >
                    {line}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
