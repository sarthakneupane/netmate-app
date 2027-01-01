import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ProgressCard } from '@/components/ui/ProgressCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Text } from '@/components/ui/Text';
import { AreaChart } from '@/features/dashboard/charts';
import { money, prettyDate } from '@/lib/format';
import type { Analytics } from '@/lib/types';
import { radius, space, useTheme } from '@/theme';
import { Bar, bars, ratePoints, recent } from './sections';

function Card({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ backgroundColor: c.card, borderColor: c.border, borderWidth: 1, borderRadius: radius.lg, padding: space.lg, gap: space.md }}>
      <View>
        <Text variant="heading">{title}</Text>
        {note ? <Text variant="caption" color={c.secondary}>{note}</Text> : null}
      </View>
      {children}
    </View>
  );
}

/** One measure across names: one colour, the length says how much. */
function BarList({ rows, color, share = true }: { rows: Bar[]; color: string; share?: boolean }) {
  const { c } = useTheme();
  if (!rows.length) return <Text color={c.muted}>Nothing recorded in this period.</Text>;
  return (
    <View style={{ gap: space.md }}>
      {rows.map((row) => (
        <View key={row.name} style={{ gap: space.xs }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.sm }}>
            <Text variant="caption" numberOfLines={1} style={{ flex: 1 }}>{row.name}</Text>
            <Text variant="mono" color={c.secondary}>{money(row.amount)}{share ? ` · ${row.percent}%` : ''}</Text>
          </View>
          <View style={{ height: 8, borderRadius: radius.full, backgroundColor: c.track }}>
            <View style={{ width: `${row.width}%`, height: '100%', borderRadius: radius.full, backgroundColor: color }} />
          </View>
        </View>
      ))}
    </View>
  );
}

