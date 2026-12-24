import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ActionButton } from '@/components/ui/ActionButton';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Screen } from '@/components/ui/Screen';
import { ScreenTitle } from '@/components/ui/ScreenTitle';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Sheet } from '@/components/ui/Sheet';
import { SheetScreen } from '@/components/ui/SheetScreen';
import { Stat } from '@/components/ui/Stat';
import { EmptyState, ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useSheet } from '@/components/ui/useSheet';
import { DebtForm } from '@/features/debts/DebtForm';
import { groupByParty, PartyFilter } from '@/features/debts/parties';
import { PartySheet } from '@/features/debts/PartySheet';
import { api, apiText } from '@/lib/api';
import { initials, isoDate, money } from '@/lib/format';
import { saveCsv } from '@/lib/saveCsv';
import { toast } from '@/lib/toast';
import type { Debt, DebtData } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useSubmit } from '@/lib/useSubmit';
import { radius, space, useTheme } from '@/theme';

const load = () => api<DebtData>('/debts');

const FILTERS: [PartyFilter, string][] = [['open', 'All open'], ['receivable', 'Receivable'], ['payable', 'Payable'], ['bad', 'Bad debts'], ['settled', 'Settled']];

export default function Debts() {
  const { c } = useTheme();
  const { data, error, loading, refreshing, refresh } = useApi(load);
  const action = useSubmit();
  const [filter, setFilter] = useState<PartyFilter>('open');
  const [filtering, setFiltering] = useState(false);
  const [confirm, setConfirm] = useState<{ kind: 'bad' | 'delete'; debt: Debt } | null>(null);
  const add = useSheet<true>();
  const party = useSheet<string>();

  if (!data) {
    return <Screen title="Debts">{loading ? <Loading /> : <ErrorState message={error?.message ?? ''} onRetry={refresh} />}</Screen>;
  }

  const net = data.summary.receivable - data.summary.payable;
  const parties = groupByParty(data.debts, filter);

  const run = () => {
    if (!confirm) return;
    const { kind, debt } = confirm;
    setConfirm(null);
    action.submit(
      () => kind === 'bad' ? api('/debts/bad', { method: 'POST', body: { id: debt.id } }) : api(`/debts/${debt.id}`, { method: 'DELETE' }),
      kind === 'bad' ? 'Marked as bad debt' : 'Debt deleted',
    );
  };

  const exportCsv = async () => {
    setFiltering(false);
    try {
      await saveCsv(`debts_${isoDate(new Date())}.csv`, await apiText('/debts/export'));
    } catch (e) {
      toast((e as Error).message);
    }
  };

  const badge = (value: number) => {
    if (filter === 'bad') return { label: 'Bad debt', tone: c.tones.warning };
    if (filter === 'settled') return { label: 'Settled', tone: c.tones.neutral };
    if (value > 0) return { label: 'Receivable', tone: c.tones.success };
    if (value < 0) return { label: 'Payable', tone: c.tones.danger };
    return { label: 'Balanced', tone: c.tones.neutral };
  };

  return (
    <>
      <SheetScreen
        refreshing={refreshing}
        onRefresh={refresh}
        hero={
          <>
            <ScreenTitle title="Debts" subtitle="What you owe and what you are owed" icon="tune" label="Filter parties" active={filter !== 'open'} onPress={() => setFiltering(true)} />
            {error || action.message ? <Text color={c.negative}>{action.message || error?.message}</Text> : null}
            <View style={{ gap: space.md }}>
              <View style={{ gap: space.xs }}>
                <Text variant="caption" color={c.secondary}>Net Position</Text>
                <Text variant="display" color={net < 0 ? c.negative : c.text} adjustsFontSizeToFit numberOfLines={1}>{money(net)}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: space.sm }}>
                <Stat label="Receivable" value={money(data.summary.receivable)} color={c.positive} />
                <Stat label="Payable" value={money(data.summary.payable)} color={c.negative} />
                <Stat label="Bad Debts" value={money(data.summary.bad)} color={c.warning} />
              </View>
            </View>
            <ActionButton title="Add Debt Entry" icon="add_circle" onPress={() => add.show(true)} />
          </>
        }>
        <SectionHeader title={filter === 'open' ? 'Net Position by Party' : FILTERS.find(([k]) => k === filter)![1]} note={`${parties.length} ${parties.length === 1 ? 'party' : 'parties'}`} />
        <View style={{ gap: space.sm }}>
          {parties.length === 0 ? <EmptyState title="Nothing here" hint={filter === 'open' ? 'Add a debt entry to start tracking.' : 'Change the filter to see others.'} /> : null}
          {parties.map((p) => {
            const { label, tone } = badge(p.value);
            return (
              <Pressable key={p.name} accessibilityRole="button" onPress={() => party.show(p.name)}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, opacity: pressed ? 0.7 : 1 })}>
                <View style={{ width: 40, height: 40, borderRadius: radius.full, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center' }}>
                  <Text variant="label" color={tone.fg}>{initials(p.name)}</Text>
                </View>
                <View style={{ flex: 1, gap: 2, alignItems: 'flex-start' }}>
                  <Text variant="heading" numberOfLines={1}>{p.name}</Text>
                  <Text variant="caption" color={tone.fg} style={{ backgroundColor: tone.bg, paddingHorizontal: space.sm, borderRadius: radius.full, overflow: 'hidden' }}>{label}</Text>
                </View>
                <Text variant="heading" color={tone.fg}>{money(Math.abs(p.value))}</Text>
              </Pressable>
            );
          })}
        </View>
      </SheetScreen>

      <Sheet visible={add.open} onClose={add.hide} closable title="Add Debt Entry" subtitle="Track money lent or borrowed">
        {add.run ? <DebtForm key={add.run} parties={[...new Set(data.debts.map((d) => d.party))]} onDone={add.hide} /> : null}
      </Sheet>
      <Sheet visible={party.open} onClose={party.hide} closable title={party.data ?? ''}>
        {party.run ? (
          <PartySheet key={party.run} debts={data.debts.filter((d) => d.party === party.data)} onDone={party.hide}
            onMarkBad={(debt) => { party.hide(); setConfirm({ kind: 'bad', debt }); }}
            onDelete={(debt) => { party.hide(); setConfirm({ kind: 'delete', debt }); }} />
        ) : null}
      </Sheet>
      <Sheet visible={filtering} onClose={() => setFiltering(false)} closable title="Filter parties">
        {FILTERS.map(([key, label]) => (
          <Button key={key} title={label} variant={filter === key ? 'primary' : 'secondary'} onPress={() => { setFilter(key); setFiltering(false); }} />
        ))}
        <Button title="Export CSV" variant="ghost" onPress={exportCsv} />
      </Sheet>
      <ConfirmDialog visible={!!confirm}
        title={confirm?.kind === 'bad' ? 'Mark as bad debt?' : 'Delete debt?'}
        message={confirm?.kind === 'bad' ? 'It moves to Bad Debts and can no longer be settled.' : 'Account balances are not changed.'}
        confirmLabel={confirm?.kind === 'bad' ? 'Mark bad' : 'Delete'} onConfirm={run} onCancel={() => setConfirm(null)} />
    </>
  );
}
