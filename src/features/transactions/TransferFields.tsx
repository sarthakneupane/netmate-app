import { useEffect, useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { SelectField } from '@/components/ui/SelectField';
import { ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api, ApiError } from '@/lib/api';
import { notifyDataChanged } from '@/lib/dataChanged';
import { money } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { Options } from '@/lib/types';
import { useTheme } from '@/theme';

export function TransferFields({ onDone }: { onDone: () => void }) {
  const { c } = useTheme();
  const [options, setOptions] = useState<Options | null>(null);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    api<Options>('/options').then(setOptions).catch(setError);
  }, [attempt]);

  if (!options) {
    return error ? <ErrorState message={error.message} onRetry={() => { setError(null); setAttempt(attempt + 1); }} /> : <Loading />;
  }
  const choices = options.paymentMethods.map((m) => ({ value: m.paymentMethodId, label: `${m.name} (${money(m.balance)})` }));

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await api('/transfers', { method: 'POST', body: { from_payment_method_id: from, to_payment_method_id: to, amount: amount.replace(',', '.') } });
      toast('Transfer complete');
      notifyDataChanged();
      onDone();
    } catch (e) {
      setError(e as ApiError);
      setBusy(false);
    }
  };

  return (
    <>
      <SelectField label="From Account" value={from} options={choices} onChange={setFrom} error={error?.errors.from_payment_method_id} />
      <SelectField label="To Account" value={to} options={choices.filter((o) => o.value !== from)} onChange={setTo} error={error?.errors.to_payment_method_id} />
      <TextField label="Amount (Rs.)" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" error={error?.errors.amount} />
      {error && !Object.keys(error.errors).length ? <Text color={c.negative}>{error.message}</Text> : null}
      <ActionButton title="Transfer Funds" icon="swap_horiz" onPress={submit} loading={busy} />
    </>
  );
}
