import { clientId, conversationParam, fullPage, meters, replaceAction, messagesLeft, resetsIn, retryId, SUGGESTIONS, withdrawsCard } from '../chat';
import type { Message } from '../types';

const card = (id: number, status: 'pending' | 'executed' = 'pending') =>
  ({ id, status, title: 'New entry', rows: [], warnings: [], note: null });
const message = (id: number, action: Message['action'] = null): Message =>
  ({ id, role: 'assistant', content: 'x', card: null, action });

it('makes ids the server accepts, different each time', () => {
  const a = clientId();
  expect(a).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
  expect(clientId()).not.toBe(a);
});

it('reuses the id of a failed message only when the same text is sent again', () => {
  const unsent = { id: 'abc', text: 'spent 500' };
  expect(retryId(unsent, 'spent 500')).toBe('abc');
  expect(retryId(unsent, 'spent 600')).not.toBe('abc');
});

it('notices that a reply may have withdrawn an earlier card', () => {
  expect(withdrawsCard([message(1, card(7))], message(2, card(8)))).toBe(true);
  expect(withdrawsCard([message(1, card(7, 'executed'))], message(2, card(8)))).toBe(false);
  expect(withdrawsCard([message(1, card(7))], message(2))).toBe(false);
});

it('redraws only the card the server answered about', () => {
  const next = replaceAction([message(1, card(7)), message(2, card(8))], message(1, card(7, 'executed')));
  expect(next.map((m) => m.action?.status)).toEqual(['executed', 'pending']);
});

it('opens the full screen on the same conversation', () => {
  expect(fullPage(null)).toEqual({ pathname: '/assistant', params: {} });
  expect(fullPage(7)).toEqual({ pathname: '/assistant', params: { conversation: '7' } });
});

it('takes a conversation from the address only when it is a real number', () => {
  expect(conversationParam('7')).toBe(7);
  expect(conversationParam(undefined)).toBeNull();
  expect(conversationParam('abc')).toBeNull();
  expect(conversationParam('-1')).toBeNull();
});

it('shows usage as used of allowed, with when it resets', () => {
  const now = Date.parse('2026-12-30T06:00:00Z');
  const usage = { messages: { used: 12, limit: 50 }, tokens: { used: 90000, limit: 100000 }, resets_at: '2026-12-30T18:15:00+00:00' };
  expect(meters(usage).map((m) => [m.label, m.text, m.percent])).toEqual([['Messages', '12 of 50', 24], ['Tokens', '90,000 of 100,000', 90]]);
  expect(resetsIn(usage, now)).toBe('Resets in 12 hr 15 min');
  expect(resetsIn({ ...usage, resets_at: '2026-12-30T06:20:00+00:00' }, now)).toBe('Resets in 20 min');
  expect(meters({ ...usage, messages: { used: 3, limit: null } })[0].percent).toBeNull();
});

it('counts messages against the allowance for the pill at the top', () => {
  const usage = { messages: { used: 6, limit: 75 }, tokens: { used: 0, limit: null }, resets_at: '2026-12-30T18:15:00+00:00' };
  expect(messagesLeft(usage)).toBe('6/75');
  expect(messagesLeft({ ...usage, messages: { used: 6, limit: null } })).toBe('6');
});

it('only starts the sentence for a new expense, and sends the questions', () => {
  expect(SUGGESTIONS.filter((s) => !s.send).map((s) => s.text)).toEqual(['I spent ']);
  expect(SUGGESTIONS.filter((s) => s.send)).toHaveLength(4);
});
