// src/features/auth/AuthContext.tsx
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { api, setToken, setUnauthorizedHandler } from '@/lib/api';
import { storage } from '@/lib/storage';
import type { User } from '@/lib/types';

type Register = { name: string; email: string; password: string; password_confirmation: string };
type Auth = {
  user: User | null; ready: boolean;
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

  const clear = useCallback(async () => {
    setToken(null);
    setUser(null);
    await storage.set(null);
  }, []);

  const reload = useCallback(async () => {
    const { user } = await api<{ user: User }>('/auth/me');
    setUser(user);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => { clear(); });
    (async () => {
      const saved = await storage.get();
      if (saved) {
        setToken(saved);
        // A network failure keeps the saved token for the next start.
        await reload().catch(() => {});
      }
      setReady(true);
    })();
  }, [clear, reload]);

  const sign = useCallback(async (path: string, body: unknown) => {
    const res = await api<{ token: string; user: User }>(path, { method: 'POST', body });
    setToken(res.token);
    await storage.set(res.token);
    setUser(res.user);
  }, []);

  const value: Auth = {
    user, ready, reload,
    login: (email, password) => sign('/auth/login', { email, password }),
    register: (fields) => sign('/auth/register', fields),
    logout: async () => {
      await api('/auth/logout', { method: 'POST' }).catch(() => {});
      await clear();
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
