// src/app/verify-email.tsx
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthContext';
import { api, ApiError } from '@/lib/api';
import { useTheme } from '@/theme';

export default function VerifyEmail() {
  const { user, reload, logout } = useAuth();
  const { c } = useTheme();
  const [message, setMessage] = useState('');

  const resend = () =>
    api<{ message: string }>('/auth/email/resend', { method: 'POST' })
      .then((r) => setMessage(r.message))
      .catch((e: ApiError) => setMessage(e.message));

  return (
    <Screen title="Verify your email">
      <Text>We sent a link to {user?.email}. Open it, sign in on the page if asked, then come back.</Text>
      {message ? <Text color={c.secondary}>{message}</Text> : null}
      <Button title="I have verified" onPress={() => reload().catch((e: ApiError) => setMessage(e.message))} />
      <Button title="Resend email" variant="secondary" onPress={resend} />
      <Button title="Sign out" variant="ghost" onPress={logout} />
    </Screen>
  );
}
