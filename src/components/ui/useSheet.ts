import { useState } from 'react';

/**
 * State for one bottom sheet. `data` stays after closing, so the content is still there while the sheet
 * slides away; use `run` as the content's key so every opening starts fresh.
 */
export function useSheet<T>() {
  const [state, setState] = useState<{ data: T | null; open: boolean; run: number }>({ data: null, open: false, run: 0 });
  return {
    ...state,
    show: (data: T) => setState((s) => ({ data, open: true, run: s.run + 1 })),
    hide: () => setState((s) => ({ ...s, open: false })),
  };
}
