import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthContext';
import { api } from '@/lib/api';
import { useSubmit } from '@/lib/useSubmit';
import { useTheme } from '@/theme';

export function NameForm({ onDone }: { onDone: () => void }) {
  const { user, reload } = useAuth();
  const { c } = useTheme();
  const form = useSubmit();
  const [name, setName] = useState(user?.name ?? '');

  return (
    <>
      <TextField label="Full Name" value={name} onChangeText={setName} maxLength={255} error={form.field('name')} />
      <Text variant="caption" color={c.secondary}>Email: {user?.email}. It cannot be changed, as on the website.</Text>
      {form.message ? <Text color={c.negative}>{form.message}</Text> : null}
      <ActionButton title="Save Changes" icon="check_circle" loading={form.busy}
        onPress={() => form.submit(async () => { await api('/profile', { method: 'PATCH', body: { name: name.trim() } }); await reload(); }, 'Profile updated', onDone)} />
    </>
  );
}
