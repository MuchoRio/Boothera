import { getTemplateCutShape, type FrameGalleryTemplate } from '../config/frameGallery';
import { getLayoutPreset } from '../config/presets';
import { mediaGet, mediaSetChecked, STUDIO_MEDIA_KEYS } from './studioStorage';
import { drawSamplePortrait } from './frameGalleryPrimitives';
import { traceCutShapePath } from './frameShapes';
import type { LayoutId, StripGeometry } from '../types/booth';

export interface CustomPngFrame {
  id: string;
  name: string;
  layoutId: LayoutId;
  dataUrl: string;
  createdAt: number;
}

export async function loadCustomPngFrames(): Promise<CustomPngFrame[]> {
  const saved = await mediaGet<CustomPngFrame[]>(STUDIO_MEDIA_KEYS.customFrames);
  return Array.isArray(saved) ? saved : [];
}

export async function saveCustomPngFrames(frames: CustomPngFrame[]): Promise<void> {
  const res = await mediaSetChecked(STUDIO_MEDIA_KEYS.customFrames, frames);
  if (!res.ok) {
    throw new Error(res.quotaExceeded ? 'Storage full. Remove an uploaded frame to save more.' : (res.error ?? 'Could not save custom frame.'));
  }
}

/**
 * Reads an uploaded PNG/WebP overlay preserving its alpha transparency channel.
 * Downscales on canvas only if dimensions exceed maxDim, always re-encoding as PNG.
 */
export function readTransparentPngAsDataUrl(file: File, maxDim = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read uploaded frame file.'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) {
        reject(new Error('Empty image file.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid PNG/WebP image file.'));
      img.onload = () => {
        if (img.naturalWidth <= maxDim && img.naturalHeight <= maxDim) {
          resolve(rawUrl);
          return;
        }
        const ratio = Math.min(maxDim / img.naturalWidth, maxDim / img.naturalHeight);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function renderCustomPngFramePreview(
  canvas: HTMLCanvasElement,
  layoutId: LayoutId,
  overlayUrl: string,
  mode: 'empty' | 'sample',
  geometryScale: number,
  geometryCompute: (layout: ReturnType<typeof getLayoutPreset>, scale: number) => StripGeometry,
  shouldCancel?: () => boolean,
): void {
  const layout = getLayoutPreset(layoutId);
  const geometry = geometryCompute(layout, geometryScale);
  if (canvas.width !== geometry.width) canvas.width = geometry.width;
  if (canvas.height !== geometry.height) canvas.height = geometry.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const drawSlots = () => {
    ctx.clearRect(0, 0, geometry.width, geometry.height);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, geometry.width, geometry.height);
    geometry.cuts.forEach((cut, idx) => {
      const shape = getTemplateCutShape(null as FrameGalleryTemplate | null, idx) ?? 'rect';
      ctx.save();
      traceCutShapePath(ctx, cut.x, cut.y, cut.width, cut.height, cut.radius, shape);
      ctx.clip();
      if (mode === 'sample') drawSamplePortrait(ctx, cut.x, cut.y, cut.width, cut.height, idx);
      else {
        ctx.fillStyle = '#EFECE6';
        ctx.fillRect(cut.x, cut.y, cut.width, cut.height);
      }
      ctx.restore();
    });
  };

  drawSlots();
  const img = new Image();
  img.onload = () => {
    if (shouldCancel?.()) return;
    drawSlots();
    ctx.drawImage(img, 0, 0, geometry.width, geometry.height);
  };
  img.src = overlayUrl;
}
