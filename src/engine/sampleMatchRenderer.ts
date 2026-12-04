import { buildSampleMatchPanels, clampSamplePanelAspect } from '../config/sampleLibrary';
import type {
  CapturedShot,
  FilterPreset,
  FramePreset,
  GrainLevel,
  PaperBackgroundConfig,
} from '../types/booth';
import type { SampleMatchConfig, SampleMatchPanelSpec } from '../types/sampleMatch';
import { drawOrganicFilmGrain, resolveGrainAlpha } from './filmGrain';
import { clampCaption, computeCoverCropRect, formatDateStamp, formatLedDateStamp } from './layoutMath';
import { drawFooterReadabilityPill, drawPaperBackground } from './paperRenderer';

export interface SampleMatchPanelRect extends SampleMatchPanelSpec {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SampleMatchGeometry {
  width: number;
  height: number;
  paddingX: number;
  footerY: number;
  footerHeight: number;
  panelRadius: number;
  panels: SampleMatchPanelRect[];
}

export interface SampleMatchRenderOptions {
  config: SampleMatchConfig;
  pairSampleUrls: ReadonlyArray<string | null>;
  pairAspects?: ReadonlyArray<number>;
  userShots: ReadonlyArray<CapturedShot | null>;
  filter: FilterPreset;
  frame: FramePreset;
  paperBackground?: PaperBackgroundConfig;
  grainLevel: GrainLevel;
  vignette: boolean;
  ledDateStamp: boolean;
  caption: string;
  showDateStamp: boolean;
  scale?: number;
  date?: Date;
  shouldAbort?: () => boolean;
}

const sampleImageCache = new Map<string, HTMLImageElement>();

function loadCachedSampleImage(src: string): Promise<HTMLImageElement> {
  const cached = sampleImageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (sampleImageCache.size > 24) {
        const oldest = sampleImageCache.keys().next().value;
        if (oldest) sampleImageCache.delete(oldest);
      }
      sampleImageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => reject(new Error('Failed to load sample image.'));
    img.src = src;
  });
}

function drawVignette(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const grad = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.hypot(w, h) * 0.2, x + w / 2, y + h / 2, Math.hypot(w, h) * 0.55);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(12,10,9,0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
}

export function computeSampleMatchGeometry(
  config: SampleMatchConfig,
  scale = 1,
  pairAspects?: ReadonlyArray<number>,
): SampleMatchGeometry {
  const safeScale = Math.max(0.25, scale);
  const framed = config.frameStyle === 'framed';
  const width = Math.round(720 * safeScale);
  const paddingX = framed ? Math.round(28 * safeScale) : 0;
  const paddingTop = framed ? Math.round(28 * safeScale) : 0;
  const intraGap = framed ? Math.round(8 * safeScale) : 0;
  const interPairGap = framed ? Math.round(22 * safeScale) : 0;
  const footerHeight = framed ? Math.round(78 * safeScale) : 0;
  const panelRadius = framed ? Math.round(8 * safeScale) : 0;

  const panelWidth = width - paddingX * 2;
  const specs = buildSampleMatchPanels(config.pairCount, config.samplePosition);

  let cursorY = paddingTop;
  const panels: SampleMatchPanelRect[] = specs.map((spec, idx) => {
    const aspect = clampSamplePanelAspect(pairAspects?.[spec.pairIndex]);
    const panelHeight = Math.round(panelWidth / aspect);
    if (idx > 0) {
      const prevPair = specs[idx - 1]?.pairIndex ?? 0;
      cursorY += spec.pairIndex !== prevPair ? interPairGap : intraGap;
    }
    const rect: SampleMatchPanelRect = {
      ...spec,
      x: paddingX,
      y: cursorY,
      width: panelWidth,
      height: panelHeight,
    };
    cursorY += panelHeight;
    return rect;
  });

  const footerY = cursorY;
  const height = framed ? footerY + footerHeight : cursorY;

  return { width, height, paddingX, footerY, footerHeight, panelRadius, panels };
}

