// transfer.tsx
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { SelectField } from '@/components/ui/SelectField';
import { ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api, ApiError } from '@/lib/api';
import { close } from '@/lib/close';
import { money } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { Options } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useTheme } from '@/theme';

const loadOptions = () => api<Options>('/options');

export default function Transfer() {
  const { c } = useTheme();
  const options = useApi(loadOptions);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  if (!options.data) {
    return <Screen>{options.loading ? <Loading /> : <ErrorState message={options.error?.message ?? ''} onRetry={options.refresh} />}</Screen>;
  }
  const choices = options.data.paymentMethods.map((m) => ({ value: m.paymentMethodId, label: `${m.name} (${money(m.balance)})` }));

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await api('/transfers', { method: 'POST', body: { from_payment_method_id: from, to_payment_method_id: to, amount: amount.replace(',', '.') } });
      toast('Transfer complete');
      close();
    } catch (e) {
      setError(e as ApiError);
      setBusy(false);
    }
  };

  return (
    <Screen>
      <SelectField label="From" value={from} options={choices} onChange={setFrom} error={error?.errors.from_payment_method_id} />
      <SelectField label="To" value={to} options={choices.filter((o) => o.value !== from)} onChange={setTo} error={error?.errors.to_payment_method_id} />
      <TextField label="Amount (Rs.)" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" error={error?.errors.amount} />
      {error && !Object.keys(error.errors).length ? <Text color={c.negative}>{error.message}</Text> : null}
      <Button title="Transfer" onPress={submit} loading={busy} />
    </Screen>
  );
}
