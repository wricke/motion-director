import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionCue } from '../types';
import { MotionTheme } from '../themes';

export const CaptionOverlay: React.FC<{
  captions?: CaptionCue[];
  theme: MotionTheme;
}> = ({ captions, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  if (!captions || captions.length === 0) return null;

  const activeCue = captions.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame + 6
  );
  if (!activeCue) return null;

  const localFrame = Math.max(0, frame - activeCue.startFrame);
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 220, mass: 0.7 },
  });

  const progress = interpolate(
    frame,
    [activeCue.startFrame, Math.max(activeCue.startFrame + 1, activeCue.endFrame)],
    [0, 100],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const fadeOut = interpolate(
    frame,
    [activeCue.endFrame, activeCue.endFrame + 6],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: isVertical ? 148 : 38,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          maxWidth: isVertical ? '88%' : '78%',
          padding: isVertical ? '16px 32px' : '14px 34px',
          borderRadius: 18,
          background: theme.isDark
            ? 'rgba(9, 10, 16, 0.84)'
            : 'rgba(15, 23, 42, 0.86)',
          border: `1.5px solid ${theme.borderStrong}`,
          boxShadow: '0 16px 42px rgba(0, 0, 0, 0.48)',
          transform: `translateY(${interpolate(pop, [0, 1], [14, 0])}px) scale(${interpolate(
            pop,
            [0, 1],
            [0.96, 1]
          )})`,
          opacity: pop * fadeOut,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 34 : 30,
            fontWeight: 700,
            letterSpacing: '0.015em',
            lineHeight: 1.4,
            color: '#f8fafc',
            textAlign: 'center',
            textShadow: '0 2px 10px rgba(0,0,0,0.45)',
          }}
        >
          {activeCue.text}
        </div>

        {/* Subtle Speaking Progress Accent Bar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            bottom: 0,
            height: 3,
            width: `${progress}%`,
            background: theme.accentGradient,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
