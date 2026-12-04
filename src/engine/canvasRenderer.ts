import { shouldApplyEffectToSlot } from '../config/effectTargets';
import { getCutShapeForIndex } from '../config/frameOverlays';
import { getFilterPreset } from '../config/presets';
import { resolveEffectiveLayout } from '../config/printWindowConfig';
import { resolveFilterIdForSlot, resolveOverlayForCut } from '../config/slotStyleOverrides';
import type { CapturedShot, MoodLightConfig, SplitMode, StripCutGroup, StripRenderOptions, StripSlotRect } from '../types/booth';
import { drawCutOverlayDecorations } from './cutDecorations';
import { drawOrganicFilmGrain, resolveGrainAlpha } from './filmGrain';
import { traceCutShapePath } from './frameShapes';
import {
  buildExportFilename,
  clampCaption,
  computeCoverCropRect,
  computeStripGeometry,
  formatDateStamp,
  formatLedDateStamp,
} from './layoutMath';
import { drawMoodLightOnCut } from './moodLightRenderer';
import { drawFooterReadabilityPill, drawPaperBackground } from './paperRenderer';
import {
  drawBoxOnlyPrintCut,
  drawPrintWindowOnCut,
  getPrintWindowToneSpec,
} from './printWindowRenderer';
import { drawStickers } from './stickerRenderer';

const imageCache = new Map<string, HTMLImageElement>();

function loadCachedImage(dataUrl: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(dataUrl);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (imageCache.size > 24) {
        const oldestKey = imageCache.keys().next().value;
        if (oldestKey) imageCache.delete(oldestKey);
      }
      imageCache.set(dataUrl, img);
      resolve(img);
    };
    img.onerror = () => reject(new Error('Failed to load captured shot image.'));
    img.src = dataUrl;
  });
}

function drawVignette(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const radius = Math.hypot(w, h) * 0.55;
  const grad = ctx.createRadialGradient(cx, cy, radius * 0.35, cx, cy, radius);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, 'rgba(12, 10, 9, 0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
}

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
  const effectiveLayout = resolveEffectiveLayout(
    options.layout,
    options.effects.printWindow,
    options.splitMode,
    options.paperBackground,
    options.frame.id,
  );
  const geometry = computeStripGeometry(effectiveLayout, scale, options.splitMode);

  if (canvas.width !== geometry.width) canvas.width = geometry.width;
  if (canvas.height !== geometry.height) canvas.height = geometry.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const loadedImages = await Promise.all(
    geometry.slots.map((slot) => {
      const shot = shots[slot.index] ?? null;
      return shot ? loadCachedImage(shot.dataUrl).catch(() => null) : Promise.resolve(null);
    }),
  );

  const loadedPaperBg =
    options.paperBackground?.mode === 'image' && options.paperBackground.imageDataUrl
      ? await loadCachedImage(options.paperBackground.imageDataUrl).catch(() => null)
      : null;

  ctx.clearRect(0, 0, geometry.width, geometry.height);
  drawPaperBackground(ctx, geometry.width, geometry.height, options.frame, options.paperBackground, loadedPaperBg, scale);

  for (const cut of geometry.cuts) {
    const cutOverlay = resolveOverlayForCut(cut.cutIndex, options.frameOverlay, options.cutOverlayOverrides, options.splitMode);
    const cutShape = getCutShapeForIndex(cut.cutIndex, cutOverlay);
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
        const img = loadedImages[slot.index] ?? null;

        ctx.save();
        ctx.beginPath();
        ctx.rect(slot.x, slot.y, slot.width, slot.height);
        ctx.clip();

        if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
          const slotFilter = getFilterPreset(resolveFilterIdForSlot(slot.index, options.filter.id, options.slotFilterOverrides));
          const crop = computeCoverCropRect(img.naturalWidth, img.naturalHeight, slot.width / slot.height);
          const pwAppliesHere = pw.enabled && shouldApplyEffectToSlot(pw.targetSide, pw.targetCuts, slot.side, cut.cutIndex);
          const outerOverride = pwAppliesHere ? getPrintWindowToneSpec(pw.tone).outerFilter : null;
          ctx.filter = outerOverride ?? slotFilter.cssFilter;
          ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, slot.x, slot.y, slot.width, slot.height);
          ctx.filter = 'none';

          if (!outerOverride && slotFilter.overlayRgba) {
            ctx.fillStyle = slotFilter.overlayRgba;
            ctx.fillRect(slot.x, slot.y, slot.width, slot.height);
          }
          const grainAlpha = resolveGrainAlpha(options.effects.grainLevel, slotFilter.grainAlpha);
          drawOrganicFilmGrain(ctx, slot.x, slot.y, slot.width, slot.height, grainAlpha, slot.index);
        } else {
          ctx.fillStyle = options.frame.slotBgColor;
          ctx.fillRect(slot.x, slot.y, slot.width, slot.height);
          ctx.fillStyle = options.frame.mutedInkColor;
          ctx.font = `600 ${Math.max(12, Math.round(slot.height * 0.12))}px "JetBrains Mono", ui-monospace, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(slot.label, slot.x + slot.width / 2, slot.y + slot.height / 2);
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
      drawVignette(ctx, cut.x, cut.y, cut.width, cut.height);
    }
    drawCutOverlayDecorations(
      ctx,
      cut,
      cutOverlay === options.frameOverlay ? options : { ...options, frameOverlay: cutOverlay },
      scale,
      allFilled,
    );
    if (options.effects.ledDateStamp && allFilled) {
      ctx.font = `600 ${Math.max(10, Math.round(12 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(255, 134, 48, 0.92)';
      ctx.fillText(formatLedDateStamp(options.date), cut.x + cut.width - 10 * scale, cut.y + cut.height - 8 * scale);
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

    if (options.layout.paddingX > 0 || options.layout.slotRadius > 0) {
      ctx.save();
      traceCutShapePath(ctx, cut.x, cut.y, cut.width, cut.height, cut.radius, cutShape);
      ctx.strokeStyle = options.frame.borderColor;
      ctx.lineWidth = Math.max(1, scale);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (geometry.footerHeight > 0) {
    drawFooterReadabilityPill(ctx, geometry.width, geometry.footerY, geometry.footerHeight, options.frame, options.paperBackground, scale);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = options.frame.inkColor;
    ctx.font = `700 ${Math.max(13, Math.round(16 * scale))}px "Plus Jakarta Sans", -apple-system, sans-serif`;
    const captionY = options.showDateStamp
      ? geometry.footerY + geometry.footerHeight * 0.4
      : geometry.footerY + geometry.footerHeight * 0.5;
    ctx.fillText(clampCaption(options.caption), geometry.width / 2, captionY);

    if (options.showDateStamp) {
      ctx.fillStyle = options.frame.mutedInkColor;
      ctx.font = `500 ${Math.max(10, Math.round(11 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.fillText(formatDateStamp(options.date), geometry.width / 2, geometry.footerY + geometry.footerHeight * 0.72);
    }
    ctx.restore();
  }

  drawStickers(ctx, options.stickers, geometry.width, geometry.height, scale, options.selectedStickerId);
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
