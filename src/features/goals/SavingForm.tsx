import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Button } from '@/components/ui/Button';
import { Choice } from '@/components/ui/Choice';
import { DateField } from '@/components/ui/DateField';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api } from '@/lib/api';
import { isoDate, money } from '@/lib/format';
import type { SavingGoal } from '@/lib/types';
import { useSubmit } from '@/lib/useSubmit';
import { useTheme } from '@/theme';

/** Adds a goal, or moves money in and out of one and edits it. */
export function SavingForm({ goal, onDone, onDelete }: { goal: SavingGoal | null; onDone: () => void; onDelete: (g: SavingGoal) => void }) {
  const { c } = useTheme();
  const form = useSubmit();
  const funds = useSubmit();
  const [name, setName] = useState(goal?.name ?? '');
  const [target, setTarget] = useState(goal ? String(goal.target) : '');
  const [saved, setSaved] = useState('');
  const [deadline, setDeadline] = useState(goal?.deadline ?? isoDate(new Date()));
  const [direction, setDirection] = useState<'add' | 'withdraw'>('add');
  const [amount, setAmount] = useState('');

  const save = (status?: 'active' | 'cancelled') => {
    const body = { name: name.trim(), target_amount: target.replace(',', '.'), deadline };
    form.submit(
      () => goal
        ? api(`/goals/savings/${goal.id}`, { method: 'PUT', body: { ...body, status: status ?? (goal.status === 'cancelled' ? 'cancelled' : 'active') } })
        : api('/goals/savings', { method: 'POST', body: { ...body, saved_amount: saved.replace(',', '.') || 0 } }),
      goal ? 'Savings goal updated' : 'Savings goal created', onDone,
    );
  };

  return (
    <>
      {goal && goal.status !== 'cancelled' ? (
        <>
          <Text color={c.secondary}>{money(goal.saved)} saved of {money(goal.target)}</Text>
          <Choice value={direction} options={[['add', 'Add funds'], ['withdraw', 'Withdraw']]} onChange={setDirection} />
          <TextField label="Amount (Rs.)" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" error={funds.field('amount')} />
          {funds.message ? <Text color={c.negative}>{funds.message}</Text> : null}
          <ActionButton title={direction === 'add' ? 'Add Funds' : 'Withdraw Funds'} icon="savings" loading={funds.busy}
            onPress={() => funds.submit(
              () => api(`/goals/savings/${goal.id}/contribute`, { method: 'POST', body: { type: direction, amount: amount.replace(',', '.') } }),
              'Savings updated', onDone,
            )} />
          <Text variant="subheading">Goal details</Text>
        </>
      ) : null}
      <TextField label="Name" value={name} onChangeText={setName} placeholder="e.g. Emergency Reserve" maxLength={255} error={form.field('name')} />
      <TextField label="Target (Rs.)" value={target} onChangeText={setTarget} placeholder="0.00" keyboardType="decimal-pad" error={form.field('target_amount')} />
      {goal ? null : <TextField label="Already saved (Rs.)" value={saved} onChangeText={setSaved} placeholder="0.00" keyboardType="decimal-pad" error={form.field('saved_amount')} />}
      <DateField label="Deadline" value={deadline} onChange={setDeadline} error={form.field('deadline')} />
      {form.message ? <Text color={c.negative}>{form.message}</Text> : null}
      <ActionButton title={goal ? 'Save changes' : 'Add Goal'} icon={goal ? 'check_circle' : 'add_circle'} loading={form.busy} onPress={() => save()} />
      {goal ? (
        <>
          <Button title={goal.status === 'cancelled' ? 'Re-activate goal' : 'Cancel goal'} variant="secondary" onPress={() => save(goal.status === 'cancelled' ? 'active' : 'cancelled')} />
          <Button title="Delete goal" variant="danger" onPress={() => onDelete(goal)} />
        </>
      ) : null}
    </>
  );
}
