import { DEFAULT_PAPER_BACKGROUND } from '../config/paperPatterns';
import { DEFAULT_CAPTION, FILTER_PRESETS, LAYOUT_PRESETS } from '../config/presets';
import type { FrameOverlayId, FramePreset, PaperBackgroundConfig, StripCutGroup, StripRenderOptions } from '../types/booth';
import { drawExtraCutOverlayDecorations } from './cutDecorationsExtra';
import {
  drawEditorialFrameDecorations,
  drawFilmRollDecorations,
  drawInstantBorderDecorations,
  drawPoseOverlayOnCanvas,
  drawSoloGuideOnCanvas,
} from './frameShapes';
import { DEFAULT_MOOD_LIGHT } from './moodLightRenderer';
import { DEFAULT_PRINT_WINDOW } from './printWindowRenderer';

export function drawStampPerfDecorations(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  cutIndex: number,
  scale: number,
  paperColor: string,
): void {
  const r = Math.max(3.5 * scale, Math.min(cut.width, cut.height) * 0.022);
  const step = r * 3.1;
  ctx.save();
  ctx.fillStyle = paperColor;
  for (let x = cut.x + step * 0.6; x <= cut.x + cut.width - step * 0.4; x += step) {
    ctx.beginPath(); ctx.arc(x, cut.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, cut.y + cut.height, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let y = cut.y + step * 0.6; y <= cut.y + cut.height - step * 0.4; y += step) {
    ctx.beginPath(); ctx.arc(cut.x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cut.x + cut.width, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = Math.max(1, scale);
  ctx.strokeRect(cut.x + r * 1.9, cut.y + r * 1.9, cut.width - r * 3.8, cut.height - r * 3.8);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.font = `600 ${Math.max(8, Math.round(9 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`POST ${String(cutIndex + 1).padStart(2, '0')}`, cut.x + cut.width - r * 2.8, cut.y + cut.height - r * 2.2);
  ctx.restore();
}

const WASHI_TINTS = [
  'rgba(245, 198, 206, 0.78)',
  'rgba(196, 224, 240, 0.78)',
  'rgba(216, 234, 196, 0.78)',
  'rgba(244, 222, 178, 0.78)',
];

function drawTapeStrip(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  angle: number,
  fill: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

export function drawWashiTapeDecorations(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  cutIndex: number,
  scale: number,
): void {
  const tapeW = Math.max(38 * scale, cut.width * 0.16);
  const tapeH = Math.max(11 * scale, cut.height * 0.055);
  const colorA = WASHI_TINTS[cutIndex % WASHI_TINTS.length]!;
  const colorB = WASHI_TINTS[(cutIndex + 1) % WASHI_TINTS.length]!;
  drawTapeStrip(ctx, cut.x + tapeW * 0.48, cut.y + tapeH * 0.65, tapeW, tapeH, -0.34, colorA);
  drawTapeStrip(ctx, cut.x + cut.width - tapeW * 0.48, cut.y + cut.height - tapeH * 0.65, tapeW, tapeH, -0.32, colorB);
}

export function drawVhsDecorations(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  cutIndex: number,
  scale: number,
): void {
  const pad = Math.max(9 * scale, cut.width * 0.04);
  const x1 = cut.x + pad;
  const y1 = cut.y + pad;
  const x2 = cut.x + cut.width - pad;
  const y2 = cut.y + cut.height - pad;
  ctx.save();
  ctx.fillStyle = 'rgba(232, 54, 48, 0.94)';
  ctx.beginPath();
  ctx.arc(x1 + 5 * scale, y1 + 6 * scale, 3.6 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 3 * scale;
  ctx.font = `700 ${Math.max(8, Math.round(9.5 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText('REC', x1 + 12 * scale, y1 + 1.5 * scale);
  ctx.textAlign = 'right';
  ctx.fillText(`SP 00:0${cutIndex + 1}`, x2 - 2 * scale, y1 + 1.5 * scale);
  ctx.textBaseline = 'bottom';
  ctx.textAlign = 'left';
  ctx.fillText('PLAY >', x1 + 2 * scale, y2 - 2 * scale);
  ctx.restore();
}

export interface CutOverlayInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export function getCutOverlayInsets(
  width: number,
  height: number,
  overlay: FrameOverlayId,
  scale = 1,
): CutOverlayInsets {
  if (overlay === 'polaroid') {
    const inset = Math.max(5 * scale, Math.round(width * 0.025));
    const bottom = Math.max(18 * scale, Math.round(height * 0.085));
    return { top: inset, right: inset, bottom, left: inset };
  }
  if (overlay === 'bevel') {
    const inset = Math.max(6 * scale, Math.min(width, height) * 0.036);
    return { top: inset, right: inset, bottom: inset, left: inset };
  }
  if (overlay === 'contact') {
    const bandH = Math.max(13 * scale, Math.round(height * 0.068));
    return { top: bandH, right: 0, bottom: bandH, left: 0 };
  }
  return { top: 0, right: 0, bottom: 0, left: 0 };
}

export function getCutOverlayContentRect<T extends { x: number; y: number; width: number; height: number }>(
  rect: T,
  overlay: FrameOverlayId,
  scale = 1,
): { x: number; y: number; width: number; height: number } {
  const ins = getCutOverlayInsets(rect.width, rect.height, overlay, scale);
  return {
    x: rect.x + ins.left,
    y: rect.y + ins.top,
    width: Math.max(1, rect.width - ins.left - ins.right),
    height: Math.max(1, rect.height - ins.top - ins.bottom),
  };
}

export function computeOverlayOuterAspect(innerAspect: number, overlay: FrameOverlayId): number {
  if (!Number.isFinite(innerAspect) || innerAspect <= 0) return innerAspect;
  if (overlay === 'polaroid') return 0.915 / (0.95 / innerAspect + 0.025);
  if (overlay === 'contact') return 0.864 * innerAspect;
  return innerAspect;
}

export function drawCutOverlayDecorations(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  options: StripRenderOptions,
  scale: number,
  allFilled: boolean,
): void {
  const overlay = options.frameOverlay;
  if (overlay === 'film') {
    drawFilmRollDecorations(ctx, cut, cut.cutIndex, scale, options.frame.mutedInkColor, allFilled);
  } else if (overlay === 'polaroid') {
    drawInstantBorderDecorations(ctx, cut, cut.cutIndex, scale);
  } else if (overlay === 'editorial') {
    drawEditorialFrameDecorations(ctx, cut, cut.cutIndex, scale);
  } else if (overlay === 'stamp') {
    drawStampPerfDecorations(ctx, cut, cut.cutIndex, scale, options.frame.bgColor);
  } else if (overlay === 'washi') {
    drawWashiTapeDecorations(ctx, cut, cut.cutIndex, scale);
  } else if (overlay === 'vhs') {
    drawVhsDecorations(ctx, cut, cut.cutIndex, scale);
  } else if (overlay === 'poses' && options.splitMode === 'half' && options.bakePoseOverlay) {
    drawPoseOverlayOnCanvas(ctx, cut, cut.cutIndex, scale, options.cutPoseIds);
  } else if (overlay === 'solo-guides' && options.splitMode === 'full' && options.bakePoseOverlay) {
    drawSoloGuideOnCanvas(ctx, cut, cut.cutIndex, scale, options.cutPoseIds);
  } else {
    drawExtraCutOverlayDecorations(ctx, cut, overlay, cut.cutIndex, scale);
  }
}

export function drawSinglePanelCutOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  panelIndex: number,
  overlay: FrameOverlayId,
  frame: FramePreset,
  paperBackground: PaperBackgroundConfig | undefined,
  scale: number,
  allFilled: boolean,
): void {
  const cut: StripCutGroup = { cutIndex: panelIndex, x, y, width, height, radius, slotIndices: [] };
  const opts: StripRenderOptions = {
    layout: LAYOUT_PRESETS[0]!,
    splitMode: 'full',
    filter: FILTER_PRESETS[0]!,
    frame,
    paperBackground: paperBackground ?? DEFAULT_PAPER_BACKGROUND,
    frameOverlay: overlay,
    cutPoseIds: [],
    bakePoseOverlay: false,
    effects: {
      vignette: false,
      grainLevel: 'off',
      ledDateStamp: false,
      printWindow: DEFAULT_PRINT_WINDOW,
      moodLight: DEFAULT_MOOD_LIGHT,
    },
    stickers: [],
    caption: DEFAULT_CAPTION,
    showDateStamp: false,
    scale,
  };
  drawCutOverlayDecorations(ctx, cut, opts, scale, allFilled);
}
