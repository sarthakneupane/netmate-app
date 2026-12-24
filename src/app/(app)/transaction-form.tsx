// transaction-form.tsx
import Segmented from '@expo/ui/community/segmented-control';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { DateField } from '@/components/ui/DateField';
import { Screen } from '@/components/ui/Screen';
import { SelectField } from '@/components/ui/SelectField';
import { ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { BudgetWarningSheet } from '@/features/transactions/BudgetWarningSheet';
import { api, ApiError } from '@/lib/api';
import { close } from '@/lib/close';
import { isoDate, money } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { ExceededBudget, Options, TxDetail } from '@/lib/types';
import { space, useTheme } from '@/theme';

type Form = { type: string | null; amount: string; method: number | null; topic: number | null; date: string; description: string };

const TYPES = ['income', 'expense'];

export default function TransactionForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { c, dark } = useTheme();
  const [options, setOptions] = useState<Options | null>(null);
  const [form, setForm] = useState<Form>({ type: null, amount: '', method: null, topic: null, date: isoDate(new Date()), description: '' });
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [budgets, setBudgets] = useState<ExceededBudget[] | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Loaded once (not on focus) so returning to the screen never overwrites typed values.
  useEffect(() => {
    Promise.all([api<Options>('/options'), id ? api<TxDetail>(`/transactions/${id}`) : null])
      .then(([o, t]) => {
        setOptions(o);
        if (t) setForm({ type: t.type, amount: String(t.amount), method: t.method, topic: t.topic, date: t.date, description: t.description ?? '' });
      })
      .catch(setError);
  }, [id, attempt]);

  const set = <K extends keyof Form>(key: K) => (value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  const save = async (confirmOverBudget = false) => {
    setBusy(true);
    setError(null);
    setBudgets(null);
    try {
      await api(id ? `/transactions/${id}` : '/transactions', {
        method: id ? 'PUT' : 'POST',
        body: { ...form, amount: form.amount.replace(',', '.'), confirm_over_budget: confirmOverBudget },
      });
      toast(id ? 'Transaction updated' : 'Transaction added');
      close();
    } catch (e) {
      const failure = e as ApiError;
      if (failure.status === 409 && failure.body?.code === 'budget_exceeded') setBudgets(failure.body.budgets);
      else setError(failure);
      setBusy(false);
    }
  };

  if (!options) {
    return <Screen>{error ? <ErrorState message={error.message} onRetry={() => { setError(null); setAttempt(attempt + 1); }} /> : <Loading />}</Screen>;
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: id ? 'Edit transaction' : 'Add transaction' }} />
      <View style={{ gap: space.xs }}>
        <Text variant="label" color={c.secondary}>Type</Text>
        <Segmented
          values={['Income', 'Expense']}
          selectedIndex={form.type ? TYPES.indexOf(form.type) : -1}
          onChange={(e) => set('type')(TYPES[e.nativeEvent.selectedSegmentIndex])}
          appearance={dark ? 'dark' : 'light'}
        />
        {error?.errors.type ? <Text variant="caption" color={c.negative}>{error.errors.type}</Text> : null}
      </View>
      <TextField label="Amount (Rs.)" value={form.amount} onChangeText={set('amount')} keyboardType="decimal-pad" error={error?.errors.amount} />
      <SelectField label="Payment method" value={form.method} error={error?.errors.method}
        options={options.paymentMethods.map((m) => ({ value: m.id, label: `${m.name} (${money(m.balance)})` }))} onChange={set('method')} />
      <SelectField label="Category" value={form.topic} error={error?.errors.topic}
        options={options.topics.map((t) => ({ value: t.id, label: t.name }))} onChange={set('topic')} />
      <DateField label="Date" value={form.date} onChange={set('date')} error={error?.errors.date} />
      <TextField label="Description" value={form.description} onChangeText={set('description')} maxLength={255} multiline error={error?.errors.description} />
      {error && !Object.keys(error.errors).length ? <Text color={c.negative}>{error.message}</Text> : null}
      <Button title={id ? 'Save changes' : 'Add transaction'} onPress={() => save()} loading={busy} />
      <BudgetWarningSheet budgets={budgets} onCancel={() => setBudgets(null)} onProceed={() => save(true)} />
    </Screen>
  );
}
