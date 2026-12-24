import { Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { TransactionFields } from '@/features/transactions/TransactionFields';
import { close } from '@/lib/close';

/** Editing opens here; adding uses the bottom sheet. */
export default function TransactionForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return (
    <Screen>
      <Stack.Screen options={{ title: id ? 'Edit transaction' : 'Add transaction' }} />
      <TransactionFields id={id} onDone={close} />
    </Screen>
  );
}
