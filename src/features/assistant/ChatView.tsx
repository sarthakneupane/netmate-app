import { useRef } from 'react';
import { Pressable, ScrollView, ScrollViewInstance, TextInput, View } from 'react-native';
import { Icon, IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { radius, space, useTheme } from '@/theme';
import { MessageBubble } from './MessageBubble';
import type { Chat } from './useChat';

const PROMPTS = ['How much did I spend this month?', 'How much money do I have?', 'How are my budgets?'];

function SquareButton({ label, icon, onPress, disabled }: { label: string; icon: NonNullable<IconName>; onPress: () => void; disabled: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({ width: 48, height: 48, borderRadius: radius.md, backgroundColor: c.text, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : pressed ? 0.7 : 1 })}>
      <Icon name={icon} color={c.background} />
    </Pressable>
  );
}

/** The messages and the box to write one. */
export function ChatView({ chat, bottomInset = 0 }: { chat: Chat; bottomInset?: number }) {
  const { c } = useTheme();
  const { messages, preferences, draft, setDraft, error, busy, deciding, voice, send, decide } = chat;
  const list = useRef<ScrollViewInstance>(null);
  const off = preferences?.enabled === false;
  return (
    <>
      <ScrollView
        ref={list}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: space.lg, gap: space.lg, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        {messages.length === 0 ? (
          <View style={{ gap: space.sm, paddingVertical: space.xl }}>
            <Text color={c.secondary} style={{ textAlign: 'center' }}>Tell me what you spent or received, or ask about your money.</Text>
            {PROMPTS.map((prompt) => (
              <Pressable key={prompt} accessibilityRole="button" onPress={() => send(prompt)} style={{ borderWidth: 1, borderColor: c.border, borderRadius: radius.md, padding: space.md }}>
                <Text style={{ textAlign: 'center' }}>{prompt}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        {messages.map((m) => <MessageBubble key={m.id} message={m} deciding={deciding} onDecide={(verb) => decide(m, verb)} />)}
        {busy ? <Text color={c.muted}>Thinking…</Text> : null}
      </ScrollView>

      <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.sm + bottomInset, gap: space.xs }}>
        {error ? <Text color={c.negative} accessibilityRole="alert">{error}</Text> : null}
        {off ? <Text color={c.warning}>The assistant is off. Turn it on from the history button on the full page.</Text> : null}
        {voice.state !== 'idle' ? <Text color={c.secondary}>{voice.state === 'recording' ? 'Recording… press stop when you are done.' : 'Writing it down…'}</Text> : null}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.sm }}>
          <TextInput
            accessibilityLabel="Message"
            value={draft}
            onChangeText={setDraft}
            placeholder="e.g. I spent 500 on petrol"
            placeholderTextColor={c.muted}
            maxLength={500}
            multiline
            style={{ flex: 1, minHeight: 48, maxHeight: 120, backgroundColor: c.input, color: c.text, borderColor: c.border, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.md, fontSize: 16 }}
          />
          {preferences?.voice_enabled ? (
            <SquareButton label={voice.state === 'recording' ? 'Stop' : 'Speak'} icon={voice.state === 'recording' ? 'stop' : 'mic'} onPress={voice.toggle} disabled={busy || off || voice.state === 'transcribing'} />
          ) : null}
          <SquareButton label="Send" icon="send" onPress={() => send(draft)} disabled={busy || off || voice.state !== 'idle' || !draft.trim()} />
        </View>
        {/* <Text variant="caption" color={c.muted}>Your message, category and account names and recent chat notes are sent to an AI service. A recording is turned into text and not kept.</Text> */}
      </View>
    </>
  );
}
