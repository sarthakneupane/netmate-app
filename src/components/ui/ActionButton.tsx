import { ActivityIndicator, Pressable } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import { Icon, IconName } from './Icon';
import { Text } from './Text';

type Props = { title: string; icon: NonNullable<IconName>; onPress: () => void; loading?: boolean };

/** The dark button with a trailing icon from the designs. */
export function ActionButton({ title, icon, onPress, loading }: Props) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, minHeight: 48, borderRadius: radius.md, backgroundColor: c.text, opacity: pressed || loading ? 0.7 : 1 })}>
      {loading ? <ActivityIndicator color={c.background} /> : (
        <>
          <Text variant="label" color={c.background}>{title}</Text>
          <Icon name={icon} color={c.background} size={20} />
        </>
      )}
    </Pressable>
  );
}
