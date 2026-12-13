import type { MotionPlaybackStyle } from '../types/booth';
import { encodeGifBlobAsync } from './gifWorkerClient';
import { MOTION_FPS, buildPlaybackSequence } from './motionCapture';

export interface AnimatedStripExportParams {
  frameCount: number;
  style: MotionPlaybackStyle;
  baseFilename: string;
  renderStepCanvas: (targetCanvas: HTMLCanvasElement, stepIdx: number) => Promise<void>;
}

const waitFrameMs = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function drawScaledStep(sourceCanvas: HTMLCanvasElement, maxDim: number): { canvas: HTMLCanvasElement; width: number; height: number } {
  const scale = Math.min(1, maxDim / Math.max(sourceCanvas.width, sourceCanvas.height));
  const width = Math.max(2, Math.round((sourceCanvas.width * scale) / 2) * 2);
  const height = Math.max(2, Math.round((sourceCanvas.height * scale) / 2) * 2);
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  if (ctx) ctx.drawImage(sourceCanvas, 0, 0, width, height);
  return { canvas: out, width, height };
}

export async function exportAnimatedStripGif(params: AnimatedStripExportParams): Promise<{ blob: Blob; filename: string }> {
  const sequence = buildPlaybackSequence(params.frameCount, params.style);
  if (sequence.length < 2) {
    throw new Error('Capture at least one Live Motion shot first.');
  }

  const workCanvas = document.createElement('canvas');
  const cachedByStep = new Map<number, ImageData>();
  const frames: ImageData[] = [];
  let targetW = 0;
  let targetH = 0;

  for (const stepIdx of sequence) {
    const cached = cachedByStep.get(stepIdx);
    if (cached) {
      frames.push(cached);
      continue;
    }
    await params.renderStepCanvas(workCanvas, stepIdx);
    const scaled = drawScaledStep(workCanvas, 520);
    if (targetW === 0) {
      targetW = scaled.width;
      targetH = scaled.height;
    }
    const ctx = scaled.canvas.getContext('2d');
    if (ctx) {
      const imgData = ctx.getImageData(0, 0, targetW, targetH);
      cachedByStep.set(stepIdx, imgData);
      frames.push(imgData);
    }
  }

  const blob = await encodeGifBlobAsync(frames, targetW, targetH, Math.round(1000 / MOTION_FPS));
  const stem = params.baseFilename.replace(/\.png$/i, '');
  return { blob, filename: `${stem}.gif` };
}

function selectSupportedVideoMime(): { mimeType: string; ext: 'mp4' | 'webm' } | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const candidates: Array<{ mimeType: string; ext: 'mp4' | 'webm' }> = [
    { mimeType: 'video/mp4;codecs=avc1', ext: 'mp4' },
    { mimeType: 'video/mp4', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
  ];
  for (const cand of candidates) {
    if (typeof MediaRecorder.isTypeSupported !== 'function' || MediaRecorder.isTypeSupported(cand.mimeType)) {
      return cand;
    }
  }
  return null;
}

export async function exportAnimatedStripVideo(params: AnimatedStripExportParams): Promise<{ blob: Blob; filename: string }> {
  const sequence = buildPlaybackSequence(params.frameCount, params.style);
  if (sequence.length < 2) {
    throw new Error('Capture at least one Live Motion shot first.');
  }
  const mime = selectSupportedVideoMime();
  if (!mime) {
    throw new Error('Browser video recording is not supported here. Use Save GIF instead.');
  }

  const workCanvas = document.createElement('canvas');
  const cachedByStep = new Map<number, HTMLCanvasElement>();
  const preRendered: HTMLCanvasElement[] = [];
  let width = 0;
  let height = 0;

  for (const stepIdx of sequence) {
    const cached = cachedByStep.get(stepIdx);
    if (cached) {
      preRendered.push(cached);
      continue;
    }
    await params.renderStepCanvas(workCanvas, stepIdx);
    const scaled = drawScaledStep(workCanvas, 900);
    if (width === 0) {
      width = scaled.width;
      height = scaled.height;
    }
    cachedByStep.set(stepIdx, scaled.canvas);
    preRendered.push(scaled.canvas);
  }

  const streamCanvas = document.createElement('canvas');
  streamCanvas.width = width;
  streamCanvas.height = height;
  const sCtx = streamCanvas.getContext('2d');
  if (!sCtx || typeof streamCanvas.captureStream !== 'function') {
    throw new Error('Canvas video capture is unavailable in this browser.');
  }

  sCtx.drawImage(preRendered[0]!, 0, 0, width, height);
  const stream = streamCanvas.captureStream(MOTION_FPS * 2);
  const recorder = new MediaRecorder(stream, {
    mimeType: mime.mimeType,
    videoBitsPerSecond: 3_200_000,
  });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopped = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mime.mimeType }));
    recorder.onerror = () => reject(new Error('Could not encode strip video.'));
  });

  recorder.start(100);
  const cycles = Math.max(2, Math.ceil((2.4 * MOTION_FPS) / preRendered.length));
  const stepMs = Math.round(1000 / MOTION_FPS);
  try {
    for (let c = 0; c < cycles; c += 1) {
      for (const frameCanvas of preRendered) {
        sCtx.clearRect(0, 0, width, height);
        sCtx.drawImage(frameCanvas, 0, 0, width, height);
        await waitFrameMs(stepMs);
      }
    }
  } finally {
    if (recorder.state !== 'inactive') recorder.stop();
    stream.getTracks().forEach((t) => t.stop());
  }

  const blob = await stopped;
  const stem = params.baseFilename.replace(/\.png$/i, '');
  return { blob, filename: `${stem}.${mime.ext}` };
}
