// Text.tsx
import { Text as RNText, TextProps } from 'react-native';
import { useTheme } from '@/theme';

const styles = {
  title: { fontSize: 26, fontFamily: 'Geist_700Bold' },
  heading: { fontSize: 17, fontFamily: 'Geist_600SemiBold' },
  body: { fontSize: 15, fontFamily: 'Geist_400Regular' },
  label: { fontSize: 13, fontFamily: 'Geist_500Medium' },
  caption: { fontSize: 12, fontFamily: 'Geist_400Regular' },
} as const;

export function Text({ variant = 'body', color, style, ...rest }: TextProps & { variant?: keyof typeof styles; color?: string }) {
  const { c } = useTheme();
  return <RNText style={[styles[variant], { color: color ?? c.text }, style]} {...rest} />;
}
