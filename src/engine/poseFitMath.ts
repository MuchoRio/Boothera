import type { BlurEffectConfig } from '../config/blurEffect';
import type { SampleMatchConfig } from '../types/sampleMatch';
import { drawImageWithBlur } from './blurRenderer';
import { computeCoverCropRect } from './layoutMath';
import type { SampleMatchPanelRect } from './sampleMatchRenderer';

export function isPoseFitContainActive(
  config: Pick<SampleMatchConfig, 'panelRatio' | 'poseFit'>,
): boolean {
  return config.poseFit === 'fit' && Boolean(config.panelRatio && config.panelRatio !== 'auto');
}

export function computeContainDrawRect(
  srcW: number,
  srcH: number,
  dstX: number,
  dstY: number,
  dstW: number,
  dstH: number,
): { x: number; y: number; width: number; height: number } {
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) {
    return { x: dstX, y: dstY, width: dstW, height: dstH };
  }
  const srcAspect = srcW / srcH;
  const dstAspect = dstW / dstH;
  if (srcAspect > dstAspect) {
    const height = dstW / srcAspect;
    return { x: dstX, y: dstY + (dstH - height) / 2, width: dstW, height };
  }
  const width = dstH * srcAspect;
  return { x: dstX + (dstW - width) / 2, y: dstY, width, height: dstH };
}

export function hitTestSamplePanelAtPoint(
  normX: number,
  normY: number,
  geometry: { width: number; height: number; panels: ReadonlyArray<SampleMatchPanelRect> },
): SampleMatchPanelRect | null {
  if (normX < 0 || normX > 1 || normY < 0 || normY > 1 || geometry.width <= 0 || geometry.height <= 0) {
    return null;
  }
  const px = normX * geometry.width;
  const py = normY * geometry.height;
  for (const panel of geometry.panels) {
    if (
      panel.role === 'sample' &&
      px >= panel.x &&
      px <= panel.x + panel.width &&
      py >= panel.y &&
      py <= panel.y + panel.height
    ) {
      return panel;
    }
  }
  return null;
}

export function drawSamplePanelImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  panel: { x: number; y: number; width: number; height: number },
  filterCss: string,
  useContainBlur: boolean,
  blur?: BlurEffectConfig,
): void {
  const srcAspect = img.naturalWidth / img.naturalHeight;
  const dstAspect = panel.width / panel.height;
  if (!useContainBlur || Math.abs(srcAspect / dstAspect - 1) < 0.025) {
    const crop = computeCoverCropRect(img.naturalWidth, img.naturalHeight, dstAspect);
    drawImageWithBlur(ctx, img, crop, panel, filterCss, blur);
    return;
  }

  const coverCrop = computeCoverCropRect(img.naturalWidth, img.naturalHeight, dstAspect);
  const maxDim = 36;
  const tinyW = dstAspect >= 1 ? maxDim : Math.max(16, Math.round(maxDim * dstAspect));
  const tinyH = dstAspect >= 1 ? Math.max(16, Math.round(maxDim / dstAspect)) : maxDim;
  const blurCanvas = document.createElement('canvas');
  blurCanvas.width = tinyW;
  blurCanvas.height = tinyH;
  const bCtx = blurCanvas.getContext('2d');
  if (bCtx) {
    bCtx.drawImage(img, coverCrop.sx, coverCrop.sy, coverCrop.sw, coverCrop.sh, 0, 0, tinyW, tinyH);
  }

  const pad = Math.ceil(Math.max(panel.width, panel.height) * 0.08);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.filter = `blur(${Math.max(8, Math.round(panel.width * 0.028))}px) brightness(0.86) saturate(1.12)`;
  ctx.drawImage(blurCanvas, panel.x - pad, panel.y - pad, panel.width + pad * 2, panel.height + pad * 2);
  ctx.restore();

  ctx.fillStyle = 'rgba(18, 17, 16, 0.14)';
  ctx.fillRect(panel.x, panel.y, panel.width, panel.height);

  const fit = computeContainDrawRect(img.naturalWidth, img.naturalHeight, panel.x, panel.y, panel.width, panel.height);
  drawImageWithBlur(ctx, img, { sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight }, fit, filterCss, blur);
}
