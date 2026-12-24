import { Button as UiButton } from '@expo/ui';
import { ActivityIndicator } from 'react-native';
import { radius, useTheme } from '@/theme';
import type { ButtonProps } from './Button.types';
import { Text } from './Text';
import { UiHost } from './UiHost';

/** Web version. Android uses Button.android.tsx for exact Material colours. */
export function Button({ title, onPress, variant = 'primary', loading, disabled }: ButtonProps) {
  const { c } = useTheme();
  const bg = { primary: c.text, secondary: c.elevated, danger: c.negative, ghost: 'transparent' }[variant];
  const fg = variant === 'primary' || variant === 'danger' ? c.background : c.text;
  return (
    <UiHost>
      <UiButton onPress={onPress} disabled={disabled || loading} style={{ width: '100%', height: 48, backgroundColor: bg, borderRadius: radius.md }}>
        {loading ? <ActivityIndicator color={fg} /> : <Text variant="heading" color={fg}>{title}</Text>}
      </UiButton>
    </UiHost>
  );
}
