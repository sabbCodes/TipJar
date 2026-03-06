/**
 * TipJar Design System – "Midnight Solana" Theme
 * Centralized design tokens for a dark, premium Solana-native aesthetic.
 */

export const colors = {
  // Backgrounds
  background: '#0A0E1A',
  surface: '#141925',
  surfaceElevated: '#1C2235',
  surfaceLight: '#242B3D',

  // Accents
  accentGreen: '#00FFA3',
  accentPurple: '#9945FF',
  accentGradientStart: '#00FFA3',
  accentGradientEnd: '#9945FF',

  // Text – tuned for WCAG AA contrast on dark backgrounds
  textPrimary: '#F0F2F5',
  textSecondary: '#A0A5BC',
  textMuted: '#6B7194',
  textOnAccent: '#0A0E1A',

  // Borders
  border: '#1E2640',
  borderLight: '#2A3350',

  // Semantic
  success: '#00D68F',
  error: '#FF4D6A',
  warning: '#FFB547',
  info: '#4DA6FF',

  // Special
  seekerPurple: '#9945FF',
  seekerBadgeBg: 'rgba(153, 69, 255, 0.15)',

  // Overlays
  overlay: 'rgba(0, 0, 0, 0.7)',
  glassBackground: 'rgba(20, 25, 37, 0.85)',
  glassBorder: 'rgba(255, 255, 255, 0.08)',

  // Tab bar
  tabInactive: '#5A6080',
  tabActive: '#00FFA3',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
} as const;

export const typography = {
  hero: {
    fontSize: 36,
    fontWeight: '800' as const,
  },
  h1: {
    fontSize: 28,
    fontWeight: '700' as const,
  },
  h2: {
    fontSize: 22,
    fontWeight: '700' as const,
  },
  h3: {
    fontSize: 18,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
  },
  bodyBold: {
    fontSize: 15,
    fontWeight: '600' as const,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500' as const,
  },
  small: {
    fontSize: 11,
    fontWeight: '400' as const,
  },
  label: {
    fontSize: 13,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
  },
} as const;

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  }),
  subtle: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
} as const;
