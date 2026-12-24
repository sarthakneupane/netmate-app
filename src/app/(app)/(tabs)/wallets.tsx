import { View } from 'react-native';
import { ActionButton } from '@/components/ui/ActionButton';
import { ExportHeader } from '@/components/ui/ExportHeader';
import { Icon, IconName } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { SheetScreen } from '@/components/ui/SheetScreen';
import { EmptyState, ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useEntrySheets } from '@/features/transactions/EntrySheets';
import { api } from '@/lib/api';
import { money } from '@/lib/format';
import type { Wallet, Wallets as WalletData } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { radius, space, Tone, useTheme } from '@/theme';

const loadWallets = () => api<WalletData>('/payment-methods');

const LOOK: Record<Wallet['type'], { icon: NonNullable<IconName>; tone: Tone }> = {
  bank: { icon: 'account_balance', tone: 'info' },
  wallet: { icon: 'smartphone', tone: 'purple' },
  cash: { icon: 'payments', tone: 'warning' },
};

/** "Bank · ••3261": bank numbers show only their last four digits. */
function caption(m: Wallet) {
  const details = m.details?.trim();
  if (!details) return m.type === 'cash' ? 'Cash in hand' : m.type === 'bank' ? 'Bank' : 'Wallet';
  if (m.type === 'cash') return details;
  return m.type === 'bank' ? `Bank · ${/^\d{5,}$/.test(details) ? `••${details.slice(-4)}` : details}` : `Wallet · ${details}`;
}

export default function Wallets() {
  const { c } = useTheme();
  const sheets = useEntrySheets();
  const { data, error, loading, refreshing, refresh } = useApi(loadWallets);

  if (!data) {
    return <Screen title="Payment Methods">{loading ? <Loading /> : <ErrorState message={error?.message ?? ''} onRetry={refresh} />}</Screen>;
  }
  const sum = (type?: Wallet['type']) => data.methods.reduce((total, m) => total + (!type || m.type === type ? m.balance : 0), 0);

  return (
    <SheetScreen
      refreshing={refreshing}
      onRefresh={refresh}
      hero={
        <>
          <ExportHeader title="Payment Methods" subtitle="Accounts, wallets and balances" path="/payment-methods/export" file="payment_methods" />
          {error ? <Text color={c.negative}>{error.message}</Text> : null}
          <View style={{ gap: space.md }}>
            <View style={{ gap: space.xs }}>
              <Text variant="caption" color={c.secondary}>Total Balance</Text>
              <Text variant="display" adjustsFontSizeToFit numberOfLines={1}>{money(sum())}</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: space.sm }}>
              {([['Bank', 'bank'], ['Cash', 'cash'], ['Wallets', 'wallet']] as const).map(([label, type]) => (
                <View key={type} style={{ flex: 1, gap: space.xs, paddingHorizontal: space.sm, paddingVertical: space.md, borderRadius: radius.lg, backgroundColor: c.sheet }}>
                  <Text variant="caption" color={c.secondary}>{label}</Text>
                  {/* Wraps rather than truncates when a balance is too wide for a third of the screen. */}
                  <Text variant="label" style={{ fontSize: 13 }}>{money(sum(type))}</Text>
                </View>
              ))}
            </View>
          </View>
          <ActionButton title="Add Payment Method" icon="add_circle" onPress={sheets.addMethod} />
        </>
      }>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text variant="subheading">Linked Accounts</Text>
        <Text variant="caption" color={c.secondary}>{data.methods.length} active</Text>
      </View>
      <View style={{ gap: space.sm }}>
        {data.methods.length === 0 ? <EmptyState title="No payment methods yet" hint="Add your first one above." /> : null}
        {data.methods.map((m) => {
          const look = LOOK[m.type];
          const tone = c.tones[look.tone];
          return (
            <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md, borderWidth: 1, borderRadius: radius.lg, borderColor: c.border, backgroundColor: c.card }}>
              <View style={{ width: 40, height: 40, borderRadius: radius.full, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={look.icon} color={tone.fg} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="heading" numberOfLines={1}>{m.name}</Text>
                <Text variant="caption" color={c.secondary} numberOfLines={1}>{caption(m)}</Text>
              </View>
              <Text variant="heading">{money(m.balance)}</Text>
            </View>
          );
        })}
      </View>
    </SheetScreen>
  );
}
