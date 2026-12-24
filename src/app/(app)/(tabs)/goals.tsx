import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon, IconName } from '@/components/ui/Icon';
import { ProgressCard } from '@/components/ui/ProgressCard';
import { Screen } from '@/components/ui/Screen';
import { ScreenTitle } from '@/components/ui/ScreenTitle';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Sheet } from '@/components/ui/Sheet';
import { SheetScreen } from '@/components/ui/SheetScreen';
import { Stat } from '@/components/ui/Stat';
import { EmptyState, ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useSheet } from '@/components/ui/useSheet';
import { BudgetForm } from '@/features/goals/BudgetForm';
import { SavingForm } from '@/features/goals/SavingForm';
import { api } from '@/lib/api';
import { money } from '@/lib/format';
import type { Budget, Goals, SavingGoal } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useSubmit } from '@/lib/useSubmit';
import { radius, space, useTheme } from '@/theme';

const load = () => api<Goals>('/goals');
const title = (text: string) => text[0].toUpperCase() + text.slice(1);

type Tab = 'budgets' | 'goals';

export default function GoalsBudgets() {
  const { c } = useTheme();
  const { data, error, loading, refreshing, refresh } = useApi(load);
  const action = useSubmit();
  const [tab, setTab] = useState<Tab>('budgets');
  const budget = useSheet<Budget | null>();
  const saving = useSheet<SavingGoal | null>();
  const [doomed, setDoomed] = useState<{ path: string; name: string } | null>(null);

  if (!data) {
    return <Screen title="Goals & Budgets">{loading ? <Loading /> : <ErrorState message={error?.message ?? ''} onRetry={refresh} />}</Screen>;
  }

  const { budgets, savingsGoals, summary } = data;

  const remove = () => {
    if (!doomed) return;
    const { path } = doomed;
    setDoomed(null);
    action.submit(() => api(path, { method: 'DELETE' }), 'Deleted');
  };

  const segment = (key: Tab, label: string, icon: NonNullable<IconName>) => {
    const on = tab === key;
    return (
      <Pressable accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setTab(key)}
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs, minHeight: 40, borderRadius: radius.sm, backgroundColor: on ? c.card : 'transparent' }}>
        <Icon name={icon} color={on ? c.text : c.secondary} size={18} />
        <Text variant="label" color={on ? c.text : c.secondary}>{label}</Text>
      </Pressable>
    );
  };

  const over = summary.overBudgetCount > 0 ? c.tones.danger : c.tones.success;

  return (
    <>
      <SheetScreen
        refreshing={refreshing}
        onRefresh={refresh}
        hero={
          <>
            <ScreenTitle title="Goals & Budgets" subtitle="Budgets and savings goals" icon="add"
              label={tab === 'budgets' ? 'Add budget' : 'Add savings goal'} onPress={() => (tab === 'budgets' ? budget.show(null) : saving.show(null))} />
            {error || action.message ? <Text color={c.negative}>{action.message || error?.message}</Text> : null}
            <View style={{ gap: space.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                <View style={{ flex: 1, gap: space.xs }}>
                  <Text variant="caption" color={c.secondary}>Total Budgeted</Text>
                  <Text variant="display" adjustsFontSizeToFit numberOfLines={1}>{money(summary.totalBudgeted)}</Text>
                </View>
                <Text variant="caption" color={over.fg} style={{ backgroundColor: over.bg, paddingHorizontal: space.md, paddingVertical: space.xs, borderRadius: radius.full, overflow: 'hidden' }}>
                  {summary.overBudgetCount} Over Budget
                </Text>
              </View>
              <View style={{ flexDirection: 'row', gap: space.md }}>
                <Stat label="Spent This Period" value={money(summary.totalSpent)} color={c.warning} />
                <Stat label="Saved (Goals)" value={money(summary.totalSaved)} color={c.positive} />
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: space.xs, padding: space.xs, borderRadius: radius.md, backgroundColor: c.sheet }}>
              {segment('budgets', 'Budgets', 'pie_chart')}
              {segment('goals', 'Savings Goals', 'savings')}
            </View>
          </>
        }>
        {tab === 'budgets' ? (
          <View style={{ gap: space.sm }}>
            <SectionHeader title="Active Limits" note={`${budgets.length} ${budgets.length === 1 ? 'category' : 'categories'}`} />
            {budgets.length === 0 ? <EmptyState title="No budgets yet" hint="Tap + to set a spending limit." /> : null}
            {budgets.map((b) => {
              const tone = c.tones[b.status === 'over' ? 'danger' : b.status === 'warning' ? 'warning' : 'success'];
              return (
                <ProgressCard key={b.id} title={b.category} subtitle={`${title(b.period)} · ${b.window}`} percent={b.percent}
                  solid={tone.solid} fg={tone.fg} left={`${money(b.spent)} / ${money(b.limit)}`}
                  right={b.remaining >= 0 ? `${money(b.remaining)} left` : `${money(-b.remaining)} over`} rightColor={tone.fg}
                  onPress={() => budget.show(b)} />
              );
            })}
          </View>
        ) : (
          <View style={{ gap: space.sm }}>
            <SectionHeader title="Savings Goals" note={`Target ${money(summary.totalTarget)}`} />
            {savingsGoals.length === 0 ? <EmptyState title="No savings goals yet" hint="Tap + to start one." /> : null}
            {savingsGoals.map((g) => {
              const tone = c.tones[g.status === 'cancelled' ? 'neutral' : 'success'];
              return (
                <ProgressCard key={g.id} title={g.name}
                  subtitle={`${g.status === 'active' ? 'Active Goal' : title(g.status)} · by ${g.deadline_label}`} percent={g.percent}
                  solid={tone.solid} fg={tone.fg} left={`${money(g.saved)} / ${money(g.target)}`}
                  right={g.status === 'completed' ? 'Reached' : `${money(g.remaining)} to go`}
                  onPress={() => saving.show(g)} />
              );
            })}
          </View>
        )}
      </SheetScreen>

      <Sheet visible={budget.open} onClose={budget.hide} closable title={budget.data ? 'Edit Budget' : 'Add Budget'} subtitle="A limit for one category">
        {budget.run ? (
          <BudgetForm key={budget.run} budget={budget.data} topics={data.topics} onDone={budget.hide}
            onDelete={(b) => { budget.hide(); setDoomed({ path: `/goals/budgets/${b.id}`, name: `${b.category} budget` }); }} />
        ) : null}
      </Sheet>
      <Sheet visible={saving.open} onClose={saving.hide} closable title={saving.data?.name ?? 'Add Savings Goal'}>
        {saving.run ? (
          <SavingForm key={saving.run} goal={saving.data} onDone={saving.hide}
            onDelete={(g) => { saving.hide(); setDoomed({ path: `/goals/savings/${g.id}`, name: g.name }); }} />
        ) : null}
      </Sheet>
      <ConfirmDialog visible={!!doomed} title={`Delete ${doomed?.name ?? ''}?`} message="This cannot be undone." confirmLabel="Delete" onConfirm={remove} onCancel={() => setDoomed(null)} />
    </>
  );
}
