import * as SecureStore from 'expo-secure-store';

const KEY = 'netmate.token';

export const storage = {
  get: () => SecureStore.getItemAsync(KEY),
  set: (v: string | null) => (v ? SecureStore.setItemAsync(KEY, v) : SecureStore.deleteItemAsync(KEY)),
};
