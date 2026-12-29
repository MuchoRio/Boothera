import { shouldApplyBlurToClassicSlot } from '../config/blurEffect';
import { isStripSeamless, shouldApplyEffectToSlot } from '../config/effectTargets';
import { getFrameGalleryTemplate, getTemplateCutShape } from '../config/frameGallery';
import { getCutShapeForIndex } from '../config/frameOverlays';
import { getFilterPreset } from '../config/presets';
import { resolveEffectiveLayout } from '../config/printWindowConfig';
import { resolveFilterIdForSlot, resolveOverlayForCut } from '../config/slotStyleOverrides';
import type { CapturedShot, MoodLightConfig, MotionPlaybackStyle, SplitMode, StripCutGroup, StripRenderOptions, StripSlotRect } from '../types/booth';
import { drawImageWithBlur } from './blurRenderer';
import { drawCutOverlayDecorations, getCutOverlayContentRect } from './cutDecorations';
import { drawOrganicFilmGrain, resolveGrainAlpha } from './filmGrain';
import { drawVignette, loadCachedImage } from './imageCache';
import { traceCutShapePath } from './frameShapes';
import { buildExportFilename, clampCaption, computeCoverCropRect, computeStripGeometry, formatDateStamp, formatLedDateStamp } from './layoutMath';
import { getMaxMotionFrameCount, getShotsAtMotionStep } from './motionCapture';
import { exportAnimatedStripGif, exportAnimatedStripVideo } from './motionExporter';
import { drawMoodLightOnCut } from './moodLightRenderer';
import { drawFrameSlotChromeBeforeCut, drawFrameTemplateBackdrop, drawFrameTemplateForeground } from './frameGalleryArt';
import { drawFooterReadabilityPill, drawPaperBackground } from './paperRenderer';
import { drawBoxOnlyPrintCut, drawPrintWindowOnCut, getPrintWindowToneSpec } from './printWindowRenderer';
import { drawStickers } from './stickerRenderer';

function applyMoodLightForCut(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  slots: ReadonlyArray<StripSlotRect>,
  loadedImages: ReadonlyArray<HTMLImageElement | null>,
  splitMode: SplitMode,
  config: MoodLightConfig,
): void {
  if (!config.enabled) return;
  if (splitMode === 'half') {
    for (const slotIdx of cut.slotIndices) {
      const slot = slots[slotIdx];
      if (slot && loadedImages[slotIdx] && shouldApplyEffectToSlot(config.targetSide, config.targetCuts, slot.side, cut.cutIndex)) {
        drawMoodLightOnCut(ctx, slot, config);
      }
    }
    return;
  }
  if (
    cut.slotIndices.some((idx) => Boolean(loadedImages[idx])) &&
    shouldApplyEffectToSlot(config.targetSide, config.targetCuts, 'full', cut.cutIndex)
  ) {
    drawMoodLightOnCut(ctx, cut, config);
  }
}

