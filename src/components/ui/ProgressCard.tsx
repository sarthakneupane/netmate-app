import { Pressable, View } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import { Text } from './Text';

type Props = {
  title: string; subtitle: string; percent: number;
  /** Colour of the bar and the percentage. */
  solid: string; fg: string;
  left: string; right: string; rightColor?: string; onPress: () => void;
};

/** A limit or a goal with how far along it is. */
export function ProgressCard({ title, subtitle, percent, solid, fg, left, right, rightColor, onPress }: Props) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ gap: space.sm, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, opacity: pressed ? 0.7 : 1 })}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.sm }}>
        <View style={{ flex: 1 }}>
          <Text variant="heading">{title}</Text>
          <Text variant="caption" color={c.secondary}>{subtitle}</Text>
        </View>
        <Text variant="label" color={fg}>{percent}%</Text>
      </View>
      <View style={{ height: 8, borderRadius: radius.full, backgroundColor: c.track, overflow: 'hidden' }}>
        <View style={{ width: `${Math.min(100, Math.max(0, percent))}%`, height: '100%', borderRadius: radius.full, backgroundColor: solid }} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.sm }}>
        <Text variant="caption">{left}</Text>
        <Text variant="caption" color={rightColor ?? c.secondary}>{right}</Text>
      </View>
    </Pressable>
  );
}
