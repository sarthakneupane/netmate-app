// Screen.tsx
import { ReactNode } from 'react';
import { RefreshControl, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { space, useTheme } from '@/theme';
import { Text } from './Text';

type Props = { title?: string; children: ReactNode; scroll?: boolean; refreshing?: boolean; onRefresh?: () => void; right?: ReactNode };

export function Screen({ title, children, scroll = true, refreshing = false, onRefresh, right }: Props) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const header = title ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Text variant="title">{title}</Text>
      {right}
    </View>
  ) : null;
  const pad = { padding: space.lg, gap: space.md, paddingTop: insets.top + space.md, width: '100%' as const, maxWidth: 560, alignSelf: 'center' as const };

  if (!scroll) {
    return <View style={{ flex: 1, backgroundColor: c.background }}><View style={[pad, { flex: 1 }]}>{header}{children}</View></View>;
  }
  return (
    <KeyboardAwareScrollView
      bottomOffset={space.xl}
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[pad, { paddingBottom: space.xl * 2 }]}
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.text} /> : undefined}>
      {header}
      {children}
    </KeyboardAwareScrollView>
  );
}
