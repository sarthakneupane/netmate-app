import { useCallback, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { notifyDataChanged } from '@/lib/dataChanged';
import { replaceAction, retryId, withdrawsCard } from './chat';
import type { Conversation, Message, Preferences, Usage } from './types';
import { useVoice } from './useVoice';

/** One chat: what is on screen and what can be done with it. The full screen and the popup each have one. */
export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversation, setConversation] = useState<number | null>(null);
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [deciding, setDeciding] = useState(false);
  const [usage, setUsage] = useState<Usage | null>(null);
  const unsent = useRef<{ id: string; text: string } | null>(null);
  // Which conversation is on screen, so a late answer for another one is dropped.
  const shown = useRef<number | null>(null);

  const heard = useCallback((text: string) => setDraft((typed) => [typed.trim(), text].filter(Boolean).join(' ').slice(0, 500)), []);
  const voice = useVoice(heard, setError);

  // Only for show: a failure here is not worth an error message.
  const loadUsage = useCallback(() => {
    api<Usage>('/ai/usage').then(setUsage).catch(() => {});
  }, []);

  const loadPreferences = useCallback(() => {
    loadUsage();
    api<Preferences>('/ai/preferences').then(setPreferences).catch((e: Error) => setError(e.message));
  }, [loadUsage]);

  const show = (id: number | null) => {
    shown.current = id;
    setConversation(id);
  };

  const reload = async (id: number) => {
    const data = await api<{ messages: Message[] }>(`/ai/conversations/${id}`);
    if (shown.current === id) setMessages(data.messages);
  };

  const startNew = () => { show(null); setMessages([]); setError(''); };
  const open = (id: number) => {
    startNew();
    show(id);
    reload(id).catch((e: Error) => setError(e.message));
  };
  // It may have moved on, or been deleted, on the full screen since it was last looked at.
  const refresh = () => {
    if (shown.current && !busy) reload(shown.current).catch(startNew);
  };

  const send = async (typed: string) => {
    const text = typed.trim();
    if (!text || busy || voice.state !== 'idle' || preferences?.enabled === false) return;
    const id = retryId(unsent.current, text);
    const from = shown.current;
    setBusy(true);
    setError('');
    setDraft('');
    setMessages((all) => [...all, { id, role: 'user', content: text, card: null, action: null }]);
    try {
      const data = await api<{ conversation: Conversation; message: Message }>('/ai/chat', {
        method: 'POST',
        body: { message: text, client_message_id: id, conversation_id: from },
      });
      unsent.current = null;
      if (data.message.action?.status === 'executed') notifyDataChanged();
      if (shown.current !== from) return;
      show(data.conversation.id);
      setMessages((all) => [...all, data.message]);
      if (withdrawsCard(messages, data.message)) await reload(data.conversation.id).catch(() => {});
    } catch (e) {
      // Nothing was stored: put the text back so it can be sent again.
      unsent.current = { id, text };
      setMessages((all) => all.filter((m) => m.id !== id));
      setDraft(text);
      setError((e as Error).message);
    } finally {
      setBusy(false);
      loadUsage();
    }
  };

  const decide = async (message: Message, verb: 'confirm' | 'reject') => {
    if (deciding || !message.action) return;
    setDeciding(true);
    setError('');
    try {
      const data = await api<{ message: Message }>(`/ai/actions/${message.action.id}/${verb}`, { method: 'POST' });
      setMessages((all) => replaceAction(all, data.message));
      if (data.message.action?.status === 'executed') notifyDataChanged();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDeciding(false);
    }
  };

  return { usage, messages, conversation, preferences, setPreferences, loadPreferences, draft, setDraft, error, busy, deciding, voice, startNew, open, refresh, send, decide };
}

export type Chat = ReturnType<typeof useChat>;
