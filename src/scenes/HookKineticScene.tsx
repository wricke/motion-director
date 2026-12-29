import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { HookKineticSceneSpec } from '../types';
import { MotionTheme } from '../themes';

export const HookKineticScene: React.FC<{
  spec: HookKineticSceneSpec;
  theme: MotionTheme;
}> = ({ spec, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const exitOpacity = interpolate(
    frame,
    [spec.durationInFrames - 14, spec.durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const exitScale = interpolate(
    frame,
    [spec.durationInFrames - 14, spec.durationInFrames],
    [1, 1.06],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const badgePop = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: isVertical ? '0 72px' : '0 140px',
        opacity: exitOpacity,
        transform: `scale(${exitScale})`,
      }}
    >
      {spec.badge && (
        <div
          style={{
            transform: `translateY(${interpolate(badgePop, [0, 1], [24, 0])}px) scale(${badgePop})`,
            opacity: badgePop,
            padding: '10px 24px',
            borderRadius: 999,
            background: theme.surfaceElevated,
            border: `1.5px solid ${theme.borderStrong}`,
            color: theme.accentPrimary,
            fontSize: isVertical ? 26 : 24,
            fontWeight: 700,
            letterSpacing: '0.04em',
            marginBottom: 36,
            boxShadow: `0 12px 36px ${theme.bgOrbA}`,
          }}
        >
          {spec.badge}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: isVertical ? '18px 20px' : '20px 26px',
          maxWidth: isVertical ? 940 : 1540,
        }}
      >
        {spec.headlineWords.map((word, idx) => {
          const delay = 6 + idx * 7;
          const wordSpring = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 13, stiffness: 170, mass: 0.75 },
          });
          const isHighlight =
            spec.highlightWord && word.includes(spec.highlightWord);

          return (
            <span
              key={idx}
              style={{
                display: 'inline-block',
                transform: `translateY(${interpolate(wordSpring, [0, 1], [56, 0])}px) scale(${interpolate(
                  wordSpring,
                  [0, 1],
                  [0.86, 1]
                )})`,
                opacity: interpolate(wordSpring, [0, 0.6, 1], [0, 1, 1]),
                fontSize: isVertical ? 76 : 94,
                fontWeight: 900,
                lineHeight: 1.15,
                letterSpacing: '-0.03em',
                ...(isHighlight
                  ? {
                      background: theme.accentGradient,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      padding: '0 6px',
                    }
                  : {
                      color: theme.textPrimary,
                    }),
              }}
            >
              {word}
            </span>
          );
        })}
      </div>

      {spec.subheadline && (
        <div
          style={{
            marginTop: 42,
            maxWidth: isVertical ? 880 : 1180,
            textAlign: 'center',
            fontSize: isVertical ? 32 : 34,
            fontWeight: 500,
            lineHeight: 1.5,
            color: theme.textSecondary,
            opacity: interpolate(frame, [26, 44], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            transform: `translateY(${interpolate(frame, [26, 44], [22, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })}px)`,
          }}
        >
          {spec.subheadline}
        </div>
      )}
    </AbsoluteFill>
  );
};