export async function renderPhotoStrip(
  canvas: HTMLCanvasElement,
  shots: ReadonlyArray<CapturedShot | null>,
  options: StripRenderOptions,
): Promise<void> {
  const scale = options.scale ?? 1;
  const effectiveLayout = resolveEffectiveLayout(options.layout, options.effects.printWindow, options.splitMode, options.paperBackground, options.frame.id);
  const isSeamless = isStripSeamless(options.layout.id, options.paperBackground, options.frame.id);
  const activeTemplate = isSeamless ? null : getFrameGalleryTemplate(options.paperBackground?.frameTemplateId);
  const geometry = computeStripGeometry(effectiveLayout, scale, options.splitMode, activeTemplate?.collageSlots);

  const [loadedImages, loadedPaperBg, loadedCustomFrameOverlay] = await Promise.all([
    Promise.all(
      geometry.slots.map((slot) => {
        const shot = shots[slot.index] ?? null;
        return shot ? loadCachedImage(shot.dataUrl).catch(() => null) : Promise.resolve(null);
      }),
    ),
    options.paperBackground?.mode === 'image' && options.paperBackground.imageDataUrl
      ? loadCachedImage(options.paperBackground.imageDataUrl).catch(() => null)
      : Promise.resolve(null),
    options.paperBackground?.customFrameOverlayUrl
      ? loadCachedImage(options.paperBackground.customFrameOverlayUrl).catch(() => null)
      : Promise.resolve(null),
  ]);
  if (options.shouldAbort?.()) return;

  if (canvas.width !== geometry.width) canvas.width = geometry.width;
  if (canvas.height !== geometry.height) canvas.height = geometry.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const heroImage = loadedImages.find(Boolean) ?? null;
  const normalizedCap = clampCaption(options.caption);
  ctx.clearRect(0, 0, geometry.width, geometry.height);
  if (!isSeamless) drawPaperBackground(ctx, geometry.width, geometry.height, options.frame, options.paperBackground, loadedPaperBg, scale);
  if (activeTemplate) drawFrameTemplateBackdrop(ctx, activeTemplate, geometry, heroImage, options.paperBackground);

  for (const cut of geometry.cuts) {
    if (activeTemplate) drawFrameSlotChromeBeforeCut(ctx, activeTemplate, cut, cut.cutIndex, { ...geometry, slotRects: geometry.cuts }, normalizedCap);
    const cutOverlay = resolveOverlayForCut(cut.cutIndex, options.frameOverlay, options.cutOverlayOverrides, options.splitMode);
    const cutShape = getTemplateCutShape(activeTemplate, cut.cutIndex) ?? getCutShapeForIndex(cut.cutIndex, cutOverlay);
    const contentRect = getCutOverlayContentRect(cut, cutOverlay, scale);
    const allFilled = cut.slotIndices.every((idx) => Boolean(loadedImages[idx]));
    const pw = options.effects.printWindow;
    const printTargetsCut = cut.slotIndices.some((idx) => {
      const s = geometry.slots[idx];
      return Boolean(s && loadedImages[idx] && shouldApplyEffectToSlot(pw.targetSide, pw.targetCuts, s.side, cut.cutIndex));
    });
    const isBoxOnlyPrint = pw.enabled && pw.outputMode === 'box-only' && printTargetsCut;

    ctx.save();
    traceCutShapePath(ctx, cut.x, cut.y, cut.width, cut.height, cut.radius, cutShape);
    ctx.clip();

    if (isBoxOnlyPrint) {
      drawBoxOnlyPrintCut(
        ctx,
        cut,
        geometry.slots,
        loadedImages,
        shots,
        options.frame,
        options.effects.printWindow,
        options.layout.slotAspect,
        scale,
        cut.cutIndex,
      );
      applyMoodLightForCut(ctx, cut, geometry.slots, loadedImages, options.splitMode, options.effects.moodLight);
    } else {
      for (const slotIdx of cut.slotIndices) {
        const slot = geometry.slots[slotIdx];
        if (!slot) continue;
        const sx = Math.max(slot.x, contentRect.x);
        const sy = Math.max(slot.y, contentRect.y);
        const drawSlot = { x: sx, y: sy, width: Math.max(1, Math.min(slot.x + slot.width, contentRect.x + contentRect.width) - sx), height: Math.max(1, Math.min(slot.y + slot.height, contentRect.y + contentRect.height) - sy) };
        const img = loadedImages[slot.index] ?? null;

        ctx.save();
        ctx.beginPath();
        ctx.rect(drawSlot.x, drawSlot.y, drawSlot.width, drawSlot.height);
        ctx.clip();

        if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
          const slotFilter = getFilterPreset(resolveFilterIdForSlot(slot.index, options.filter.id, options.slotFilterOverrides));
          const crop = computeCoverCropRect(img.naturalWidth, img.naturalHeight, drawSlot.width / drawSlot.height);
          const pwAppliesHere = pw.enabled && shouldApplyEffectToSlot(pw.targetSide, pw.targetCuts, slot.side, cut.cutIndex);
          const outerOverride = pwAppliesHere ? getPrintWindowToneSpec(pw.tone).outerFilter : null;
          const slotBlur = shouldApplyBlurToClassicSlot(options.effects.blur, slot.side) ? options.effects.blur : undefined;
          drawImageWithBlur(ctx, img, crop, drawSlot, outerOverride ?? slotFilter.cssFilter, slotBlur);

          if (!outerOverride && slotFilter.overlayRgba) {
            ctx.fillStyle = slotFilter.overlayRgba;
            ctx.fillRect(drawSlot.x, drawSlot.y, drawSlot.width, drawSlot.height);
          }
          const grainAlpha = resolveGrainAlpha(options.effects.grainLevel, slotFilter.grainAlpha);
          drawOrganicFilmGrain(ctx, drawSlot.x, drawSlot.y, drawSlot.width, drawSlot.height, grainAlpha, slot.index);
        } else {
          ctx.fillStyle = activeTemplate ? activeTemplate.slotBgColor : options.frame.slotBgColor;
          ctx.fillRect(drawSlot.x, drawSlot.y, drawSlot.width, drawSlot.height);
          ctx.fillStyle = activeTemplate ? activeTemplate.inkColor : options.frame.mutedInkColor;
          ctx.font = `600 ${Math.max(12, Math.round(drawSlot.height * 0.12))}px "JetBrains Mono", ui-monospace, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(slot.label, drawSlot.x + drawSlot.width / 2, drawSlot.y + drawSlot.height / 2);
        }
        ctx.restore();
      }

      applyMoodLightForCut(ctx, cut, geometry.slots, loadedImages, options.splitMode, options.effects.moodLight);
      if (pw.enabled && printTargetsCut) {
        drawPrintWindowOnCut(
          ctx,
          cut,
          geometry.slots,
          loadedImages,
          shots,
          options.effects.printWindow,
          scale,
          cut.cutIndex,
        );
      }
    }
    if (options.effects.vignette && allFilled) {
      drawVignette(ctx, contentRect.x, contentRect.y, contentRect.width, contentRect.height);
    }
    drawCutOverlayDecorations(
      ctx, cut, cutOverlay === options.frameOverlay ? options : { ...options, frameOverlay: cutOverlay }, scale, allFilled,
    );
    if (options.effects.ledDateStamp && allFilled) {
      ctx.font = `600 ${Math.max(10, Math.round(12 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(255, 134, 48, 0.92)';
      ctx.fillText(formatLedDateStamp(options.date), contentRect.x + contentRect.width - 10 * scale, contentRect.y + contentRect.height - 8 * scale);
    }

    if (options.splitMode === 'half' && !allFilled) {
      const midX = cut.x + Math.floor(cut.width / 2);
      ctx.strokeStyle = options.frame.borderColor;
      ctx.lineWidth = Math.max(1, scale);
      ctx.setLineDash([4 * scale, 4 * scale]);
      ctx.beginPath();
      ctx.moveTo(midX, cut.y + 4 * scale);
      ctx.lineTo(midX, cut.y + cut.height - 4 * scale);
      ctx.stroke();
    }
    ctx.restore();

    if (effectiveLayout.paddingX > 0 || effectiveLayout.slotRadius > 0 || activeTemplate) {
      ctx.save();
      traceCutShapePath(ctx, cut.x, cut.y, cut.width, cut.height, cut.radius, cutShape);
      ctx.strokeStyle = activeTemplate ? activeTemplate.slotBorderColor : options.frame.borderColor;
      ctx.lineWidth = Math.max(1, (activeTemplate ? 1.8 : 1) * scale);
      ctx.stroke();
      ctx.restore();
    }
  }

  const skipDefaultFooter =
    Boolean(activeTemplate?.ambientPhotoBackdrop) ||
    (Boolean(activeTemplate) && (normalizedCap === activeTemplate!.defaultCaption || normalizedCap === 'BOOTHERA'));
  if (geometry.footerHeight > 0 && !skipDefaultFooter) {
    drawFooterReadabilityPill(ctx, geometry.width, geometry.footerY, geometry.footerHeight, options.frame, options.paperBackground, scale);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = activeTemplate ? activeTemplate.inkColor : options.frame.inkColor;
    ctx.font = `700 ${Math.max(13, Math.round(16 * scale))}px "Plus Jakarta Sans", -apple-system, sans-serif`;
    const captionY = options.showDateStamp ? geometry.footerY + geometry.footerHeight * 0.4 : geometry.footerY + geometry.footerHeight * 0.5;
    ctx.fillText(normalizedCap, geometry.width / 2, captionY);

    if (options.showDateStamp) {
      ctx.fillStyle = activeTemplate ? activeTemplate.inkColor : options.frame.mutedInkColor;
      ctx.font = `500 ${Math.max(10, Math.round(11 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.fillText(formatDateStamp(options.date), geometry.width / 2, geometry.footerY + geometry.footerHeight * 0.72);
    }
    ctx.restore();
  }

  if (!options.skipForeground) {
    if (activeTemplate) {
      drawFrameTemplateForeground(ctx, activeTemplate, { ...geometry, slotRects: geometry.cuts }, !skipDefaultFooter, normalizedCap);
    }
    if (!isSeamless && loadedCustomFrameOverlay && loadedCustomFrameOverlay.naturalWidth > 0) {
      ctx.drawImage(loadedCustomFrameOverlay, 0, 0, geometry.width, geometry.height);
    }
    drawStickers(ctx, options.stickers, geometry.width, geometry.height, scale, options.selectedStickerId);
  }
}

export async function exportStripPng(
  shots: ReadonlyArray<CapturedShot | null>,
  options: StripRenderOptions,
): Promise<{ blob: Blob; filename: string }> {
  const exportCanvas = document.createElement('canvas');
  await renderPhotoStrip(exportCanvas, shots, { ...options, scale: 2, selectedStickerId: null });
  const blob = await new Promise<Blob>((resolve, reject) => {
    exportCanvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Could not encode photo strip PNG.'))),
      'image/png',
      1,
    );
  });
  return {
    blob,
    filename: buildExportFilename(options.layout.id, options.splitMode, options.date),
  };
}

export async function exportStripMotion(
  shots: ReadonlyArray<CapturedShot | null>,
  options: StripRenderOptions,
  style: MotionPlaybackStyle,
  format: 'gif' | 'video',
): Promise<{ blob: Blob; filename: string }> {
  const frameCount = getMaxMotionFrameCount(shots);
  const baseFilename = buildExportFilename(options.layout.id, options.splitMode, options.date).replace(/\.png$/i, '-live');
  const params = {
    frameCount,
    style,
    baseFilename,
    renderStepCanvas: async (targetCanvas: HTMLCanvasElement, stepIdx: number) => {
      const stepShots = getShotsAtMotionStep(shots, stepIdx, 'loop', true);
      await renderPhotoStrip(targetCanvas, stepShots, { ...options, scale: 1, selectedStickerId: null });
    },
  };
  return format === 'gif' ? exportAnimatedStripGif(params) : exportAnimatedStripVideo(params);
}
