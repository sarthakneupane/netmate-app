import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { PasswordField } from '@/components/ui/PasswordField';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { ApiError } from '@/lib/api';
import { useTheme } from '@/theme';
import { useAuth } from './AuthContext';

export function RegisterForm({ remember }: { remember: boolean }) {
  const { register } = useAuth();
  const { c } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      // The design has no second password box; the eye button lets the typing be checked instead.
      await register({ name: name.trim(), email: email.trim().toLowerCase(), password, password_confirmation: password }, remember);
    } catch (e) {
      setError(e as ApiError);
      setBusy(false);
    }
  };

  return (
    <>
      <TextField label="Full Name" value={name} onChangeText={setName} placeholder="Your name" error={error?.errors.name} />
      <TextField label="Email Address" value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" error={error?.errors.email} />
      <PasswordField label="Password" value={password} onChangeText={setPassword} placeholder="At least 8 characters" error={error?.errors.password} />
      {error && !Object.keys(error.errors).length ? <Text color={c.negative}>{error.message}</Text> : null}
      <ActionButton title="Get Started" icon="person_add" loading={busy} onPress={submit} />
    </>
  );
}
