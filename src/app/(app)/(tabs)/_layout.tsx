// src/app/(app)/(tabs)/_layout.tsx
import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { radius, useTheme } from '@/theme';

const TABS: Record<string, { label: string; icon: NonNullable<IconName> }> = {
  index: { label: 'Home', icon: 'home' },
  transactions: { label: 'Transactions', icon: 'receipt_long' },
  debts: { label: 'Debts', icon: 'handshake' },
  more: { label: 'More', icon: 'menu' },
};

function TabBar({ state, navigation }: any) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const items = state.routes.map((route: { key: string; name: string }, i: number) => {
    const tab = TABS[route.name];
    const active = state.index === i;
    const color = active ? c.text : c.muted;
    return (
      <Pressable key={route.key} accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={() => navigation.navigate(route.name)} style={{ flex: 1, alignItems: 'center', gap: 2, minHeight: 48, justifyContent: 'center' }}>
        <Icon name={tab.icon} color={color} />
        <Text variant="caption" color={color}>{tab.label}</Text>
      </Pressable>
    );
  });
  items.splice(2, 0, (
    <View key="add" style={{ flex: 1, alignItems: 'center' }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Add transaction" onPress={() => router.push('/transaction-form')} style={{ width: 52, height: 52, borderRadius: radius.full, backgroundColor: c.text, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="add" color={c.background} size={28} />
      </Pressable>
    </View>
  ));
  return <View style={{ flexDirection: 'row', backgroundColor: c.card, borderTopWidth: 1, borderColor: c.border, paddingTop: 6, paddingBottom: 6 + insets.bottom }}>{items}</View>;
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="transactions" />
      <Tabs.Screen name="debts" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}
