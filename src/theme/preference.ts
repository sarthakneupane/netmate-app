import { useSyncExternalStore } from 'react';
import { Appearance, Platform } from 'react-native';
import { themeStorage } from '@/lib/storage';

export type Scheme = 'light' | 'dark';

/** `null` follows the phone's setting. */
let preference: Scheme | null = null;
const listeners = new Set<() => void>();

function apply(next: Scheme) {
  preference = next;
  // Also switches the parts the system draws, such as dialogs and the keyboard. Browsers have no such override.
  if (Platform.OS !== 'web') Appearance.setColorScheme(next);
  listeners.forEach((listener) => listener());
}

themeStorage.get().then((saved) => {
  if (saved === 'light' || saved === 'dark') apply(saved);
});

export function setScheme(next: Scheme) {
  apply(next);
  themeStorage.set(next);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const read = () => preference;

export const useSchemePreference = () => useSyncExternalStore(subscribe, read, read);
