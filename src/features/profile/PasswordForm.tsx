import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api } from '@/lib/api';
import { useSubmit } from '@/lib/useSubmit';
import { useTheme } from '@/theme';

export function PasswordForm({ onDone }: { onDone: () => void }) {
  const { c } = useTheme();
  const form = useSubmit();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');

  return (
    <>
      <TextField label="Current Password" value={current} onChangeText={setCurrent} secureTextEntry autoCapitalize="none" error={form.field('current_password')} />
      <TextField label="New Password" value={next} onChangeText={setNext} secureTextEntry autoCapitalize="none" placeholder="At least 8 characters" error={form.field('password')} />
      <TextField label="Confirm New Password" value={again} onChangeText={setAgain} secureTextEntry autoCapitalize="none" />
      {form.message ? <Text color={c.negative}>{form.message}</Text> : null}
      <ActionButton title="Update Password" icon="key" loading={form.busy}
        onPress={() => form.submit(
          () => api('/profile/password', { method: 'PUT', body: { current_password: current, password: next, password_confirmation: again } }),
          'Password updated', onDone,
        )} />
    </>
  );
}
