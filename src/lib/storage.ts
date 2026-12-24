import * as SecureStore from 'expo-secure-store';

const item = (key: string) => ({
  get: () => SecureStore.getItemAsync(key),
  set: (v: string | null) => (v ? SecureStore.setItemAsync(key, v) : SecureStore.deleteItemAsync(key)),
});

export const storage = item('netmate.token');
export const themeStorage = item('netmate.theme');
export const lockStorage = item('netmate.fingerprint');
