import { getCutShapeForIndex } from '../config/frameOverlays';
import { buildSampleMatchPanels, clampSamplePanelAspect } from '../config/sampleLibrary';
import type {
  CapturedShot,
  FilterPreset,
  FramePreset,
  GrainLevel,
  MotionPlaybackStyle,
  PaperBackgroundConfig,
  StripSticker,
} from '../types/booth';
import type { SampleMatchConfig, SampleMatchPanelSpec } from '../types/sampleMatch';
import { drawSinglePanelCutOverlay } from './cutDecorations';
import { drawOrganicFilmGrain, resolveGrainAlpha } from './filmGrain';
import { traceCutShapePath } from './frameShapes';
import { drawVignette, loadCachedImage } from './imageCache';
import { clampCaption, computeCoverCropRect, formatDateStamp, formatLedDateStamp } from './layoutMath';
import { getMaxMotionFrameCount, getShotsAtMotionStep } from './motionCapture';
import { exportAnimatedStripGif, exportAnimatedStripVideo } from './motionExporter';
import { drawFooterReadabilityPill, drawPaperBackground } from './paperRenderer';
import { drawStickers } from './stickerRenderer';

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
  stickers?: ReadonlyArray<StripSticker>;
  selectedStickerId?: string | null;
  scale?: number;
  date?: Date;
  shouldAbort?: () => boolean;
}

export function computeSampleMatchGeometry(
  config: SampleMatchConfig,
  scale = 1,
  pairAspects?: ReadonlyArray<number>,
): SampleMatchGeometry {
  const safeScale = Math.max(0.25, scale);
  const framed = config.frameStyle === 'framed';
  const paddingX = framed ? Math.round(28 * safeScale) : 0;
  const paddingTop = framed ? Math.round(28 * safeScale) : 0;
  const footerHeight = framed ? Math.round(78 * safeScale) : 0;
  const panelRadius = framed ? Math.round(8 * safeScale) : 0;
  const specs = buildSampleMatchPanels(config.pairCount, config.samplePosition);

  if (config.outputLayout === 'side') {
    const width = Math.round(960 * safeScale);
    const intraGap = framed ? Math.round(10 * safeScale) : 0;
    const interPairGap = framed ? Math.round(20 * safeScale) : 0;
    const innerWidth = width - paddingX * 2;
    const leftWidth = Math.floor((innerWidth - intraGap) / 2);
    const rightWidth = innerWidth - intraGap - leftWidth;

    let cursorY = paddingTop;
    const panels: SampleMatchPanelRect[] = [];
    for (let pair = 0; pair < config.pairCount; pair += 1) {
      const aspect = clampSamplePanelAspect(pairAspects?.[pair]);
      const rowHeight = Math.round(leftWidth / aspect);
      const firstSpec = specs[pair * 2];
      const secondSpec = specs[pair * 2 + 1];
      if (firstSpec) {
        panels.push({ ...firstSpec, x: paddingX, y: cursorY, width: leftWidth, height: rowHeight });
      }
      if (secondSpec) {
        panels.push({
          ...secondSpec,
          x: paddingX + leftWidth + intraGap,
          y: cursorY,
          width: rightWidth,
          height: rowHeight,
        });
      }
      cursorY += rowHeight + (pair < config.pairCount - 1 ? interPairGap : 0);
    }

    const footerY = cursorY;
    const height = framed ? footerY + footerHeight : cursorY;
    return { width, height, paddingX, footerY, footerHeight, panelRadius, panels };
  }

  const width = Math.round(720 * safeScale);
  const intraGap = framed ? Math.round(8 * safeScale) : 0;
  const interPairGap = framed ? Math.round(22 * safeScale) : 0;
  const panelWidth = width - paddingX * 2;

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
        url ? loadCachedImage(url).catch(() => null) : Promise.resolve(null),
      ),
    ),
    Promise.all(
      options.userShots.map((shot) =>
        shot ? loadCachedImage(shot.dataUrl).catch(() => null) : Promise.resolve(null),
      ),
    ),
    options.config.frameStyle === 'framed' && options.paperBackground?.mode === 'image' && options.paperBackground.imageDataUrl
      ? loadCachedImage(options.paperBackground.imageDataUrl).catch(() => null)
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

  const cutStyle = options.config.cutStyle ?? 'none';

  for (const panel of geometry.panels) {
    const isSample = panel.role === 'sample';
    const img = isSample ? (sampleImgs[panel.pairIndex] ?? null) : (userImgs[panel.userShotIndex] ?? null);
    const applyFilter = !isSample || !options.config.filterOnlyUser;
    const applyCutStyle = cutStyle !== 'none' && (!isSample || !options.config.cutStyleOnlyUser);
    const cutShape = applyCutStyle ? getCutShapeForIndex(panel.panelIndex, cutStyle) : 'rect';

    ctx.save();
    traceCutShapePath(ctx, panel.x, panel.y, panel.width, panel.height, geometry.panelRadius, cutShape);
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
    if (applyCutStyle) {
      drawSinglePanelCutOverlay(ctx, panel.x, panel.y, panel.width, panel.height, geometry.panelRadius, panel.panelIndex, cutStyle, options.frame, options.paperBackground, scale, Boolean(img));
    }
    ctx.restore();
    if (cutShape !== 'rect') {
      ctx.save();
      traceCutShapePath(ctx, panel.x, panel.y, panel.width, panel.height, geometry.panelRadius, cutShape);
      ctx.strokeStyle = options.frame.borderColor; ctx.lineWidth = Math.max(1, scale); ctx.stroke();
      ctx.restore();
    }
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

  if (options.stickers && options.stickers.length > 0) {
    drawStickers(ctx, options.stickers, geometry.width, geometry.height, scale, options.selectedStickerId);
  }
}

export async function exportSampleMatchPng(options: SampleMatchRenderOptions): Promise<{ blob: Blob; filename: string }> {
  const exportCanvas = document.createElement('canvas');
  await renderSampleMatchCanvas(exportCanvas, { ...options, scale: 2, selectedStickerId: null });
  const blob = await new Promise<Blob>((resolve, reject) => {
    exportCanvas.toBlob(
      (res) => (res ? resolve(res) : reject(new Error('Could not encode Pose Match PNG.'))),
      'image/png',
      1,
    );
  });
  const d = options.date ?? new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`;
  return { blob, filename: `boothera-pose-${stamp}.png` };
}

export async function exportSampleMatchMotion(
  options: SampleMatchRenderOptions,
  style: MotionPlaybackStyle,
  format: 'gif' | 'video',
): Promise<{ blob: Blob; filename: string }> {
  const frameCount = getMaxMotionFrameCount(options.userShots);
  const d = options.date ?? new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`;
  const params = {
    frameCount,
    style,
    baseFilename: `boothera-pose-live-${stamp}`,
    renderStepCanvas: async (targetCanvas: HTMLCanvasElement, stepIdx: number) => {
      const stepShots = getShotsAtMotionStep(options.userShots, stepIdx, 'loop', true);
      await renderSampleMatchCanvas(targetCanvas, { ...options, userShots: stepShots, scale: 1, selectedStickerId: null });
    },
  };
  return format === 'gif' ? exportAnimatedStripGif(params) : exportAnimatedStripVideo(params);
}
