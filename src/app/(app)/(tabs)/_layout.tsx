import { useFocusEffect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useState } from 'react';
import { Easing, View } from 'react-native';
import { AssistantPopup } from '@/features/assistant/Popup';
import { useChat } from '@/features/assistant/useChat';
import { Dock } from '@/features/navigation/Dock';
import { useTheme } from '@/theme';

// Long enough to be followed by eye, and it settles gently instead of stopping short.
const SLIDE = { animation: 'timing', config: { duration: 280, easing: Easing.out(Easing.cubic) } } as const;

// The bar's own screens are built up front, so the first switch to one does not stutter while it is made.
const READY = { lazy: false } as const;

export default function TabsLayout() {
  const { c } = useTheme();
  const chat = useChat();
  const [asking, setAsking] = useState(false);

  // Read again on coming back, as the assistant may have been switched off meanwhile.
  useFocusEffect(chat.loadPreferences);
  const canAsk = Boolean(chat.preferences?.allowed && chat.preferences.enabled);

  const ask = () => {
    setAsking(true);
    chat.refresh();
  };

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        // The new screen slides in from the side its tab is on.
        screenOptions={{ headerShown: false, animation: 'shift', transitionSpec: SLIDE, sceneStyle: { backgroundColor: c.background } }} tabBar={(props) => <Dock {...props} onAssistant={canAsk ? ask : undefined} />}>
        <Tabs.Screen name="index" options={READY} />
        <Tabs.Screen name="analytics" options={READY} />
        <Tabs.Screen name="transactions" />
        <Tabs.Screen name="wallets" options={READY} />
        <Tabs.Screen name="stocks" />
        <Tabs.Screen name="debts" />
        <Tabs.Screen name="goals" />
        <Tabs.Screen name="profile" />
      </Tabs>
      {canAsk ? <AssistantPopup chat={chat} shown={asking} onClose={() => setAsking(false)} /> : null}
    </View>
  );
}
