import { api, ApiError, setToken, setUnauthorizedHandler } from '../api';

const reply = (status: number, body: unknown) =>
  jest.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body });

afterEach(() => setToken(null));

it('sends the token and JSON body', async () => {
  globalThis.fetch = reply(200, { ok: 1 }) as any;
  setToken('abc');
  await api('/x', { method: 'POST', body: { a: 1 } });
  const [, init] = (globalThis.fetch as jest.Mock).mock.calls[0];
  expect(init.headers.Authorization).toBe('Bearer abc');
  expect(init.body).toBe('{"a":1}');
});

it('throws field errors on 422', async () => {
  globalThis.fetch = reply(422, { message: 'Bad', errors: { email: ['Taken'] } }) as any;
  await expect(api('/x')).rejects.toMatchObject({ status: 422, errors: { email: 'Taken' } });
});

it('signs out on 401 when a token was sent', async () => {
  const onOut = jest.fn();
  setUnauthorizedHandler(onOut);
  globalThis.fetch = reply(401, {}) as any;
  setToken('abc');
  await expect(api('/x')).rejects.toBeInstanceOf(ApiError);
  expect(onOut).toHaveBeenCalled();
});

it('reports a network failure as status 0', async () => {
  globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('offline')) as any;
  await expect(api('/x')).rejects.toMatchObject({ status: 0 });
});

it('sends a form as it is, for uploads', async () => {
  globalThis.fetch = reply(200, {}) as any;
  const form = new FormData();
  await api('/x', { method: 'POST', body: form });
  const [, init] = (globalThis.fetch as jest.Mock).mock.calls[0];
  expect(init.body).toBe(form);
  expect(init.headers['Content-Type']).toBeUndefined();
});
