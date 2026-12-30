import { BottomTabBarProps, Tabs } from 'expo-router/js-tabs';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { Launcher } from '@/features/assistant/Launcher';
import { MoreSheet } from '@/features/navigation/MoreSheet';
import { radius, useTheme } from '@/theme';

const TABS: Record<string, { label: string; icon: NonNullable<IconName> }> = {
  index: { label: 'Home', icon: 'home' },
  analytics: { label: 'Analytics', icon: 'donut_large' },
  transactions: { label: 'Activity', icon: 'receipt_long' },
  wallets: { label: 'Wallets', icon: 'account_balance_wallet' },
};

function DockItem({ label, icon, active, onPress }: { label: string; icon: NonNullable<IconName>; active: boolean; onPress: () => void }) {
  const { c } = useTheme();
  const color = active ? '#ffffff' : '#9ca3af';
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => ({ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: 52, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 3, borderRadius: radius.full, backgroundColor: active ? c.dockActive : 'transparent' }}>
        <Icon name={icon} color={color} />
      </View>
      <Text variant="caption" color={color}>{label}</Text>
    </Pressable>
  );
}

function Dock({ state, navigateToTab }: BottomTabBarProps) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [more, setMore] = useState(false);
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.dock, paddingHorizontal: 8, paddingTop: 8, paddingBottom: 8 + insets.bottom }}>
      {state.routes.map((route, i) => TABS[route.name] ? (
        <DockItem key={route.key} {...TABS[route.name]} active={!more && state.index === i} onPress={() => navigateToTab(route.key)} />
      ) : null)}
      {/* Screens reached from More have no tab of their own. */}
      <DockItem label="More" icon="more_horiz" active={more || !TABS[state.routes[state.index].name]} onPress={() => setMore(true)} />
      {more ? <MoreSheet onClose={() => setMore(false)} /> : null}
    </View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
      <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <Dock {...props} />}>
        <Tabs.Screen name="index" />
        <Tabs.Screen name="analytics" />
        <Tabs.Screen name="transactions" />
        <Tabs.Screen name="wallets" />
        <Tabs.Screen name="stocks" />
        <Tabs.Screen name="debts" />
        <Tabs.Screen name="goals" />
        <Tabs.Screen name="profile" />
      </Tabs>
      {/* Just above the tab bar. */}
      <Launcher bottom={insets.bottom + 80} />
    </View>
  );
}
