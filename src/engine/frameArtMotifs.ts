import { ART_INK } from './frameArtCharacters';
import { fillDot } from './frameGalleryPrimitives';
import { traceCutShapePath } from './frameShapes';

export interface SlotRectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FrameArtMetrics {
  width: number;
  height: number;
  footerY: number;
  footerHeight: number;
  slotRects?: ReadonlyArray<SlotRectBox>;
}

export interface FrameLayoutAnchors {
  u: number;
  w: number;
  h: number;
  footerY: number;
  footerHeight: number;
  footY: number;
  slots: ReadonlyArray<SlotRectBox>;
  first: SlotRectBox;
  second: SlotRectBox;
  third: SlotRectBox;
  last: SlotRectBox;
  isSideBySide: boolean;
  gap01Y: number | null;
  gap12Y: number | null;
  midGapX: number | null;
}

/** Resolves responsive unit scale and exact slot/gap anchors for any layout or Pose Match frame. */
export function resolveFrameAnchors(m: FrameArtMetrics): FrameLayoutAnchors {
  const { width: w, height: h, footerY, footerHeight } = m;
  const u = Math.max(0.28, Math.min(w / 500, footerHeight > 0 ? footerHeight / 74 : h / 760));
  const footY = footerHeight > 0 ? footerY + footerHeight * 0.56 : h - 38 * u;
  const fallback: SlotRectBox = { x: w * 0.08, y: h * 0.06, width: w * 0.84, height: Math.max(80 * u, h * 0.72) };
  const slots = m.slotRects && m.slotRects.length > 0 ? m.slotRects : [fallback];
  const first = slots[0]!;
  const second = slots[1] ?? first;
  const third = slots[2] ?? second;
  const last = slots[slots.length - 1] ?? first;
  const isSideBySide = slots.length >= 2 && Math.abs(second.y - first.y) < 12;
  const gap01Y = !isSideBySide && slots.length >= 2 ? (first.y + first.height + second.y) / 2 : null;
  const gap12Y = !isSideBySide && slots.length >= 3 ? (second.y + second.height + third.y) / 2 : null;
  const midGapX = isSideBySide ? (first.x + first.width + second.x) / 2 : null;
  return { u, w, h, footerY, footerHeight, footY, slots, first, second, third, last, isSideBySide, gap01Y, gap12Y, midGapX };
}

/** Configures rounded outline styling shared by decorative photobooth motifs. */
export function strokeMotifCfg(ctx: CanvasRenderingContext2D, r: number, color = ART_INK): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.4, r * 0.09);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

