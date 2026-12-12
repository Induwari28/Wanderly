export const lightColors = {
  background: '#F7F5EE',      // Warm Cream Paper
  surface: '#FFFFFF',         // Polaroid / Card Surface
  surfaceAlt: '#ECE9DE',      // Muted Linen Accent
  primary: '#29483B',         // Deep Forest Green
  primaryText: '#FFFFFF',
  secondary: '#6B8F71',       // Botanical Sage
  accent: '#C87D55',          // Terracotta Stamp Accent
  text: '#1E2A24',            // Charcoal Ink
  textMuted: '#5C6B63',       // Faded Ink
  border: '#DCD7C9',          // Parchment Border
  danger: '#B84A39',
  shadow: 'rgba(30, 42, 36, 0.08)',
};

export const darkColors = {
  background: '#141D19',      // Deep Night Forest
  surface: '#1D2923',         // Dark Card Surface
  surfaceAlt: '#26352E',      // Elevated Pine Surface
  primary: '#7FA989',         // Soft Sage Highlight
  primaryText: '#101814',
  secondary: '#4E7358',       // Muted Moss
  accent: '#D9946C',          // Warm Amber Stamp
  text: '#F2EFE6',            // Warm Parchment Ink
  textMuted: '#A3B0A8',       // Muted Sage Gray
  border: '#2F4037',          // Dark Pine Border
  danger: '#E06D5B',
  shadow: 'rgba(0, 0, 0, 0.35)',
};

export type ThemeColors = typeof lightColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
};