/** Spending on each day of the month; a column shows its figure when tapped. */
function Days({ labels, values, color }: { labels: number[]; values: number[]; color: string }) {
  const { c } = useTheme();
  const [picked, setPicked] = useState<number | null>(null);
  const largest = Math.max(0, ...values);
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="caption" color={picked === null ? c.muted : c.text}>
        {picked === null ? 'Tap a day to see its total' : `Day ${labels[picked]}: ${money(values[picked])}`}
      </Text>
      <View style={{ flexDirection: 'row', height: 90, gap: 2 }}>
        {values.map((value, i) => (
          <Pressable key={labels[i]} accessibilityRole="button" accessibilityLabel={`Day ${labels[i]}, ${money(value)}`} onPress={() => setPicked(picked === i ? null : i)} style={{ flex: 1, justifyContent: 'flex-end' }}>
            <View style={{ height: value > 0 ? Math.max(3, (value / largest) * 90) : 1, borderTopLeftRadius: 3, borderTopRightRadius: 3, backgroundColor: value > 0 ? color : c.border, opacity: picked === null || picked === i ? 1 : 0.35 }} />
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {[1, 8, 16, 24, 31].map((day) => <Text key={day} variant="mono" color={c.secondary}>{day}</Text>)}
      </View>
    </View>
  );
}

const STATUS = { ok: 'success', warning: 'warning', over: 'danger' } as const;

/** Everything the website's analytics page shows beyond the overview. */
export function Extras({ data }: { data: Analytics }) {
  const { c } = useTheme();
  const { insights, loans } = data;
  const solid = c.tones.info.solid;
  const rate = ratePoints(data.trend.labels, data.trend.savingsRate);
  const accounts = [...data.paymentMethodDistribution].sort((a, b) => b.y - a.y);
  const spent = data.weekday.data.some((v) => v > 0);
  const loan = loans.overall.summary;
  const parties = loans.parties
    .map((p) => ({ name: p.name, y: p.summary.outstandingLent + p.summary.outstandingBorrowed + p.summary.badDebt }))
    .filter((p) => p.y > 0);

  const tile = (label: string, value: string, note?: string) => (
    <View key={label} style={{ flexGrow: 1, flexBasis: '45%', padding: space.md, gap: space.xs, borderRadius: radius.md, borderWidth: 1, borderColor: c.border, backgroundColor: c.card }}>
      <Text variant="caption" color={c.secondary}>{label}</Text>
      <Text variant="heading" adjustsFontSizeToFit numberOfLines={1}>{value}</Text>
      {note ? <Text variant="caption" color={c.muted} numberOfLines={1}>{note}</Text> : null}
    </View>
  );
  const grid = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: space.sm };

  return (
    <>
      <SectionHeader title="Insights" />
      <View style={grid}>
        {tile('Transactions', String(insights.transactionCount))}
        {tile('Avg expense', money(insights.avgExpenseTransaction))}
        {tile('No-spend days', String(insights.noSpendDays), `of ${data.range.days}`)}
        {tile('Invested', money(insights.investmentTotal))}
        {insights.highestDay ? tile('Highest spending day', money(insights.highestDay.amount), insights.highestDay.date) : null}
        {insights.lowestDay ? tile('Lowest spending day', money(insights.lowestDay.amount), insights.lowestDay.date) : null}
        {insights.largestIncome ? tile('Largest income', money(insights.largestIncome.amount), insights.largestIncome.description) : null}
      </View>

      {insights.largestExpenses.length ? (
        <Card title="Largest Expenses">
          {insights.largestExpenses.map((x, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <View style={{ flex: 1 }}>
                <Text variant="label" numberOfLines={1}>{x.description}</Text>
                <Text variant="caption" color={c.secondary}>{x.topic} · {x.date}</Text>
              </View>
              <Text variant="mono" color={c.negative}>{money(x.amount)}</Text>
            </View>
          ))}
        </Card>
      ) : null}

      {insights.categoryMovers.length ? (
        <Card title="Biggest Category Movers" note="Spending compared with the previous period">
          {insights.categoryMovers.map((x) => (
            <View key={x.name} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <View style={{ flex: 1 }}>
                <Text variant="label" numberOfLines={1}>{x.name}</Text>
                <Text variant="caption" color={c.secondary}>{money(x.previous)} → {money(x.current)}</Text>
              </View>
              <Text variant="mono" color={x.change > 0 ? c.negative : x.change < 0 ? c.positive : c.muted}>
                {x.change > 0 ? '▲' : x.change < 0 ? '▼' : '•'} {money(Math.abs(x.change))}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}

      <SectionHeader title="Patterns" />
      {spent ? (
        <>
          <Card title="Spending by Day of Week">
            <BarList share={false} color={solid} rows={bars(data.weekday.labels.map((name, i) => ({ name, y: data.weekday.data[i] })))} />
          </Card>
          <Card title="Spending by Day of Month">
            <Days labels={data.dayOfMonth.labels} values={data.dayOfMonth.data} color={solid} />
          </Card>
        </>
      ) : null}
      <Card title="Income by Category">
        <BarList color={c.positive} rows={bars(data.incomeByCategory, 6)} />
      </Card>
      {data.cashFlow.length ? (
        <Card title="Where Your Income Went">
          <BarList color={solid} rows={bars(data.cashFlow)} />
        </Card>
      ) : null}
      {insights.paymentMethodUsage.length ? (
        <Card title="Spending by Payment Method">
          <BarList color={solid} rows={bars(insights.paymentMethodUsage, 6)} />
        </Card>
      ) : null}
      {rate.values.length ? (
        <Card title="Savings Rate Trend" note="Periods with income">
          <AreaChart height={88} format={(v) => `${v}%`} labels={rate.labels} series={[{ name: 'Saved', values: rate.values, color: solid }]} />
        </Card>
      ) : null}
      {accounts.length ? (
        <Card title="Account Balances" note="Right now">
          <BarList color={solid} rows={bars(accounts)} />
        </Card>
      ) : null}

      {data.budgets.length ? (
        <>
          <SectionHeader title="Budgets" action="View all" onPress={() => router.push('/goals')} />
          {data.budgets.map((b) => {
            const tone = c.tones[STATUS[b.status]];
            return (
              <ProgressCard key={b.id} title={b.category} subtitle={b.window} percent={b.percent} solid={tone.solid} fg={tone.fg}
                left={`${money(b.spent)} of ${money(b.limit)}`} right={b.remaining < 0 ? `${money(-b.remaining)} over` : `${money(b.remaining)} left`}
                onPress={() => router.push('/goals')} />
            );
          })}
        </>
      ) : null}

      {data.savingsGoals.length ? (
        <>
          <SectionHeader title="Savings Goals" action="View all" onPress={() => router.push('/goals')} />
          {data.savingsGoals.map((g) => (
            <ProgressCard key={g.id} title={g.name} subtitle={`By ${prettyDate(g.deadline)}`} percent={g.percent} solid={c.tones.success.solid} fg={c.tones.success.fg}
              left={`${money(g.saved)} of ${money(g.target)}`} right={g.remaining > 0 ? `${money(g.remaining)} to go` : 'Reached'}
              onPress={() => router.push('/goals')} />
          ))}
        </>
      ) : null}

      {loans.overall.loans.length ? (
        <>
          <SectionHeader title="Loans" action="View Debts" onPress={() => router.push('/debts')} />
          <View style={grid}>
            {tile('Lent', money(loan.lent), `${money(loan.repaidLent)} repaid`)}
            {tile('Borrowed', money(loan.borrowed), `${money(loan.repaidBorrowed)} repaid`)}
            {tile('Repaid', `${loan.percentRepaid}%`, 'of all loans')}
            {tile('Overdue', money(loan.overdueAmount), `${loan.overdueCount} loan${loan.overdueCount === 1 ? '' : 's'}`)}
          </View>
          {recent(loans.overall.timeline) ? (
            <Card title="Payments Over Time">
              <AreaChart height={88} labels={loans.labels} series={[{ name: 'Received', values: loans.overall.timeline.received, color: c.positive }, { name: 'Paid', values: loans.overall.timeline.paid, color: c.negative }]} />
            </Card>
          ) : null}
          {parties.length ? (
            <Card title="By Party" note="Amount outstanding">
              <BarList color={solid} rows={bars(parties, 5)} />
            </Card>
          ) : null}
        </>
      ) : null}
    </>
  );
}
