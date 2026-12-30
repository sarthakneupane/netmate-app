import { useFocusEffect, useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { radius, space, useTheme } from '@/theme';
import { fullPage } from './chat';
import { ChatView } from './ChatView';
import { useChat } from './useChat';

function HeaderButton({ label, icon, onPress }: { label: string; icon: NonNullable<IconName>; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => ({ width: 40, height: 40, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      <Icon name={icon} color={c.text} size={20} />
    </Pressable>
  );
}

/** The floating button and the small chat it opens. `bottom` keeps it clear of the tab bar. */
export function Launcher({ bottom }: { bottom: number }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const router = useRouter();
  const chat = useChat();
  const [shown, setShown] = useState(false);

  // Read again on coming back, as the assistant may have been switched off meanwhile.
  useFocusEffect(chat.loadPreferences);

  if (!chat.preferences?.allowed || !chat.preferences.enabled) return null;

  const openPopup = () => {
    setShown(true);
    chat.refresh();
  };
  // Closing while recording still writes it down; it waits in the box.
  const close = () => {
    if (chat.voice.state === 'recording') chat.voice.toggle();
    setShown(false);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ask the assistant"
        onPress={openPopup}
        style={({ pressed }) => ({ position: 'absolute', right: space.lg, bottom, width: 52, height: 52, borderRadius: radius.full, backgroundColor: c.text, alignItems: 'center', justifyContent: 'center', elevation: 6, opacity: pressed ? 0.8 : 1 })}>
        <Icon name="chat" color={c.background} />
      </Pressable>
      <Modal visible={shown} transparent animationType="fade" onRequestClose={close}>
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'flex-end', paddingHorizontal: space.md, paddingBottom: space.md + insets.bottom, backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <Pressable accessibilityLabel="Close the assistant" onPress={close} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <View accessibilityViewIsModal style={{ width: Math.min(width - space.md * 2, 400), height: Math.min(560, height * 0.75), flexShrink: 1, backgroundColor: c.background, borderColor: c.border, borderWidth: 1, borderRadius: radius.md, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: space.lg, paddingRight: space.xs, borderBottomWidth: 1, borderColor: c.border }}>
              <Text variant="heading" style={{ flex: 1 }}>Assistant</Text>
              <HeaderButton label="New chat" icon="add" onPress={chat.startNew} />
              <HeaderButton label="Open full page" icon="open_in_full" onPress={() => { close(); router.navigate(fullPage(chat.conversation)); }} />
              <HeaderButton label="Close" icon="close" onPress={close} />
            </View>
            <ChatView chat={chat} />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
