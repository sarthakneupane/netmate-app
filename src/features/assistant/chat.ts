import type { Message, Usage } from './types';

let sent = 0;

/** Sent with a message so the server recognises a retry and does nothing twice. */
export const clientId = () => `m-${Date.now()}-${++sent}-${Math.random().toString(36).slice(2, 8)}`;

export const retryId = (unsent: { id: string; text: string } | null, text: string) =>
  unsent?.text === text ? unsent.id : clientId();

/** A correction cancels the card it replaces, so the conversation has to be read again. */
export const withdrawsCard = (messages: Message[], reply: Message) =>
  !!reply.action && messages.some((m) => m.action?.status === 'pending' && m.id !== reply.id);

export const replaceAction = (messages: Message[], answer: Message) =>
  messages.map((m) => (m.id === answer.id ? { ...m, action: answer.action } : m));

/** Where the popup's "open full page" goes. */
export const fullPage = (conversation: number | null) => ({
  pathname: '/assistant' as const,
  params: (conversation ? { conversation: String(conversation) } : {}) as { conversation?: string },
});

export const conversationParam = (value: unknown) => (typeof value === 'string' && /^[1-9]\d*$/.test(value) ? Number(value) : null);

/** Today's allowance as bars; no percentage where there is no limit. */
export const meters = (usage: Usage) =>
  ([['Messages', usage.messages], ['Tokens', usage.tokens]] as const).map(([label, { used, limit }]) => ({
    label,
    text: `${used.toLocaleString('en-US')} of ${limit ? limit.toLocaleString('en-US') : 'no limit'}`,
    percent: limit ? Math.min(100, Math.floor((used * 100) / limit)) : null,
  }));

export const resetsIn = (usage: Usage, now = Date.now()) => {
  const minutes = Math.max(0, Math.ceil((Date.parse(usage.resets_at) - now) / 60000));
  return `Resets in ${minutes >= 60 ? `${Math.floor(minutes / 60)} hr ${minutes % 60} min` : `${minutes} min`}`;
};
