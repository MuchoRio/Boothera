import { lazy, useEffect } from 'react';

const loadClassicWorkspace = () => import('../components/ClassicStripWorkspace');
const loadFrameGallery = () => import('../components/FrameGalleryView');
const loadSampleMatchWorkspace = () =>
  import('../components/SampleMatchWorkspace').then((m) => ({ default: m.SampleMatchWorkspace }));

export const ClassicStripWorkspace = lazy(loadClassicWorkspace);
export const FrameGalleryView = lazy(loadFrameGallery);
export const SampleMatchWorkspace = lazy(loadSampleMatchWorkspace);

/** Warms lazy route chunks during browser idle time so switching studio modes feels instant. */
export function usePreloadStudioChunks(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const warm = () => {
      if (cancelled) return;
      loadClassicWorkspace().catch(() => undefined);
      loadSampleMatchWorkspace().catch(() => undefined);
      loadFrameGallery().catch(() => undefined);
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(warm, { timeout: 900 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }
    const timerId = window.setTimeout(warm, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [enabled]);
}
