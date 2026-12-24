import { ComponentProps, useState } from 'react';
import { Pressable } from 'react-native';
import { useTheme } from '@/theme';
import { Icon } from './Icon';
import { TextField } from './TextField';

/** A password box with a button to show what was typed. */
export function PasswordField(props: ComponentProps<typeof TextField>) {
  const { c } = useTheme();
  const [shown, setShown] = useState(false);
  return (
    <TextField
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      secureTextEntry={!shown}
      trailing={
        <Pressable accessibilityRole="button" accessibilityLabel={shown ? 'Hide password' : 'Show password'} onPress={() => setShown(!shown)} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={shown ? 'visibility_off' : 'visibility'} color={c.secondary} size={20} />
        </Pressable>
      }
    />
  );
}
