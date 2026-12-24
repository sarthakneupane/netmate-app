// src/features/auth/AuthContext.tsx
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { api, ApiError, setToken, setUnauthorizedHandler } from '@/lib/api';
import { storage } from '@/lib/storage';
import type { User } from '@/lib/types';
import { useFingerprintLock } from './useFingerprintLock';

type Register = { name: string; email: string; password: string; password_confirmation: string };
type Auth = {
  user: User | null; ready: boolean;
  /** A saved sign-in exists but the server could not be reached to confirm it. */
  offline: boolean;
  retry: () => Promise<void>;
  /** Without `remember` the sign-in lasts until the app is closed. */
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  register: (fields: Register, remember: boolean) => Promise<void>;
  logout: () => Promise<void>;
  reload: () => Promise<void>;
  fingerprint: { available: boolean; enabled: boolean; locked: boolean; asks: boolean; enable: (on: boolean) => Promise<void>; unlock: () => Promise<void> };
};

const Ctx = createContext<Auth>(null as unknown as Auth);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [offline, setOffline] = useState(false);

  const { restore, reset, ...fingerprint } = useFingerprintLock();

  const clear = useCallback(async () => {
    // The next account must sign in with its password and opt in for itself.
    await reset();
    setToken(null);
    setUser(null);
    await storage.set(null);
  }, [reset]);

  const reload = useCallback(async () => {
    const { user } = await api<{ user: User }>('/auth/me');
    setUser(user);
  }, []);

  const retry = useCallback(async () => {
    try {
      await reload();
      setOffline(false);
    } catch (e) {
      // 401 means the saved token is no longer valid; anything else is worth retrying.
      setOffline((e as ApiError).status !== 401);
    }
  }, [reload]);

  useEffect(() => {
    setUnauthorizedHandler(() => { clear(); });
    (async () => {
      const saved = await storage.get();
      await restore(!!saved);
      if (saved) {
        setToken(saved);
        await retry();
      }
      setReady(true);
    })();
  }, [clear, retry, restore]);

  const { locked, release, enabled, signOut } = fingerprint;
  const sign = useCallback(async (path: string, body: unknown, remember: boolean) => {
    const res = await api<{ token: string; user: User }>(path, { method: 'POST', body });
    if (locked) {
      // Signing in over a locked app ends the sign-in it was guarding.
      await api('/auth/logout', { method: 'POST', quiet: true }).catch(() => {});
      // App Lock stays on only for the same person.
      if (user?.id !== res.user.id) await reset();
    }
    setToken(res.token);
    await storage.set(remember ? res.token : null);
    setUser(res.user);
    setOffline(false);
    release();
  }, [locked, user, reset, release]);

  const value: Auth = {
    user, ready, offline, retry, reload, fingerprint,
    login: (email, password, remember) => sign('/auth/login', { email, password }, remember),
    register: (fields, remember) => sign('/auth/register', fields, remember),
    logout: async () => {
      // With App Lock on, a saved sign-in is kept for the fingerprint button instead of being ended.
      if (enabled && (await storage.get())) return signOut();
      await api('/auth/logout', { method: 'POST' }).catch(() => {});
      await clear();
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
