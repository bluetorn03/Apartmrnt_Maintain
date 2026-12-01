import { useColorScheme } from 'react-native';

export type ThemeTokens = {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceAlt: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderStrong: string;
  primary: string;
  primaryContainer: string;
  onPrimary: string;
  success: string;
  successContainer: string;
  warning: string;
  warningContainer: string;
  error: string;
  errorContainer: string;
  accent: string;
  skeleton: string;
  shadowColor: string;
};

export const palette = {
  primary: '#0E7490',
  primaryBright: '#22B8E6',
  success: '#15803D',
  successBright: '#4ADE80',
  warning: '#B45309',
  warningBright: '#FBBF24',
  error: '#B91C1C',
  errorBright: '#F87171',
  info: '#1D4ED8',
};

const light: ThemeTokens = {
  isDark: false,
  background: '#F6F8FA',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2F6',
  surfaceElevated: '#FFFFFF',
  textPrimary: '#0B1220',
  textSecondary: '#334155',
  textMuted: '#64748B',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  primary: palette.primary,
  primaryContainer: '#D7F1F8',
  onPrimary: '#FFFFFF',
  success: palette.success,
  successContainer: '#DCF5E3',
  warning: palette.warning,
  warningContainer: '#FDF0D8',
  error: palette.error,
  errorContainer: '#FDE3E3',
  accent: palette.info,
  skeleton: '#E2E8F0',
  shadowColor: '#0B1220',
};

const dark: ThemeTokens = {
  isDark: true,
  background: '#0B1220',
  surface: '#151D2E',
  surfaceAlt: '#1D2739',
  surfaceElevated: '#1D2739',
  textPrimary: '#F8FAFC',
  textSecondary: '#B7C2D0',
  textMuted: '#7C8CA5',
  border: '#26324A',
  borderStrong: '#3A4A69',
  primary: palette.primaryBright,
  primaryContainer: '#123B4F',
  onPrimary: '#04121A',
  success: palette.successBright,
  successContainer: '#12351E',
  warning: palette.warningBright,
  warningContainer: '#3E2B0A',
  error: palette.errorBright,
  errorContainer: '#3E1212',
  accent: '#93C5FD',
  skeleton: '#26324A',
  shadowColor: '#000000',
};

export const lightTheme = light;
export const darkTheme = dark;

export function getTheme(isDark: boolean): ThemeTokens {
  return isDark ? dark : light;
}

export function useAppTheme(): ThemeTokens {
  const scheme = useColorScheme();
  return getTheme(scheme === 'dark');
}

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 36,
};

export const type = {
  heading: { fontSize: 24, lineHeight: 30, fontWeight: '700' as const },
  title: { fontSize: 18, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 23, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 23, fontWeight: '600' as const },
  caption: { fontSize: 12, lineHeight: 17, fontWeight: '500' as const },
};
