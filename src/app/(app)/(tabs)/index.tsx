import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Icon, IconName } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SheetScreen } from '@/components/ui/SheetScreen';
import { EmptyState, ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthContext';
import { categoryStyle } from '@/features/categories';
import { useEntrySheets } from '@/features/transactions/EntrySheets';
import { api } from '@/lib/api';
import { initials, money } from '@/lib/format';
import type { Dashboard } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { radius, space, useTheme } from '@/theme';

const loadDashboard = () => api<Dashboard>('/dashboard');

export default function Home() {
  const sheets = useEntrySheets();
  const { c } = useTheme();
  const { user } = useAuth();
  const { data, error, loading, refreshing, refresh } = useApi(loadDashboard);

  if (!data) {
    return <Screen title="Home">{loading ? <Loading /> : <ErrorState message={error?.message ?? ''} onRetry={refresh} />}</Screen>;
  }

  const income = data.monthlyIncome;
  const spent = data.monthlyExpenses;
  const saved = income - spent;
  const used = income > 0 ? Math.min(1, spent / income) : spent > 0 ? 1 : 0;
  const days = [...new Set(data.transactions.map((t) => t.date))];
  const card = { backgroundColor: c.card, borderColor: c.border, borderWidth: 1, borderRadius: radius.lg };

  const action = (label: string, icon: NonNullable<IconName>, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, minHeight: 48, borderRadius: radius.md, backgroundColor: c.text, opacity: pressed ? 0.7 : 1 })}>
      <Text variant="label" color={c.background}>{label}</Text>
      <Icon name={icon} color={c.background} size={20} />
    </Pressable>
  );

  return (
    <SheetScreen
      refreshing={refreshing}
      onRefresh={refresh}
      hero={
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <View style={{ width: 40, height: 40, borderRadius: radius.full, backgroundColor: c.text, alignItems: 'center', justifyContent: 'center' }}>
              <Text variant="label" color={c.background}>{initials(user?.name ?? '')}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="heading" numberOfLines={1}>{user?.name}</Text>
              <Text variant="caption" color={c.secondary}>NetMate Personal</Text>
            </View>
          </View>
          {error ? <Text color={c.negative}>{error.message}</Text> : null}
          <View style={{ gap: space.xs }}>
            <Text variant="caption" color={c.secondary}>Total net worth</Text>
            <Text variant="display" adjustsFontSizeToFit numberOfLines={1}>{money(data.netWorth)}</Text>
          </View>
          <View style={{ gap: space.sm }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text variant="label">Monthly Income</Text>
              <Text variant="heading">{money(income)}</Text>
            </View>
            <View accessibilityLabel={`Spent ${Math.round(used * 100)}% of monthly income`} style={{ height: 6, borderRadius: radius.full, backgroundColor: c.track, overflow: 'hidden' }}>
              <View style={{ width: `${used * 100}%`, height: '100%', borderRadius: radius.full, backgroundColor: saved < 0 ? c.negative : c.text }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text variant="caption" color={c.secondary}>Spent {money(spent)}</Text>
              <Text variant="caption" color={saved < 0 ? c.negative : c.positive}>{saved < 0 ? `Over by ${money(-saved)}` : `Saved +${money(saved)}`}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: space.md }}>
            {action('Add Entry', 'add_circle', sheets.addEntry)}
            {action('Transfer', 'swap_horiz', sheets.transfer)}
          </View>
        </>
      }>
      <SectionHeader title="Operations" action="View All" onPress={() => router.navigate('/transactions')} />
      {days.length === 0 ? <EmptyState title="No transactions this month" /> : null}
      {days.map((day) => (
        <View key={day} style={{ gap: space.sm }}>
          <Text variant="caption" color={c.secondary}>{day}</Text>
          {data.transactions.filter((t) => t.date === day).map((t) => {
            const style = categoryStyle(t.topic, t.type);
            const tone = c.tones[style.tone];
            const isIncome = t.type === 'income';
            return (
              <Pressable
                key={t.id}
                accessibilityRole="button"
                onPress={() => router.push(`/transaction/${t.id}`)}
                style={({ pressed }) => [card, { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md, opacity: pressed ? 0.7 : 1 }]}>
                <View style={{ width: 40, height: 40, borderRadius: radius.full, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={style.icon} color={tone.fg} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="heading" numberOfLines={1}>{t.description}</Text>
                  <Text variant="caption" color={c.secondary} numberOfLines={1}>{t.paymentMethod} · {t.topic}</Text>
                </View>
                <Text variant="heading" color={isIncome ? c.positive : c.text}>{isIncome ? '+ ' : '- '}{money(t.amount)}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
      <SectionHeader title="Payment Methods" action="Manage" onPress={() => router.navigate('/wallets')} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {data.paymentMethods.map((m) => (
          <View key={m.id} style={[card, { flexGrow: 1, flexBasis: '30%', padding: space.md, gap: space.xs, justifyContent: 'space-between' }]}>
            <Text variant="caption" color={c.secondary} numberOfLines={2}>{m.name}</Text>
            <Text variant="label" adjustsFontSizeToFit numberOfLines={1}>{money(m.balance)}</Text>
          </View>
        ))}
      </View>
    </SheetScreen>
  );
}
