import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Icon, IconName } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthContext';
import { space, useTheme } from '@/theme';

export function MoreSheet({ onClose }: { onClose: () => void }) {
  const { user, logout } = useAuth();
  const { c } = useTheme();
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

  if (confirming) {
    return (
      <Sheet visible onClose={onClose} title="Log out of NetMate?">
        <Text color={c.secondary}>You can sign back in anytime with your account.</Text>
        <Button title="Log out" variant="danger" onPress={logout} />
        <Button title="Cancel" variant="secondary" onPress={onClose} />
      </Sheet>
    );
  }

  return (
    <Sheet visible onClose={onClose} title={user?.name ?? 'More'}>
      <Text variant="caption" color={c.muted} style={{ marginTop: -space.sm }}>{user?.email}</Text>
      <View>
        {row('Debts', 'handshake', () => { onClose(); router.push('/debts'); })}
        {row('Goals & Budgets', 'track_changes')}
        {row('Profile', 'person')}
        <View style={{ borderTopWidth: 1, borderColor: c.border, marginTop: space.xs }}>
          {row('Log out', 'logout', () => setConfirming(true), c.negative)}
        </View>
      </View>
    </Sheet>
  );
}
