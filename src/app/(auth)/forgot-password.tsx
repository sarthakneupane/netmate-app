// src/app/(auth)/forgot-password.tsx
import { Link } from 'expo-router';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { api, ApiError } from '@/lib/api';
import { useTheme } from '@/theme';

export default function Forgot() {
  const { c } = useTheme();
  const [email, setEmail] = useState('');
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
    <Screen title="Reset password">
      <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      {message ? <Text color={c.secondary}>{message}</Text> : null}
      <Button title="Send reset link" onPress={submit} loading={busy} />
      <Link href="/login"><Text color={c.info}>Back to sign in</Text></Link>
    </Screen>
  );
}
