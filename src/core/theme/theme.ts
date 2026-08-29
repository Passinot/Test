export const lightColors = {
  primary: '#2E7D32',
  primaryDark: '#1B5E20',
  secondary: '#FF8F00',
  background: '#F5F7F5',
  surface: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#5F6368',
  border: '#E0E0E0',
  error: '#C62828',
  success: '#2E7D32',
  warning: '#F9A825',
  overlay: 'rgba(0,0,0,0.45)',
  chip: '#E8F5E9',
  chipActive: '#C8E6C9',
} as const;

export const darkColors = {
  primary: '#66BB6A',
  primaryDark: '#388E3C',
  secondary: '#FFB74D',
  background: '#121212',
  surface: '#1E1E1E',
  text: '#F5F5F5',
  textSecondary: '#B0B0B0',
  border: '#333333',
  error: '#EF5350',
  success: '#66BB6A',
  warning: '#FFCA28',
  overlay: 'rgba(0,0,0,0.7)',
  chip: '#2E3B2E',
  chipActive: '#3E5C3E',
} as const;

export type ThemeColors = Record<keyof typeof lightColors, string>;
export type ThemeMode = 'light' | 'dark';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
  h3: { fontSize: 18, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  label: { fontSize: 14, fontWeight: '600' as const, lineHeight: 18 },
} as const;

export type AppTheme = {
  mode: ThemeMode;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
};

export const createTheme = (mode: ThemeMode): AppTheme => ({
  mode,
  colors: mode === 'dark' ? darkColors : lightColors,
  spacing,
  radius,
  typography,
});
