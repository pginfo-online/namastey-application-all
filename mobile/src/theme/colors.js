/**
 * Namastey Color System
 * Premium saffron & gold (light) + deep navy & charcoal (dark)
 */

const palette = {
  // Brand
  saffron: '#FF6B35',
  saffronLight: '#FF8C5A',
  saffronDark: '#E05520',
  gold: '#F4A223',
  goldLight: '#F7C05A',
  goldDark: '#D4881A',

  // Neutrals
  white: '#FFFFFF',
  black: '#000000',
  cream: '#FFF8F0',
  warmGray50: '#FAFAF9',
  warmGray100: '#F5F4F2',
  warmGray200: '#E8E6E1',
  warmGray300: '#D4D0CA',
  warmGray400: '#A8A29E',
  warmGray500: '#78716C',
  warmGray600: '#57534E',
  warmGray700: '#44403C',
  warmGray800: '#292524',
  warmGray900: '#1C1917',

  // Semantic
  success: '#22C55E',
  successLight: '#DCFCE7',
  error: '#EF4444',
  errorLight: '#FEE2E2',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  info: '#3B82F6',
  infoLight: '#DBEAFE',
};

export const lightColors = {
  // Backgrounds
  background: palette.cream,
  surface: palette.white,
  surfaceElevated: palette.warmGray50,
  card: palette.white,
  overlay: 'rgba(0,0,0,0.5)',

  // Brand
  primary: palette.saffron,
  primaryLight: palette.saffronLight,
  primaryDark: palette.saffronDark,
  secondary: palette.gold,
  secondaryLight: palette.goldLight,
  accent: '#8B5CF6',

  // Text
  textPrimary: palette.warmGray900,
  textSecondary: palette.warmGray600,
  textTertiary: palette.warmGray400,
  textInverse: palette.white,
  textOnPrimary: palette.white,

  // Borders
  border: palette.warmGray200,
  borderLight: palette.warmGray100,
  divider: palette.warmGray100,

  // Status
  success: palette.success,
  successBg: palette.successLight,
  error: palette.error,
  errorBg: palette.errorLight,
  warning: palette.warning,
  warningBg: palette.warningLight,
  info: palette.info,
  infoBg: palette.infoLight,

  // Booking status
  statusPending: '#F59E0B',
  statusPendingBg: '#FEF3C7',
  statusConfirmed: '#22C55E',
  statusConfirmedBg: '#DCFCE7',
  statusCancelled: '#EF4444',
  statusCancelledBg: '#FEE2E2',
  statusCompleted: '#6366F1',
  statusCompletedBg: '#EEF2FF',
  statusInProgress: '#3B82F6',
  statusInProgressBg: '#DBEAFE',

  // Gradients (as arrays for LinearGradient)
  gradientPrimary: ['#FF6B35', '#F4A223'],
  gradientSurface: ['#FFFFFF', '#FFF8F0'],
  gradientCard: ['rgba(255,255,255,0.95)', 'rgba(255,248,240,0.90)'],
  gradientHero: ['#FF6B35', '#E05520', '#8B1A00'],

  // Tab bar
  tabActive: palette.saffron,
  tabInactive: palette.warmGray400,
  tabBackground: palette.white,

  // Input
  inputBackground: palette.warmGray50,
  inputBorder: palette.warmGray200,
  inputFocusBorder: palette.saffron,
  placeholder: palette.warmGray400,
};

export const darkColors = {
  // Backgrounds — Obsidian Black (matching reference UI)
  background: '#000000',
  surface: '#121216',
  surfaceElevated: '#1C1C22',
  card: '#121216',
  overlay: 'rgba(0,0,0,0.8)',

  // Brand
  primary: '#60A5FA',
  primaryLight: '#93C5FD',
  primaryDark: '#2563EB',
  secondary: '#F4A223',
  secondaryLight: '#F7C05A',
  accent: '#818CF8',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#8E8E98',
  textTertiary: '#5C5C66',
  textInverse: '#000000',
  textOnPrimary: '#FFFFFF',

  // Borders
  border: 'rgba(255,255,255,0.10)',
  borderLight: 'rgba(255,255,255,0.06)',
  divider: 'rgba(255,255,255,0.08)',

  // Status
  success: palette.success,
  successBg: '#14532D',
  error: palette.error,
  errorBg: '#7F1D1D',
  warning: palette.warning,
  warningBg: '#78350F',
  info: palette.info,
  infoBg: '#1E3A5F',

  // Booking status
  statusPending: '#FBBF24',
  statusPendingBg: '#451A03',
  statusConfirmed: '#4ADE80',
  statusConfirmedBg: '#052E16',
  statusCancelled: '#F87171',
  statusCancelledBg: '#450A0A',
  statusCompleted: '#818CF8',
  statusCompletedBg: '#1E1B4B',
  statusInProgress: '#60A5FA',
  statusInProgressBg: '#0C1A2E',

  // Gradients
  gradientPrimary: ['#2563EB', '#4F46E5'],
  gradientSurface: ['#16161C', '#0A0A0D'],
  gradientCard: ['#16161B', '#101014'],
  gradientHero: ['#1E293B', '#0F172A', '#000000'],

  // Tab bar
  tabActive: '#FFFFFF',
  tabInactive: '#6E6E78',
  tabBackground: '#141418',

  // Input
  inputBackground: '#18181E',
  inputBorder: 'rgba(255,255,255,0.12)',
  inputFocusBorder: '#60A5FA',
  placeholder: '#6E6E78',
};
