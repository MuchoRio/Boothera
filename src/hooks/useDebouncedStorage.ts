import { useEffect, useRef } from 'react';
import { storageSet } from '../engine/studioStorage';

/**
 * Persists serializable state to IndexedDB after hydration completes,
 * coalescing rapid updates via a short debounce timer and flushing on pagehide.
 */
export function useDebouncedStorage<T>(
  key: string,
  value: T,
  enabled: boolean,
  delayMs = 150,
): void {
  const timerRef = useRef<number | null>(null);
  const firstRunRef = useRef(true);
  const latestRef = useRef(value);
  const pendingRef = useRef(false);
  latestRef.current = value;

  useEffect(() => {
    if (!enabled) return;
    const flushPending = () => {
      if (!pendingRef.current) return;
      pendingRef.current = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      storageSet(key, latestRef.current).catch(() => undefined);
    };
    window.addEventListener('pagehide', flushPending);
    return () => {
      window.removeEventListener('pagehide', flushPending);
      flushPending();
    };
  }, [enabled, key]);

  useEffect(() => {
    if (!enabled) return;
    if (firstRunRef.current) {
      firstRunRef.current = false;
      return;
    }

    pendingRef.current = true;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      pendingRef.current = false;
      storageSet(key, latestRef.current).catch(() => undefined);
    }, delayMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [delayMs, enabled, key, value]);
}
