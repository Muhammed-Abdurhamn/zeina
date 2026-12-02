import { useSyncExternalStore } from 'react';

/** Tiny module store: `const s = createStore(init)` → `s.use()`, `s.set(patch)`, `s.reset()`. */
export function createStore<T extends object>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();
  const get = () => state;
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };
  return {
    get,
    set(patch: Partial<T>) {
      state = { ...state, ...patch };
      listeners.forEach((l) => l());
    },
    reset: () => {
      state = initial;
      listeners.forEach((l) => l());
    },
    // Third arg = server snapshot (web SSR).
    use: () => useSyncExternalStore(subscribe, get, get),
  };
}
