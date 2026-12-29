import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BentoFeaturesSceneSpec } from '../types';
import { MotionTheme } from '../themes';

export const BentoFeaturesScene: React.FC<{
  spec: BentoFeaturesSceneSpec;
  theme: MotionTheme;
}> = ({ spec, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const titlePop = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });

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
        padding: isVertical ? '72px 54px' : '64px 120px',
        opacity: exitOpacity,
      }}
    >
      <div
        style={{
          fontSize: isVertical ? 50 : 58,
          fontWeight: 900,
          color: theme.textPrimary,
          marginBottom: 46,
          textAlign: 'center',
          opacity: titlePop,
          transform: `translateY(${interpolate(titlePop, [0, 1], [26, 0])}px)`,
        }}
      >
        {spec.headline}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isVertical ? '1fr' : 'repeat(2, 1fr)',
          gap: 26,
          width: '100%',
          maxWidth: 1560,
        }}
      >
        {spec.cards.map((card, idx) => {
          const cardPop = spring({
            frame: Math.max(0, frame - (8 + idx * 8)),
            fps,
            config: { damping: 14, stiffness: 170 },
          });

          const accentColor =
            card.accent === 'emerald'
              ? theme.success
              : card.accent === 'secondary'
                ? theme.accentSecondary
                : card.accent === 'amber'
                  ? theme.isDark
                    ? '#fbbf24'
                    : '#d97706'
                  : theme.accentPrimary;

          return (
            <div
              key={idx}
              style={{
                background: theme.surfaceElevated,
                border: `1.5px solid ${theme.border}`,
                borderRadius: 24,
                padding: isVertical ? '28px 30px' : '32px 36px',
                transform: `translateY(${interpolate(cardPop, [0, 1], [48, 0])}px) scale(${interpolate(
                  cardPop,
                  [0, 1],
                  [0.93, 1]
                )})`,
                opacity: cardPop,
                boxShadow: theme.isDark
                  ? '0 20px 50px rgba(0,0,0,0.32)'
                  : '0 16px 40px rgba(15, 23, 42, 0.07)',
              }}
            >
              <div
                style={{
                  display: 'inline-block',
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: theme.isDark ? 'rgba(255,255,255,0.06)' : `${accentColor}12`,
                  border: `1px solid ${accentColor}`,
                  color: accentColor,
                  fontSize: 19,
                  fontWeight: 700,
                  marginBottom: 16,
                }}
              >
                {card.tag}
              </div>
              <div
                style={{
                  fontSize: isVertical ? 32 : 34,
                  fontWeight: 800,
                  color: theme.textPrimary,
                  marginBottom: 10,
                }}
              >
                {card.title}
              </div>
              <div
                style={{
                  fontSize: 23,
                  lineHeight: 1.48,
                  color: theme.textSecondary,
                }}
              >
                {card.desc}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
