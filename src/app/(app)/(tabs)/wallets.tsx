import { router } from 'expo-router';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { api } from '@/lib/api';
import { money } from '@/lib/format';
import type { Options } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { space, useTheme } from '@/theme';

const loadWallets = () => api<Options>('/options');

export default function Wallets() {
  const { c } = useTheme();
  const { data, error, loading, refreshing, refresh } = useApi(loadWallets);

  if (!data) {
    return <Screen title="Wallets">{loading ? <Loading /> : <ErrorState message={error?.message ?? ''} onRetry={refresh} />}</Screen>;
  }
  const total = data.paymentMethods.reduce((sum, m) => sum + m.balance, 0);

  return (
    <Screen title="Wallets" refreshing={refreshing} onRefresh={refresh}>
      {error ? <Text color={c.negative}>{error.message}</Text> : null}
      <View style={{ gap: space.xs }}>
        <Text variant="caption" color={c.secondary}>Total balance</Text>
        <Text variant="display" adjustsFontSizeToFit numberOfLines={1}>{money(total)}</Text>
      </View>
      <Button title="Transfer funds" onPress={() => router.push('/transfer')} />
      {data.paymentMethods.length === 0 ? <EmptyState title="No payment methods yet" hint="Add them on the website for now." /> : null}
      {data.paymentMethods.map((m) => (
        <Card key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ flex: 1 }}>
            <Text variant="heading" numberOfLines={1}>{m.name}</Text>
            <Text variant="caption" color={c.muted}>{m.type[0].toUpperCase() + m.type.slice(1)}</Text>
          </View>
          <Text variant="heading">{money(m.balance)}</Text>
        </Card>
      ))}
    </Screen>
  );
}
