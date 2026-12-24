import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { ActionButton } from '@/components/ui/ActionButton';
import { Choice } from '@/components/ui/Choice';
import { DateField } from '@/components/ui/DateField';
import { SelectField } from '@/components/ui/SelectField';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api } from '@/lib/api';
import { isoDate } from '@/lib/format';
import type { Options } from '@/lib/types';
import { useSubmit } from '@/lib/useSubmit';
import { radius, space, useTheme } from '@/theme';

export function DebtForm({ parties, onDone }: { parties: string[]; onDone: () => void }) {
  const { c } = useTheme();
  const form = useSubmit();
  const [options, setOptions] = useState<Options | null>(null);
  const [type, setType] = useState<'receivable' | 'payable'>('receivable');
  const [party, setParty] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(isoDate(new Date()));
  const [method, setMethod] = useState<number | null>(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    api<Options>('/options').then((o) => {
      setOptions(o);
      setMethod((m) => m ?? o.paymentMethods[0]?.id ?? null);
    }).catch(() => {});
  }, []);

  const matches = party.trim()
    ? parties.filter((p) => p.toLowerCase().includes(party.trim().toLowerCase()) && p !== party).slice(0, 4)
    : [];

  return (
    <>
      <Choice value={type} options={[['receivable', 'Receivable'], ['payable', 'Payable']]} onChange={setType} />
      <Text variant="caption" color={c.secondary}>
        {type === 'receivable' ? 'You lent money: it leaves the chosen account.' : 'You borrowed money: it is added to the chosen account.'}
      </Text>
      <TextField label="Party Name" value={party} onChangeText={setParty} placeholder="e.g. Shristika" maxLength={255} error={form.field('party_name')} />
      {matches.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {matches.map((name) => (
            <Pressable key={name} accessibilityRole="button" onPress={() => setParty(name)} style={{ paddingHorizontal: space.md, paddingVertical: space.xs, borderRadius: radius.full, borderWidth: 1, borderColor: c.border }}>
              <Text variant="caption">{name}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: space.md }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <TextField label="Amount (Rs.)" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" error={form.field('amount')} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <DateField label="Due Date" value={date} onChange={setDate} error={form.field('due_date')} />
        </View>
      </View>
      <SelectField label="Payment Method" value={method} error={form.field('method')}
        options={(options?.paymentMethods ?? []).map((m) => ({ value: m.id, label: m.name }))} onChange={setMethod} />
      <TextField label="Notes (Optional)" value={notes} onChangeText={setNotes} placeholder="e.g. Shared dinner split" error={form.field('notes')} />
      {form.message ? <Text color={c.negative}>{form.message}</Text> : null}
      <ActionButton title="Save Debt Entry" icon="add_circle" loading={form.busy}
        onPress={() => form.submit(
          () => api('/debts', { method: 'POST', body: { type, party_name: party.trim(), amount: amount.replace(',', '.'), due_date: date, method, notes: notes || null } }),
          'Debt added', onDone,
        )} />
    </>
  );
}
