// TextField.tsx
import { ReactNode } from 'react';
import { TextInput, TextInputProps, View } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import { Text } from './Text';

export function TextField({ label, error, style, trailing, ...rest }: TextInputProps & { label: string; error?: string; trailing?: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="label" color={c.secondary}>{label}</Text>
      <View>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={c.muted}
          style={[{ backgroundColor: c.input, color: c.text, borderColor: error ? c.negative : c.border, borderWidth: 1, borderRadius: radius.md, minHeight: 48, paddingHorizontal: space.md, paddingRight: trailing ? 48 : space.md, fontSize: 16 }, style]}
          {...rest}
        />
        {trailing ? <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, justifyContent: 'center' }}>{trailing}</View> : null}
      </View>
      {error ? <Text variant="caption" color={c.negative}>{error}</Text> : null}
    </View>
  );
}
