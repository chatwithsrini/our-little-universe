import { useCallback, useEffect, useRef } from 'react';

/**
 * setTimeout that is automatically cleared when the component unmounts,
 * so scene timelines never fire into a scene that's gone.
 */
export function useTimers() {
  const timers = useRef(new Set<number>());

  useEffect(() => {
    const set = timers.current;
    return () => {
      set.forEach((id) => window.clearTimeout(id));
      set.clear();
    };
  }, []);

  const after = useCallback((ms: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
    return id;
  }, []);

  const clearAll = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current.clear();
  }, []);

  return { after, clearAll };
}
