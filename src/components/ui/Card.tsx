// Card.tsx
import { View, ViewProps } from 'react-native';
import { radius, space, useTheme } from '@/theme';

export function Card({ style, ...rest }: ViewProps) {
  const { c } = useTheme();
  return <View style={[{ backgroundColor: c.card, borderColor: c.border, borderWidth: 1, borderRadius: radius.md, padding: space.lg, gap: space.sm }, style]} {...rest} />;
}
