import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ScreenshotShowcaseSceneSpec } from '../types';
import { MotionTheme } from '../themes';

export const ScreenshotShowcaseScene: React.FC<{
  spec: ScreenshotShowcaseSceneSpec;
  theme: MotionTheme;
}> = ({ spec, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const enterPop = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 135, mass: 0.9 },
  });

  // 3D Camera Focus Push-In starts at 32% of scene duration
  const focusStart = Math.round(spec.durationInFrames * 0.32);
  const focusProgress = spec.focusPoint
    ? spring({
        frame: Math.max(0, frame - focusStart),
        fps,
        config: { damping: 16, stiffness: 95, mass: 1.05 },
      })
    : 0;

  const targetZoom = spec.focusPoint?.zoom ?? 1.58;
  const fx = spec.focusPoint?.xPercent ?? 50;
  const fy = spec.focusPoint?.yPercent ?? 50;

  const imgScale = interpolate(focusProgress, [0, 1], [1, targetZoom]);
  // Pan image inside the browser viewport so (fx%, fy%) glides smoothly toward center
  const imgTranslateX = interpolate(
    focusProgress,
    [0, 1],
    [0, ((50 - fx) / targetZoom) * 0.85]
  );
  const imgTranslateY = interpolate(
    focusProgress,
    [0, 1],
    [0, ((50 - fy) / targetZoom) * 0.85]
  );

  // Subtle 3D tilt choreography
  const rotateX = interpolate(enterPop, [0, 1], [14, 3]) - focusProgress * 1.5;
  const rotateY =
    interpolate(frame, [0, spec.durationInFrames], [-4, 3.5], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) +
    (fx > 50 ? -2.2 : 2.2) * focusProgress;

  const exitOpacity = interpolate(
    frame,
    [spec.durationInFrames - 12, spec.durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const pulseScale = 1 + 0.06 * Math.sin((frame / fps) * Math.PI * 3);

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: isVertical ? '54px 44px' : '44px 110px',
        perspective: 1800,
        opacity: exitOpacity,
      }}
    >
      {/* Header Badge & Title */}
      {(spec.badge || spec.headline) && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: 24,
            opacity: enterPop,
            transform: `translateY(${interpolate(enterPop, [0, 1], [-22, 0])}px)`,
          }}
        >
          {spec.badge && (
            <div
              style={{
                padding: '6px 18px',
                borderRadius: 999,
                background: theme.surfaceElevated,
                border: `1.5px solid ${theme.borderStrong}`,
                color: theme.accentSecondary,
                fontSize: 20,
                fontWeight: 700,
                marginBottom: spec.headline ? 10 : 0,
              }}
            >
              {spec.badge}
            </div>
          )}
          {spec.headline && (
            <div
              style={{
                fontSize: isVertical ? 42 : 46,
                fontWeight: 900,
                color: theme.textPrimary,
                textAlign: 'center',
              }}
            >
              {spec.headline}
            </div>
          )}
        </div>
      )}

      {/* 3D Floating Browser Showcase Frame */}
      <div
        style={{
          position: 'relative',
          width: isVertical ? '94%' : '86%',
          maxWidth: 1460,
          aspectRatio: spec.captureMobile ? '9 / 17' : '16 / 10',
          maxHeight: isVertical ? 1240 : 760,
          borderRadius: 26,
          background: theme.surfaceElevated,
          border: `2px solid ${theme.borderStrong}`,
          boxShadow: `0 44px 110px rgba(0,0,0,0.62), 0 0 60px ${theme.bgOrbA}`,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          transform: `translateY(${interpolate(enterPop, [0, 1], [65, 0])}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          opacity: enterPop,
        }}
      >
        {/* Browser Chrome Bar */}
        <div
          style={{
            height: 48,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 22px',
            borderBottom: `1px solid ${theme.border}`,
            background: theme.isDark ? 'rgba(9, 10, 15, 0.9)' : '#f1f5f9',
            zIndex: 5,
          }}
        >
          <div style={{ display: 'flex', gap: 9 }}>
            <span style={{ width: 13, height: 13, borderRadius: 99, background: '#ff5f56' }} />
            <span style={{ width: 13, height: 13, borderRadius: 99, background: '#ffbd2e' }} />
            <span style={{ width: 13, height: 13, borderRadius: 99, background: '#27c93f' }} />
          </div>
          <div
            style={{
              padding: '4px 20px',
              borderRadius: 8,
              background: theme.isDark ? 'rgba(255,255,255,0.05)' : '#e2e8f0',
              fontFamily: '"JetBrains Mono", Consolas, monospace',
              fontSize: 16,
              color: theme.textSecondary,
            }}
          >
            {spec.windowTitle || spec.captureUrl || 'Live Preview'}
          </div>
          <div style={{ width: 48 }} />
        </div>

        {/* Clipped Camera Push-In Viewport */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            overflow: 'hidden',
            background: '#09090b',
          }}
        >
          {spec.resolvedImageFile && (
            <Img
              src={staticFile(spec.resolvedImageFile)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top center',
                transformOrigin: `${fx}% ${fy}%`,
                transform: `translate(${imgTranslateX}%, ${imgTranslateY}%) scale(${imgScale})`,
              }}
            />
          )}

          {/* Radial Spotlight Vignette during Zoom Focus */}
          {spec.focusPoint && focusProgress > 0.02 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'radial-gradient(circle at 50% 50%, transparent 34%, rgba(5, 6, 12, 0.46) 92%)',
                opacity: focusProgress,
                pointerEvents: 'none',
              }}
            />
          )}

          {/* Floating Spotlight Callout Pill */}
          {spec.focusPoint?.callout && focusProgress > 0.15 && (
            <div
              style={{
                position: 'absolute',
                top: 26,
                right: 28,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 24px',
                borderRadius: 999,
                background: theme.accentGradient,
                color: '#ffffff',
                fontSize: 22,
                fontWeight: 800,
                boxShadow: '0 18px 46px rgba(0, 0, 0, 0.6)',
                transform: `scale(${
                  interpolate(focusProgress, [0.15, 1], [0.75, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }) * pulseScale
                })`,
                opacity: interpolate(focusProgress, [0.15, 0.55], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
              }}
            >
              <span>🔍 {spec.focusPoint.callout}</span>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
