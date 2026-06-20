import { StyleSheet, Platform } from 'react-native';

export const COLORS = {
  primary: '#0ea5e9',
  primaryLight: '#e0f2fe',
  primaryDark: '#0284c7',
  secondary: '#6366f1',
  secondaryLight: '#ede9fe',
  accent: '#8b5cf6',
  success: '#22c55e',
  successLight: '#dcfce7',
  warning: '#f59e0b',
  warningLight: '#fef3c7',
  error: '#ef4444',
  errorLight: '#fee2e2',

  // Light mode
  background: '#f8fafc',
  surface: '#ffffff',
  surfaceAlt: '#f1f5f9',
  border: '#e2e8f0',
  borderLight: '#f1f5f9',
  text: '#0f172a',
  textSecondary: '#64748b',
  textTertiary: '#94a3b8',
  placeholder: '#94a3b8',

  // Dark mode
  backgroundDark: '#0f172a',
  surfaceDark: '#1e293b',
  surfaceAltDark: '#0f172a',
  borderDark: '#334155',
  borderLightDark: '#1e293b',
  textDark: '#f8fafc',
  textSecondaryDark: '#94a3b8',
  textTertiaryDark: '#64748b',
};

export const FONTS = {
  regular: Platform.OS === 'ios' ? 'System' : 'Roboto',
  medium: Platform.OS === 'ios' ? 'System' : 'Roboto',
  bold: Platform.OS === 'ios' ? 'System' : 'Roboto',
};

export const RADIUS = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 6,
  },
};

export function makeStyles(isDark: boolean) {
  const c = {
    bg: isDark ? COLORS.backgroundDark : COLORS.background,
    surface: isDark ? COLORS.surfaceDark : COLORS.surface,
    surfaceAlt: isDark ? COLORS.surfaceAltDark : COLORS.surfaceAlt,
    border: isDark ? COLORS.borderDark : COLORS.border,
    borderLight: isDark ? COLORS.borderLightDark : COLORS.borderLight,
    text: isDark ? COLORS.textDark : COLORS.text,
    textSecondary: isDark ? COLORS.textSecondaryDark : COLORS.textSecondary,
    textTertiary: isDark ? COLORS.textTertiaryDark : COLORS.textTertiary,
  };

  return StyleSheet.create({
    // Layout
    screen: { flex: 1, backgroundColor: c.bg },
    container: { flex: 1, paddingHorizontal: SPACING.lg },
    centerContent: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    row: { flexDirection: 'row', alignItems: 'center' },

    // Cards
    card: {
      backgroundColor: c.surface,
      borderRadius: RADIUS.xl,
      padding: SPACING.lg,
      borderWidth: 1,
      borderColor: c.border,
      ...SHADOWS.sm,
    },

    // Typography
    h1: { fontSize: 28, fontWeight: '700', color: c.text, letterSpacing: -0.5 },
    h2: { fontSize: 22, fontWeight: '700', color: c.text, letterSpacing: -0.3 },
    h3: { fontSize: 18, fontWeight: '600', color: c.text },
    h4: { fontSize: 15, fontWeight: '600', color: c.text },
    body: { fontSize: 15, color: c.text, lineHeight: 22 },
    bodySmall: { fontSize: 13, color: c.textSecondary, lineHeight: 19 },
    caption: { fontSize: 11, color: c.textTertiary, letterSpacing: 0.5 },
    label: { fontSize: 12, fontWeight: '600', color: c.textSecondary, textTransform: 'uppercase', letterSpacing: 0.8 },

    // Input
    inputContainer: {
      backgroundColor: c.surface,
      borderRadius: RADIUS.lg,
      borderWidth: 1.5,
      borderColor: c.border,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: SPACING.md,
      gap: SPACING.sm,
    },
    input: { flex: 1, fontSize: 15, color: c.text, paddingVertical: SPACING.md },

    // Buttons
    btnPrimary: {
      backgroundColor: COLORS.primary,
      borderRadius: RADIUS.lg,
      paddingVertical: 14,
      paddingHorizontal: SPACING.xl,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: SPACING.sm,
    },
    btnPrimaryText: { color: '#fff', fontSize: 15, fontWeight: '600' },

    btnSecondary: {
      backgroundColor: c.surfaceAlt,
      borderRadius: RADIUS.lg,
      paddingVertical: 14,
      paddingHorizontal: SPACING.xl,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: SPACING.sm,
      borderWidth: 1,
      borderColor: c.border,
    },
    btnSecondaryText: { color: c.text, fontSize: 15, fontWeight: '600' },

    btnGhost: {
      borderRadius: RADIUS.md,
      paddingVertical: SPACING.sm,
      paddingHorizontal: SPACING.md,
      alignItems: 'center',
      flexDirection: 'row',
      gap: SPACING.xs,
    },
    btnGhostText: { color: COLORS.primary, fontSize: 14, fontWeight: '600' },

    // Badge / chip
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: SPACING.sm,
      paddingVertical: 4,
      borderRadius: RADIUS.full,
      borderWidth: 1,
    },
    chipText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },

    // Divider
    divider: { height: 1, backgroundColor: c.border },

    // Separator
    separator: { height: SPACING.md },
  });
}
