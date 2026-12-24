import { TextInput, TextInputProps, TextInputRef, useNativeState } from '@expo/ui';
import { useEffect, useRef } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import { Text } from './Text';
import { UiHost } from './UiHost';

type Props = Pick<TextInputProps, 'keyboardType' | 'autoCapitalize' | 'autoComplete' | 'secureTextEntry' | 'multiline' | 'maxLength' | 'placeholder'> & {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  onSubmitEditing?: () => void;
  error?: string;
};

export function TextField({ label, value, onChangeText, onSubmitEditing, error, ...rest }: Props) {
  const { c } = useTheme();
  const state = useNativeState(value);
  const input = useRef<TextInputRef>(null);

  // Typing already updates the native value; this only pushes changes made by code, such as loading a record.
  useEffect(() => {
    if (state.get() !== value) state.set(value);
  }, [value, state]);

  return (
    <View style={{ gap: space.xs }}>
      <Text variant="label" color={c.secondary}>{label}</Text>
      <Pressable
        accessible={false}
        onPress={() => input.current?.focus()}
        style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: space.md, backgroundColor: c.input, borderColor: error ? c.negative : c.border, borderWidth: 1, borderRadius: radius.md }}>
        <UiHost>
          <TextInput
            ref={input}
            value={state}
            onChangeText={onChangeText}
            onSubmitEditing={onSubmitEditing ? () => onSubmitEditing() : undefined}
            accessibilityLabel={label}
            placeholderTextColor={c.muted}
            cursorColor={c.accent}
            textStyle={{ color: c.text, fontSize: 16 }}
            // The box around this draws the border; the web input would add a second one.
            style={Platform.OS === 'web' ? { width: '100%', borderWidth: 0, padding: 0, backgroundColor: 'transparent' } : { width: '100%' }}
            {...rest}
          />
        </UiHost>
      </Pressable>
      {error ? <Text variant="caption" color={c.negative}>{error}</Text> : null}
    </View>
  );
}
