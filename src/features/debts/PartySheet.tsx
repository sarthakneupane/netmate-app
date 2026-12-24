import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ActionButton } from '@/components/ui/ActionButton';
import { Button } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/SelectField';
import { Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api, ApiError } from '@/lib/api';
import { money, prettyDate } from '@/lib/format';
import type { Debt, DebtPayment, Options } from '@/lib/types';
import { useSubmit } from '@/lib/useSubmit';
import { radius, space, useTheme } from '@/theme';
import { isOpen } from './parties';

const KIND = { receivable: 'Receivable', payable: 'Payable', bad_debt: 'Bad debt', settled: 'Settled' };

function Settle({ debt, onBack, onDone }: { debt: Debt; onBack: () => void; onDone: () => void }) {
  const { c } = useTheme();
  const form = useSubmit();
  const [options, setOptions] = useState<Options | null>(null);
  const [method, setMethod] = useState<number | null>(null);
  const [amount, setAmount] = useState(String(debt.remaining));
  const [note, setNote] = useState('');

  useEffect(() => {
    api<Options>('/options').then((o) => {
      setOptions(o);
      setMethod(o.paymentMethods[0]?.id ?? null);
    }).catch(() => {});
  }, []);

  return (
    <>
      <Text color={c.secondary}>
        {debt.type === 'receivable' ? 'Record a payment received' : 'Record a payment made'} · {money(debt.remaining)} remaining
      </Text>
      <TextField label="Amount (Rs.)" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" error={form.field('amount_to_settle')} />
      <SelectField label="Payment Method" value={method} error={form.field('payment_method_id')}
        options={(options?.paymentMethods ?? []).map((m) => ({ value: m.id, label: `${m.name} (${money(m.balance)})` }))} onChange={setMethod} />
      <TextField label="Note (Optional)" value={note} onChangeText={setNote} />
      {form.message ? <Text color={c.negative}>{form.message}</Text> : null}
      <ActionButton title="Confirm Settlement" icon="check_circle" loading={form.busy}
        onPress={() => form.submit(
          () => api('/debts/settle', { method: 'POST', body: { id: debt.id, amount_to_settle: amount.replace(',', '.'), payment_method_id: method, note: note || null } }),
          'Payment recorded', onDone,
        )} />
      <Button title="Back" variant="ghost" onPress={onBack} />
    </>
  );
}

function History({ debt, onBack }: { debt: Debt; onBack: () => void }) {
  const { c } = useTheme();
  const [payments, setPayments] = useState<DebtPayment[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<DebtPayment[]>(`/debts/${debt.id}/payments`).then(setPayments).catch((e: ApiError) => setError(e.message));
  }, [debt.id]);

  return (
    <>
      {error ? <Text color={c.negative}>{error}</Text> : !payments ? <Loading /> : payments.length === 0 ? <Text color={c.muted}>No payments recorded yet.</Text> : null}
      {payments?.map((p) => (
        <View key={p.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md }}>
          <View style={{ flex: 1 }}>
            <Text variant="label">{prettyDate(p.date)}</Text>
            <Text variant="caption" color={c.secondary}>{p.method}{p.notes ? ` · ${p.notes}` : ''}</Text>
          </View>
          <Text variant="label">{money(p.amount)}</Text>
        </View>
      ))}
      <Button title="Back" variant="ghost" onPress={onBack} />
    </>
  );
}

type Props = { debts: Debt[]; onDone: () => void; onMarkBad: (d: Debt) => void; onDelete: (d: Debt) => void };

/** Every debt with one party, and what can be done with each. */
export function PartySheet({ debts, onDone, onMarkBad, onDelete }: Props) {
  const { c } = useTheme();
  const [view, setView] = useState<{ kind: 'settle' | 'history'; debt: Debt } | null>(null);
  const back = () => setView(null);

  if (view?.kind === 'settle') return <Settle debt={view.debt} onBack={back} onDone={onDone} />;
  if (view?.kind === 'history') return <History debt={view.debt} onBack={back} />;

  const link = (label: string, onPress: () => void, color = c.accent) => (
    <Text key={label} accessibilityRole="button" variant="label" color={color} onPress={onPress} style={{ paddingVertical: space.xs }}>{label}</Text>
  );

  return (
    <>
      {debts.map((d) => (
        <View key={d.id} style={{ gap: space.xs, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: c.border }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md }}>
            <Text variant="label">{KIND[d.type]} · {d.status[0].toUpperCase() + d.status.slice(1)}</Text>
            <Text variant="heading">{money(d.amount)}</Text>
          </View>
          <Text variant="caption" color={c.secondary}>
            Due {prettyDate(d.dueDate)}{d.remaining > 0 && d.remaining < d.amount ? ` · ${money(d.remaining)} left` : ''}
          </Text>
          {d.notes ? <Text variant="caption" color={c.secondary}>{d.notes}</Text> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.lg }}>
            {isOpen(d) ? link(d.type === 'receivable' ? 'Receive' : 'Pay', () => setView({ kind: 'settle', debt: d })) : null}
            {isOpen(d) ? link('Mark bad', () => onMarkBad(d), c.warning) : null}
            {link('Payments', () => setView({ kind: 'history', debt: d }))}
            {link('Delete', () => onDelete(d), c.negative)}
          </View>
        </View>
      ))}
    </>
  );
}
