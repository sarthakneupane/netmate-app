type Listener = () => void;

const listeners = new Set<Listener>();

/** Call after saving from somewhere that does not change screens, such as a bottom sheet. */
export const notifyDataChanged = () => listeners.forEach((listener) => listener());

export function onDataChanged(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
