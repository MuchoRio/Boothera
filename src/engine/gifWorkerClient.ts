import { createGifBlob, gifBytesToBlob } from './gifEncoder';

interface GifWorkerResponse {
  ok: boolean;
  buffer?: ArrayBuffer;
  error?: string;
}

/**
 * Encodes GIF frames on a dedicated Web Worker so the studio UI stays responsive,
 * falling back cleanly to main-thread encoding when Workers are unavailable.
 */
export async function encodeGifBlobAsync(
  frames: ReadonlyArray<ImageData>,
  width: number,
  height: number,
  delayMs = 125,
): Promise<Blob> {
  if (typeof Worker === 'undefined') {
    return createGifBlob(frames, width, height, delayMs);
  }

  let worker: Worker | null = null;
  try {
    worker = new Worker(new URL('./gifEncoder.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    return createGifBlob(frames, width, height, delayMs);
  }

  const copiedBuffers = frames.map((frame) => frame.data.slice().buffer);

  try {
    return await new Promise<Blob>((resolve, reject) => {
      if (!worker) {
        reject(new Error('GIF worker unavailable.'));
        return;
      }
      worker.onmessage = (event: MessageEvent<GifWorkerResponse>) => {
        if (event.data.ok && event.data.buffer) {
          resolve(gifBytesToBlob(new Uint8Array(event.data.buffer)));
        } else {
          reject(new Error(event.data.error ?? 'Failed to encode GIF.'));
        }
      };
      worker.onerror = (err) => {
        reject(new Error(err.message || 'GIF encoding worker crashed.'));
      };
      worker.postMessage({ buffers: copiedBuffers, width, height, delayMs }, copiedBuffers);
    });
  } catch {
    // Fall back to synchronous encoding if worker instantiation/execution fails at runtime.
    return createGifBlob(frames, width, height, delayMs);
  } finally {
    worker?.terminate();
  }
}
