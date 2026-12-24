import { useEffect } from 'react';
import { View } from 'react-native';
import { ActionButton } from '@/components/ui/ActionButton';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { space, useTheme } from '@/theme';
import { useAuth } from './AuthContext';

/** Shown instead of the app, so no screen or sheet is left underneath. */
export function LockScreen() {
  const { fingerprint, logout } = useAuth();
  const { c } = useTheme();
  const { unlock } = fingerprint;

  // Ask straight away; the button is for trying again after cancelling.
  useEffect(() => { unlock(); }, [unlock]);

  return (
    <Screen title="NetMate">
      <View style={{ gap: space.lg, paddingTop: space.xl }}>
        <Text color={c.secondary}>The app is locked.</Text>
        <ActionButton title="Unlock with fingerprint" icon="fingerprint" onPress={unlock} />
        <Button title="Sign in with password instead" variant="ghost" onPress={logout} />
      </View>
    </Screen>
  );
}
