// Button.tsx
import { ActivityIndicator, Pressable } from 'react-native';
import { radius, useTheme } from '@/theme';
import { Text } from './Text';

type Props = { title: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; loading?: boolean; disabled?: boolean };

export function Button({ title, onPress, variant = 'primary', loading, disabled }: Props) {
  const { c } = useTheme();
  const bg = { primary: c.text, secondary: c.elevated, danger: c.negative, ghost: 'transparent' }[variant];
  const fg = variant === 'primary' || variant === 'danger' ? c.background : c.text;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => ({ backgroundColor: bg, minHeight: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', opacity: pressed || disabled ? 0.6 : 1 })}>
      {loading ? <ActivityIndicator color={fg} /> : <Text variant="heading" color={fg}>{title}</Text>}
    </Pressable>
  );
}
