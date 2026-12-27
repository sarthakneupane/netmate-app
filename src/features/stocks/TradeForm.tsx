import { useCallback, useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { DateField } from '@/components/ui/DateField';
import { SelectField } from '@/components/ui/SelectField';
import { ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api } from '@/lib/api';
import { isoDate, money } from '@/lib/format';
import type { Options, Stock } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useSubmit } from '@/lib/useSubmit';
import { useTheme } from '@/theme';

const number = (text: string) => Number(text.replace(',', '.')) || 0;

/** Records a purchase, or a sale of `stock` when one is given. */
export function TradeForm({ stock, onDone }: { stock?: Stock; onDone: () => void }) {
  const { c } = useTheme();
  const load = useCallback(() => api<Options>('/options'), []);
  const options = useApi(load);
  const form = useSubmit();
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [charges, setCharges] = useState('');
  const [date, setDate] = useState(isoDate(new Date()));
  const [method, setMethod] = useState<number | null>(null);
  const [topic, setTopic] = useState<number | null>(null);
  const [note, setNote] = useState('');

  if (!options.data) {
    return options.error ? <ErrorState message={options.error.message} onRetry={options.refresh} /> : <Loading />;
  }
  const total = number(quantity) * number(price) + (stock ? -1 : 1) * number(charges);

  const save = () => {
    const body = {
      quantity, price_per_stock: price.replace(',', '.'), charges: charges.replace(',', '.') || 0,
      payment_method_id: method, topic_id: topic, description: note,
      ...(stock ? { sell_date: date } : { stock_name: name.trim(), buy_date: date }),
    };
    form.submit(
      () => api(stock ? `/stocks/sell/${encodeURIComponent(stock.stock_name)}` : '/stocks', { method: 'POST', body }),
      stock ? 'Shares sold' : 'Investment recorded', onDone,
    );
  };

  return (
    <>
      {stock ? <Text color={c.secondary}>You hold {stock.current_holding} shares.</Text>
        : <TextField label="Stock name" value={name} onChangeText={setName} placeholder="e.g. NABIL" autoCapitalize="characters" maxLength={100} error={form.field('stock_name')} />}
      <TextField label="Quantity" value={quantity} onChangeText={setQuantity} placeholder="0" keyboardType="number-pad" error={form.field('quantity')} />
      <TextField label={stock ? 'Sell price per share (Rs.)' : 'Price per share (Rs.)'} value={price} onChangeText={setPrice} placeholder="0.00" keyboardType="decimal-pad" error={form.field('price_per_stock')} />
      <TextField label="Charges (Rs.)" value={charges} onChangeText={setCharges} placeholder="0.00" keyboardType="decimal-pad" error={form.field('charges')} />
      <DateField label={stock ? 'Sell date' : 'Purchase date'} value={date} onChange={setDate} error={form.field(stock ? 'sell_date' : 'buy_date')} />
      <SelectField label="Category" value={topic} onChange={setTopic} error={form.field('topic_id')}
        options={options.data.topics.filter((t) => t.type === 'investment').map((t) => ({ value: t.id, label: t.name }))} />
      <SelectField label={stock ? 'Credit to' : 'Paid from'} value={method} onChange={setMethod} error={form.field('payment_method_id')}
        options={options.data.paymentMethods.map((m) => ({ value: m.id, label: `${m.name} (${money(m.balance)})` }))} />
      <TextField label="Note" value={note} onChangeText={setNote} placeholder="Optional" />
      <Text variant="label">{stock ? 'You receive' : 'Total to pay'}: {money(total)}</Text>
      {form.message ? <Text color={c.negative}>{form.message}</Text> : null}
      <ActionButton title={stock ? 'Sell Shares' : 'Add Investment'} icon={stock ? 'payments' : 'add_circle'} loading={form.busy} onPress={save} />
    </>
  );
}
