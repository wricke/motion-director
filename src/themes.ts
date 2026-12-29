import { AspectRatioId, ThemeId } from './types';

export interface MotionTheme {
  id: ThemeId;
  isDark: boolean;
  bgBase: string;
  bgOrbA: string;
  bgOrbB: string;
  gridColor: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentPrimary: string;
  accentSecondary: string;
  accentGradient: string;
  danger: string;
  success: string;
}

export const MOTION_THEMES: Record<ThemeId, MotionTheme> = {
  'linear-dark': {
    id: 'linear-dark',
    isDark: true,
    bgBase: '#07080c',
    bgOrbA: 'rgba(139, 92, 246, 0.24)',
    bgOrbB: 'rgba(6, 182, 212, 0.20)',
    gridColor: 'rgba(255, 255, 255, 0.035)',
    surface: 'rgba(18, 20, 28, 0.86)',
    surfaceElevated: 'rgba(28, 31, 44, 0.94)',
    border: 'rgba(255, 255, 255, 0.09)',
    borderStrong: 'rgba(139, 92, 246, 0.45)',
    textPrimary: '#f8fafc',
    textSecondary: '#cbd5e1',
    textMuted: '#64748b',
    accentPrimary: '#a78bfa',
    accentSecondary: '#22d3ee',
    accentGradient: 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)',
    danger: '#fb7185',
    success: '#34d399',
  },
  'cyber-emerald': {
    id: 'cyber-emerald',
    isDark: true,
    bgBase: '#050a09',
    bgOrbA: 'rgba(16, 185, 129, 0.23)',
    bgOrbB: 'rgba(14, 165, 233, 0.19)',
    gridColor: 'rgba(16, 185, 129, 0.045)',
    surface: 'rgba(12, 22, 20, 0.88)',
    surfaceElevated: 'rgba(18, 33, 30, 0.94)',
    border: 'rgba(255, 255, 255, 0.09)',
    borderStrong: 'rgba(16, 185, 129, 0.48)',
    textPrimary: '#f0fdf4',
    textSecondary: '#cbd5e1',
    textMuted: '#64748b',
    accentPrimary: '#34d399',
    accentSecondary: '#38bdf8',
    accentGradient: 'linear-gradient(135deg, #10b981 0%, #0ea5e9 100%)',
    danger: '#f43f5e',
    success: '#34d399',
  },
  'apple-light': {
    id: 'apple-light',
    isDark: false,
    bgBase: '#f8fafc',
    bgOrbA: 'rgba(59, 130, 246, 0.13)',
    bgOrbB: 'rgba(16, 185, 129, 0.12)',
    gridColor: 'rgba(15, 23, 42, 0.04)',
    surface: 'rgba(255, 255, 255, 0.92)',
    surfaceElevated: '#ffffff',
    border: 'rgba(15, 23, 42, 0.09)',
    borderStrong: 'rgba(37, 99, 235, 0.35)',
    textPrimary: '#0f172a',
    textSecondary: '#334155',
    textMuted: '#64748b',
    accentPrimary: '#2563eb',
    accentSecondary: '#0891b2',
    accentGradient: 'linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)',
    danger: '#e11d48',
    success: '#059669',
  },
  'warm-sunset': {
    id: 'warm-sunset',
    isDark: true,
    bgBase: '#0c0807',
    bgOrbA: 'rgba(249, 115, 22, 0.23)',
    bgOrbB: 'rgba(236, 72, 153, 0.19)',
    gridColor: 'rgba(255, 255, 255, 0.035)',
    surface: 'rgba(26, 18, 17, 0.88)',
    surfaceElevated: 'rgba(38, 25, 24, 0.95)',
    border: 'rgba(255, 255, 255, 0.09)',
    borderStrong: 'rgba(249, 115, 22, 0.48)',
    textPrimary: '#fff7ed',
    textSecondary: '#fed7aa',
    textMuted: '#9a8478',
    accentPrimary: '#fb923c',
    accentSecondary: '#f472b6',
    accentGradient: 'linear-gradient(135deg, #f97316 0%, #ec4899 100%)',
    danger: '#fb7185',
    success: '#34d399',
  },
};

export function getDimensionsForAspect(aspect: AspectRatioId): {
  width: number;
  height: number;
} {
  switch (aspect) {
    case '9:16':
      return { width: 1080, height: 1920 };
    case '1:1':
      return { width: 1080, height: 1080 };
    case '16:9':
    default:
      return { width: 1920, height: 1080 };
  }
}
