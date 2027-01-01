import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Icon } from '@/components/ui/Icon';
import { radius, useTheme } from '@/theme';

/** The assistant's own colours: deep blue in the dark, pale blue in the light. */
export function useLook() {
  const { dark } = useTheme();
  return dark
    ? { top: '#0f1d33', bottom: '#060a12', surface: 'rgba(255,255,255,0.07)', border: 'rgba(255,255,255,0.12)', blue: '#2563eb', accent: '#4da3ff' }
    : { top: '#e4efff', bottom: '#ffffff', surface: 'rgba(15,40,80,0.06)', border: 'rgba(15,40,80,0.14)', blue: '#2563eb', accent: '#1d4ed8' };
}

/** The gradient behind a chat. */
export function Backdrop() {
  const look = useLook();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="chat-back" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={look.bottom} />
            <Stop offset="0.45" stopColor={look.top} />
            <Stop offset="1" stopColor={look.bottom} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#chat-back)" />
      </Svg>
    </View>
  );
}

export function Orb({ size }: { size: number }) {
  // Several orbs can be on screen at once, and in a browser they must not share one gradient.
  const fill = `chat-orb-${useId().replace(/\W/g, '')}`;
  return (
    <View style={{ width: size, height: size, borderRadius: radius.full, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px ${size / 2}px 0 #1e90ff55` }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={fill} cx="0.5" cy="0.85" r="0.9">
            <Stop offset="0" stopColor="#38bdf8" />
            <Stop offset="1" stopColor="#1e40af" />
          </RadialGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#${fill})`} />
      </Svg>
      <Icon name="auto_awesome" color="#ffffff" size={size * 0.46} />
    </View>
  );
}
