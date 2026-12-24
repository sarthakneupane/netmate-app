import { useColorScheme } from 'react-native';
import { useSchemePreference } from './preference';

const light = {
  background: '#ffffff', card: '#ffffff', sheet: '#f6f6f8', elevated: '#efeff2', track: '#e5e5ea',
  input: '#ffffff', border: '#e5e7eb',
  text: '#141416', secondary: '#5f6673', muted: '#6b7280',
  accent: '#5141dc', positive: '#15803d', negative: '#b91c1c', info: '#1d4ed8', warning: '#b45309',
  dock: '#141416', dockActive: '#2c2c31',
  tones: {
    warning: { bg: '#fef3c7', fg: '#78350f', solid: '#d97706' },
    info: { bg: '#dbeafe', fg: '#1e3a8a', solid: '#2563eb' },
    purple: { bg: '#ede9fe', fg: '#4c1d95', solid: '#7c3aed' },
    success: { bg: '#dcfce7', fg: '#14532d', solid: '#16a34a' },
    danger: { bg: '#fee2e2', fg: '#7f1d1d', solid: '#dc2626' },
    neutral: { bg: '#efeff2', fg: '#5f6673', solid: '#9ca3af' },
  },
};
const dark: typeof light = {
  background: '#141313', card: '#201f1f', sheet: '#1a1919', elevated: '#2b2a2a', track: '#353434',
  input: '#1c1b1b', border: '#383739',
  text: '#e5e2e1', secondary: '#c8c6ca', muted: '#919095',
  accent: '#c5c0ff', positive: '#4ade80', negative: '#ffb4ab', info: '#93c5fd', warning: '#fbbf24',
  dock: '#0c0c0e', dockActive: '#2c2c31',
  tones: {
    warning: { bg: '#3f2f0b', fg: '#fde68a', solid: '#f59e0b' },
    info: { bg: '#172a4d', fg: '#bfdbfe', solid: '#3b82f6' },
    purple: { bg: '#2e2257', fg: '#ddd6fe', solid: '#8b5cf6' },
    success: { bg: '#123320', fg: '#bbf7d0', solid: '#22c55e' },
    danger: { bg: '#4c1613', fg: '#ffdad6', solid: '#ef4444' },
    neutral: { bg: '#2b2a2a', fg: '#c8c6ca', solid: '#77767b' },
  },
};

export type Tone = keyof typeof light.tones;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, page: 20, xl: 24 } as const;
export const radius = { sm: 8, md: 14, lg: 16, xl: 28, full: 999 } as const;

export function useTheme() {
  const system = useColorScheme();
  const isDark = (useSchemePreference() ?? system) === 'dark';
  return { c: isDark ? dark : light, dark: isDark };
}
