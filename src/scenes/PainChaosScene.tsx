import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PainChaosSceneSpec } from '../types';
import { MotionTheme } from '../themes';

export const PainChaosScene: React.FC<{
  spec: PainChaosSceneSpec;
  theme: MotionTheme;
}> = ({ spec, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const titleSpring = spring({ frame, fps, config: { damping: 15, stiffness: 160 } });
  const strikeStart = Math.round(spec.durationInFrames * 0.62);
  const strikeProgress = spring({
    frame: Math.max(0, frame - strikeStart),
    fps,
    config: { damping: 14, stiffness: 200 },
  });

  const exitOpacity = interpolate(
    frame,
    [spec.durationInFrames - 12, spec.durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const rotations = [-2.2, 1.8, -1.4];

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: isVertical ? '80px 56px' : '64px 120px',
        opacity: exitOpacity,
      }}
    >
      <div
        style={{
          fontSize: isVertical ? 48 : 54,
          fontWeight: 800,
          color: theme.textPrimary,
          marginBottom: 44,
          textAlign: 'center',
          transform: `translateY(${interpolate(titleSpring, [0, 1], [30, 0])}px)`,
          opacity: titleSpring,
        }}
      >
        {spec.title}
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          gap: 28,
          width: '100%',
          maxWidth: 1620,
          justifyContent: 'center',
          alignItems: 'stretch',
          position: 'relative',
        }}
      >
        {spec.pains.map((pain, idx) => {
          const cardPop = spring({
            frame: Math.max(0, frame - (10 + idx * 11)),
            fps,
            config: { damping: 13, stiffness: 165 },
          });
          const tilt = rotations[idx % rotations.length] * (1 - strikeProgress * 0.85);

          return (
            <div
              key={idx}
              style={{
                flex: 1,
                background: theme.surface,
                border: `1.5px solid ${strikeProgress > 0.2 ? theme.danger : theme.border}`,
                borderRadius: 24,
                padding: '28px 30px',
                transform: `translateY(${interpolate(cardPop, [0, 1], [60, 0])}px) rotate(${tilt}deg) scale(${
                  interpolate(strikeProgress, [0, 1], [1, 0.96])
                })`,
                opacity: cardPop * interpolate(strikeProgress, [0, 1], [1, 0.42]),
                boxShadow: '0 24px 50px rgba(0,0,0,0.35)',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div
                style={{
                  alignSelf: 'flex-start',
                  padding: '6px 14px',
                  borderRadius: 8,
                  background: 'rgba(244, 63, 94, 0.16)',
                  color: theme.danger,
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                ✕ {pain.tag}
              </div>
              <pre
                style={{
                  margin: 0,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-all',
                  fontFamily: '"JetBrains Mono", Consolas, "PingFang SC", monospace',
                  fontSize: isVertical ? 22 : 21,
                  lineHeight: 1.5,
                  color: theme.textSecondary,
                }}
              >
                {pain.messySample}
              </pre>
            </div>
          );
        })}

        {spec.strikeLabel && strikeProgress > 0.02 && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(-50%, -50%) scale(${interpolate(
                strikeProgress,
                [0, 1],
                [0.6, 1]
              )}) rotate(-3deg)`,
              opacity: strikeProgress,
              padding: '18px 44px',
              borderRadius: 999,
              background: theme.accentGradient,
              color: '#ffffff',
              fontSize: isVertical ? 38 : 42,
              fontWeight: 900,
              letterSpacing: '0.02em',
              boxShadow: '0 24px 64px rgba(0,0,0,0.65)',
              whiteSpace: 'nowrap',
            }}
          >
            ⚡ {spec.strikeLabel}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
