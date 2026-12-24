import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { money } from '@/lib/format';
import type { ExceededBudget } from '@/lib/types';
import { useTheme } from '@/theme';

/** Takes the form's place, so a sheet never has to open on top of another sheet. */
export function BudgetWarning({ budgets, onCancel, onProceed }: { budgets: ExceededBudget[]; onCancel: () => void; onProceed: () => void }) {
  const { c } = useTheme();
  return (
    <>
      <Text variant="heading">Budget limit exceeded</Text>
      <Text color={c.secondary}>Recording this expense will put you over the budget below.</Text>
      {budgets.map((b) => (
        <Card key={b.period}>
          <Text variant="heading">{b.category} ({b.period})</Text>
          <Text variant="caption" color={c.muted}>{b.window}</Text>
          <Text>Spent {money(b.spent)} of {money(b.limit)}</Text>
          <Text color={c.negative}>After this: {money(b.total_after)}, over by {money(b.over_by)}</Text>
        </Card>
      ))}
      <Button title="Save anyway" variant="danger" onPress={onProceed} />
      <Button title="Go back" variant="secondary" onPress={onCancel} />
    </>
  );
}
