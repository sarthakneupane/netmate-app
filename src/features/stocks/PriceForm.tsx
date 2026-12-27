import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api } from '@/lib/api';
import type { Stock } from '@/lib/types';
import { useSubmit } from '@/lib/useSubmit';
import { useTheme } from '@/theme';

/** The user's own price for one share; the value of the holding is estimated from it. */
export function PriceForm({ stock, onDone }: { stock: Stock; onDone: () => void }) {
  const { c } = useTheme();
  const form = useSubmit();
  const [price, setPrice] = useState(stock.current_price === null ? '' : String(stock.current_price));

  const save = (value: string | null) => form.submit(
    () => api(`/stocks/${stock.stock_id}/price`, { method: 'PUT', body: { current_price: value } }),
    value === null ? 'Price removed' : 'Price updated', onDone,
  );

  return (
    <>
      <TextField label="Current price per share (Rs.)" value={price} onChangeText={setPrice} placeholder="0.00" keyboardType="decimal-pad" error={form.field('current_price')} />
      {form.message ? <Text color={c.negative}>{form.message}</Text> : null}
      <ActionButton title="Save price" icon="check_circle" loading={form.busy} onPress={() => save(price.replace(',', '.'))} />
      {stock.current_price === null ? null : <Button title="Remove price" variant="secondary" onPress={() => save(null)} />}
    </>
  );
}
