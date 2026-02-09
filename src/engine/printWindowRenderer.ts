import {
  DEFAULT_PRINT_WINDOW,
  MAX_PRINT_NOTE_LENGTH,
  PRINT_WINDOW_ALIGNS,
  PRINT_WINDOW_FONTS,
  PRINT_WINDOW_NOTE_PRESETS,
  PRINT_WINDOW_OUTPUT_MODES,
  PRINT_WINDOW_TONES,
  type PrintWindowToneSpec,
  STAGGER_FACTORS,
  clampPrintOffset,
  computeBoxCropFromSource,
  computePrintWindowRect,
  getPrintWindowFontSpec,
  getPrintWindowToneSpec,
} from '../config/printWindowConfig';
import type {
  CapturedShot,
  FramePreset,
  PrintWindowConfig,
  StripCutGroup,
  StripSlotRect,
} from '../types/booth';
import { computeCoverCropRect } from './layoutMath';

export {
  DEFAULT_PRINT_WINDOW,
  MAX_PRINT_NOTE_LENGTH,
  PRINT_WINDOW_ALIGNS,
  PRINT_WINDOW_FONTS,
  PRINT_WINDOW_NOTE_PRESETS,
  PRINT_WINDOW_OUTPUT_MODES,
  PRINT_WINDOW_TONES,
  STAGGER_FACTORS,
  computePrintWindowRect,
  getPrintWindowFontSpec,
  getPrintWindowToneSpec,
};

function drawFineSilverGrain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha: number,
  seed: number,
): void {
  if (alpha <= 0) return;
  ctx.save();
  let state = (seed + 7) * 2654435761;
  const step = Math.max(2, Math.round(w / 115));
  for (let py = y; py < y + h; py += step) {
    for (let px = x; px < x + w; px += step) {
      state = (state * 1664525 + 1013904223) >>> 0;
      const lum = (state & 255) > 120 ? 250 : 12;
      ctx.fillStyle = `rgba(${lum}, ${lum}, ${lum}, ${alpha})`;
      ctx.fillRect(px, py, step * 0.65, step * 0.65);
    }
  }
  ctx.restore();
}

