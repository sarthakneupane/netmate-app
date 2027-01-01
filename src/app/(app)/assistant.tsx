import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { conversationParam, messagesLeft } from '@/features/assistant/chat';
import { ChatView } from '@/features/assistant/ChatView';
import { Backdrop, useLook } from '@/features/assistant/look';
import { MenuSheet } from '@/features/assistant/MenuSheet';
import { useChat } from '@/features/assistant/useChat';
import { useAuth } from '@/features/auth/AuthContext';
import { initials } from '@/lib/format';
import { radius, space, useTheme } from '@/theme';

export default function Assistant() {
  const { c } = useTheme();
  const look = useLook();
  const { user } = useAuth();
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

  const circle = { width: 44, height: 44, borderRadius: radius.full, borderWidth: 1, borderColor: look.border, alignItems: 'center' as const, justifyContent: 'center' as const };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: look.bottom }}>
      <Stack.Screen options={{ headerShown: false }} />
      <Backdrop />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: space.lg, paddingTop: insets.top + space.md, paddingBottom: space.sm }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={circle}>
          <Icon name="arrow_back" color={c.text} />
        </Pressable>
        {chat.usage ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`${messagesLeft(chat.usage)} messages used today`} onPress={() => setMenu(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, height: 44, paddingHorizontal: space.lg, borderRadius: radius.full, borderWidth: 1, borderColor: look.border }}>
            <Icon name="diamond" color={look.accent} size={16} />
            <Text variant="label">{messagesLeft(chat.usage)}</Text>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" accessibilityLabel="Conversations and settings" onPress={() => setMenu(true)} style={[circle, { borderColor: look.accent }]}>
          <Text variant="label">{initials(user?.name ?? '')}</Text>
        </Pressable>
      </View>
      {chat.preferences && !chat.preferences.allowed
        ? <Text color={c.secondary} style={{ textAlign: 'center', padding: space.xl }}>The assistant is not enabled for your account.</Text>
        : <ChatView chat={chat} bottomInset={insets.bottom} />}
      {menu ? <MenuSheet current={chat.conversation} usage={chat.usage} preferences={chat.preferences} onPreferences={chat.setPreferences} onNew={chat.startNew} onOpen={chat.open} onClose={() => setMenu(false)} /> : null}
    </KeyboardAvoidingView>
  );
}
