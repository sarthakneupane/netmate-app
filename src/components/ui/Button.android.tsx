import { Button as ComposeButton, CircularProgressIndicator, Text, TextButton } from '@expo/ui/jetpack-compose';
import { fillMaxWidth, height, size } from '@expo/ui/jetpack-compose/modifiers';
import { useTheme } from '@/theme';
import type { ButtonProps } from './Button.types';
import { UiHost } from './UiHost';

export function Button({ title, onPress, variant = 'primary', loading, disabled }: ButtonProps) {
  const { c } = useTheme();
  const bg = { primary: c.text, secondary: c.elevated, danger: c.negative, ghost: undefined }[variant];
  const fg = variant === 'primary' || variant === 'danger' ? c.background : c.text;
  const Component = variant === 'ghost' ? TextButton : ComposeButton;
  return (
    <UiHost>
      <Component
        onClick={onPress}
        enabled={!disabled && !loading}
        colors={{ containerColor: bg, contentColor: fg, disabledContainerColor: c.elevated, disabledContentColor: c.muted }}
        modifiers={[fillMaxWidth(), height(48)]}>
        {loading ? <CircularProgressIndicator color={c.muted} modifiers={[size(20, 20)]} /> : <Text style={{ fontSize: 16, fontWeight: '600' }}>{title}</Text>}
      </Component>
    </UiHost>
  );
}
