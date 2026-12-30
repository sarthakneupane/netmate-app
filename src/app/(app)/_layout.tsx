// src/app/(app)/_layout.tsx
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { EntrySheetsProvider } from '@/features/transactions/EntrySheets';
import { scheduleDailyReminders } from '@/lib/reminders';
import { useTheme } from '@/theme';

export default function AppLayout() {
  const { c } = useTheme();
  // A phone that refuses must not break the app; the next start tries again.
  useEffect(() => { scheduleDailyReminders().catch(() => {}); }, []);
  return (
    <EntrySheetsProvider>
      <Stack screenOptions={{ headerStyle: { backgroundColor: c.background }, headerTintColor: c.text, contentStyle: { backgroundColor: c.background } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="assistant" options={{ title: 'Assistant' }} />
        <Stack.Screen name="transaction-form" options={{ presentation: 'modal', title: 'Transaction' }} />
      </Stack>
    </EntrySheetsProvider>
  );
}
