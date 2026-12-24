import { Host, Switch } from '@expo/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon, IconName } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthContext';
import { space, useTheme } from '@/theme';
import { setScheme } from '@/theme/preference';

export function MoreSheet({ onClose }: { onClose: () => void }) {
  const { user, logout, fingerprint } = useAuth();
  const { c, dark } = useTheme();
  const [confirming, setConfirming] = useState(false);

  const row = (label: string, icon: NonNullable<IconName>, onPress?: () => void, color = c.text) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48, opacity: !onPress ? 0.45 : pressed ? 0.6 : 1 })}>
      <Icon name={icon} color={color} />
      <Text variant="label" color={color} style={{ flex: 1 }}>{label}</Text>
      {onPress ? <Icon name="chevron_right" color={c.muted} size={18} /> : <Text variant="caption" color={c.muted}>Coming soon</Text>}
    </Pressable>
  );

  const toggle = (label: string, icon: NonNullable<IconName>, value: boolean, onChange: (on: boolean) => void) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48 }}>
      <Icon name={icon} color={c.text} />
      <Text variant="label" style={{ flex: 1 }}>{label}</Text>
      <Host matchContents colorScheme={dark ? 'dark' : 'light'} seedColor={c.accent}>
        <Switch value={value} onValueChange={onChange} testID={label} />
      </Host>
    </View>
  );

  if (confirming) {
    return <ConfirmDialog visible title="Log out of NetMate?" message="You can sign back in anytime with your account." confirmLabel="Log out" onConfirm={logout} onCancel={onClose} />;
  }

  return (
    <Sheet visible onClose={onClose} title={user?.name ?? 'More'}>
      <Text variant="caption" color={c.muted} style={{ marginTop: -space.sm }}>{user?.email}</Text>
      <View>
        {row('Debts', 'handshake', () => { onClose(); router.push('/debts'); })}
        {row('Goals & Budgets', 'track_changes')}
        {row('Profile', 'person')}
        {toggle('Dark mode', 'dark_mode', dark, (on) => setScheme(on ? 'dark' : 'light'))}
        {fingerprint.available || fingerprint.enabled ? toggle('Fingerprint login', 'fingerprint', fingerprint.enabled, fingerprint.enable) : null}
        <View style={{ borderTopWidth: 1, borderColor: c.border, marginTop: space.xs }}>
          {row('Log out', 'logout', () => setConfirming(true), c.negative)}
        </View>
      </View>
    </Sheet>
  );
}
