import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { ActionButton } from '@/components/ui/ActionButton';
import { Button } from '@/components/ui/Button';
import { Choice } from '@/components/ui/Choice';
import { Screen } from '@/components/ui/Screen';
import { SelectField } from '@/components/ui/SelectField';
import { Sheet } from '@/components/ui/Sheet';
import { SheetScreen } from '@/components/ui/SheetScreen';
import { EmptyState, ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { PriceForm } from '@/features/stocks/PriceForm';
import { TradeForm } from '@/features/stocks/TradeForm';
import { api } from '@/lib/api';
import { money, prettyDate } from '@/lib/format';
import type { Stock, Stocks as StockData } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { radius, space, useTheme } from '@/theme';

type Status = 'all' | 'holding' | 'sold';
type Result = 'all' | 'profit' | 'loss';
type Sort = 'name' | 'holding' | 'invested' | 'profit_desc' | 'profit_asc';
type Form = { kind: 'buy' | 'sell' | 'price'; stock?: Stock };

const RESULTS: { value: Result; label: string }[] = [
  { value: 'all', label: 'Profit and loss' }, { value: 'profit', label: 'In profit' }, { value: 'loss', label: 'At a loss' },
];
const SORTS: { value: Sort; label: string }[] = [
  { value: 'name', label: 'Name A-Z' }, { value: 'holding', label: 'Most held' }, { value: 'invested', label: 'Most invested' },
  { value: 'profit_desc', label: 'Best profit' }, { value: 'profit_asc', label: 'Worst profit' },
];

export default function Stocks() {
  const { c } = useTheme();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<Status>('holding');
  const [result, setResult] = useState<Result>('all');
  const [sort, setSort] = useState<Sort>('name');
  // The form stays after closing so the sheet keeps its content while it slides away;
  // `run` starts it empty again on the next opening.
  const [form, setForm] = useState<Form & { open: boolean; run: number }>({ kind: 'buy', open: false, run: 0 });
  const show = (next: Form) => setForm((f) => ({ ...next, open: true, run: f.run + 1 }));
  const load = useCallback(
    // A personal portfolio is small, so it comes in one page.
    () => api<StockData>(`/stocks?per_page=1000&status=${status}&result=${result}&sort=${sort}&q=${encodeURIComponent(search.trim())}`),
    [search, status, result, sort],
  );
  const { data, error, loading, refreshing, refresh } = useApi(load);

  if (!data) {
    return <Screen title="Stocks">{loading ? <Loading /> : <ErrorState message={error?.message ?? ''} onRetry={refresh} />}</Screen>;
  }
  const close = () => setForm((f) => ({ ...f, open: false }));
  const line = { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, gap: space.md };
  const row = (label: string, value: string, color = c.text) => (
    <View style={line}>
      <Text variant="caption" color={c.secondary}>{label}</Text>
      <Text variant="label" color={color}>{value}</Text>
    </View>
  );
  const { summary } = data;

  return (
    <>
      <SheetScreen
        refreshing={refreshing}
        onRefresh={refresh}
        hero={
          <>
            <View style={{ gap: space.xs }}>
              <Text variant="title">Stocks</Text>
              <Text variant="caption" color={c.secondary}>Holdings, sales and profit</Text>
            </View>
            {error ? <Text color={c.negative}>{error.message}</Text> : null}
            <View style={{ gap: space.xs }}>
              <Text variant="caption" color={c.secondary}>Current value (estimate)</Text>
              <Text variant="display" adjustsFontSizeToFit numberOfLines={1}>{money(summary.current_value)}</Text>
            </View>
            <View style={{ gap: space.xs }}>
              {row('Cost of held shares', money(summary.current_investment))}
              {row('Total invested', money(summary.total_invested))}
              {row('Total sold', money(summary.total_sold))}
              {row('Net profit/loss', money(summary.net_profit), summary.net_profit < 0 ? c.negative : c.positive)}
            </View>
            <ActionButton title="Add Investment" icon="add_circle" onPress={() => show({ kind: 'buy' })} />
          </>
        }>
        <TextField label="Search stocks" value={search} onChangeText={setSearch} placeholder="e.g. NABIL" autoCapitalize="characters" maxLength={100} />
        <Choice value={status} options={[['holding', 'Holding'], ['sold', 'Sold'], ['all', 'All']]} onChange={setStatus} />
        <SelectField label="Profit or loss" value={result} options={RESULTS} onChange={setResult} />
        <SelectField label="Sort by" value={sort} options={SORTS} onChange={setSort} />
        {data.data.length === 0 ? <EmptyState title="No stocks here" hint="Change the filters or add an investment." /> : null}
        {data.data.map((s) => (
          <View key={s.stock_id} style={{ gap: space.sm, padding: space.lg, borderWidth: 1, borderRadius: radius.lg, borderColor: c.border, backgroundColor: c.card }}>
            <View style={line}>
              <Text variant="heading">{s.stock_name}</Text>
              <Text variant="caption" color={c.secondary}>{s.current_holding} held</Text>
            </View>
            {s.current_holding > 0 ? (
              <>
                {row('Value (estimate)', money(s.current_value))}
                {row('Current price', s.current_price === null ? 'Not set, using cost' : money(s.current_price))}
                {s.price_updated_at ? row('Price updated', prettyDate(s.price_updated_at)) : null}
              </>
            ) : null}
            {row('Bought / sold', `${s.total_quantity} / ${s.total_sold_quantity}`)}
            {row('Average buy', money(s.avg_buy_price))}
            {row('Total invested', money(s.total_invested))}
            {s.has_sold ? (
              <>
                {row('Average sell', money(s.avg_sell_price))}
                {row('Total sold', money(s.total_sold_amount))}
                {row('Profit/loss', money(s.realized_profit), s.realized_profit < 0 ? c.negative : c.positive)}
              </>
            ) : null}
            {s.current_holding > 0 ? (
              <View style={{ flexDirection: 'row', gap: space.sm }}>
                <View style={{ flex: 1 }}><Button title="Update price" variant="secondary" onPress={() => show({ kind: 'price', stock: s })} /></View>
                <View style={{ flex: 1 }}><Button title="Sell" variant="secondary" onPress={() => show({ kind: 'sell', stock: s })} /></View>
              </View>
            ) : null}
          </View>
        ))}
      </SheetScreen>
      <Sheet visible={form.open} onClose={close} closable
        title={form.kind === 'price' ? `Price of ${form.stock?.stock_name}` : form.kind === 'sell' ? `Sell ${form.stock?.stock_name}` : 'Add New Investment'}>
        {form.run === 0 ? null : form.kind === 'price' && form.stock
          ? <PriceForm key={form.run} stock={form.stock} onDone={close} />
          : <TradeForm key={form.run} stock={form.stock} onDone={close} />}
      </Sheet>
    </>
  );
}
