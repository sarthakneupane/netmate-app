import { BottomTabBarProps } from 'expo-router/js-tabs';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Icon, IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { Orb } from '@/features/assistant/look';
import { radius, space, useTheme } from '@/theme';
import { activeSlot, dockSlots, TabName } from './slots';
import { MoreSheet } from './MoreSheet';

const ON = '#ffffff';
const OFF = '#a1a1aa';
const GLOW = '#39ff14';
const ORB = 58;
/** How far the middle of the bar rises to cradle the assistant button. */
const RISE = 22;
const HUMP = 124;

const TABS: Record<TabName | 'more', { label: string; icon: NonNullable<IconName> }> = {
  index: { label: 'Home', icon: 'home' },
  analytics: { label: 'Analytics', icon: 'donut_large' },
  wallets: { label: 'Wallets', icon: 'account_balance_wallet' },
  more: { label: 'More', icon: 'more_horiz' },
};

function DockItem({ label, icon, active, onPress }: { label: string; icon: NonNullable<IconName>; active: boolean; onPress: () => void }) {
  const color = active ? ON : OFF;
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => ({ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xs, height: 68, opacity: pressed ? 0.6 : 1 })}>
      <Icon name={icon} color={color} size={24} />
      <Text variant="caption" color={color}>{label}</Text>
      {active ? <View style={{ position: 'absolute', bottom: 0, width: 40, height: 4, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: GLOW, boxShadow: `0 -4px 16px 2px ${GLOW}66` }} /> : null}
    </Pressable>
  );
}

/** The raised blue button in the middle of the bar. */
function AssistantItem({ color, onPress }: { color: string; onPress: () => void }) {
  return (
    <View style={{ flex: 1, height: 68, alignItems: 'center' }}>
      {/* Its own outline grows the bar upwards; the curve leaves and rejoins the top edge level. */}
      <View pointerEvents="none" style={{ position: 'absolute', top: -RISE, width: HUMP, height: RISE + 1 }}>
        <Svg width={HUMP} height={RISE + 1}>
          <Path d={`M0 ${RISE} C 24 ${RISE}, 24 0, ${HUMP / 2} 0 C ${HUMP - 24} 0, ${HUMP - 24} ${RISE}, ${HUMP} ${RISE} L ${HUMP} ${RISE + 1} L 0 ${RISE + 1} Z`} fill={color} />
        </Svg>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ask the assistant"
        onPress={onPress}
        style={({ pressed }) => ({ position: 'absolute', top: -RISE + 6, opacity: pressed ? 0.8 : 1 })}>
        <Orb size={ORB} />
      </Pressable>
      <Text variant="caption" color={OFF} style={{ position: 'absolute', bottom: 10 }}>Assistant</Text>
    </View>
  );
}

/** The bottom bar. `onAssistant` is left out for someone who may not use the assistant. */
export function Dock({ state, navigateToTab, onAssistant }: BottomTabBarProps & { onAssistant?: () => void }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [more, setMore] = useState(false);
  const active = activeSlot(state.routes[state.index].name, more);
  return (
    // Pulled up by the height of the rise, so screens run behind the curve rather than stopping above it.
    <View pointerEvents="box-none" style={{ marginTop: onAssistant ? -RISE : 0, paddingTop: onAssistant ? RISE : space.xs, paddingHorizontal: space.sm, paddingBottom: space.sm + insets.bottom }}>
      <View style={{ flexDirection: 'row', backgroundColor: c.dock, borderRadius: radius.lg, paddingHorizontal: space.xs }}>
        {dockSlots(Boolean(onAssistant)).map((slot) => {
          if (slot === 'assistant') return <AssistantItem key={slot} color={c.dock} onPress={onAssistant!} />;
          const route = state.routes.find((r) => r.name === slot);
          return <DockItem key={slot} {...TABS[slot]} active={active === slot} onPress={() => (route ? navigateToTab(route.key) : setMore(true))} />;
        })}
      </View>
      {more ? <MoreSheet onClose={() => setMore(false)} /> : null}
    </View>
  );
}