function drawPrintFinishEdges(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  spec: PrintWindowToneSpec,
  scale: number,
  seed: number,
): void {
  if (spec.insetWashRgba) {
    ctx.fillStyle = spec.insetWashRgba;
    ctx.fillRect(x, y, w, h);
  }

  drawFineSilverGrain(ctx, x, y, w, h, spec.fineGrainAlpha, seed);

  const topBarH = Math.max(4 * scale, h * 0.035);
  const topGrad = ctx.createLinearGradient(0, y, 0, y + topBarH);
  topGrad.addColorStop(0, 'rgba(15, 13, 11, 0.85)');
  topGrad.addColorStop(1, 'rgba(15, 13, 11, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(x, y, w, topBarH);

  ctx.strokeStyle = 'rgba(15, 13, 11, 0.45)';
  ctx.lineWidth = 1.5 * scale;
  ctx.strokeRect(x + 0.5 * scale, y + 0.5 * scale, w - scale, h - scale);

  const trimH = Math.max(1.5, 2 * scale);
  ctx.fillStyle = 'rgba(235, 232, 224, 0.72)';
  ctx.fillRect(x, y + h - trimH, w, trimH);
}

function drawHandwrittenLines(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  noteStartX: number,
  noteStartY: number,
  noteMaxWidth: number,
  noteSide: 'left' | 'right',
  fontSize: number,
  lineHeight: number,
  config: PrintWindowConfig,
  scale: number,
): void {
  const rawLines = config.noteText.replace(/\r/g, '').split('\n').slice(0, 4);
  if (!rawLines.some((line) => line.trim().length > 0)) return;

  const fontSpec = getPrintWindowFontSpec(config.noteFont ?? 'gaegu');
  ctx.save();
  ctx.font = `700 ${fontSize}px ${fontSpec.cssFamily}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
  ctx.shadowBlur = 8 * scale;
  ctx.shadowOffsetY = 2 * scale;

  rawLines.forEach((line, idx) => {
    const trimmed = line.trimEnd();
    if (!trimmed) return;
    const factor = config.staggeredNote ? (STAGGER_FACTORS[idx] ?? 0.3) : 0;
    const offsetX =
      noteSide === 'right'
        ? noteMaxWidth * factor
        : noteMaxWidth * (0.28 - factor * 0.5);
    const lineX = Math.max(cut.x + 6 * scale, noteStartX + Math.max(0, offsetX));
    const maxLineWidth = Math.max(24, cut.x + cut.width - lineX - 6 * scale);
    ctx.fillText(trimmed, lineX, noteStartY + idx * lineHeight, maxLineWidth);
  });
  ctx.restore();
}

export function drawPrintWindowOnCut(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  slots: ReadonlyArray<StripSlotRect>,
  loadedImages: ReadonlyArray<HTMLImageElement | null>,
  shots: ReadonlyArray<CapturedShot | null>,
  config: PrintWindowConfig,
  scale: number,
  seed: number,
): void {
  const box = computePrintWindowRect(cut.x, cut.y, cut.width, cut.height, config);
  const spec = getPrintWindowToneSpec(config.tone);

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
  ctx.shadowBlur = 18 * scale;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4 * scale;
  ctx.fillStyle = '#141312';
  ctx.fillRect(box.x, box.y, box.width, box.height);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.width, box.height);
  ctx.clip();

  for (const slotIdx of cut.slotIndices) {
    const slot = slots[slotIdx];
    const img = loadedImages[slotIdx];
    if (!slot || !img || !shots[slotIdx] || img.naturalWidth <= 0 || img.naturalHeight <= 0) continue;

    ctx.save();
    ctx.beginPath();
    ctx.rect(slot.x, slot.y, slot.width, slot.height);
    ctx.clip();
    const crop = computeCoverCropRect(img.naturalWidth, img.naturalHeight, slot.width / slot.height);
    ctx.filter = spec.insetFilter;
    ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, slot.x, slot.y, slot.width, slot.height);
    ctx.filter = 'none';
    ctx.restore();
  }

  drawPrintFinishEdges(ctx, box.x, box.y, box.width, box.height, spec, scale, seed);
  ctx.restore();

  drawHandwrittenLines(
    ctx,
    cut,
    box.noteX,
    box.noteStartY,
    box.noteMaxWidth,
    box.noteSide,
    box.fontSize,
    box.lineHeight,
    config,
    scale,
  );
}

export function drawBoxOnlyPrintCut(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  slots: ReadonlyArray<StripSlotRect>,
  loadedImages: ReadonlyArray<HTMLImageElement | null>,
  shots: ReadonlyArray<CapturedShot | null>,
  frame: FramePreset,
  config: PrintWindowConfig,
  sourceLayoutAspect: number,
  scale: number,
  seed: number,
): void {
  const spec = getPrintWindowToneSpec(config.tone);

  for (const slotIdx of cut.slotIndices) {
    const slot = slots[slotIdx];
    if (!slot) continue;
    const img = loadedImages[slotIdx] ?? null;

    ctx.save();
    ctx.beginPath();
    ctx.rect(slot.x, slot.y, slot.width, slot.height);
    ctx.clip();

    if (img && shots[slotIdx] && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const srcAspect = slot.side === 'full' ? sourceLayoutAspect : sourceLayoutAspect / 2;
      const crop = computeBoxCropFromSource(
        img.naturalWidth,
        img.naturalHeight,
        srcAspect,
        slot.width / slot.height,
        config,
      );
      ctx.filter = spec.insetFilter;
      ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, slot.x, slot.y, slot.width, slot.height);
      ctx.filter = 'none';
    } else {
      ctx.fillStyle = frame.slotBgColor;
      ctx.fillRect(slot.x, slot.y, slot.width, slot.height);
      ctx.fillStyle = frame.mutedInkColor;
      ctx.font = `600 ${Math.max(12, Math.round(slot.height * 0.1))}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(slot.label, slot.x + slot.width / 2, slot.y + slot.height / 2);
    }
    ctx.restore();
  }

  ctx.save();
  drawPrintFinishEdges(ctx, cut.x, cut.y, cut.width, cut.height, spec, scale, seed);
  ctx.restore();

  const fontSpec = getPrintWindowFontSpec(config.noteFont ?? 'gaegu');
  const fontSize = Math.round(Math.max(12, Math.min(cut.width * 0.082, cut.height * 0.072)) * fontSpec.sizeScale);
  const noteX = clampPrintOffset(
    cut.x + cut.width * 0.08 + (config.noteOffsetX ?? 0) * cut.width,
    cut.x + cut.width * 0.04,
    cut.x + cut.width * 0.72,
  );
  const noteStartY = clampPrintOffset(
    cut.y + cut.height * 0.66 + (config.noteOffsetY ?? 0) * cut.height,
    cut.y + cut.height * 0.06,
    cut.y + cut.height * 0.86,
  );

  drawHandwrittenLines(
    ctx,
    cut,
    noteX,
    noteStartY,
    cut.width * 0.78,
    'right',
    fontSize,
    fontSize * 1.32,
    config,
    scale,
  );
}
