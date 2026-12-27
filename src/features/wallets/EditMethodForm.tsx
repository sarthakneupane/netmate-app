import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api } from '@/lib/api';
import type { Wallet } from '@/lib/types';
import { useSubmit } from '@/lib/useSubmit';
import { useTheme } from '@/theme';

/** Corrects an account's balance or details; which bank or wallet it is stays fixed. */
export function EditMethodForm({ method, onDone }: { method: Wallet; onDone: () => void }) {
  const { c } = useTheme();
  const form = useSubmit();
  const [details, setDetails] = useState(method.details ?? '');
  const [balance, setBalance] = useState(String(method.balance));

  return (
    <>
      <TextField label="Account / Phone" value={details} onChangeText={setDetails} placeholder="e.g. ••4821" maxLength={500} error={form.field('details')} />
      <TextField label="Balance (Rs.)" value={balance} onChangeText={setBalance} placeholder="0.00" keyboardType="decimal-pad" error={form.field('balance')} />
      <Text variant="caption" color={c.muted}>Changing the balance here does not add a transaction.</Text>
      {form.message ? <Text color={c.negative}>{form.message}</Text> : null}
      <ActionButton title="Save changes" icon="check_circle" loading={form.busy}
        onPress={() => form.submit(
          () => api(`/payment-methods/${method.id}`, { method: 'PUT', body: { payment_method_id: method.paymentMethodId, details, balance: balance.replace(',', '.') } }),
          'Payment method updated', onDone,
        )} />
    </>
  );
}
