// src/features/auth/AuthContext.tsx
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { api, ApiError, setToken, setUnauthorizedHandler } from '@/lib/api';
import { storage } from '@/lib/storage';
import type { User } from '@/lib/types';

type Register = { name: string; email: string; password: string; password_confirmation: string };
type Auth = {
  user: User | null; ready: boolean;
  /** A saved sign-in exists but the server could not be reached to confirm it. */
  offline: boolean;
  retry: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (fields: Register) => Promise<void>;
  logout: () => Promise<void>;
  reload: () => Promise<void>;
};

const Ctx = createContext<Auth>(null as unknown as Auth);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [offline, setOffline] = useState(false);

  const clear = useCallback(async () => {
    setToken(null);
    setUser(null);
    await storage.set(null);
  }, []);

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
      if (saved) {
        setToken(saved);
        await retry();
      }
      setReady(true);
    })();
  }, [clear, retry]);

  const sign = useCallback(async (path: string, body: unknown) => {
    const res = await api<{ token: string; user: User }>(path, { method: 'POST', body });
    setToken(res.token);
    await storage.set(res.token);
    setUser(res.user);
  }, []);

  const value: Auth = {
    user, ready, offline, retry, reload,
    login: (email, password) => sign('/auth/login', { email, password }),
    register: (fields) => sign('/auth/register', fields),
    logout: async () => {
      await api('/auth/logout', { method: 'POST' }).catch(() => {});
      await clear();
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
