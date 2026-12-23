// States.tsx
import { View } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import { Button } from './Button';
import { Text } from './Text';

const box = { alignItems: 'center' as const, gap: space.sm, paddingVertical: space.xl * 2 };

/** Skeleton blocks shaped like the cards that are about to appear. */
export function Loading() {
  const { c } = useTheme();
  return (
    <View accessibilityLabel="Loading" style={{ gap: space.md }}>
      {[96, 72, 160].map((height) => (
        <View key={height} style={{ height, borderRadius: radius.md, backgroundColor: c.elevated }} />
      ))}
    </View>
  );
}
export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <View style={box}><Text style={{ textAlign: 'center' }}>{message}</Text><Button title="Try again" variant="secondary" onPress={onRetry} /></View>;
}
export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  const { c } = useTheme();
  return <View style={box}><Text variant="heading">{title}</Text>{hint ? <Text color={c.muted}>{hint}</Text> : null}</View>;
}
