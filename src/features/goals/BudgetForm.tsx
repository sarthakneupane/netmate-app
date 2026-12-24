import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Button } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/SelectField';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api } from '@/lib/api';
import type { Budget, Goals } from '@/lib/types';
import { useSubmit } from '@/lib/useSubmit';
import { useTheme } from '@/theme';

const PERIODS = [['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['yearly', 'Yearly']].map(([value, label]) => ({ value, label }));

export function BudgetForm({ budget, topics, onDone, onDelete }: { budget: Budget | null; topics: Goals['topics']; onDone: () => void; onDelete: (b: Budget) => void }) {
  const { c } = useTheme();
  const form = useSubmit();
  const [topic, setTopic] = useState<number | null>(budget?.topic_id ?? topics[0]?.id ?? null);
  const [limit, setLimit] = useState(budget ? String(budget.limit) : '');
  const [period, setPeriod] = useState<string>(budget?.period ?? 'monthly');

  return (
    <>
      <SelectField label="Category" value={topic} options={topics.map((t) => ({ value: t.id, label: t.name }))} onChange={setTopic} error={form.field('topic_id')} />
      <TextField label="Limit (Rs.)" value={limit} onChangeText={setLimit} placeholder="0.00" keyboardType="decimal-pad" error={form.field('amount_limit')} />
      <SelectField label="Repeats" value={period} options={PERIODS} onChange={setPeriod} error={form.field('period')} />
      {form.message ? <Text color={c.negative}>{form.message}</Text> : null}
      <ActionButton title={budget ? 'Save changes' : 'Add Budget'} icon={budget ? 'check_circle' : 'add_circle'} loading={form.busy}
        onPress={() => form.submit(
          () => api(budget ? `/goals/budgets/${budget.id}` : '/goals/budgets', {
            method: budget ? 'PUT' : 'POST', body: { topic_id: topic, amount_limit: limit.replace(',', '.'), period },
          }),
          budget ? 'Budget updated' : 'Budget created', onDone,
        )} />
      {budget ? <Button title="Delete budget" variant="danger" onPress={() => onDelete(budget)} /> : null}
    </>
  );
}
