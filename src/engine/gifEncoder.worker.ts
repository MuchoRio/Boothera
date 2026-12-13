import { encodeGifFramesFromBuffers } from './gifEncoder';

interface GifWorkerRequest {
  buffers: ArrayBuffer[];
  width: number;
  height: number;
  delayMs: number;
}

self.onmessage = (event: MessageEvent<GifWorkerRequest>) => {
  try {
    const { buffers, width, height, delayMs } = event.data;
    const views = buffers.map((buf) => new Uint8ClampedArray(buf));
    const encoded = encodeGifFramesFromBuffers(views, width, height, delayMs);
    const outBuffer = encoded.byteOffset === 0 && encoded.byteLength === encoded.buffer.byteLength
      ? (encoded.buffer as ArrayBuffer)
      : encoded.slice().buffer;
    (self as unknown as Worker).postMessage({ ok: true, buffer: outBuffer }, [outBuffer]);
  } catch (err) {
    (self as unknown as Worker).postMessage({
      ok: false,
      error: err instanceof Error ? err.message : 'GIF worker encoding failed.',
    });
  }
};
