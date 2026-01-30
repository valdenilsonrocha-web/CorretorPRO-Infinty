/**
 * Design System 2026 - Token Colors & Styles
 * Colors: Primary #0A60FF, Success #22C55E, Error #DE350B, Warning #FFAB00
 * Typography: Inter (400/600/700), Spacing: 8px scale, Border Radius: 8px
 */

export const colors = {
  primary: '#0A60FF',
  primaryLight: '#E7F0FF',
  primaryDark: '#0349C8',
  
  success: '#22C55E',
  successLight: '#E8F5E9',
  successDark: '#16A34A',
  
  error: '#DE350B',
  errorLight: '#FEE2E2',
  errorDark: '#BA1A06',
  
  warning: '#FFAB00',
  warningLight: '#FEF3C7',
  warningDark: '#D97706',
  
  background: '#F4F5F7',
  surface: '#FFFFFF',
  
  textMain: '#172B4D',
  textSecondary: '#42526E',
  textTertiary: '#738496',
  
  border: '#DFE1E6',
  borderLight: '#EBECF0',
  
  divider: '#DFE1E6',
};

export const spacing = {
  xs: '8px',
  sm: '16px',
  md: '24px',
  lg: '32px',
  xl: '40px',
  xxl: '48px',
};

export const typography = {
  fontFamily: '"Inter", sans-serif',
  
  headline1: {
    fontSize: '32px',
    fontWeight: 700,
    lineHeight: '40px',
    letterSpacing: '-0.5px',
  },
  
  headline2: {
    fontSize: '28px',
    fontWeight: 700,
    lineHeight: '36px',
    letterSpacing: '-0.3px',
  },
  
  headline3: {
    fontSize: '24px',
    fontWeight: 700,
    lineHeight: '32px',
    letterSpacing: '0px',
  },
  
  subtitle1: {
    fontSize: '18px',
    fontWeight: 600,
    lineHeight: '24px',
    letterSpacing: '0px',
  },
  
  subtitle2: {
    fontSize: '16px',
    fontWeight: 600,
    lineHeight: '20px',
    letterSpacing: '0px',
  },
  
  body1: {
    fontSize: '14px',
    fontWeight: 400,
    lineHeight: '20px',
    letterSpacing: '0px',
  },
  
  body2: {
    fontSize: '13px',
    fontWeight: 400,
    lineHeight: '18px',
    letterSpacing: '0.2px',
  },
  
  caption: {
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '16px',
    letterSpacing: '0.3px',
  },
  
  button: {
    fontSize: '14px',
    fontWeight: 600,
    lineHeight: '20px',
    letterSpacing: '0px',
  },
};

export const shadows = {
  card: '0px 4px 12px rgba(23, 43, 77, 0.08)',
  cardHover: '0px 8px 24px rgba(23, 43, 77, 0.12)',
  elevation1: '0px 1px 3px rgba(23, 43, 77, 0.08)',
  elevation2: '0px 4px 12px rgba(23, 43, 77, 0.12)',
};

export const borderRadius = '8px';

export const transitions = {
  fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
  base: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
  slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
};

// Common style objects
export const styles = {
  container: {
    maxWidth: '100%',
    padding: spacing.md,
    background: colors.background,
    minHeight: '100vh',
    fontFamily: typography.fontFamily,
  },
  
  card: {
    background: colors.surface,
    borderRadius: borderRadius,
    padding: spacing.md,
    border: `1px solid ${colors.border}`,
    boxShadow: shadows.card,
    transition: `all ${transitions.base}`,
  },
  
  cardHover: {
    background: colors.surface,
    borderRadius: borderRadius,
    padding: spacing.md,
    border: `1px solid ${colors.border}`,
    boxShadow: shadows.cardHover,
    transition: `all ${transitions.base}`,
    cursor: 'pointer',
  },
  
  button: {
    padding: '12px 24px',
    borderRadius: borderRadius,
    border: 'none',
    fontFamily: typography.fontFamily,
    fontSize: typography.button.fontSize,
    fontWeight: typography.button.fontWeight,
    cursor: 'pointer',
    transition: `all ${transitions.base}`,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  
  buttonPrimary: {
    background: colors.primary,
    color: colors.surface,
    padding: '12px 24px',
    borderRadius: borderRadius,
    border: 'none',
    fontFamily: typography.fontFamily,
    fontSize: typography.button.fontSize,
    fontWeight: typography.button.fontWeight,
    cursor: 'pointer',
    transition: `all ${transitions.base}`,
    boxShadow: shadows.card,
    '&:hover': {
      background: colors.primaryDark,
      boxShadow: shadows.cardHover,
    },
  },
  
  buttonSecondary: {
    background: colors.background,
    color: colors.primary,
    border: `2px solid ${colors.primary}`,
    padding: '10px 22px',
    borderRadius: borderRadius,
    fontFamily: typography.fontFamily,
    fontSize: typography.button.fontSize,
    fontWeight: typography.button.fontWeight,
    cursor: 'pointer',
    transition: `all ${transitions.base}`,
  },
  
  input: {
    padding: '12px 14px',
    borderRadius: borderRadius,
    border: `1px solid ${colors.border}`,
    fontFamily: typography.fontFamily,
    fontSize: typography.body1.fontSize,
    transition: `all ${transitions.base}`,
    width: '100%',
    boxSizing: 'border-box',
    '&:focus': {
      outline: 'none',
      borderColor: colors.primary,
      boxShadow: `0 0 0 3px ${colors.primaryLight}`,
    },
  },
};

export default {
  colors,
  spacing,
  typography,
  shadows,
  borderRadius,
  transitions,
  styles,
};
