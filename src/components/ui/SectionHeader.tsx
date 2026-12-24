import { Pressable, View } from 'react-native';
import { space, useTheme } from '@/theme';
import { Text } from './Text';

export function SectionHeader({ title, note, action, onPress }: { title: string; note?: string; action?: string; onPress?: () => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm }}>
      <Text variant="subheading">{title}</Text>
      {action ? (
        <Pressable accessibilityRole="button" hitSlop={12} onPress={onPress}><Text variant="label" color={c.accent}>{action}</Text></Pressable>
      ) : note ? <Text variant="caption" color={c.secondary}>{note}</Text> : null}
    </View>
  );
}
