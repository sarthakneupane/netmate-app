import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { conversationParam } from '@/features/assistant/chat';
import { ChatView } from '@/features/assistant/ChatView';
import { MenuSheet } from '@/features/assistant/MenuSheet';
import { useChat } from '@/features/assistant/useChat';
import { space, useTheme } from '@/theme';

export default function Assistant() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const chat = useChat();
  const [menu, setMenu] = useState(false);
  const from = conversationParam(useLocalSearchParams().conversation);
  const { loadPreferences, open } = chat;

  useEffect(() => {
    loadPreferences();
    if (from) open(from);
    // Only when the address changes: `open` is a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from]);

  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={insets.top + 56} style={{ flex: 1, backgroundColor: c.background }}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Conversations and settings" hitSlop={8} onPress={() => setMenu(true)} style={{ marginRight: Platform.OS === 'web' ? space.lg : 0 }}>
              <Icon name="history" color={c.text} />
            </Pressable>
          ),
        }}
      />
      {chat.preferences && !chat.preferences.allowed
        ? <Text color={c.secondary} style={{ textAlign: 'center', padding: space.xl }}>The assistant is not enabled for your account.</Text>
        : <ChatView chat={chat} bottomInset={insets.bottom} />}
      {menu ? <MenuSheet current={chat.conversation} usage={chat.usage} preferences={chat.preferences} onPreferences={chat.setPreferences} onNew={chat.startNew} onOpen={chat.open} onClose={() => setMenu(false)} /> : null}
    </KeyboardAvoidingView>
  );
}
