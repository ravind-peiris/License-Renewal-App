// src/utils/theme.ts
// App-wide design tokens and theme configuration

import { MD3DarkTheme, MD3LightTheme, MD3Theme } from 'react-native-paper';

// ── Brand palette ──────────────────────────────────────────────────────────────
const brand = {
  primary: '#00C6AE',       // Teal — main CTA
  primaryDark: '#00967F',
  accent: '#FF9500',        // Orange — urgency / warnings
  danger: '#FF3B30',        // Red — expired / errors
  success: '#34C759',       // Green — all good
  warn: '#FFCC00',          // Yellow — approaching soon
};

// ── Light theme ───────────────────────────────────────────────────────────────
export const lightTheme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: brand.primary,
    secondary: brand.accent,
    background: '#F2F4F7',
    surface: '#FFFFFF',
    surfaceVariant: '#EEF1F5',
    onBackground: '#0F1923',
    onSurface: '#0F1923',
    onSurfaceVariant: '#5A6478',
    error: brand.danger,
    outline: '#CBD2DF',
  },
};

// ── Dark theme ────────────────────────────────────────────────────────────────
export const darkTheme: MD3Theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: brand.primary,
    secondary: brand.accent,
    background: '#0F1923',
    surface: '#1C2535',
    surfaceVariant: '#243044',
    onBackground: '#E8EDF5',
    onSurface: '#E8EDF5',
    onSurfaceVariant: '#8B97AD',
    error: brand.danger,
    outline: '#2E3B4E',
  },
};

// Re-export brand colors for use in custom styles
export { brand };
