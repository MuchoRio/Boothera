import { clampCameraBrightness, isWideZoom } from '../config/cameraOptics';
import type { CapturedShot } from '../types/booth';
import { computeContainDrawRect, computeZoomedCoverCropRect } from './layoutMath';

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const CAPTURE_TARGET_WIDTH = 1200;

export function assertImageUpload(file: Pick<File, 'name' | 'type' | 'size'>): void {
  if (!file.type.startsWith('image/')) {
    throw new Error(`Unsupported file type: ${file.name}`);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`Image exceeds 15 MB limit: ${file.name}`);
  }
}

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
  zoom = 1,
  brightnessPct = 100,
  isHardwareWideActive = false,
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

  const useContainWide = isWideZoom(zoom) && !isHardwareWideActive;
  const safeBrightness = clampCameraBrightness(brightnessPct);
  ctx.save();
  if (useContainWide) {
    ctx.fillStyle = '#161514';
    ctx.fillRect(0, 0, width, height);
  }
  if (safeBrightness !== 100) {
    ctx.filter = `brightness(${(safeBrightness / 100).toFixed(2)})`;
  }
  if (mirror) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  if (useContainWide) {
    const rect = computeContainDrawRect(srcW, srcH, width, height);
    ctx.drawImage(source, 0, 0, srcW, srcH, rect.dx, rect.dy, rect.dw, rect.dh);
  } else {
    const crop = computeZoomedCoverCropRect(srcW, srcH, targetAspect, isHardwareWideActive ? 1 : zoom);
    ctx.drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);
  }
  ctx.filter = 'none';
  ctx.restore();

  return canvas.toDataURL('image/png');
}

export function captureVideoFrame(
  video: HTMLVideoElement,
  mirror: boolean,
  targetAspect: number,
  zoom = 1,
  brightnessPct = 100,
  isHardwareWideActive = false,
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
    zoom,
    brightnessPct,
    isHardwareWideActive,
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
  assertImageUpload(file);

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

/**
 * Loads an uploaded image file, validates MIME and byte size, and downscales
 * preserving its natural aspect ratio to keep custom samples memory-safe.
 */
export async function loadImageFileAsDataUrl(file: File, maxDimension = 1280): Promise<string> {
  assertImageUpload(file);

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const natW = Math.max(1, img.naturalWidth);
    const natH = Math.max(1, img.naturalHeight);
    const scale = Math.min(1, maxDimension / Math.max(natW, natH));
    const width = Math.max(1, Math.round(natW * scale));
    const height = Math.max(1, Math.round(natH * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D image canvas.');
    }
    ctx.drawImage(img, 0, 0, width, height);
    return file.type === 'image/png'
      ? canvas.toDataURL('image/png')
      : canvas.toDataURL('image/jpeg', 0.9);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
