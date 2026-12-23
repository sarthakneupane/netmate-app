import { Screen } from '@/components/ui/Screen';
import { EmptyState } from '@/components/ui/States';

export default function Debts() {
  return (
    <Screen title="Debts">
      <EmptyState title="Coming in the next update" hint="Debts are part of phase 2." />
    </Screen>
  );
}
