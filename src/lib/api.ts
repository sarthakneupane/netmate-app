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

async function request(path: string, opts: { method?: string; body?: unknown }, accept: string) {
  const headers: Record<string, string> = { Accept: accept };
  // A form sets its own type, with the boundary in it.
  const form = opts.body instanceof FormData;
  if (opts.body && !form) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (Platform.OS !== 'web') headers['User-Agent'] = `NetMate/1.0 (${Platform.OS === 'android' ? 'Android' : 'iPhone'})`;

  try {
    return await fetch(BASE + path, {
      method: opts.method ?? 'GET',
      headers,
      body: form ? (opts.body as FormData) : opts.body ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.');
  }
}

async function failure(res: Response, json: any, quiet = false): Promise<never> {
  if (res.status === 401 && token && !quiet) onUnauthorized();
  const errors = Object.fromEntries(
    Object.entries(json?.errors ?? {}).map(([k, v]) => [k, (v as string[])[0]]),
  );
  throw new ApiError(res.status, json?.message ?? 'Something went wrong.', errors, json);
}

/** `quiet` leaves the sign-in alone if this request is refused. */
export async function api<T>(path: string, opts: { method?: string; body?: unknown; quiet?: boolean } = {}): Promise<T> {
  const res = await request(path, opts, 'application/json');
  const json: any = await res.json().catch(() => null);
  return res.ok ? (json as T) : failure(res, json, opts.quiet);
}

/** For downloads such as CSV exports. */
export async function apiText(path: string): Promise<string> {
  // JSON stays acceptable so that errors come back as JSON rather than a redirect.
  const res = await request(path, {}, 'text/csv, application/json');
  return res.ok ? res.text() : failure(res, await res.json().catch(() => null));
}
