import { Host, Switch } from '@expo/ui';
import { useTheme } from '@/theme';

export function Toggle({ label, value, onChange, disabled }: { label: string; value: boolean; onChange: (on: boolean) => void; disabled?: boolean }) {
  const { c, dark } = useTheme();
  return (
    <Host matchContents colorScheme={dark ? 'dark' : 'light'} seedColor={c.accent}>
      <Switch value={value} onValueChange={onChange} disabled={disabled} testID={label} />
    </Host>
  );
}
