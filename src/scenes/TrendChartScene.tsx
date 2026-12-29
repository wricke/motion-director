import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TrendChartSceneSpec } from '../types';
import { MotionTheme } from '../themes';

/**
 * Builds a smooth Catmull-Rom -> Cubic Bezier SVG path through data coordinates.
 */
function buildSmoothCurvePath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(coords.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export const TrendChartScene: React.FC<{
  spec: TrendChartSceneSpec;
  theme: MotionTheme;
}> = ({ spec, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const headPop = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });
  const sweepProgress = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 18, stiffness: 75, mass: 1.1 },
  });

  const exitOpacity = interpolate(
    frame,
    [spec.durationInFrames - 12, spec.durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const svgW = isVertical ? 900 : 1380;
  const svgH = isVertical ? 680 : 520;
  const padLeft = 88;
  const padRight = 64;
  const padTop = 70;
  const padBottom = 78;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;

  const values = spec.points.map((p) => p.value);
  const maxVal = Math.max(...values, 1);
  const minVal = Math.min(0, ...values);
  const valSpan = Math.max(1, maxVal - minVal);

  const coords = spec.points.map((pt, idx) => {
    const ratioX = spec.points.length <= 1 ? 0.5 : idx / (spec.points.length - 1);
    const ratioY = (pt.value - minVal) / valSpan;
    return {
      x: padLeft + ratioX * plotW,
      y: padTop + plotH - ratioY * plotH,
      label: pt.label,
      value: pt.value,
      ratioX,
    };
  });

  const curvePath = buildSmoothCurvePath(coords);
  const bottomY = padTop + plotH;
  const areaPath =
    coords.length >= 2
      ? `${curvePath} L ${coords[coords.length - 1].x.toFixed(1)} ${bottomY} L ${coords[0].x.toFixed(1)} ${bottomY} Z`
      : '';

  const clipRightX = padLeft + sweepProgress * (plotW + 24);
  const lastCoord = coords[coords.length - 1];

  const peakPop = spring({
    frame: Math.max(0, frame - 38),
    fps,
    config: { damping: 12, stiffness: 170 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: isVertical ? '64px 48px' : '50px 120px',
        opacity: exitOpacity,
      }}
    >
      {spec.eyebrow && (
        <div
          style={{
            fontSize: 21,
            fontWeight: 700,
            color: theme.accentPrimary,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: 10,
            opacity: headPop,
          }}
        >
          {spec.eyebrow}
        </div>
      )}

      <div
        style={{
          fontSize: isVertical ? 48 : 56,
          fontWeight: 900,
          color: theme.textPrimary,
          marginBottom: 32,
          textAlign: 'center',
          opacity: headPop,
          transform: `translateY(${interpolate(headPop, [0, 1], [24, 0])}px)`,
        }}
      >
        {spec.headline}
      </div>

      {/* Chart Glass Card */}
      <div
        style={{
          position: 'relative',
          background: theme.surfaceElevated,
          border: `1.5px solid ${theme.borderStrong}`,
          borderRadius: 28,
          padding: isVertical ? '24px 20px' : '28px 34px',
          width: '100%',
          maxWidth: isVertical ? 960 : 1450,
          boxShadow: theme.isDark
            ? `0 32px 84px rgba(0,0,0,0.5), 0 0 48px ${theme.bgOrbA}`
            : '0 22px 54px rgba(15, 23, 42, 0.08)',
          transform: `scale(${interpolate(headPop, [0, 1], [0.95, 1])})`,
          opacity: headPop,
        }}
      >
        {spec.peakBadge && (
          <div
            style={{
              position: 'absolute',
              top: 26,
              left: 118,
              padding: '10px 24px',
              borderRadius: 999,
              background: theme.accentGradient,
              color: '#ffffff',
              fontSize: 22,
              fontWeight: 800,
              boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
              transform: `scale(${peakPop})`,
              opacity: peakPop,
            }}
          >
            {spec.peakBadge}
          </div>
        )}

        <svg
          width={svgW}
          height={svgH}
          viewBox={`0 0 ${svgW} ${svgH}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
        >
          <defs>
            <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={theme.accentSecondary} stopOpacity="0.42" />
              <stop offset="100%" stopColor={theme.accentPrimary} stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="trendStrokeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={theme.accentPrimary} />
              <stop offset="100%" stopColor={theme.accentSecondary} />
            </linearGradient>
            <clipPath id="trendSweepClip">
              <rect x={0} y={0} width={clipRightX} height={svgH} />
            </clipPath>
          </defs>

          {/* Horizontal Reference Grid Lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((g, idx) => {
            const gy = padTop + plotH * (1 - g);
            const gVal = Math.round(minVal + g * valSpan);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={gy}
                  x2={padLeft + plotW}
                  y2={gy}
                  stroke={theme.border}
                  strokeWidth={1.5}
                  strokeDasharray="6 6"
                />
                <text
                  x={padLeft - 16}
                  y={gy + 6}
                  textAnchor="end"
                  fill={theme.textMuted}
                  fontSize={18}
                  fontFamily="JetBrains Mono, Consolas, sans-serif"
                >
                  {gVal}
                  {spec.unit && idx === 4 ? spec.unit : ''}
                </text>
              </g>
            );
          })}

          {/* Animated Revealed Area + Smooth Curve */}
          <g clipPath="url(#trendSweepClip)">
            {areaPath && <path d={areaPath} fill="url(#trendAreaGrad)" />}
            <path
              d={curvePath}
              fill="none"
              stroke="url(#trendStrokeGrad)"
              strokeWidth={6}
              strokeLinecap="round"
            />
          </g>

          {/* Milestone Nodes & X-Axis Labels */}
          {coords.map((pt, idx) => {
            const reached = sweepProgress >= pt.ratioX - 0.03;
            const dotScale = reached ? 1 : 0;
            const isPeak = idx === coords.length - 1;

            return (
              <g key={idx}>
                {/* X-Axis Label */}
                <text
                  x={pt.x}
                  y={bottomY + 38}
                  textAnchor="middle"
                  fill={theme.textSecondary}
                  fontSize={20}
                  fontWeight={600}
                >
                  {pt.label}
                </text>

                {reached && (
                  <>
                    {isPeak && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={18 * peakPop}
                        fill={theme.accentSecondary}
                        fillOpacity={0.28}
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={(isPeak ? 9 : 7) * dotScale}
                      fill={theme.bgBase}
                      stroke={theme.accentSecondary}
                      strokeWidth={4}
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 18}
                      textAnchor="middle"
                      fill={isPeak ? theme.accentSecondary : theme.textPrimary}
                      fontSize={isPeak ? 24 : 20}
                      fontWeight={800}
                      fontFamily="JetBrains Mono, Consolas, sans-serif"
                    >
                      {pt.value}
                      {spec.unit || ''}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {spec.caption && (
        <div
          style={{
            marginTop: 26,
            fontSize: 23,
            fontWeight: 600,
            color: theme.textSecondary,
            opacity: lastCoord ? peakPop : 1,
          }}
        >
          {spec.caption}
        </div>
      )}
    </AbsoluteFill>
  );
};
