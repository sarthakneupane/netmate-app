import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { api, ApiError } from '@/lib/api';
import { prettyDate, signedMoney } from '@/lib/format';
import type { Options, TxDetail } from '@/lib/types';
import { useSubmit } from '@/lib/useSubmit';
import { space, useTheme } from '@/theme';

/** One transaction, with editing and deleting. */
export function DetailFields({ id, onDone }: { id?: string; onDone: () => void }) {
  const { c } = useTheme();
  const form = useSubmit();
  const [data, setData] = useState<[TxDetail, Options] | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    Promise.all([api<TxDetail>(`/transactions/${id}`), api<Options>('/options')]).then(setData).catch(setError);
  }, [id, attempt]);

  if (!data) {
    return error ? <ErrorState message={error.message} onRetry={() => { setError(null); setAttempt(attempt + 1); }} /> : <Loading />;
  }
  const [t, options] = data;

  // Asked inside the sheet, so no dialog has to stack on top of it.
  if (confirming) {
    return (
      <>
        <Text variant="subheading">Delete transaction?</Text>
        <Text color={c.secondary}>The payment method balance will be adjusted.</Text>
        {form.message ? <Text color={c.negative}>{form.message}</Text> : null}
        <Button title="Delete" variant="danger" loading={form.busy}
          onPress={() => form.submit(() => api(`/transactions/${id}`, { method: 'DELETE' }), 'Transaction deleted', onDone)} />
        <Button title="Cancel" variant="ghost" onPress={() => setConfirming(false)} />
      </>
    );
  }

  const rows = [
    ['Type', t.type[0].toUpperCase() + t.type.slice(1)],
    ['Date', prettyDate(t.date)],
    ['Category', options.topics.find((x) => x.id === t.topic)?.name ?? 'N/A'],
    ['Payment method', options.paymentMethods.find((x) => x.id === t.method)?.name ?? '-'],
    ['Description', t.description || '-'],
  ];

  return (
    <>
      <Text variant="title" color={t.type === 'income' ? c.positive : c.negative}>{signedMoney(t.type, t.amount)}</Text>
      <View style={{ gap: space.md }}>
        {rows.map(([label, value]) => (
          <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.lg }}>
            <Text color={c.secondary}>{label}</Text>
            <Text variant="label" style={{ flexShrink: 1, textAlign: 'right' }}>{value}</Text>
          </View>
        ))}
      </View>
      {t.editable
        ? <Button title="Edit" variant="secondary" onPress={() => { onDone(); router.push(`/transaction-form?id=${id}`); }} />
        : <Text color={c.muted}>Stock transactions can only be changed from the Stocks page.</Text>}
      <Button title="Delete" variant="danger" onPress={() => setConfirming(true)} />
    </>
  );
}
