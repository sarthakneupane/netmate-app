const KEY = 'netmate.token';

export const storage = {
  get: async () => globalThis.localStorage?.getItem(KEY) ?? null,
  set: async (v: string | null) => {
    if (v) globalThis.localStorage?.setItem(KEY, v);
    else globalThis.localStorage?.removeItem(KEY);
  },
};
