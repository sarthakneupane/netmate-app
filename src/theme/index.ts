import { useColorScheme } from 'react-native';

const light = {
  background: '#ffffff', card: '#ffffff', elevated: '#f4f4f5', input: '#ffffff', border: '#e4e4e7',
  text: '#09090b', secondary: '#52525b', muted: '#71717a',
  positive: '#15803d', negative: '#b91c1c', info: '#1d4ed8', warning: '#b45309',
};
const dark: typeof light = {
  background: '#0a0a0a', card: '#191919', elevated: '#202020', input: '#171717', border: '#303030',
  text: '#fafafa', secondary: '#a1a1aa', muted: '#71717a',
  positive: '#4ade80', negative: '#f87171', info: '#60a5fa', warning: '#fbbf24',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { sm: 8, md: 12, lg: 20, full: 999 } as const;

export function useTheme() {
  const isDark = useColorScheme() === 'dark';
  return { c: isDark ? dark : light, dark: isDark };
}
