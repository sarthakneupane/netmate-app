import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthContext';
import { useTheme } from '@/theme';

export default function More() {
  const { user, logout } = useAuth();
  const { c } = useTheme();
  return (
    <Screen title="More">
      <Card>
        <Text variant="heading">{user?.name}</Text>
        <Text color={c.secondary}>{user?.email}</Text>
      </Card>
      <Button title="Sign out" variant="secondary" onPress={logout} />
    </Screen>
  );
}
