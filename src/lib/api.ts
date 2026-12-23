import { Platform } from 'react-native';

const BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://netmate.test/api/v1';

let token: string | null = null;
let onUnauthorized: () => void = () => {};

export const setToken = (t: string | null) => { token = t; };
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn; };

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors: Record<string, string> = {},
    public body: any = null,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (opts.body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (Platform.OS !== 'web') headers['User-Agent'] = `NetMate/1.0 (${Platform.OS === 'android' ? 'Android' : 'iPhone'})`;

  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.');
  }

  const json: any = await res.json().catch(() => null);
  if (res.ok) return json as T;

  if (res.status === 401 && token) onUnauthorized();
  const errors = Object.fromEntries(
    Object.entries(json?.errors ?? {}).map(([k, v]) => [k, (v as string[])[0]]),
  );
  throw new ApiError(res.status, json?.message ?? 'Something went wrong.', errors, json);
}
