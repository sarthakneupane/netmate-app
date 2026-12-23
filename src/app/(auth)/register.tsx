// src/app/(auth)/register.tsx
import { Link } from 'expo-router';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthContext';
import { ApiError } from '@/lib/api';
import { useTheme } from '@/theme';

export default function Register() {
  const { register } = useAuth();
  const { c } = useTheme();
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [key]: v }));

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await register({ ...form, email: form.email.trim().toLowerCase() });
    } catch (e) {
      setError(e as ApiError);
      setBusy(false);
    }
  };

  return (
    <Screen title="Create account">
      <TextField label="Name" value={form.name} onChangeText={set('name')} error={error?.errors.name} />
      <TextField label="Email" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" error={error?.errors.email} />
      <TextField label="Password" value={form.password} onChangeText={set('password')} secureTextEntry error={error?.errors.password} />
      <TextField label="Confirm password" value={form.password_confirmation} onChangeText={set('password_confirmation')} secureTextEntry />
      {error && !Object.keys(error.errors).length ? <Text color={c.negative}>{error.message}</Text> : null}
      <Button title="Create account" onPress={submit} loading={busy} />
      <Link href="/login"><Text color={c.info}>I already have an account</Text></Link>
    </Screen>
  );
}
