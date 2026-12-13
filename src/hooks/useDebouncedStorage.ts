import { useEffect, useRef } from 'react';
import { storageSetChecked, type StudioStoreName } from '../engine/studioStorage';

export interface DebouncedStorageOptions {
  store?: StudioStoreName;
  onError?: (err: { quotaExceeded?: boolean; message: string }) => void;
}

/**
 * Persists serializable state to IndexedDB after hydration completes,
 * coalescing rapid updates via a short debounce timer and flushing on pagehide.
 */
export function useDebouncedStorage<T>(
  key: string,
  value: T,
  enabled: boolean,
  delayMs = 150,
  options?: DebouncedStorageOptions,
): void {
  const timerRef = useRef<number | null>(null);
  const firstRunRef = useRef(true);
  const latestRef = useRef(value);
  const pendingRef = useRef(false);
  const onErrorRef = useRef(options?.onError);
  const storeName: StudioStoreName = options?.store ?? 'kv';
  latestRef.current = value;
  onErrorRef.current = options?.onError;

  useEffect(() => {
    if (!enabled) return;
    const writeNow = () => {
      storageSetChecked(key, latestRef.current, storeName)
        .then((res) => {
          if (!res.ok) {
            onErrorRef.current?.({
              quotaExceeded: res.quotaExceeded,
              message: res.error ?? 'Storage write failed.',
            });
          }
        })
        .catch(() => undefined);
    };
    const flushPending = () => {
      if (!pendingRef.current) return;
      pendingRef.current = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      writeNow();
    };
    window.addEventListener('pagehide', flushPending);
    return () => {
      window.removeEventListener('pagehide', flushPending);
      flushPending();
    };
  }, [enabled, key, storeName]);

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
      storageSetChecked(key, latestRef.current, storeName)
        .then((res) => {
          if (!res.ok) {
            onErrorRef.current?.({
              quotaExceeded: res.quotaExceeded,
              message: res.error ?? 'Storage write failed.',
            });
          }
        })
        .catch(() => undefined);
    }, delayMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [delayMs, enabled, key, storeName, value]);
}
