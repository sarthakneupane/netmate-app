import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon, IconName } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { Toggle } from '@/components/ui/Toggle';
import { useAuth } from '@/features/auth/AuthContext';
import type { Preferences } from '@/features/assistant/types';
import { api } from '@/lib/api';
import { space, useTheme } from '@/theme';
import { setScheme } from '@/theme/preference';

export function MoreSheet({ onClose }: { onClose: () => void }) {
  const { user, logout, fingerprint } = useAuth();
  const { c, dark } = useTheme();
  const [confirming, setConfirming] = useState(false);
  const [assistant, setAssistant] = useState(false);
  useEffect(() => {
    api<Preferences>('/ai/preferences').then((p) => setAssistant(p.allowed)).catch(() => {});
  }, []);

  const row = (label: string, icon: NonNullable<IconName>, onPress: () => void, color = c.text) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48, opacity: pressed ? 0.6 : 1 })}>
      <Icon name={icon} color={color} />
      <Text variant="label" color={color} style={{ flex: 1 }}>{label}</Text>
      <Icon name="chevron_right" color={c.muted} size={18} />
    </Pressable>
  );

  const toggle = (label: string, icon: NonNullable<IconName>, value: boolean, onChange: (on: boolean) => void) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48 }}>
      <Icon name={icon} color={c.text} />
      <Text variant="label" style={{ flex: 1 }}>{label}</Text>
      <Toggle label={label} value={value} onChange={onChange} />
    </View>
  );

  if (confirming) {
    return <ConfirmDialog visible title="Log out of NetMate?" message={fingerprint.enabled ? 'You can sign back in with your fingerprint.' : 'You can sign back in anytime with your account.'} confirmLabel="Log out" onConfirm={logout} onCancel={onClose} />;
  }

  return (
    <Sheet visible onClose={onClose} title={user?.name ?? 'More'}>
      <Text variant="caption" color={c.muted} style={{ marginTop: -space.sm }}>{user?.email}</Text>
      <View>
        {row('Activity', 'receipt_long', () => { onClose(); router.navigate('/transactions'); })}
        {assistant ? row('Assistant', 'chat', () => { onClose(); router.navigate('/assistant'); }) : null}
        {row('Stocks', 'candlestick_chart', () => { onClose(); router.navigate('/stocks'); })}
        {row('Debts', 'handshake', () => { onClose(); router.navigate('/debts'); })}
        {row('Goals & Budgets', 'track_changes', () => { onClose(); router.navigate('/goals'); })}
        {row('Profile', 'person', () => { onClose(); router.navigate('/profile'); })}
        {toggle('Dark mode', 'dark_mode', dark, (on) => setScheme(on ? 'dark' : 'light'))}
        {fingerprint.available || fingerprint.enabled ? toggle('Fingerprint login', 'fingerprint', fingerprint.enabled, fingerprint.enable) : null}
        <View style={{ borderTopWidth: 1, borderColor: c.border, marginTop: space.xs }}>
          {row('Log out', 'logout', () => setConfirming(true), c.negative)}
        </View>
      </View>
    </Sheet>
  );
}
