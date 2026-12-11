import { computeCoverCropRect, type CropRect } from './layoutMath';

export type CropAspectPresetId = 'original' | 'horizontal' | 'vertical' | 'square' | 'wide';

export interface CropTransformState {
  aspectPreset: CropAspectPresetId;
  zoom: number;
  offsetX: number;
  offsetY: number;
  flipX: boolean;
  flipY: boolean;
  rotationDeg: 0 | 90 | 180 | 270;
}

export const DEFAULT_CROP_STATE: CropTransformState = {
  aspectPreset: 'original',
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  flipX: false,
  flipY: false,
  rotationDeg: 0,
};

export const CROP_ASPECT_PRESETS: ReadonlyArray<{
  id: CropAspectPresetId;
  label: string;
  sub: string;
  ratio: number | null;
}> = [
  { id: 'original', label: 'Original', sub: 'As-is', ratio: null },
  { id: 'horizontal', label: 'Horizontal', sub: '4:3', ratio: 4 / 3 },
  { id: 'vertical', label: 'Vertical', sub: '3:4', ratio: 3 / 4 },
  { id: 'square', label: 'Square', sub: '1:1', ratio: 1 },
  { id: 'wide', label: 'Wide', sub: '16:9', ratio: 16 / 9 },
];

export function resolveTargetCropAspect(
  naturalW: number,
  naturalH: number,
  rotationDeg: 0 | 90 | 180 | 270,
  preset: CropAspectPresetId,
  lockedAspect?: number,
): number {
  if (typeof lockedAspect === 'number' && Number.isFinite(lockedAspect) && lockedAspect > 0) {
    return lockedAspect;
  }
  const spec = CROP_ASPECT_PRESETS.find((item) => item.id === preset);
  if (spec?.ratio) return spec.ratio;
  const orientedW = rotationDeg === 90 || rotationDeg === 270 ? naturalH : naturalW;
  const orientedH = rotationDeg === 90 || rotationDeg === 270 ? naturalW : naturalH;
  return orientedH > 0 ? Math.max(0.4, Math.min(2.4, orientedW / orientedH)) : 4 / 3;
}

export function computePanZoomCropRect(
  orientedW: number,
  orientedH: number,
  targetAspect: number,
  zoom: number,
  offsetX: number,
  offsetY: number,
): CropRect {
  const safeZoom = Math.min(3, Math.max(1, Number.isFinite(zoom) ? zoom : 1));
  const base = computeCoverCropRect(orientedW, orientedH, targetAspect);
  const sw = base.sw / safeZoom;
  const sh = base.sh / safeZoom;
  const maxPanX = Math.max(0, (orientedW - sw) / 2);
  const maxPanY = Math.max(0, (orientedH - sh) / 2);
  const safeOffX = Math.max(-1, Math.min(1, Number.isFinite(offsetX) ? offsetX : 0));
  const safeOffY = Math.max(-1, Math.min(1, Number.isFinite(offsetY) ? offsetY : 0));
  const centerX = orientedW / 2 - safeOffX * maxPanX;
  const centerY = orientedH / 2 - safeOffY * maxPanY;
  const sx = Math.max(0, Math.min(orientedW - sw, centerX - sw / 2));
  const sy = Math.max(0, Math.min(orientedH - sh, centerY - sh / 2));
  return { sx, sy, sw, sh };
}

export function drawEditedImageToCanvas(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dstW: number,
  dstH: number,
  state: CropTransformState,
  lockedAspect?: number,
): void {
  const natW = Math.max(1, img.naturalWidth);
  const natH = Math.max(1, img.naturalHeight);
  const rotatedSideways = state.rotationDeg === 90 || state.rotationDeg === 270;
  const orientedW = rotatedSideways ? natH : natW;
  const orientedH = rotatedSideways ? natW : natH;
  const targetAspect = resolveTargetCropAspect(natW, natH, state.rotationDeg, state.aspectPreset, lockedAspect);
  const crop = computePanZoomCropRect(orientedW, orientedH, targetAspect, state.zoom, state.offsetX, state.offsetY);

  const scaleX = dstW / crop.sw;
  const scaleY = dstH / crop.sh;

  ctx.clearRect(0, 0, dstW, dstH);
  ctx.save();
  ctx.translate(-crop.sx * scaleX, -crop.sy * scaleY);
  ctx.scale(scaleX, scaleY);
  ctx.translate(orientedW / 2, orientedH / 2);
  if (state.flipX || state.flipY) {
    ctx.scale(state.flipX ? -1 : 1, state.flipY ? -1 : 1);
  }
  ctx.rotate((state.rotationDeg * Math.PI) / 180);
  ctx.drawImage(img, -natW / 2, -natH / 2, natW, natH);
  ctx.restore();
}

export async function renderEditedImageDataUrl(
  imageUrl: string,
  state: CropTransformState,
  options: { lockedAspect?: number; maxWidth?: number } = {},
): Promise<{ dataUrl: string; aspect: number }> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not load image for cropping.'));
    el.src = imageUrl;
  });

  const aspect = resolveTargetCropAspect(
    img.naturalWidth,
    img.naturalHeight,
    state.rotationDeg,
    state.aspectPreset,
    options.lockedAspect,
  );
  const maxWidth = options.maxWidth ?? 1200;
  const width = Math.max(240, maxWidth);
  const height = Math.max(180, Math.round(width / aspect));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize crop canvas.');

  drawEditedImageToCanvas(ctx, img, width, height, state, options.lockedAspect);
  return { dataUrl: canvas.toDataURL('image/png'), aspect };
}
