import { Pressable, View } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import { Icon, IconName } from './Icon';
import { Text } from './Text';

type Props = { title: string; subtitle: string; icon: NonNullable<IconName>; label: string; active?: boolean; onPress: () => void };

/** Screen title with one round button. */
export function ScreenTitle({ title, subtitle, icon, label, active, onPress }: Props) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <View style={{ flex: 1 }}>
        <Text variant="title">{title}</Text>
        <Text variant="caption" color={c.secondary}>{subtitle}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ width: 40, height: 40, borderRadius: radius.full, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} color={active ? c.accent : c.text} size={20} />
      </Pressable>
    </View>
  );
}
