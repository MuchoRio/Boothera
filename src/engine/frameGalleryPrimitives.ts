import { traceCutShapePath } from './frameShapes';

/** Fills a standalone circle without chaining into any active path. */
export function fillDot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Draws a solid heart icon (shared helper used by vector stickers). */
export function drawHeartIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color = '#E86C8D',
): void {
  ctx.save();
  ctx.fillStyle = color;
  traceCutShapePath(ctx, cx - size, cy - size, size * 2, size * 2, 0, 'heart');
  ctx.fill();
  ctx.restore();
}

/** Draws a classic vector ribbon bow (shared helper used by vector stickers). */
export function drawRibbonBow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color = '#E9779B',
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.bezierCurveTo(cx - size, cy - size * 0.72, cx - size, cy + size * 0.72, cx, cy);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.bezierCurveTo(cx + size, cy - size * 0.72, cx + size, cy + size * 0.72, cx, cy);
  ctx.fill();
  fillDot(ctx, cx, cy, size * 0.24);
  ctx.restore();
}

/** Draws an illustrated portrait placeholder inside preview card slots. */
export function drawSamplePortrait(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  slotIndex: number,
): void {
  const palettes: ReadonlyArray<[string, string, string]> = [
    ['#E8E2D8', '#2F3640', '#F5D6BA'],
    ['#FDE2E4', '#E07A8B', '#F8DEC8'],
    ['#E2ECE9', '#4A7C6B', '#F5D6BA'],
    ['#FFF1D0', '#D9822B', '#F2CCB6'],
    ['#EADCF8', '#7B5EA7', '#F4D5C6'],
    ['#DCEEF2', '#3D7A8A', '#F3D2BE'],
  ];
  const pal = palettes[slotIndex % palettes.length]!;
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, pal[0]);
  grad.addColorStop(1, '#FAF8F4');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  const cx = x + w / 2;
  const cy = y + h * 0.48;
  const r = Math.min(w, h) * 0.2;
  ctx.fillStyle = pal[1];
  ctx.beginPath();
  ctx.ellipse(cx, y + h * 0.96, r * 1.75, r * 1.4, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal[2];
  fillDot(ctx, cx, cy, r);
  ctx.fillStyle = '#2B2523';
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.22, r * 1.03, Math.PI, Math.PI * 2);
  ctx.fill();
  fillDot(ctx, cx - r * 0.34, cy, Math.max(1.5, r * 0.12));
  fillDot(ctx, cx + r * 0.34, cy, Math.max(1.5, r * 0.12));
  ctx.fillStyle = 'rgba(235, 115, 130, 0.55)';
  fillDot(ctx, cx - r * 0.5, cy + r * 0.2, r * 0.16);
  fillDot(ctx, cx + r * 0.5, cy + r * 0.2, r * 0.16);
  ctx.strokeStyle = '#2B2523';
  ctx.lineWidth = Math.max(1.2, r * 0.1);
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.22, r * 0.24, 0.15, Math.PI - 0.15);
  ctx.stroke();
}
