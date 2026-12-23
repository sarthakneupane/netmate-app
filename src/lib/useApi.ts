import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ApiError } from './api';

/**
 * Loads on focus and whenever `load` changes; the latest request wins.
 * `load` must be stable: define it outside the component or wrap it in useCallback.
 */
export function useApi<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const seq = useRef(0);

  const run = useCallback(async () => {
    const mine = ++seq.current;
    try {
      const result = await load();
      if (mine === seq.current) { setData(result); setError(null); }
    } catch (e) {
      if (mine === seq.current) setError(e as ApiError);
    } finally {
      if (mine === seq.current) { setLoading(false); setRefreshing(false); }
    }
  }, [load]);

  useFocusEffect(useCallback(() => { run(); }, [run]));

  const refresh = useCallback(() => { setRefreshing(true); run(); }, [run]);

  return { data, error, loading, refreshing, refresh };
}
