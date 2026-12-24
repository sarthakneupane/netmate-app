import { AlertDialog, Text, TextButton } from '@expo/ui/jetpack-compose';
import { useTheme } from '@/theme';
import type { ConfirmDialogProps } from './ConfirmDialog.types';
import { UiHost } from './UiHost';

export function ConfirmDialog({ visible, title, message, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const { c } = useTheme();
  if (!visible) return null;
  return (
    <UiHost>
      <AlertDialog onDismissRequest={onCancel}>
        <AlertDialog.Title><Text>{title}</Text></AlertDialog.Title>
        <AlertDialog.Text><Text>{message}</Text></AlertDialog.Text>
        <AlertDialog.ConfirmButton>
          <TextButton onClick={onConfirm}><Text color={c.negative}>{confirmLabel}</Text></TextButton>
        </AlertDialog.ConfirmButton>
        <AlertDialog.DismissButton>
          <TextButton onClick={onCancel}><Text>Cancel</Text></TextButton>
        </AlertDialog.DismissButton>
      </AlertDialog>
    </UiHost>
  );
}
