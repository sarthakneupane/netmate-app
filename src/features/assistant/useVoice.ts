import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { audioForm } from './audioForm';

// Speech needs one channel; this keeps a full minute well under the server's upload limit.
const OPTIONS = { ...RecordingPresets.HIGH_QUALITY, numberOfChannels: 1, bitRate: 64000 };
const MAX_SECONDS = 60;

export type VoiceState = 'idle' | 'recording' | 'transcribing';

/** Records, sends the recording to be written down, and hands the text back to be checked. */
export function useVoice(onText: (text: string) => void, onError: (message: string) => void) {
  const recorder = useAudioRecorder(OPTIONS);
  const [state, setState] = useState<VoiceState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busy = useRef(false);

  const stop = useCallback(async () => {
    if (!busy.current) return;
    busy.current = false;
    if (timer.current) clearTimeout(timer.current);
    setState('transcribing');
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false });
      if (!recorder.uri) throw new Error('Nothing was recorded.');
      const { text } = await api<{ text: string }>('/ai/voice/transcribe', { method: 'POST', body: await audioForm(recorder.uri) });
      onText(text);
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setState('idle');
    }
  }, [recorder, onText, onError]);

  const start = async () => {
    try {
      const { granted } = await AudioModule.requestRecordingPermissionsAsync();
      if (!granted) return onError('Allow the microphone in your settings to speak.');
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      busy.current = true;
      setState('recording');
      timer.current = setTimeout(stop, MAX_SECONDS * 1000);
    } catch {
      onError('Could not use the microphone.');
    }
  };

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return { state, toggle: () => (state === 'recording' ? stop() : start()) };
}
