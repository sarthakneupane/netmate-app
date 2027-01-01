import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { onToast } from '@/lib/toast';
import { radius, space, useTheme } from '@/theme';
import { Text } from './Text';

/** The snackbar is Android-only; this is its browser stand-in. */
export function ToastHost() {
  const { c } = useTheme();
  const [message, setMessage] = useState('');
  useEffect(() => onToast(setMessage), []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 3000);
    return () => clearTimeout(timer);
  }, [message]);
  if (!message) return null;
  return (
    <View accessibilityRole="alert" pointerEvents="none" style={{ position: 'absolute', left: space.lg, right: space.lg, bottom: 104, padding: space.md, borderRadius: radius.sm, backgroundColor: c.text }}>
      <Text color={c.background}>{message}</Text>
    </View>
  );
}
