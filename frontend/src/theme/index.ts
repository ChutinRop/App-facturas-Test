import { StyleSheet } from 'react-native';

export const COLORS = {
  // Primary palette
  bgPrimary: '#0F172A',       // Deep navy
  bgSecondary: '#1E293B',     // Slate dark
  bgCard: '#1E293B',
  bgCardLight: '#334155',     // Lighter card

  // Accent colors
  accent: '#3B82F6',          // Electric blue
  accentLight: '#60A5FA',
  accentDark: '#2563EB',

  // Text
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',

  // Category colors
  categoryLuz: '#FBBF24',
  categoryAgua: '#22D3EE',
  categoryInternet: '#A78BFA',
  categoryCompras: '#34D399',
  categoryGas: '#FB923C',
  categoryTelefono: '#F472B6',
  categoryOtro: '#94A3B8',

  // States
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',

  // UI
  border: '#334155',
  divider: '#1E293B',
  overlay: 'rgba(0, 0, 0, 0.6)',
  white: '#FFFFFF',
  black: '#000000',
};

export const CATEGORY_COLORS: Record<string, string> = {
  Luz: COLORS.categoryLuz,
  Agua: COLORS.categoryAgua,
  Internet: COLORS.categoryInternet,
  Compras: COLORS.categoryCompras,
  Gas: COLORS.categoryGas,
  Teléfono: COLORS.categoryTelefono,
  Otro: COLORS.categoryOtro,
};

export const CATEGORY_ICONS: Record<string, string> = {
  Luz: '⚡',
  Agua: '💧',
  Internet: '🌐',
  Compras: '🛒',
  Gas: '🔥',
  Teléfono: '📱',
  Otro: '📄',
};

export const SHADOWS = StyleSheet.create({
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 6,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.37,
    shadowRadius: 7.49,
    elevation: 12,
  },
});

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const FONT_SIZES = {
  xs: 10,
  sm: 12,
  md: 14,
  body: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  xxxl: 36,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};
