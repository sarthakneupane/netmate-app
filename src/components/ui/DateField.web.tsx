// DateField.web.tsx
import { createElement } from 'react';
import { View } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import type { DateFieldProps } from './DateField';
import { Text } from './Text';

export function DateField({ label, value, onChange, error }: DateFieldProps) {
  const { c, dark } = useTheme();
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="label" color={c.secondary}>{label}</Text>
      {createElement('input', {
        type: 'date', value, 'aria-label': label,
        onChange: (e: { target: { value: string } }) => onChange(e.target.value),
        style: { height: 48, padding: `0 ${space.md}px`, borderRadius: radius.md, border: `1px solid ${error ? c.negative : c.border}`, background: c.input, color: c.text, fontSize: 16, colorScheme: dark ? 'dark' : 'light' },
      })}
      {error ? <Text variant="caption" color={c.negative}>{error}</Text> : null}
    </View>
  );
}
