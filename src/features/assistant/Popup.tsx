import { useRouter } from 'expo-router';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { radius, space, useTheme } from '@/theme';
import { fullPage, messagesLeft } from './chat';
import { ChatView } from './ChatView';
import { Backdrop, Orb, useLook } from './look';
import type { useChat } from './useChat';

function HeaderButton({ label, icon, onPress }: { label: string; icon: NonNullable<IconName>; onPress: () => void }) {
  const { c } = useTheme();
  const look = useLook();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => ({ width: 36, height: 36, borderRadius: radius.full, backgroundColor: look.surface, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      <Icon name={icon} color={c.text} size={18} />
    </Pressable>
  );
}

/** The sheet opened from the middle of the bottom bar. */
export function AssistantPopup({ chat, shown, onClose }: { chat: ReturnType<typeof useChat>; shown: boolean; onClose: () => void }) {
  const { c } = useTheme();
  const look = useLook();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const router = useRouter();

  // Closing while recording still writes it down; it waits in the box.
  const close = () => {
    if (chat.voice.state === 'recording') chat.voice.toggle();
    onClose();
  };

  return (
    <Modal visible={shown} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <Pressable accessibilityLabel="Close the assistant" onPress={close} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View accessibilityViewIsModal style={{ width: '100%', maxWidth: 560, alignSelf: 'center', height: height * 0.82, flexShrink: 1, backgroundColor: look.bottom, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, borderWidth: 1, borderBottomWidth: 0, borderColor: look.border, overflow: 'hidden' }}>
          <Backdrop />
          <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: radius.full, backgroundColor: look.border, marginTop: space.sm }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md }}>
            <Orb size={36} />
            <View style={{ flex: 1 }}>
              <Text variant="heading">Assistant</Text>
              {chat.usage ? <Text variant="caption" color={c.secondary}>{messagesLeft(chat.usage)} messages today</Text> : null}
            </View>
            <HeaderButton label="Open full page" icon="open_in_full" onPress={() => { close(); router.navigate(fullPage(chat.conversation)); }} />
            <HeaderButton label="Close" icon="close" onPress={close} />
          </View>
          <ChatView chat={chat} compact bottomInset={insets.bottom} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