/** Draws a puffy coquette bow with dangling ribbon tails and cartoon ink outline. */
export function drawCoquetteBow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill = '#F48FB1',
  stroke = ART_INK,
): void {
  ctx.save();
  strokeMotifCfg(ctx, r, stroke);
  ctx.fillStyle = fill;
  for (const dir of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + r * 0.1);
    ctx.quadraticCurveTo(cx + dir * r * 0.35, cy + r * 0.52, cx + dir * r * 0.62, cy + r * 0.88);
    ctx.lineTo(cx + dir * r * 0.32, cy + r * 0.8);
    ctx.lineTo(cx, cy + r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.bezierCurveTo(cx + dir * r * 1.08, cy - r * 0.72, cx + dir * r * 1.08, cy + r * 0.68, cx, cy);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** Draws a glossy outlined sticker heart with a white top-left highlight glint. */
export function drawGlossyHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill = '#EC6B91',
  stroke = ART_INK,
): void {
  ctx.save();
  strokeMotifCfg(ctx, r, stroke);
  ctx.fillStyle = fill;
  traceCutShapePath(ctx, cx - r, cy - r, r * 2, r * 2, 0, 'heart');
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.34, cy - r * 0.34, r * 0.18, r * 0.1, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draws a gently scalloped row of outlined mini glossy hearts between x1 and x2. */
export function drawHeartGarland(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number,
  count: number,
  r: number,
  fill = '#EC6B91',
  stroke = ART_INK,
): void {
  if (count <= 0) return;
  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const wave = Math.sin(t * Math.PI) * r * 0.45;
    drawGlossyHeart(ctx, x1 + (x2 - x1) * t, y + wave, r, fill, stroke);
  }
}

/** Draws a 2-tier strawberry cream cake with frosting drips and a lit candle. */
export function drawCakeIllustrated(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  strokeMotifCfg(ctx, r);
  ctx.fillStyle = '#F7B2C4';
  ctx.beginPath(); ctx.roundRect(cx - r * 0.92, cy - r * 0.1, r * 1.84, r * 0.78, r * 0.18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFF7F9';
  ctx.beginPath(); ctx.roundRect(cx - r * 0.66, cy - r * 0.62, r * 1.32, r * 0.56, r * 0.16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#EC4899';
  ctx.beginPath(); ctx.roundRect(cx - r * 0.09, cy - r * 1.08, r * 0.18, r * 0.46, r * 0.06); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath(); ctx.ellipse(cx, cy - r * 1.24, r * 0.12, r * 0.18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Draws a cluster of 3 glossy outlined party balloons with curly strings. */
export function drawBalloonCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  colors: readonly [string, string, string] = ['#F472B6', '#FBBF24', '#60A5FA'],
): void {
  const offsets: ReadonlyArray<readonly [number, number, number]> = [
    [-0.36, 0.08, -0.2],
    [0.36, 0.1, 0.22],
    [0, -0.22, 0],
  ];
  ctx.save();
  strokeMotifCfg(ctx, r);
  offsets.forEach(([ox, oy, tilt], i) => {
    const bx = cx + ox * r;
    const by = cy + oy * r;
    ctx.beginPath();
    ctx.moveTo(bx, by + r * 0.44);
    ctx.quadraticCurveTo(bx - ox * r * 0.3, by + r * 0.85, cx, cy + r * 1.15);
    ctx.stroke();
    ctx.fillStyle = colors[i % colors.length]!;
    ctx.beginPath();
    ctx.ellipse(bx, by, r * 0.36, r * 0.44, tilt, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    fillDot(ctx, bx - r * 0.12, by - r * 0.16, r * 0.075);
  });
  ctx.restore();
}

/** Draws a plump outlined strawberry with leafy crown and golden seeds. */
export function drawOutlinedStrawberry(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  strokeMotifCfg(ctx, r);
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.moveTo(cx, cy + r * 0.92);
  ctx.bezierCurveTo(cx - r * 0.96, cy + r * 0.15, cx - r * 0.72, cy - r * 0.65, cx, cy - r * 0.48);
  ctx.bezierCurveTo(cx + r * 0.72, cy - r * 0.65, cx + r * 0.96, cy + r * 0.15, cx, cy + r * 0.92);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.42, cy - r * 0.46);
  ctx.lineTo(cx, cy - r * 0.82);
  ctx.lineTo(cx + r * 0.42, cy - r * 0.46);
  ctx.lineTo(cx, cy - r * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF08A';
  const seeds: ReadonlyArray<readonly [number, number]> = [[-0.24, -0.05], [0.24, -0.05], [0, 0.2], [-0.16, 0.45], [0.16, 0.45]];
  for (const [dx, dy] of seeds) fillDot(ctx, cx + dx * r, cy + dy * r, r * 0.065);
  ctx.restore();
}

/** Draws a royal outlined gold crown adorned with colorful jewel dots. */
export function drawOutlinedCrown(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  strokeMotifCfg(ctx, r);
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.86, cy + r * 0.46);
  ctx.lineTo(cx - r * 0.92, cy - r * 0.42);
  ctx.lineTo(cx - r * 0.38, cy + r * 0.02);
  ctx.lineTo(cx, cy - r * 0.62);
  ctx.lineTo(cx + r * 0.38, cy + r * 0.02);
  ctx.lineTo(cx + r * 0.92, cy - r * 0.42);
  ctx.lineTo(cx + r * 0.86, cy + r * 0.46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#EC4899';
  fillDot(ctx, cx, cy + r * 0.12, r * 0.11);
  ctx.fillStyle = '#60A5FA';
  fillDot(ctx, cx - r * 0.46, cy + r * 0.18, r * 0.08);
  fillDot(ctx, cx + r * 0.46, cy + r * 0.18, r * 0.08);
  ctx.restore();
}
