import { shouldApplyBlurToPosePanel, type BlurEffectConfig } from '../config/blurEffect';
import { getFrameGalleryTemplate, getTemplateCutShape } from '../config/frameGallery';
import { getCutShapeForIndex } from '../config/frameOverlays';
import { buildSampleMatchPanels, resolvePairPanelAspect } from '../config/sampleLibrary';
import type {
  CapturedShot,
  FilterPreset,
  FramePreset,
  GrainLevel,
  PaperBackgroundConfig,
  StripSticker,
} from '../types/booth';
import type { SampleMatchConfig, SampleMatchPanelSpec } from '../types/sampleMatch';
import { computeOverlayOuterAspect, drawSinglePanelCutOverlay, getCutOverlayContentRect } from './cutDecorations';
import { drawOrganicFilmGrain, resolveGrainAlpha } from './filmGrain';
import { drawFrameSlotChromeBeforeCut, drawFrameTemplateBackdrop, drawFrameTemplateForeground } from './frameGalleryArt';
import { traceCutShapePath } from './frameShapes';
import { drawVignette, loadCachedImage } from './imageCache';
import { clampCaption, formatDateStamp, formatLedDateStamp } from './layoutMath';
import { drawFooterReadabilityPill, drawPaperBackground } from './paperRenderer';
import { drawSamplePanelImage, isPoseFitContainActive } from './poseFitMath';
import { drawStickers } from './stickerRenderer';

