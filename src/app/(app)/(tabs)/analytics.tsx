import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { DateField } from '@/components/ui/DateField';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Sheet } from '@/components/ui/Sheet';
import { SheetScreen } from '@/components/ui/SheetScreen';
import { ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { Period, periodRange } from '@/features/analytics/period';
import { Slice, SpendingRing } from '@/features/analytics/SpendingRing';
import { categoryStyle, distinctTones } from '@/features/categories';
import { AreaChart } from '@/features/dashboard/charts';
import { api } from '@/lib/api';
import { money, prettyDate, shortDate } from '@/lib/format';
import type { Analytics } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { radius, space, Tone, useTheme } from '@/theme';

type Selection = { period: Period } | { period: 'custom'; start: string; end: string } | { period: 'all' };

const PERIODS: [Period, string][] = [['week', 'Week'], ['month', 'Month'], ['year', 'Year']];

const queryFor = (s: Selection) => {
  if (s.period === 'all') return 'all_time=1';
  const { start, end } = s.period === 'custom' ? s : periodRange(s.period);
  return `start_date=${start}&end_date=${end}`;
};

const captionFor = (s: Selection) => {
  if (s.period === 'week') return 'Spent this week';
  if (s.period === 'month') return `Spent this ${new Date().toLocaleString('en', { month: 'short' })}`;
  if (s.period === 'year') return `Spent in ${new Date().getFullYear()}`;
  return s.period === 'all' ? 'Spent all time' : 'Spent in range';
};

export default function AnalyticsScreen() {
  const { c } = useTheme();
  const [selection, setSelection] = useState<Selection>({ period: 'month' });
  const [picking, setPicking] = useState(false);
  const [draft, setDraft] = useState({ start: '', end: '' });
  // The selection travels with its numbers, so captions never describe the previous period.
  const { data: result, error, loading, refreshing, refresh } = useApi(
    useCallback(async () => ({ selection, data: await api<Analytics>(`/analytics?${queryFor(selection)}`) }), [selection]),
  );

  const header = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <View style={{ flex: 1 }}>
        <Text variant="title">Analytics</Text>
        <Text variant="caption" color={c.secondary}>Trends, spending & net worth</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Select date range" onPress={() => setPicking(true)} style={{ width: 40, height: 40, borderRadius: radius.full, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="calendar_month" color={result?.selection.period === 'custom' || result?.selection.period === 'all' ? c.accent : c.text} />
      </Pressable>
    </View>
  );

  const picker = picking ? (
    <Sheet visible onClose={() => setPicking(false)} title="Date range">
      <DateField label="From" value={draft.start} onChange={(start) => setDraft({ ...draft, start })} />
      <DateField label="To" value={draft.end} onChange={(end) => setDraft({ ...draft, end })} />
      {draft.start > draft.end && draft.end ? <Text variant="caption" color={c.negative}>The start date is after the end date.</Text> : null}
      <Button title="Apply" disabled={!draft.start || !draft.end || draft.start > draft.end} onPress={() => { setSelection({ period: 'custom', ...draft }); setPicking(false); }} />
      <Button title="All time" variant="secondary" onPress={() => { setSelection({ period: 'all' }); setPicking(false); }} />
    </Sheet>
  ) : null;

  if (!result) {
    return <Screen title="Analytics">{loading ? <Loading /> : <ErrorState message={error?.message ?? ''} onRetry={refresh} />}</Screen>;
  }

  const { data } = result;
  const stale = result.selection !== selection;
  const spentTotal = data.expenseByCategory.reduce((sum, x) => sum + x.y, 0);
  const share = (y: number) => (spentTotal ? Math.round((y / spentTotal) * 100) : 0);
  const top = data.expenseByCategory.slice(0, 4);
  const rest = data.expenseByCategory.slice(4).reduce((sum, x) => sum + x.y, 0);
  const tones = distinctTones(top.map((x) => x.name));
  const slices: Slice[] = [
    ...top.map((x, i) => ({ name: x.name, amount: x.y, percent: share(x.y), tone: tones[i] })),
    ...(rest > 0 ? [{ name: 'Other', amount: rest, percent: share(rest), tone: 'neutral' as Tone }] : []),
  ];
  const rangeLabel = data.range.start.slice(0, 4) === data.range.end.slice(0, 4)
    ? `${shortDate(data.range.start)} – ${shortDate(data.range.end)}`
    : `${prettyDate(data.range.start)} – ${prettyDate(data.range.end)}`;
  const saved = data.summary.netSavings;
  const card = { backgroundColor: c.card, borderColor: c.border, borderWidth: 1, borderRadius: radius.lg, padding: space.lg, gap: space.md };
  const line = { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, gap: space.sm };

  const change = (value: number | null, goodWhenUp: boolean) =>
    value === null ? (
      <Text variant="caption" color={c.muted}>No earlier data</Text>
    ) : (
      <Text variant="caption" color={value === 0 ? c.muted : value > 0 === goodWhenUp ? c.positive : c.negative}>
        {value > 0 ? '▲' : value < 0 ? '▼' : '•'} {Math.abs(value)}% vs prev
      </Text>
    );

  const metric = (label: string, value: string, color: string, note: React.ReactNode) => (
    <View style={[card, { flexGrow: 1, flexBasis: '45%', padding: space.md, gap: space.xs }]}>
      <Text variant="caption" color={c.secondary}>{label}</Text>
      <Text variant="heading" color={color} adjustsFontSizeToFit numberOfLines={1}>{value}</Text>
      {note}
    </View>
  );

  const legend = (label: string, color: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <Text variant="caption" color={color}>{label}</Text>
    </View>
  );

  const title = (heading: string, note: string) => (
    <View style={{ flex: 1 }}>
      <Text variant="heading">{heading}</Text>
      <Text variant="caption" color={c.secondary}>{note}</Text>
    </View>
  );

  return (
    <SheetScreen
      refreshing={refreshing}
      onRefresh={refresh}
      hero={
        <>
          {header}
          {error ? <Text color={c.negative}>{error.message}</Text> : null}
          <View style={{ gap: space.lg, opacity: stale ? 0.45 : 1 }}>
            <SpendingRing slices={slices} caption={captionFor(result.selection)} total={data.summary.totalExpense} />
            <View accessibilityRole="tablist" style={{ flexDirection: 'row', justifyContent: 'center', gap: space.lg }}>
              {PERIODS.map(([key, label]) => {
                const on = selection.period === key;
                return (
                  <Pressable key={key} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setSelection({ period: key })} style={{ paddingHorizontal: space.md, minHeight: 36, justifyContent: 'center', borderRadius: radius.sm, backgroundColor: on ? c.elevated : 'transparent' }}>
                    <Text variant="label" color={on ? c.text : c.secondary}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          {picker}
        </>
      }>
      <SectionHeader title="Period Overview" note={rangeLabel} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {metric('Total Income', money(data.summary.totalIncome), c.positive, change(data.comparison.income, true))}
        {metric('Total Expense', money(data.summary.totalExpense), c.negative, change(data.comparison.expense, false))}
        {metric('Net Savings', money(saved), c.info, change(data.comparison.netSavings, true))}
        {metric('Savings Rate', `${data.summary.savingsRate}%`, c.text, <Text variant="caption" color={c.warning}>Avg {money(data.summary.avgDailyExpense)}/day</Text>)}
      </View>

      <View style={card}>
        <View style={line}>
          {title('Income vs Expense', rangeLabel)}
          {legend('Income', c.positive)}
          {legend('Expense', c.negative)}
        </View>
        {data.trend.labels.length ? (
          <AreaChart labels={data.trend.labels} series={[{ values: data.trend.income, color: c.positive }, { values: data.trend.expense, color: c.negative }]} />
        ) : <Text color={c.muted}>Nothing recorded in this period.</Text>}
      </View>

      {data.trend.labels.length ? (
        <View style={card}>
          <View style={line}>
            {title('Cumulative Net Savings', 'Income minus expenses & investments')}
            <View style={{ paddingHorizontal: space.sm, paddingVertical: space.xs, borderRadius: radius.full, backgroundColor: c.tones.info.bg }}>
              <Text variant="caption" color={c.tones.info.fg}>{saved >= 0 ? '+' : ''}{money(saved)}</Text>
            </View>
          </View>
          <AreaChart height={88} labels={data.trend.labels} series={[{ values: data.trend.cumulative, color: c.tones.info.solid }]} />
        </View>
      ) : null}

      {top.length ? (
        <>
          <SectionHeader title="Spending Categories" note={`Top ${top.length}`} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
            {top.map((x, i) => {
              const style = categoryStyle(x.name, 'expense');
              const tone = c.tones[tones[i]];
              return (
                <View key={x.name} style={[card, { flexGrow: 1, flexBasis: '45%', justifyContent: 'space-between' }]}>
                  <View style={line}>
                    <Text variant="heading" adjustsFontSizeToFit numberOfLines={1} style={{ flex: 1 }}>{money(x.y)}</Text>
                    <Text variant="caption" color={c.secondary}>{share(x.y)}%</Text>
                  </View>
                  <Text variant="caption" color={c.secondary} numberOfLines={1} style={{ marginTop: -space.sm }}>{x.name}</Text>
                  <View style={{ width: 36, height: 36, borderRadius: radius.full, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={style.icon} color={tone.fg} size={20} />
                  </View>
                </View>
              );
            })}
          </View>
        </>
      ) : null}

      <View style={card}>
        <View style={line}>
          {title('Net Worth', 'Current snapshot, all accounts')}
          <Text variant="subheading">{money(data.netWorth.total)}</Text>
        </View>
        <View style={{ gap: space.sm, paddingTop: space.sm, borderTopWidth: 1, borderColor: c.border }}>
          {([['Accounts', data.netWorth.accounts], ['Stocks (at cost)', data.netWorth.stocks], ['Net debt', data.netWorth.netDebt]] as const).map(([label, value]) => (
            <View key={label} style={line}>
              <Text color={c.secondary}>{label}</Text>
              <Text variant="label" color={value < 0 ? c.negative : c.text}>{money(value)}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[card, { gap: space.sm }]}>
        <SectionHeader title="Debt Overview" action="View Debts" onPress={() => router.push('/debts')} />
        {([['Receivable', data.debtSummary.receivable, 'success'], ['Payable', data.debtSummary.payable, 'danger'], ['Net Position', data.debtSummary.net, 'info']] as const).map(([label, value, key]) => (
          <View key={label} style={[line, { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.md, backgroundColor: c.tones[key].bg }]}>
            <Text variant="label" color={c.tones[key].fg}>{label}</Text>
            <Text variant="heading" color={c.tones[key].fg}>{money(value)}</Text>
          </View>
        ))}
      </View>

      {data.stockSummary.holdings.length ? (
        <View style={card}>
          <View style={line}>
            {title('Stock Portfolio', 'Net invested capital')}
            <Text variant="heading">{money(data.stockSummary.invested)}</Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingTop: space.sm, borderTopWidth: 1, borderColor: c.border }}>
            {data.stockSummary.holdings.map((h) => (
              <View key={h.stock_name} style={[line, { flexGrow: 1, flexBasis: '45%', paddingHorizontal: space.md, paddingVertical: space.xs, borderRadius: radius.sm, backgroundColor: c.sheet }]}>
                <Text variant="mono">{h.stock_name}</Text>
                <Text variant="caption" color={c.secondary}>{Number(h.quantity)} units</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {top.length ? (
        <View style={card}>
          <Text variant="heading">Top Spending Topics</Text>
          {top.map((x) => (
            <View key={x.name} style={{ gap: space.xs }}>
              <View style={line}>
                <Text variant="caption">{x.name}</Text>
                <Text variant="mono" color={c.secondary}>{money(x.y)}</Text>
              </View>
              <View style={{ height: 6, borderRadius: radius.full, backgroundColor: c.track }}>
                <View style={{ width: `${(x.y / top[0].y) * 100}%`, height: '100%', borderRadius: radius.full, backgroundColor: c.tones.danger.solid }} />
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </SheetScreen>
  );
}
