// transaction/[id].tsx
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { api, ApiError } from '@/lib/api';
import { close } from '@/lib/close';
import { prettyDate, signedMoney } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { Options, TxDetail } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useTheme } from '@/theme';

export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const [failure, setFailure] = useState('');
  const [confirming, setConfirming] = useState(false);
  const { data, error, loading, refresh } = useApi(
    useCallback(() => Promise.all([api<TxDetail>(`/transactions/${id}`), api<Options>('/options')]), [id]),
  );

  if (!data) return <Screen>{loading ? <Loading /> : <ErrorState message={error?.message ?? ''} onRetry={refresh} />}</Screen>;
  const [t, options] = data;

  const rows = [
    ['Type', t.type[0].toUpperCase() + t.type.slice(1)],
    ['Date', prettyDate(t.date)],
    ['Category', options.topics.find((x) => x.id === t.topic)?.name ?? 'N/A'],
    ['Payment method', options.paymentMethods.find((x) => x.id === t.method)?.name ?? '-'],
    ['Description', t.description || '-'],
  ];

  const remove = async () => {
    setConfirming(false);
    try {
      await api(`/transactions/${id}`, { method: 'DELETE' });
      toast('Transaction deleted');
      close();
    } catch (e) {
      setFailure((e as ApiError).message);
    }
  };

  return (
    <Screen>
      <Text variant="title" color={t.type === 'income' ? c.positive : c.negative}>{signedMoney(t.type, t.amount)}</Text>
      <Card>
        {rows.map(([label, value]) => (
          <View key={label}>
            <Text variant="caption" color={c.muted}>{label}</Text>
            <Text>{value}</Text>
          </View>
        ))}
      </Card>
      {failure ? <Text color={c.negative}>{failure}</Text> : null}
      {t.editable
        ? <Button title="Edit" variant="secondary" onPress={() => router.push(`/transaction-form?id=${id}`)} />
        : <Text color={c.muted}>Stock transactions can only be changed from the Stocks page.</Text>}
      <Button title="Delete" variant="danger" onPress={() => setConfirming(true)} />
      <ConfirmDialog visible={confirming} title="Delete transaction?" message="The payment method balance will be adjusted." confirmLabel="Delete" onConfirm={remove} onCancel={() => setConfirming(false)} />
    </Screen>
  );
}
