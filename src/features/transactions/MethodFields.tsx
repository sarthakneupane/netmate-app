import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ActionButton } from '@/components/ui/ActionButton';
import { Button } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/SelectField';
import { ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api, ApiError } from '@/lib/api';
import { notifyDataChanged } from '@/lib/dataChanged';
import { toast } from '@/lib/toast';
import type { Method, Wallets } from '@/lib/types';
import { space, useTheme } from '@/theme';

const TYPES: [Method['type'], string][] = [['bank', 'Bank'], ['wallet', 'Wallet'], ['cash', 'Cash']];

/** As on the website, an account is chosen from the preset list; each can be added once. */
export function MethodFields({ onDone }: { onDone: () => void }) {
  const { c } = useTheme();
  const [available, setAvailable] = useState<Wallets['available'] | null>(null);
  const [type, setType] = useState<Method['type']>('bank');
  const [picked, setPicked] = useState<number | null>(null);
  const [details, setDetails] = useState('');
  const [balance, setBalance] = useState('');
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    api<Wallets>('/payment-methods').then((w) => setAvailable(w.available)).catch(setError);
  }, [attempt]);

  if (!available) {
    return error ? <ErrorState message={error.message} onRetry={() => { setError(null); setAttempt(attempt + 1); }} /> : <Loading />;
  }
  const choices = available.filter((m) => m.type === type);
  const method = choices.find((m) => m.id === picked)?.id ?? choices[0]?.id ?? null;

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await api('/payment-methods', { method: 'POST', body: { payment_method_id: method, details, balance: balance.replace(',', '.') } });
      toast('Payment method added');
      notifyDataChanged();
      onDone();
    } catch (e) {
      setError(e as ApiError);
      setBusy(false);
    }
  };

  return (
    <>
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        {TYPES.map(([key, label]) => (
          <View key={key} style={{ flex: 1 }}>
            <Button title={label} variant={type === key ? 'primary' : 'secondary'} onPress={() => setType(key)} />
          </View>
        ))}
      </View>
      {choices.length === 0 ? (
        <Text color={c.secondary}>There is no other {type} account to add.</Text>
      ) : (
        <>
          <SelectField label="Account / Wallet Name" value={method} options={choices.map((m) => ({ value: m.id, label: m.name }))} onChange={setPicked} error={error?.errors.payment_method_id} />
          <View style={{ flexDirection: 'row', gap: space.md }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <TextField label="Account / Phone" value={details} onChangeText={setDetails} placeholder="e.g. ••4821" maxLength={500} error={error?.errors.details} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <TextField label="Opening Balance (Rs.)" value={balance} onChangeText={setBalance} placeholder="0.00" keyboardType="decimal-pad" error={error?.errors.balance} />
            </View>
          </View>
          {error && !Object.keys(error.errors).length ? <Text color={c.negative}>{error.message}</Text> : null}
          <ActionButton title="Save Payment Method" icon="add_circle" onPress={save} loading={busy} />
        </>
      )}
    </>
  );
}
