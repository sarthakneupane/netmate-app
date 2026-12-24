import { Host } from '@expo/ui';
import { ReactNode } from 'react';
import { useTheme } from '@/theme';

/** Every Expo UI control needs a Host. This one follows the app theme and takes its content's height. */
export function UiHost({ children }: { children: ReactNode }) {
  const { c, dark } = useTheme();
  return (
    <Host matchContents={{ vertical: true }} colorScheme={dark ? 'dark' : 'light'} seedColor={c.accent} style={{ alignSelf: 'stretch' }}>
      {children}
    </Host>
  );
}
