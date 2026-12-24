// (tabs)/transactions.tsx
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ActionButton } from '@/components/ui/ActionButton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ExportHeader } from '@/components/ui/ExportHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SheetScreen } from '@/components/ui/SheetScreen';
import { EmptyState, ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { FilterSheet, Filters, thisMonth } from '@/features/transactions/FilterSheet';
import { TransactionRow } from '@/features/transactions/TransactionRow';
import { useEntrySheets } from '@/features/transactions/EntrySheets';
import { api, ApiError } from '@/lib/api';
import { money } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { Options, TxList } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { radius, space, useTheme } from '@/theme';

const query = (f: Filters, page?: number) =>
  Object.entries({ ...f, page })
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join('&');

const loadOptions = () => api<Options>('/options');

export default function Transactions() {
  const { c } = useTheme();
  const sheets = useEntrySheets();
  const [filters, setFilters] = useState<Filters>(thisMonth);
  const [pages, setPages] = useState(1);
  const [filtering, setFiltering] = useState(false);
  const [filterRun, setFilterRun] = useState(0);
  const [failure, setFailure] = useState('');
  const [deleting, setDeleting] = useState<number | null>(null);
  const options = useApi(loadOptions);

  // Loads pages 1..n together so a focus or pull refresh keeps the scrolled position.
  const list = useApi(useCallback(async () => {
    const results = await Promise.all(
      Array.from({ length: pages }, (_, i) => api<TxList>(`/transactions?${query(filters, i + 1)}`)),
    );
    return { ...results[results.length - 1], data: results.flatMap((r) => r.data) };
  }, [filters, pages]));

  const remove = async () => {
    const id = deleting;
    setDeleting(null);
    try {
      await api(`/transactions/${id}`, { method: 'DELETE' });
      setFailure('');
      toast('Transaction deleted');
      list.refresh();
    } catch (e) {
      setFailure((e as ApiError).message);
    }
  };

  const month = thisMonth();
  const range = !filters.from_date ? 'All time' : filters.from_date === month.from_date && filters.to_date === month.to_date ? 'This month' : 'Selected dates';
  const narrowed = !!(filters.type || filters.topic);
  const summary = list.data?.summary;
  const category = options.data?.topics.find((t) => t.id === filters.topic)?.name;
  const change = (next: Filters) => { setFilters(next); setPages(1); };
  const openFilters = () => { setFilterRun((n) => n + 1); setFiltering(true); };

  const pill = (label: string, selected: boolean, onPress: () => void) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{ paddingHorizontal: space.md, paddingVertical: space.xs + 2, borderRadius: radius.full, borderWidth: 1, borderColor: selected ? c.text : c.border, backgroundColor: selected ? c.text : c.card }}>
      <Text variant="caption" color={selected ? c.background : c.secondary}>{label}</Text>
    </Pressable>
  );

  return (
    <>
      <SheetScreen
        refreshing={list.refreshing}
        onRefresh={list.refresh}
        onEndReached={() => { if (list.data?.meta.hasMore && list.data.meta.page === pages) setPages(pages + 1); }}
        hero={
          <>
            <ExportHeader title="Transactions" subtitle="Record and review income & expenses" path={`/transactions/export?${query(filters)}`} file="transactions" />
            <View style={{ gap: space.md }}>
              <View style={{ gap: space.xs }}>
                <Text variant="caption" color={c.secondary}>Net Balance · {range}{narrowed ? ' (Filtered)' : ''}</Text>
                <Text variant="display" adjustsFontSizeToFit numberOfLines={1}>{summary ? money(summary.net) : '—'}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: space.md }}>
                {([['Total Income', summary?.income, c.positive], ['Total Expenses', summary?.expense, c.negative]] as const).map(([label, value, color]) => (
                  <View key={label} style={{ flex: 1, gap: space.xs, paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.lg, backgroundColor: c.sheet }}>
                    <Text variant="caption" color={c.secondary}>{label}</Text>
                    <Text variant="heading" color={color} adjustsFontSizeToFit numberOfLines={1}>{value === undefined ? '—' : money(value)}</Text>
                  </View>
                ))}
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: space.md }}>
              <View style={{ flex: 1 }}><ActionButton title="Add Entry" icon="add_circle" onPress={sheets.addEntry} /></View>
              <View style={{ flex: 1 }}><ActionButton title="Transfer" icon="swap_horiz" onPress={sheets.transfer} /></View>
            </View>
          </>
        }>
        <View style={{ gap: space.md }}>
          <SectionHeader title="Transaction History" action="Filters" onPress={openFilters} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
            {pill('All Types', !filters.type, () => change({ ...filters, type: undefined }))}
            {pill('Income', filters.type === 'income', () => change({ ...filters, type: 'income' }))}
            {pill('Expense', filters.type === 'expense', () => change({ ...filters, type: 'expense' }))}
            {pill(category ?? 'All Categories', !!category, openFilters)}
          </ScrollView>
        </View>
        {failure ? <Text color={c.negative}>{failure}</Text> : null}
        {!list.data ? (
          list.loading ? <Loading /> : <ErrorState message={list.error?.message ?? ''} onRetry={list.refresh} />
        ) : (
          <View style={{ gap: space.sm }}>
            {list.data.data.length === 0 ? <EmptyState title="No transactions" hint={narrowed || range !== 'This month' ? 'Try other filters.' : 'Nothing this month yet. Choose All time under Filters to see earlier ones.'} /> : null}
            {list.data.data.map((item) => (
              <TransactionRow
                key={item.id}
                row={item}
                onOpen={() => router.push(`/transaction/${item.id}`)}
                onEdit={() => router.push(`/transaction-form?id=${item.id}`)}
                onDelete={() => setDeleting(item.id)}
              />
            ))}
          </View>
        )}
      </SheetScreen>
      <ConfirmDialog visible={deleting !== null} title="Delete transaction?" message="The payment method balance will be adjusted." confirmLabel="Delete" onConfirm={remove} onCancel={() => setDeleting(null)} />
      <FilterSheet key={filterRun} visible={filtering} initial={filters} topics={options.data?.topics ?? []} onClose={() => setFiltering(false)} onApply={change} />
    </>
  );
}
