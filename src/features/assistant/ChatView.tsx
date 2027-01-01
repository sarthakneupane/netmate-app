import { useRef } from 'react';
import { Pressable, ScrollView, ScrollViewInstance, TextInput, View } from 'react-native';
import { Icon, IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { radius, space, useTheme } from '@/theme';
import { SUGGESTIONS } from './chat';
import { Orb, useLook } from './look';
import { MessageBubble } from './MessageBubble';
import type { Chat } from './useChat';

function RoundButton({ label, icon, onPress, disabled, color, fill }: { label: string; icon: NonNullable<IconName>; onPress: () => void; disabled?: boolean; color: string; fill?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({ width: 40, height: 40, borderRadius: radius.full, backgroundColor: fill ?? 'transparent', alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : pressed ? 0.6 : 1 })}>
      <Icon name={icon} color={color} />
    </Pressable>
  );
}

/** The messages and the box to write one. `compact` is the small chat over another screen. */
export function ChatView({ chat, bottomInset = 0, compact }: { chat: Chat; bottomInset?: number; compact?: boolean }) {
  const { c } = useTheme();
  const look = useLook();
  const { messages, preferences, draft, setDraft, error, busy, deciding, voice, send, decide } = chat;
  const list = useRef<ScrollViewInstance>(null);
  const off = preferences?.enabled === false;
  const empty = messages.length === 0;
  const column = { width: '100%' as const, maxWidth: 560, alignSelf: 'center' as const };
  return (
    <>
      <ScrollView
        ref={list}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[column, { flexGrow: 1, padding: space.lg, gap: space.lg }]}>
        {empty ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, paddingHorizontal: space.xl }}>
            <Orb size={compact ? 64 : 88} />
            <Text variant="heading" style={{ textAlign: 'center', marginTop: space.sm }}>Hello, how can I help?</Text>
            <Text color={c.secondary} style={{ textAlign: 'center' }}>Ask about your spending, balances and budgets, or tell me what you spent or received.</Text>
          </View>
        ) : null}
        {messages.map((m) => <MessageBubble key={m.id} message={m} deciding={deciding} onDecide={(verb) => decide(m, verb)} />)}
        {busy ? <Text color={c.muted}>Thinking…</Text> : null}
      </ScrollView>

      <View style={[column, { paddingHorizontal: space.md, paddingBottom: space.md + bottomInset, gap: space.sm }]}>
        {empty ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {SUGGESTIONS.map((s) => (
              <Pressable key={s.label} accessibilityRole="button" disabled={off || busy} onPress={() => (s.send ? send(s.text) : setDraft(s.text))}
                style={({ pressed }) => ({ paddingHorizontal: space.lg, paddingVertical: space.sm, borderRadius: radius.full, backgroundColor: look.surface, opacity: off ? 0.4 : pressed ? 0.6 : 1 })}>
                <Text variant="label">{s.label}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        {error ? <Text color={c.negative} accessibilityRole="alert">{error}</Text> : null}
        {off ? <Text color={c.warning}>The assistant is off. Turn it on from your picture on the full page.</Text> : null}
        {voice.state !== 'idle' ? <Text color={c.secondary}>{voice.state === 'recording' ? 'Recording… press stop when you are done.' : 'Writing it down…'}</Text> : null}
        <View style={{ backgroundColor: look.surface, borderColor: look.border, borderWidth: 1, borderRadius: radius.lg, padding: space.sm }}>
          <TextInput
            accessibilityLabel="Message"
            value={draft}
            onChangeText={setDraft}
            placeholder="e.g. I spent 500 on petrol"
            placeholderTextColor={c.muted}
            maxLength={500}
            multiline
            style={{ minHeight: 44, maxHeight: 120, color: c.text, paddingHorizontal: space.sm, paddingVertical: space.sm, fontSize: 16 }}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
            <RoundButton label="New chat" icon="add" color={c.secondary} onPress={chat.startNew} disabled={empty} />
            <View style={{ flex: 1 }} />
            {preferences?.voice_enabled ? (
              <RoundButton label={voice.state === 'recording' ? 'Stop' : 'Speak'} icon={voice.state === 'recording' ? 'stop' : 'mic'} color={voice.state === 'recording' ? c.negative : c.secondary} onPress={voice.toggle} disabled={busy || off || voice.state === 'transcribing'} />
            ) : null}
            <RoundButton label="Send" icon="send" color="#ffffff" fill={look.blue} onPress={() => send(draft)} disabled={busy || off || voice.state !== 'idle' || !draft.trim()} />
          </View>
        </View>
        {/* <Text variant="caption" color={c.muted}>Your message, category and account names and recent chat notes are sent to an AI service. A recording is turned into text and not kept.</Text> */}
      </View>
    </>
  );
}
