// (tabs)/transactions.tsx
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { DonutChart } from '@/features/dashboard/charts';
import { FilterSheet, Filters } from '@/features/transactions/FilterSheet';
import { TransactionRow } from '@/features/transactions/TransactionRow';
import { api, ApiError } from '@/lib/api';
import { money } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { Options, TxList } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { space, useTheme } from '@/theme';

const query = (f: Filters, page: number) =>
  Object.entries({ ...f, page })
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join('&');

const loadOptions = () => api<Options>('/options');

export default function Transactions() {
  const { c } = useTheme();
  const [filters, setFilters] = useState<Filters>({});
  const [pages, setPages] = useState(1);
  const [filtering, setFiltering] = useState(false);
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

  const active = Object.values(filters).filter(Boolean).length;
  const summary = list.data?.summary;

  return (
    <Screen
      title="Activity"
      scroll={false}
      right={
        <View style={{ flexDirection: 'row', gap: space.lg }}>
          <Pressable accessibilityLabel="Add transaction" onPress={() => router.push('/transaction-form')}><Icon name="add_circle" color={c.text} /></Pressable>
          <Pressable accessibilityLabel="Transfer funds" onPress={() => router.push('/transfer')}><Icon name="swap_horiz" color={c.text} /></Pressable>
          <Pressable accessibilityLabel="Filters" onPress={() => setFiltering(true)}><Icon name="tune" color={active ? c.info : c.text} /></Pressable>
        </View>
      }>
      {summary ? (
        <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {([['Income', summary.income, c.positive], ['Expense', summary.expense, c.negative], ['Net', summary.net, c.info]] as const).map(([label, value, color]) => (
            <View key={label}>
              <Text variant="caption" color={c.muted}>{label}</Text>
              <Text variant="label" color={color}>{money(value)}</Text>
            </View>
          ))}
        </Card>
      ) : null}
      {failure ? <Text color={c.negative}>{failure}</Text> : null}
      {!list.data ? (
        list.loading ? <Loading /> : <ErrorState message={list.error?.message ?? ''} onRetry={list.refresh} />
      ) : (
        <FlatList
          data={list.data.data}
          keyExtractor={(row) => String(row.id)}
          contentContainerStyle={{ gap: space.sm, paddingBottom: space.xl }}
          ListHeaderComponent={list.data.categories.length ? (
            <Card>
              <Text variant="heading">By category</Text>
              <DonutChart items={list.data.categories.map((x) => ({ name: x.name, y: x.total }))} />
            </Card>
          ) : undefined}
          refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={list.refresh} tintColor={c.text} />}
          onEndReached={() => { if (list.data?.meta.hasMore && list.data.meta.page === pages) setPages(pages + 1); }}
          ListEmptyComponent={<EmptyState title="No transactions" hint={active ? 'Try clearing the filters.' : 'Add one with the + button at the top.'} />}
          renderItem={({ item }) => (
            <TransactionRow
              row={item}
              onOpen={() => router.push(`/transaction/${item.id}`)}
              onEdit={() => router.push(`/transaction-form?id=${item.id}`)}
              onDelete={() => setDeleting(item.id)}
            />
          )}
        />
      )}
      <ConfirmDialog visible={deleting !== null} title="Delete transaction?" message="The payment method balance will be adjusted." confirmLabel="Delete" onConfirm={remove} onCancel={() => setDeleting(null)} />
      {filtering ? (
        <FilterSheet initial={filters} topics={options.data?.topics ?? []} onClose={() => setFiltering(false)} onApply={(f) => { setFilters(f); setPages(1); }} />
      ) : null}
    </Screen>
  );
}
