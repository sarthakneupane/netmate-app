type Listener = (message: string) => void;

let listener: Listener | null = null;

/** Shows a short message from anywhere; the ToastHost at the root displays it. */
export const toast = (message: string) => listener?.(message);

export function onToast(next: Listener) {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
}
