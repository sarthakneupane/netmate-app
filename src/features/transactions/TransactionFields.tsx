import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ActionButton } from '@/components/ui/ActionButton';
import { Button } from '@/components/ui/Button';
import { DateField } from '@/components/ui/DateField';
import { SelectField } from '@/components/ui/SelectField';
import { ErrorState, Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api, ApiError } from '@/lib/api';
import { notifyDataChanged } from '@/lib/dataChanged';
import { isoDate } from '@/lib/format';
import { accountStorage } from '@/lib/storage';
import { toast } from '@/lib/toast';
import type { ExceededBudget, Options, TxDetail, TxType } from '@/lib/types';
import { space, useTheme } from '@/theme';
import { BudgetWarning } from './BudgetWarning';

type Form = { type: TxType; amount: string; method: number | null; topic: number | null; date: string; description: string };

const half = { flex: 1, minWidth: 0 };
const row = { flexDirection: 'row' as const, gap: space.md };

/** Adds a transaction, or edits the one with `id`. */
export function TransactionFields({ id, onDone }: { id?: string; onDone: () => void }) {
  const { c } = useTheme();
  const [options, setOptions] = useState<Options | null>(null);
  const [form, setForm] = useState<Form>({ type: 'expense', amount: '', method: null, topic: null, date: isoDate(new Date()), description: '' });
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [budgets, setBudgets] = useState<ExceededBudget[] | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Loaded once (not on focus) so coming back never overwrites typed values.
  useEffect(() => {
    Promise.all([api<Options>('/options'), id ? api<TxDetail>(`/transactions/${id}`) : null, accountStorage.get()])
      .then(([o, t, saved]) => {
        setOptions(o);
        if (t) setForm({ type: t.type, amount: String(t.amount), method: t.method, topic: t.topic, date: t.date, description: t.description ?? '' });
        // A new entry starts on the default account if one is chosen, else the first, as the web form does.
        else {
          const preferred = o.paymentMethods.find((m) => String(m.id) === saved) ?? o.paymentMethods[0];
          setForm((f) => ({ ...f, method: f.method ?? preferred?.id ?? null, topic: f.topic ?? o.topics[0]?.id ?? null }));
        }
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
      notifyDataChanged();
      onDone();
    } catch (e) {
      const failure = e as ApiError;
      if (failure.status === 409 && failure.body?.code === 'budget_exceeded') setBudgets(failure.body.budgets);
      else setError(failure);
      setBusy(false);
    }
  };

  if (!options) {
    return error ? <ErrorState message={error.message} onRetry={() => { setError(null); setAttempt(attempt + 1); }} /> : <Loading />;
  }
  if (budgets) return <BudgetWarning budgets={budgets} onCancel={() => { setBudgets(null); setBusy(false); }} onProceed={() => save(true)} />;

  return (
    <>
      <View style={{ gap: space.xs }}>
        <View style={row}>
          {(['expense', 'income'] as const).map((type) => (
            <View key={type} style={half}>
              <Button title={type === 'expense' ? 'Expense' : 'Income'} variant={form.type === type ? 'primary' : 'secondary'} onPress={() => set('type')(type)} />
            </View>
          ))}
        </View>
        {error?.errors.type ? <Text variant="caption" color={c.negative}>{error.errors.type}</Text> : null}
      </View>
      <TextField label="Amount (Rs.)" value={form.amount} onChangeText={set('amount')} placeholder="0.00" keyboardType="decimal-pad" error={error?.errors.amount} />
      <View style={row}>
        <View style={half}>
          <SelectField label="Payment Method" value={form.method} error={error?.errors.method}
            options={options.paymentMethods.map((m) => ({ value: m.id, label: m.name }))} onChange={set('method')} />
        </View>
        <View style={half}>
          <SelectField label="Category" value={form.topic} error={error?.errors.topic}
            options={options.topics.map((t) => ({ value: t.id, label: t.name }))} onChange={set('topic')} />
        </View>
      </View>
      <View style={row}>
        <View style={half}>
          <TextField label="Description" value={form.description} onChangeText={set('description')} placeholder="e.g. Petrol refill" maxLength={255} error={error?.errors.description} />
        </View>
        <View style={half}>
          <DateField label="Date" value={form.date} onChange={set('date')} error={error?.errors.date} />
        </View>
      </View>
      {error && !Object.keys(error.errors).length ? <Text color={c.negative}>{error.message}</Text> : null}
      <ActionButton title={id ? 'Save changes' : 'Add Transaction'} icon={id ? 'check_circle' : 'add_circle'} onPress={() => save()} loading={busy} />
    </>
  );
}
