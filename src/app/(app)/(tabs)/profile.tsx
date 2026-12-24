import { router, useFocusEffect } from 'expo-router';
import { Children, ReactNode, useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon } from '@/components/ui/Icon';
import { ScreenTitle } from '@/components/ui/ScreenTitle';
import { Sheet } from '@/components/ui/Sheet';
import { SheetScreen } from '@/components/ui/SheetScreen';
import { Text } from '@/components/ui/Text';
import { Toggle } from '@/components/ui/Toggle';
import { useSheet } from '@/components/ui/useSheet';
import { useAuth } from '@/features/auth/AuthContext';
import { NameForm } from '@/features/profile/NameForm';
import { PasswordForm } from '@/features/profile/PasswordForm';
import { SettingRow } from '@/features/profile/SettingRow';
import { api } from '@/lib/api';
import { initials, money } from '@/lib/format';
import { accountStorage } from '@/lib/storage';
import type { Method, Options } from '@/lib/types';
import { radius, space, useTheme } from '@/theme';

function Group({ title, children }: { title: string; children: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ gap: space.sm }}>
      <Text variant="heading">{title}</Text>
      <View style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.card }}>
        {Children.toArray(children).map((child, i) => (
          <View key={i} style={{ borderTopWidth: i ? 1 : 0, borderColor: c.border }}>{child}</View>
        ))}
      </View>
    </View>
  );
}

export default function Profile() {
  const { c } = useTheme();
  const { user, logout, fingerprint } = useAuth();
  const sheet = useSheet<'name' | 'password' | 'account'>();
  const [methods, setMethods] = useState<Method[]>([]);
  const [preferred, setPreferred] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);

  useFocusEffect(useCallback(() => {
    api<Options>('/options').then((o) => setMethods(o.paymentMethods)).catch(() => {});
    accountStorage.get().then(setPreferred);
  }, []));

  const account = methods.find((m) => String(m.id) === preferred) ?? methods[0];
  const choose = (m: Method) => {
    setPreferred(String(m.id));
    accountStorage.set(String(m.id));
    sheet.hide();
  };

  const TITLES = { name: 'Edit Profile', password: 'Change Password', account: 'Default Account' };

  return (
    <>
      <SheetScreen
        hero={
          <>
            <ScreenTitle title="Profile" subtitle="Account & app preferences" icon="edit" label="Edit profile" onPress={() => sheet.show('name')} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
              <View style={{ width: 64, height: 64, borderRadius: radius.full, backgroundColor: c.text, alignItems: 'center', justifyContent: 'center' }}>
                <Text variant="subheading" color={c.background}>{initials(user?.name ?? '')}</Text>
              </View>
              <View style={{ flex: 1, gap: space.xs, alignItems: 'flex-start' }}>
                <Text variant="subheading">{user?.name}</Text>
                <Text variant="caption" color={c.secondary} numberOfLines={1}>{user?.email}</Text>
                <Text variant="caption" color={c.secondary} style={{ backgroundColor: c.sheet, paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.full, overflow: 'hidden' }}>NPR (Rs.) · Personal</Text>
              </View>
            </View>
          </>
        }>
        <Group title="Preferences">
          <SettingRow icon="currency_rupee" tone="info" title="Primary Currency" note="Nepalese Rupee (Rs.)" />
          <SettingRow icon="account_balance" tone="success" title="Default Account" note={account ? `${account.name} · preselected for new entries` : 'Add a payment method first'} onPress={methods.length ? () => sheet.show('account') : undefined} />
          <SettingRow icon="notifications_active" tone="warning" title="Budget Alerts" note="Always on: at 80% of a limit, and before you go over" />
        </Group>
        <Group title="Security & Data">
          <SettingRow icon="lock" tone="purple" title="App Lock"
            note={fingerprint.available || fingerprint.enabled ? 'Fingerprint or phone PIN on launch' : 'Set up a fingerprint on your phone to use this'}
            control={<Toggle label="App lock" value={fingerprint.enabled} onChange={fingerprint.enable} disabled={!fingerprint.available && !fingerprint.enabled} />} />
          <SettingRow icon="key" tone="info" title="Change Password" note="Update your account password" onPress={() => sheet.show('password')} />
          <SettingRow icon="receipt_long" tone="neutral" title="Transaction Ledger" note="Review all recorded entries" onPress={() => router.navigate('/transactions')} />
        </Group>
        <Pressable accessibilityRole="button" onPress={() => setLeaving(true)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, minHeight: 48, borderRadius: radius.md, backgroundColor: c.tones.danger.bg }}>
          <Icon name="logout" color={c.tones.danger.fg} size={20} />
          <Text variant="label" color={c.tones.danger.fg}>Log Out</Text>
        </Pressable>
      </SheetScreen>

      <Sheet visible={sheet.open} onClose={sheet.hide} closable title={sheet.data ? TITLES[sheet.data] : ''}>
        {!sheet.run ? null
          : sheet.data === 'name' ? <NameForm key={sheet.run} onDone={sheet.hide} />
          : sheet.data === 'password' ? <PasswordForm key={sheet.run} onDone={sheet.hide} />
          : methods.map((m) => <Button key={m.id} title={`${m.name} (${money(m.balance)})`} variant={account?.id === m.id ? 'primary' : 'secondary'} onPress={() => choose(m)} />)}
      </Sheet>
      <ConfirmDialog visible={leaving} title="Log out of NetMate?" message={fingerprint.enabled ? 'You can sign back in with your fingerprint.' : 'You can sign back in anytime with your account.'} confirmLabel="Log out" onConfirm={() => { setLeaving(false); logout(); }} onCancel={() => setLeaving(false)} />
    </>
  );
}
