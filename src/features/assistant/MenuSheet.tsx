import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { Toggle } from '@/components/ui/Toggle';
import { api } from '@/lib/api';
import { radius, space, useTheme } from '@/theme';
import { meters, resetsIn } from './chat';
import type { Conversation, Preferences, Usage } from './types';

const SETTINGS: [Exclude<keyof Preferences, 'allowed'>, string][] = [
  ['enabled', 'Use the assistant'],
  ['auto_save', 'Save clear entries without asking'],
  ['voice_enabled', 'Voice input'],
];

type Props = {
  current: number | null;
  preferences: Preferences | null;
  usage: Usage | null;
  onPreferences: (next: Preferences) => void;
  onNew: () => void;
  onOpen: (id: number) => void;
  onClose: () => void;
};

/** Earlier conversations and the main settings. The rest of the settings are on the website. */
export function MenuSheet({ current, usage, preferences, onPreferences, onNew, onOpen, onClose }: Props) {
  const { c } = useTheme();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState<Conversation | null>(null);

  const attempt = (work: Promise<unknown>) => work.catch((e: Error) => setError(e.message));
  const load = () => attempt(api<{ data: Conversation[] }>('/ai/conversations').then((r) => setConversations(r.data)));
  useEffect(() => {
    api<{ data: Conversation[] }>('/ai/conversations').then((r) => setConversations(r.data)).catch((e: Error) => setError(e.message));
  }, []);

  const remove = (id: number) => attempt(api(`/ai/conversations/${id}`, { method: 'DELETE' }).then(() => {
    if (id === current) onNew();
    return load();
  }));

  const change = (name: keyof Preferences, value: boolean) =>
    attempt(api<Preferences>('/ai/preferences', { method: 'PATCH', body: { [name]: value } }).then(onPreferences));

  // The dialog takes the sheet's place, as the log out question does.
  if (removing) {
    return <ConfirmDialog visible title={`Delete “${removing.title}”?`} message="Its messages are deleted. Recorded entries are not affected." confirmLabel="Delete" onConfirm={() => { remove(removing.id); setRemoving(null); }} onCancel={() => setRemoving(null)} />;
  }

  return (
    <Sheet visible onClose={onClose} title="Assistant" closable>
      {error ? <Text color={c.negative}>{error}</Text> : null}
      <Button title="New chat" onPress={() => { onNew(); onClose(); }} />
      {preferences ? SETTINGS.map(([name, label]) => (
        <View key={name} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48 }}>
          <Text variant="label" style={{ flex: 1 }}>{label}</Text>
          <Toggle label={label} value={preferences[name]} onChange={(value) => change(name, value)} />
        </View>
      )) : null}
      {usage ? <Text variant="caption" color={c.secondary}>Usage today ({resetsIn(usage)})</Text> : null}

      {usage ? meters(usage).map((meter) => (
        <View key={meter.label} style={{ gap: space.xs }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.sm }}>
            <Text variant="label">{meter.label}</Text>
            <Text color={c.secondary}>{meter.text}</Text>
          </View>
          {meter.percent === null ? null : (
            <View style={{ height: 8, borderRadius: radius.full, backgroundColor: c.elevated, overflow: 'hidden' }}>
              <View style={{ height: 8, width: `${meter.percent}%`, backgroundColor: meter.percent >= 100 ? c.negative : meter.percent >= 80 ? c.warning : c.text }} />
            </View>
          )}
        </View>
      )) : null}
      <Text variant="caption" color={c.secondary}>Conversations</Text>
      {conversations.length === 0 ? <Text color={c.muted}>No conversations yet.</Text> : null}
      {conversations.map((conversation) => (
        <View key={conversation.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <Pressable accessibilityRole="button" style={{ flex: 1, minHeight: 44, justifyContent: 'center' }} onPress={() => { onOpen(conversation.id); onClose(); }}>
            <Text variant={conversation.id === current ? 'label' : 'body'} numberOfLines={1}>{conversation.title}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${conversation.title}`} hitSlop={8} onPress={() => setRemoving(conversation)}>
            <Icon name="delete" color={c.negative} size={20} />
          </Pressable>
        </View>
      ))}
    </Sheet>
  );
}
