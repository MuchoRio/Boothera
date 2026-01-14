import type { CapturedShot } from '../types/booth';
import { computeCoverCropRect } from './layoutMath';

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const CAPTURE_TARGET_WIDTH = 1200;

function createShotId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `shot-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function drawCroppedToDataUrl(
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  targetAspect: number,
  mirror: boolean,
): string {
  const width = CAPTURE_TARGET_WIDTH;
  const height = Math.round(width / targetAspect);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D capture canvas.');
  }

  const crop = computeCoverCropRect(srcW, srcH, targetAspect);
  ctx.save();
  if (mirror) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);
  ctx.restore();

  return canvas.toDataURL('image/png');
}

export function captureVideoFrame(
  video: HTMLVideoElement,
  mirror: boolean,
  targetAspect: number,
): CapturedShot {
  if (video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
    throw new Error('Camera feed is not ready yet.');
  }

  const dataUrl = drawCroppedToDataUrl(
    video,
    video.videoWidth,
    video.videoHeight,
    targetAspect,
    mirror,
  );

  return {
    id: createShotId(),
    dataUrl,
    source: 'camera',
    capturedAt: Date.now(),
  };
}

function loadImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode uploaded image file.'));
    img.src = objectUrl;
  });
}

export async function loadImageFileAsShot(
  file: File,
  targetAspect: number,
): Promise<CapturedShot> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`Unsupported file type: ${file.name}`);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`Image exceeds 15 MB limit: ${file.name}`);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const dataUrl = drawCroppedToDataUrl(
      img,
      img.naturalWidth,
      img.naturalHeight,
      targetAspect,
      false,
    );
    return {
      id: createShotId(),
      dataUrl,
      source: 'upload',
      capturedAt: Date.now(),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