export { exportSampleMatchMotion, exportSampleMatchPng } from './sampleMatchExporter';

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
  blur?: BlurEffectConfig;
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
  const autoOverlay = (!config.panelRatio || config.panelRatio === 'auto') && !config.cutStyleOnlyUser
    ? (config.cutStyle ?? 'none') : 'none';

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
      const aspect = computeOverlayOuterAspect(resolvePairPanelAspect(pairAspects?.[pair], config.panelRatio), autoOverlay);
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
    const aspect = computeOverlayOuterAspect(resolvePairPanelAspect(pairAspects?.[spec.pairIndex], config.panelRatio), autoOverlay);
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
  const isFramed = options.config.frameStyle === 'framed';
  const [sampleImgs, userImgs, loadedPaper, loadedCustomFrameOverlay] = await Promise.all([
    Promise.all(options.pairSampleUrls.map((url) => (url ? loadCachedImage(url).catch(() => null) : Promise.resolve(null)))),
    Promise.all(options.userShots.map((shot) => (shot ? loadCachedImage(shot.dataUrl).catch(() => null) : Promise.resolve(null)))),
    isFramed && options.paperBackground?.mode === 'image' && options.paperBackground.imageDataUrl
      ? loadCachedImage(options.paperBackground.imageDataUrl).catch(() => null)
      : Promise.resolve(null),
    isFramed && options.paperBackground?.customFrameOverlayUrl
      ? loadCachedImage(options.paperBackground.customFrameOverlayUrl).catch(() => null)
      : Promise.resolve(null),
  ]);
  if (options.shouldAbort?.()) return;

  const resolvedAspects = Array.from({ length: options.config.pairCount }, (_, idx) => {
    const img = sampleImgs[idx];
    const natural = img && img.naturalWidth > 0 && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : undefined;
    return resolvePairPanelAspect(natural ?? options.pairAspects?.[idx], options.config.panelRatio);
  });

  const geometry = computeSampleMatchGeometry(options.config, scale, resolvedAspects);
  if (canvas.width !== geometry.width) canvas.width = geometry.width;
  if (canvas.height !== geometry.height) canvas.height = geometry.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const activeTemplate = isFramed ? getFrameGalleryTemplate(options.paperBackground?.frameTemplateId) : null;
  const heroImg = userImgs.find(Boolean) ?? sampleImgs.find(Boolean) ?? null;
  const normalizedCap = clampCaption(options.caption);
  ctx.clearRect(0, 0, geometry.width, geometry.height);
  if (isFramed) {
    drawPaperBackground(ctx, geometry.width, geometry.height, options.frame, options.paperBackground, loadedPaper, scale);
    if (activeTemplate) drawFrameTemplateBackdrop(ctx, activeTemplate, geometry, heroImg, options.paperBackground);
  } else {
    ctx.fillStyle = '#161514';
    ctx.fillRect(0, 0, geometry.width, geometry.height);
  }

  const cutStyle = options.config.cutStyle ?? 'none';
  const usePoseFitBlur = isPoseFitContainActive(options.config);

  for (const panel of geometry.panels) {
    if (activeTemplate) {
      drawFrameSlotChromeBeforeCut(ctx, activeTemplate, { ...panel, cutIndex: panel.panelIndex, radius: geometry.panelRadius, slotIndices: [panel.panelIndex] }, panel.panelIndex, { ...geometry, slotRects: geometry.panels }, normalizedCap);
    }
    const isSample = panel.role === 'sample';
    const img = isSample ? (sampleImgs[panel.pairIndex] ?? null) : (userImgs[panel.userShotIndex] ?? null);
    const applyFilter = !isSample || !options.config.filterOnlyUser;
    const applyCutStyle = cutStyle !== 'none' && (!isSample || !options.config.cutStyleOnlyUser);
    const cutShape = getTemplateCutShape(activeTemplate, panel.panelIndex) ?? (applyCutStyle ? getCutShapeForIndex(panel.panelIndex, cutStyle) : 'rect');
    const contentRect = applyCutStyle ? getCutOverlayContentRect(panel, cutStyle, scale) : panel;

    ctx.save();
    traceCutShapePath(ctx, panel.x, panel.y, panel.width, panel.height, geometry.panelRadius, cutShape);
    ctx.clip();

    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const filterCss = applyFilter ? options.filter.cssFilter : 'none';
      const panelBlur = shouldApplyBlurToPosePanel(options.blur, isSample) ? options.blur : undefined;
      drawSamplePanelImage(ctx, img, contentRect, filterCss, isSample && usePoseFitBlur, panelBlur);
      if (applyFilter && options.filter.overlayRgba) {
        ctx.fillStyle = options.filter.overlayRgba;
        ctx.fillRect(contentRect.x, contentRect.y, contentRect.width, contentRect.height);
      }
      if (applyFilter) {
        drawOrganicFilmGrain(
          ctx, contentRect.x, contentRect.y, contentRect.width, contentRect.height,
          resolveGrainAlpha(options.grainLevel, options.filter.grainAlpha),
          panel.panelIndex,
        );
      }
      if (options.vignette && (!isSample || !options.config.filterOnlyUser)) {
        drawVignette(ctx, contentRect.x, contentRect.y, contentRect.width, contentRect.height);
      }
      if (!isSample && options.ledDateStamp) {
        ctx.font = `600 ${Math.max(10, Math.round(12 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = 'rgba(255, 134, 48, 0.92)';
        ctx.fillText(formatLedDateStamp(options.date), contentRect.x + contentRect.width - 10 * scale, contentRect.y + contentRect.height - 8 * scale);
      }
    } else {
      ctx.fillStyle = activeTemplate ? activeTemplate.slotBgColor : options.frame.slotBgColor;
      ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
      ctx.fillStyle = activeTemplate ? activeTemplate.inkColor : options.frame.mutedInkColor;
      ctx.font = `600 ${Math.max(13, Math.round(contentRect.height * 0.11))}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(panel.label, contentRect.x + contentRect.width / 2, contentRect.y + contentRect.height / 2);
    }
    if (applyCutStyle) {
      drawSinglePanelCutOverlay(ctx, panel.x, panel.y, panel.width, panel.height, geometry.panelRadius, panel.panelIndex, cutStyle, options.frame, options.paperBackground, scale, Boolean(img));
    }
    ctx.restore();
    if (cutShape !== 'rect' || activeTemplate) {
      ctx.save();
      traceCutShapePath(ctx, panel.x, panel.y, panel.width, panel.height, geometry.panelRadius, cutShape);
      ctx.strokeStyle = activeTemplate ? activeTemplate.slotBorderColor : options.frame.borderColor;
      ctx.lineWidth = Math.max(1, (activeTemplate ? 1.8 : 1) * scale);
      ctx.stroke();
      ctx.restore();
    }
  }

  const skipDefaultFooter =
    Boolean(activeTemplate?.ambientPhotoBackdrop) ||
    (Boolean(activeTemplate) && (normalizedCap === activeTemplate!.defaultCaption || normalizedCap === 'BOOTHERA'));
  if (isFramed && geometry.footerHeight > 0 && !skipDefaultFooter) {
    drawFooterReadabilityPill(ctx, geometry.width, geometry.footerY, geometry.footerHeight, options.frame, options.paperBackground, scale);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = activeTemplate ? activeTemplate.inkColor : options.frame.inkColor;
    ctx.font = `700 ${Math.max(14, Math.round(17 * scale))}px "Plus Jakarta Sans", -apple-system, sans-serif`;
    const captionY = options.showDateStamp ? geometry.footerY + geometry.footerHeight * 0.38 : geometry.footerY + geometry.footerHeight * 0.5;
    ctx.fillText(normalizedCap, geometry.width / 2, captionY);
    if (options.showDateStamp) {
      ctx.fillStyle = activeTemplate ? activeTemplate.inkColor : options.frame.mutedInkColor;
      ctx.font = `500 ${Math.max(10, Math.round(11 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.fillText(formatDateStamp(options.date), geometry.width / 2, geometry.footerY + geometry.footerHeight * 0.72);
    }
    ctx.restore();
  }

  if (activeTemplate) {
    drawFrameTemplateForeground(ctx, activeTemplate, { ...geometry, slotRects: geometry.panels }, !skipDefaultFooter, normalizedCap);
  }
  if (isFramed && loadedCustomFrameOverlay && loadedCustomFrameOverlay.naturalWidth > 0) {
    ctx.drawImage(loadedCustomFrameOverlay, 0, 0, geometry.width, geometry.height);
  }
  if (options.stickers && options.stickers.length > 0) {
    drawStickers(ctx, options.stickers, geometry.width, geometry.height, scale, options.selectedStickerId);
  }
}
