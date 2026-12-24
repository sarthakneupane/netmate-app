import { useState } from 'react';
import { ApiError } from './api';
import { notifyDataChanged } from './dataChanged';
import { toast } from './toast';

/** Sends a form: toasts and reloads screens on success, keeps the server's errors otherwise. */
export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const submit = async (send: () => Promise<unknown>, message: string, done?: () => void) => {
    setBusy(true);
    setError(null);
    try {
      await send();
      toast(message);
      notifyDataChanged();
      done?.();
      setBusy(false);
    } catch (e) {
      setError(e as ApiError);
      setBusy(false);
    }
  };

  return {
    busy,
    submit,
    field: (name: string) => error?.errors[name],
    /** An error that belongs to no field. */
    message: error && !Object.keys(error.errors).length ? error.message : '',
  };
}
