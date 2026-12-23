// (tabs)/index.tsx
import { router } from 'expo-router';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { BarChart, DonutChart, LineChart } from '@/features/dashboard/charts';
import { api } from '@/lib/api';
import { money, signedMoney } from '@/lib/format';
import type { Dashboard } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { space, useTheme } from '@/theme';

const loadDashboard = () => api<Dashboard>('/dashboard');

export default function Home() {
  const { c } = useTheme();
  const { data, error, loading, refreshing, refresh } = useApi(loadDashboard);

  if (!data) {
    return <Screen title="Dashboard">{loading ? <Loading /> : <ErrorState message={error?.message ?? ''} onRetry={refresh} />}</Screen>;
  }

  const stat = (label: string, value: number, change: number, goodWhenUp: boolean) => (
    <Card style={{ flex: 1 }}>
      <Text variant="label" color={c.secondary}>{label}</Text>
      <Text variant="heading" adjustsFontSizeToFit numberOfLines={1}>{money(value)}</Text>
      <Text variant="caption" color={change === 0 ? c.muted : change > 0 === goodWhenUp ? c.positive : c.negative}>
        {change >= 0 ? '+' : ''}{money(change)} vs last month
      </Text>
    </Card>
  );

  return (
    <Screen title="Dashboard" refreshing={refreshing} onRefresh={refresh}>
      {error ? <Text color={c.negative}>{error.message}</Text> : null}
      <Card>
        <Text variant="label" color={c.secondary}>Total net worth</Text>
        <Text variant="title">{money(data.netWorth)}</Text>
        <Text variant="caption" color={c.muted}>Balances plus money owed to you, less what you owe</Text>
      </Card>
      <View style={{ flexDirection: 'row', gap: space.md }}>
        {stat('Income', data.monthlyIncome, data.incomeChange, true)}
        {stat('Expenses', data.monthlyExpenses, data.expenseChange, false)}
      </View>
      <Button title="Transfer funds" variant="secondary" onPress={() => router.push('/transfer')} />
      <Card>
        <Text variant="heading">Income vs expense</Text>
        <LineChart labels={data.chart.categories} series={[{ values: data.chart.income, color: c.positive }, { values: data.chart.expense, color: c.negative }]} />
      </Card>
      <Card>
        <Text variant="heading">Spending by category</Text>
        {data.categoryChart.length ? <DonutChart items={data.categoryChart} /> : <EmptyState title="No spending this month" />}
      </Card>
      <Card>
        <Text variant="heading">Monthly savings</Text>
        <BarChart labels={data.savingsChart.months} values={data.savingsChart.data} />
      </Card>
      <Card>
        <Text variant="heading">Payment methods</Text>
        {data.paymentMethods.map((m) => (
          <View key={m.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md }}>
            <Text style={{ flex: 1 }} numberOfLines={1}>{m.name}</Text>
            <Text variant="heading">{money(m.balance)}</Text>
          </View>
        ))}
      </Card>
      <Card>
        <Text variant="heading">Recent transactions</Text>
        {data.transactions.length === 0 ? <EmptyState title="No transactions yet" /> : data.transactions.map((t) => (
          <View key={t.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md }}>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1}>{t.description}</Text>
              <Text variant="caption" color={c.muted}>{t.topic} · {t.paymentMethod} · {t.date}</Text>
            </View>
            <Text color={t.type === 'income' ? c.positive : c.negative}>{signedMoney(t.type, t.amount)}</Text>
          </View>
        ))}
        <Button title="View all" variant="ghost" onPress={() => router.navigate('/transactions')} />
      </Card>
    </Screen>
  );
}
