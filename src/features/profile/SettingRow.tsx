import { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Icon, IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { radius, space, Tone, useTheme } from '@/theme';

type Props = { icon: NonNullable<IconName>; tone: Tone; title: string; note: string; onPress?: () => void; control?: ReactNode };

export function SettingRow({ icon, tone, title, note, onPress, control }: Props) {
  const { c } = useTheme();
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md }}>
      <View style={{ width: 36, height: 36, borderRadius: radius.full, backgroundColor: c.tones[tone].bg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} color={c.tones[tone].fg} size={18} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="heading">{title}</Text>
        <Text variant="caption" color={c.secondary}>{note}</Text>
      </View>
      {control ?? (onPress ? <Icon name="chevron_right" color={c.muted} size={18} /> : null)}
    </View>
  );
  return onPress
    ? <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>{body}</Pressable>
    : body;
}
