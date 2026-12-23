// Sheet.tsx — bottom sheet
import { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, space, useTheme } from '@/theme';
import { Text } from './Text';

export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: '#0008' }}>
        <Pressable accessibilityLabel="Close" style={{ flex: 1 }} onPress={onClose} />
        <ScrollView
          style={{ maxHeight: '80%', flexGrow: 0, backgroundColor: c.card, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg }}
          contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: space.lg + insets.bottom }}
          keyboardShouldPersistTaps="handled">
          <Text variant="heading">{title}</Text>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
