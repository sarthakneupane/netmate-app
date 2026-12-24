import { BottomSheet, RNHostView } from '@expo/ui';
import { ReactNode } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, space, useTheme } from '@/theme';
import { Icon } from './Icon';
import { Text } from './Text';

type Props = { visible: boolean; onClose: () => void; title: string; subtitle?: string; closable?: boolean; children: ReactNode };

export function Sheet({ visible, onClose, title, subtitle, closable, children }: Props) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  return (
    <BottomSheet isPresented={visible} onDismiss={onClose} containerColor={c.card} contentPadding={0}>
      <RNHostView matchContents={{ vertical: true }} style={{ width: '100%' }}>
        <View>
          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            style={{ maxHeight: height * 0.75, flexGrow: 0 }}
            contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.md, paddingBottom: space.lg + insets.bottom }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <View style={{ flex: 1 }}>
                <Text variant="heading">{title}</Text>
                {subtitle ? <Text variant="caption" color={c.muted}>{subtitle}</Text> : null}
              </View>
              {closable ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={{ width: 36, height: 36, borderRadius: radius.full, backgroundColor: c.elevated, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="close" color={c.text} size={20} />
                </Pressable>
              ) : null}
            </View>
            {children}
          </ScrollView>
        </View>
      </RNHostView>
    </BottomSheet>
  );
}
