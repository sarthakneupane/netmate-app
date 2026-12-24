const item = (key: string) => ({
  get: async () => globalThis.localStorage?.getItem(key) ?? null,
  set: async (v: string | null) => {
    if (v) globalThis.localStorage?.setItem(key, v);
    else globalThis.localStorage?.removeItem(key);
  },
});

export const storage = item('netmate.token');
export const themeStorage = item('netmate.theme');
export const lockStorage = item('netmate.fingerprint');
/** The account a new entry starts on. */
export const accountStorage = item('netmate.account');
