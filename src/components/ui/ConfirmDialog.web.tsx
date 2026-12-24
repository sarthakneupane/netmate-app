import { useTheme } from '@/theme';
import { Button } from './Button';
import type { ConfirmDialogProps } from './ConfirmDialog.types';
import { Sheet } from './Sheet';
import { Text } from './Text';

/** The alert dialog is Android-only; the browser asks in a bottom sheet. */
export function ConfirmDialog({ visible, title, message, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const { c } = useTheme();
  if (!visible) return null;
  return (
    <Sheet visible onClose={onCancel} title={title}>
      <Text color={c.secondary}>{message}</Text>
      <Button title={confirmLabel} variant="danger" onPress={onConfirm} />
      <Button title="Cancel" variant="secondary" onPress={onCancel} />
    </Sheet>
  );
}
