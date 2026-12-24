import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api, ApiError } from '@/lib/api';
import { useTheme } from '@/theme';

export function ForgotForm({ initial }: { initial: string }) {
  const { c } = useTheme();
  const [email, setEmail] = useState(initial);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      const res = await api<{ message: string }>('/auth/forgot-password', { method: 'POST', body: { email: email.trim() } });
      setMessage(res.message);
    } catch (e) {
      setMessage((e as ApiError).message);
    }
    setBusy(false);
  };

  return (
    <>
      <TextField label="Email Address" value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" />
      {message ? <Text color={c.secondary}>{message}</Text> : null}
      <ActionButton title="Send Reset Link" icon="mail" loading={busy} onPress={submit} />
    </>
  );
}
