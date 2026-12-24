import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { lockStorage } from '@/lib/storage';
import { authenticate, biometricsAvailable } from './biometrics';

/** Time away after which the app locks again. */
const AWAY_MS = 60_000;

/**
 * Keeps the saved sign-in behind the phone's fingerprint. The password is never stored;
 * turning this on only asks for a fingerprint before the app shows its screens.
 */
export function useFingerprintLock() {
  const [enabled, setEnabled] = useState(false);
  const [available, setAvailable] = useState(false);
  const [locked, setLocked] = useState(false);
  const leftAt = useRef<number | null>(null);

  /** Call once at startup, before showing anything, with whether a sign-in is saved. */
  const restore = useCallback(async (signedIn: boolean) => {
    const [possible, saved] = await Promise.all([biometricsAvailable(), lockStorage.get()]);
    setAvailable(possible);
    // Stays on if the fingerprint was removed since: the phone's PIN still unlocks it.
    setEnabled(saved === 'on');
    setLocked(signedIn && saved === 'on');
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') leftAt.current = Date.now();
      else if (state === 'active' && leftAt.current !== null) {
        if (Date.now() - leftAt.current >= AWAY_MS) setLocked(true);
        leftAt.current = null;
      }
    });
    return () => subscription.remove();
  }, [enabled]);

  const unlock = useCallback(async () => {
    if (await authenticate('Unlock NetMate')) setLocked(false);
  }, []);

  /** Asks for the fingerprint first, so it cannot be turned on by someone who could not unlock it. */
  const enable = useCallback(async (on: boolean) => {
    if (on && !(await authenticate('Turn on fingerprint login'))) return;
    await lockStorage.set(on ? 'on' : null);
    setEnabled(on);
  }, []);

  /** Lifts the lock without a fingerprint, after a password sign-in. */
  const release = useCallback(() => setLocked(false), []);

  const reset = useCallback(async () => {
    setEnabled(false);
    setLocked(false);
    await lockStorage.set(null);
  }, []);

  return { enabled, available, locked, restore, unlock, enable, reset, release };
}
