// Text.tsx
import { Text as RNText, TextProps } from 'react-native';
import { useTheme } from '@/theme';

const styles = {
  display: { fontSize: 32, lineHeight: 40, letterSpacing: -0.5, fontFamily: 'Alata_400Regular' },
  title: { fontSize: 24, lineHeight: 30, letterSpacing: -0.25, fontFamily: 'Alata_400Regular' },
  subheading: { fontSize: 18, lineHeight: 24, fontFamily: 'InstrumentSans_600SemiBold' },
  heading: { fontSize: 16, lineHeight: 22, fontFamily: 'InstrumentSans_600SemiBold' },
  body: { fontSize: 15, lineHeight: 20, fontFamily: 'InstrumentSans_400Regular' },
  label: { fontSize: 14, lineHeight: 18, fontFamily: 'InstrumentSans_600SemiBold' },
  caption: { fontSize: 12, lineHeight: 16, fontFamily: 'InstrumentSans_400Regular' },
  mono: { fontSize: 12, lineHeight: 16, fontFamily: 'RedHatMono_500Medium' },
} as const;

export function Text({ variant = 'body', color, style, ...rest }: TextProps & { variant?: keyof typeof styles; color?: string }) {
  const { c } = useTheme();
  return <RNText style={[styles[variant], { color: color ?? c.text }, style]} {...rest} />;
}
