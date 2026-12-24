import { View } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import { Text } from './Text';

/** A small figure in a hero area. Wraps rather than truncates when the number is wide. */
export function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, justifyContent: 'space-between', gap: space.xs, padding: space.md, borderRadius: radius.lg, backgroundColor: c.sheet }}>
      <Text variant="caption" color={c.secondary}>{label}</Text>
      <Text variant="label" color={color} style={{ fontSize: 13 }}>{value}</Text>
    </View>
  );
}
