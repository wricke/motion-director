import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ArchitectureFlowSceneSpec } from '../types';
import { MotionTheme } from '../themes';

export const ArchitectureFlowScene: React.FC<{
  spec: ArchitectureFlowSceneSpec;
  theme: MotionTheme;
}> = ({ spec, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const headPop = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });

  const exitOpacity = interpolate(
    frame,
    [spec.durationInFrames - 12, spec.durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Continuous packet travel cycle (0 -> 1 every 55 frames)
  const packetPhase = ((frame % 55) / 55);

  const getAccent = (accent?: string) => {
    if (accent === 'emerald') return theme.success;
    if (accent === 'secondary') return theme.accentSecondary;
    if (accent === 'amber') return '#fbbf24';
    return theme.accentPrimary;
  };

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: isVertical ? '64px 52px' : '56px 100px',
        opacity: exitOpacity,
      }}
    >
      {spec.eyebrow && (
        <div
          style={{
            fontSize: 21,
            fontWeight: 700,
            color: theme.accentSecondary,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: 12,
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
          marginBottom: isVertical ? 44 : 58,
          textAlign: 'center',
          opacity: headPop,
          transform: `translateY(${interpolate(headPop, [0, 1], [24, 0])}px)`,
        }}
      >
        {spec.headline}
      </div>

      {/* Pipeline Nodes + Animated SVG Glowing Connectors */}
      <div
        style={{
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          maxWidth: 1680,
          gap: 0,
        }}
      >
        {spec.nodes.map((node, idx) => {
          const nodeDelay = 8 + idx * 12;
          const nodePop = spring({
            frame: Math.max(0, frame - nodeDelay),
            fps,
            config: { damping: 13, stiffness: 165 },
          });

          const wirePop = spring({
            frame: Math.max(0, frame - (nodeDelay + 6)),
            fps,
            config: { damping: 15, stiffness: 140 },
          });

          const accentColor = getAccent(node.accent);
          // Highlight node pulse as data wave reaches it
          const waveTarget = idx / Math.max(1, spec.nodes.length - 1);
          const waveDist = Math.abs(packetPhase - waveTarget);
          const activePulse = frame > nodeDelay + 18 ? Math.max(0, 1 - waveDist * 3.2) : 0;

          return (
            <React.Fragment key={idx}>
              {/* Architecture Node Card */}
              <div
                style={{
                  flex: isVertical ? undefined : 1,
                  width: isVertical ? '88%' : undefined,
                  minWidth: isVertical ? undefined : 270,
                  background: theme.surfaceElevated,
                  border: `2px solid ${activePulse > 0.35 ? accentColor : theme.border}`,
                  borderRadius: 24,
                  padding: isVertical ? '26px 30px' : '30px 28px',
                  boxShadow:
                    activePulse > 0.2
                      ? `0 22px 60px rgba(0,0,0,0.45), 0 0 ${Math.round(
                          34 * activePulse
                        )}px ${accentColor}55`
                      : '0 22px 50px rgba(0,0,0,0.38)',
                  transform: `translateY(${interpolate(nodePop, [0, 1], [44, 0])}px) scale(${
                    interpolate(nodePop, [0, 1], [0.9, 1]) + activePulse * 0.02
                  })`,
                  opacity: nodePop,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  zIndex: 2,
                }}
              >
                <div
                  style={{
                    alignSelf: 'flex-start',
                    padding: '5px 14px',
                    borderRadius: 999,
                    background: `${accentColor}22`,
                    border: `1px solid ${accentColor}`,
                    color: accentColor,
                    fontSize: 17,
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                  }}
                >
                  {node.tag}
                </div>
                <div
                  style={{
                    fontSize: isVertical ? 32 : 30,
                    fontWeight: 800,
                    color: theme.textPrimary,
                    lineHeight: 1.25,
                  }}
                >
                  {node.title}
                </div>
                <div
                  style={{
                    fontSize: 20,
                    lineHeight: 1.45,
                    color: theme.textSecondary,
                  }}
                >
                  {node.subtitle}
                </div>
              </div>

              {/* Animated SVG Energy Connector between Node[idx] -> Node[idx+1] */}
              {idx < spec.nodes.length - 1 && (
                <div
                  style={{
                    width: isVertical ? 48 : 92,
                    height: isVertical ? 72 : 48,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: wirePop,
                  }}
                >
                  {isVertical ? (
                    <svg width="48" height="72" viewBox="0 0 48 72" fill="none">
                      <line
                        x1="24"
                        y1="4"
                        x2="24"
                        y2={4 + 64 * wirePop}
                        stroke={theme.borderStrong}
                        strokeWidth="3"
                        strokeDasharray="6 6"
                      />
                      <circle
                        cx="24"
                        cy={6 + packetPhase * 60}
                        r="6.5"
                        fill={theme.accentSecondary}
                      />
                      <circle
                        cx="24"
                        cy={6 + packetPhase * 60}
                        r="13"
                        fill={theme.accentSecondary}
                        fillOpacity="0.28"
                      />
                    </svg>
                  ) : (
                    <svg width="92" height="48" viewBox="0 0 92 48" fill="none">
                      <line
                        x1="4"
                        y1="24"
                        x2={4 + 84 * wirePop}
                        y2="24"
                        stroke={theme.borderStrong}
                        strokeWidth="3"
                        strokeDasharray="7 6"
                      />
                      {/* Arrowhead */}
                      <path
                        d="M76 16L86 24L76 32"
                        stroke={theme.accentSecondary}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={wirePop}
                      />
                      {/* Streaming Glowing Data Packet */}
                      <circle
                        cx={6 + packetPhase * 78}
                        cy="24"
                        r="6.5"
                        fill={theme.accentSecondary}
                      />
                      <circle
                        cx={6 + packetPhase * 78}
                        cy="24"
                        r="14"
                        fill={theme.accentSecondary}
                        fillOpacity="0.28"
                      />
                    </svg>
                  )}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {spec.footerNote && (
        <div
          style={{
            marginTop: isVertical ? 36 : 46,
            padding: '12px 28px',
            borderRadius: 999,
            background: theme.surface,
            border: `1px solid ${theme.border}`,
            fontSize: 22,
            fontWeight: 600,
            color: theme.textSecondary,
            opacity: interpolate(frame, [30, 48], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          {spec.footerNote}
        </div>
      )}
    </AbsoluteFill>
  );
};
