import {
  DEFAULT_PRINT_WINDOW,
  MAX_PRINT_NOTE_LENGTH,
  PRINT_WINDOW_ALIGNS,
  PRINT_WINDOW_FONTS,
  PRINT_WINDOW_NOTE_PRESETS,
  PRINT_WINDOW_TONES,
  STAGGER_FACTORS,
  computePrintWindowRect,
  getPrintWindowFontSpec,
  getPrintWindowToneSpec,
} from '../config/printWindowConfig';
import type {
  CapturedShot,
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
  const fontSpec = getPrintWindowFontSpec(config.noteFont ?? 'gaegu');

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

  if (spec.insetWashRgba) {
    ctx.fillStyle = spec.insetWashRgba;
    ctx.fillRect(box.x, box.y, box.width, box.height);
  }

  drawFineSilverGrain(ctx, box.x, box.y, box.width, box.height, spec.fineGrainAlpha, seed);

  const topBarH = Math.max(4 * scale, box.height * 0.035);
  const topGrad = ctx.createLinearGradient(0, box.y, 0, box.y + topBarH);
  topGrad.addColorStop(0, 'rgba(15, 13, 11, 0.85)');
  topGrad.addColorStop(1, 'rgba(15, 13, 11, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(box.x, box.y, box.width, topBarH);

  ctx.strokeStyle = 'rgba(15, 13, 11, 0.45)';
  ctx.lineWidth = 1.5 * scale;
  ctx.strokeRect(box.x + 0.5 * scale, box.y + 0.5 * scale, box.width - scale, box.height - scale);

  const trimH = Math.max(1.5, 2 * scale);
  ctx.fillStyle = 'rgba(235, 232, 224, 0.72)';
  ctx.fillRect(box.x, box.y + box.height - trimH, box.width, trimH);
  ctx.restore();

  const rawLines = config.noteText.replace(/\r/g, '').split('\n').slice(0, 4);
  if (rawLines.some((line) => line.trim().length > 0)) {
    ctx.save();
    ctx.font = `700 ${box.fontSize}px ${fontSpec.cssFamily}`;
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
        box.noteSide === 'right'
          ? box.noteMaxWidth * factor
          : box.noteMaxWidth * (0.28 - factor * 0.5);
      const lineX = Math.max(cut.x + 6 * scale, box.noteX + Math.max(0, offsetX));
      const maxLineWidth = Math.max(24, cut.x + cut.width - lineX - 6 * scale);
      ctx.fillText(trimmed, lineX, box.noteStartY + idx * box.lineHeight, maxLineWidth);
    });
    ctx.restore();
  }
}