export async function renderSampleMatchCanvas(
  canvas: HTMLCanvasElement,
  options: SampleMatchRenderOptions,
): Promise<void> {
  const scale = options.scale ?? 1;
  const [sampleImgs, userImgs, loadedPaper] = await Promise.all([
    Promise.all(
      options.pairSampleUrls.map((url) =>
        url ? loadCachedSampleImage(url).catch(() => null) : Promise.resolve(null),
      ),
    ),
    Promise.all(
      options.userShots.map((shot) =>
        shot ? loadCachedSampleImage(shot.dataUrl).catch(() => null) : Promise.resolve(null),
      ),
    ),
    options.config.frameStyle === 'framed' && options.paperBackground?.mode === 'image' && options.paperBackground.imageDataUrl
      ? loadCachedSampleImage(options.paperBackground.imageDataUrl).catch(() => null)
      : Promise.resolve(null),
  ]);
  if (options.shouldAbort?.()) return;

  const resolvedAspects = Array.from({ length: options.config.pairCount }, (_, idx) => {
    const img = sampleImgs[idx];
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      return clampSamplePanelAspect(img.naturalWidth / img.naturalHeight);
    }
    return clampSamplePanelAspect(options.pairAspects?.[idx]);
  });

  const geometry = computeSampleMatchGeometry(options.config, scale, resolvedAspects);
  if (canvas.width !== geometry.width) canvas.width = geometry.width;
  if (canvas.height !== geometry.height) canvas.height = geometry.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, geometry.width, geometry.height);
  if (options.config.frameStyle === 'framed') {
    drawPaperBackground(ctx, geometry.width, geometry.height, options.frame, options.paperBackground, loadedPaper, scale);
  } else {
    ctx.fillStyle = '#161514';
    ctx.fillRect(0, 0, geometry.width, geometry.height);
  }

  for (const panel of geometry.panels) {
    const isSample = panel.role === 'sample';
    const img = isSample ? (sampleImgs[panel.pairIndex] ?? null) : (userImgs[panel.userShotIndex] ?? null);
    const applyFilter = !isSample || !options.config.filterOnlyUser;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(panel.x, panel.y, panel.width, panel.height, geometry.panelRadius);
    ctx.clip();

    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const crop = computeCoverCropRect(img.naturalWidth, img.naturalHeight, panel.width / panel.height);
      ctx.filter = applyFilter ? options.filter.cssFilter : 'none';
      ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, panel.x, panel.y, panel.width, panel.height);
      ctx.filter = 'none';
      if (applyFilter && options.filter.overlayRgba) {
        ctx.fillStyle = options.filter.overlayRgba;
        ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
      }
      if (applyFilter) {
        drawOrganicFilmGrain(
          ctx, panel.x, panel.y, panel.width, panel.height,
          resolveGrainAlpha(options.grainLevel, options.filter.grainAlpha),
          panel.panelIndex,
        );
      }
      if (options.vignette && (!isSample || !options.config.filterOnlyUser)) {
        drawVignette(ctx, panel.x, panel.y, panel.width, panel.height);
      }
      if (!isSample && options.ledDateStamp) {
        ctx.font = `600 ${Math.max(10, Math.round(12 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = 'rgba(255, 134, 48, 0.92)';
        ctx.fillText(formatLedDateStamp(options.date), panel.x + panel.width - 10 * scale, panel.y + panel.height - 8 * scale);
      }
    } else {
      ctx.fillStyle = options.frame.slotBgColor;
      ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
      ctx.fillStyle = options.frame.mutedInkColor;
      ctx.font = `600 ${Math.max(13, Math.round(panel.height * 0.11))}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(panel.label, panel.x + panel.width / 2, panel.y + panel.height / 2);
    }
    ctx.restore();
  }

  if (options.config.frameStyle === 'framed' && geometry.footerHeight > 0) {
    drawFooterReadabilityPill(ctx, geometry.width, geometry.footerY, geometry.footerHeight, options.frame, options.paperBackground, scale);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = options.frame.inkColor;
    ctx.font = `700 ${Math.max(14, Math.round(17 * scale))}px "Plus Jakarta Sans", -apple-system, sans-serif`;
    const captionY = options.showDateStamp ? geometry.footerY + geometry.footerHeight * 0.38 : geometry.footerY + geometry.footerHeight * 0.5;
    ctx.fillText(clampCaption(options.caption), geometry.width / 2, captionY);
    if (options.showDateStamp) {
      ctx.fillStyle = options.frame.mutedInkColor;
      ctx.font = `500 ${Math.max(10, Math.round(11 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.fillText(formatDateStamp(options.date), geometry.width / 2, geometry.footerY + geometry.footerHeight * 0.72);
    }
    ctx.restore();
  }
}

export async function exportSampleMatchPng(options: SampleMatchRenderOptions): Promise<{ blob: Blob; filename: string }> {
  const exportCanvas = document.createElement('canvas');
  await renderSampleMatchCanvas(exportCanvas, { ...options, scale: 2 });
  const blob = await new Promise<Blob>((resolve, reject) => {
    exportCanvas.toBlob(
      (res) => (res ? resolve(res) : reject(new Error('Could not encode Sample Match PNG.'))),
      'image/png',
      1,
    );
  });
  const d = options.date ?? new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`;
  return { blob, filename: `half-booth-sample-${stamp}.png` };
}
