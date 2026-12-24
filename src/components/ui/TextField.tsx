// TextField.tsx
import { TextInput, TextInputProps, View } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import { Text } from './Text';

export function TextField({ label, error, style, ...rest }: TextInputProps & { label: string; error?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="label" color={c.secondary}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        style={[{ backgroundColor: c.input, color: c.text, borderColor: error ? c.negative : c.border, borderWidth: 1, borderRadius: radius.md, minHeight: 48, paddingHorizontal: space.md, fontSize: 16 }, style]}
        {...rest}
      />
      {error ? <Text variant="caption" color={c.negative}>{error}</Text> : null}
    </View>
  );
}
