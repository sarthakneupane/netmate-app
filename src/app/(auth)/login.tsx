// src/app/(auth)/login.tsx
import { Link } from 'expo-router';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthContext';
import { ApiError } from '@/lib/api';
import { useTheme } from '@/theme';

export default function Login() {
  const { login } = useAuth();
  const { c } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (e) {
      setError(e as ApiError);
      setBusy(false);
    }
  };

  return (
    <Screen title="NetMate">
      <Text color={c.secondary}>Sign in to your account</Text>
      <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" error={error?.errors.email} />
      <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" error={error?.errors.password} onSubmitEditing={submit} />
      {error && !Object.keys(error.errors).length ? <Text color={c.negative}>{error.message}</Text> : null}
      <Button title="Sign in" onPress={submit} loading={busy} />
      <Link href="/forgot-password"><Text color={c.info}>Forgot password?</Text></Link>
      <Link href="/register"><Text color={c.info}>Create an account</Text></Link>
    </Screen>
  );
}
