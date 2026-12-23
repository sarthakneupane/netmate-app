// Icon.tsx
import { SymbolView, SymbolViewProps } from 'expo-symbols';

export type IconName = Extract<SymbolViewProps['name'], object>['android'];

export function Icon({ name, color, size = 22 }: { name: NonNullable<IconName>; color: string; size?: number }) {
  return <SymbolView name={{ android: name, web: name }} tintColor={color} size={size} />;
}
