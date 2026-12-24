import { BottomSheet, RNHostView } from '@expo/ui';
import { ReactNode } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { space, useTheme } from '@/theme';
import { Text } from './Text';

export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  return (
    <BottomSheet isPresented={visible} onDismiss={onClose} containerColor={c.card} contentPadding={0}>
      <RNHostView matchContents style={{ width: '100%' }}>
        <View>
          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            style={{ maxHeight: height * 0.75, flexGrow: 0 }}
            contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: space.lg + insets.bottom }}>
            <Text variant="heading">{title}</Text>
            {children}
          </ScrollView>
        </View>
      </RNHostView>
    </BottomSheet>
  );
}
