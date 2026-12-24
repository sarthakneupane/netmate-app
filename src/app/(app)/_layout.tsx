// src/app/(app)/_layout.tsx
import { Stack } from 'expo-router';
import { EntrySheetsProvider } from '@/features/transactions/EntrySheets';
import { useTheme } from '@/theme';

export default function AppLayout() {
  const { c } = useTheme();
  return (
    <EntrySheetsProvider>
      <Stack screenOptions={{ headerStyle: { backgroundColor: c.background }, headerTintColor: c.text, contentStyle: { backgroundColor: c.background } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="transaction-form" options={{ presentation: 'modal', title: 'Transaction' }} />
        <Stack.Screen name="transaction/[id]" options={{ title: 'Details' }} />
        <Stack.Screen name="debts" options={{ title: 'Debts' }} />
      </Stack>
    </EntrySheetsProvider>
  );
}
