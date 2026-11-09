import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Runs an async action with re-entrancy protection.
 *
 * The ref guard (not the `busy` state) is what actually blocks a double tap: state
 * updates are asynchronous, so two taps in the same frame would both observe
 * `busy === false`. The ref flips synchronously inside the first call.
 *
 * The unmount guard prevents "setState on an unmounted component" when the user
 * navigates away while a save or a share sheet is still in flight.
 */
export function useAction<Args extends unknown[]>(
  action: (...args: Args) => Promise<void>,
): { run: (...args: Args) => void; busy: boolean } {
  const running = useRef(false);
  const mounted = useRef(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(
    (...args: Args) => {
      if (running.current) return;
      running.current = true;
      setBusy(true);
      void action(...args).finally(() => {
        running.current = false;
        if (mounted.current) setBusy(false);
      });
    },
    [action],
  );

  return { run, busy };
}

/**
 * A value created exactly once per component instance, used for stable new-record ids.
 *
 * `useState` with a lazy initialiser is the right tool here rather than a ref: the
 * factory runs on the first render only, the value never changes afterwards, and
 * nothing is read from a ref during render.
 */
export function useStableValue<T>(factory: () => T): T {
  const [value] = useState<T>(() => factory());
  return value;
}
