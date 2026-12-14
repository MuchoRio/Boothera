import { traceCutShapePath } from './frameShapes';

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
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCuteCat(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fur = '#232020',
  cheek = '#F497A9',
): void {
  ctx.save();
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.65, cy - size * 0.2);
  ctx.lineTo(cx - size * 0.78, cy - size * 0.92);
  ctx.lineTo(cx - size * 0.15, cy - size * 0.55);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + size * 0.65, cy - size * 0.2);
  ctx.lineTo(cx + size * 0.78, cy - size * 0.92);
  ctx.lineTo(cx + size * 0.15, cy - size * 0.55);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cy, size * 0.78, size * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fur === '#232020' || fur === '#242121' ? '#FFF8EE' : '#232020';
  ctx.beginPath();
  ctx.arc(cx - size * 0.26, cy - size * 0.05, size * 0.1, 0, Math.PI * 2);
  ctx.arc(cx + size * 0.26, cy - size * 0.05, size * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cheek;
  ctx.beginPath();
  ctx.arc(cx - size * 0.44, cy + size * 0.15, size * 0.11, 0, Math.PI * 2);
  ctx.arc(cx + size * 0.44, cy + size * 0.15, size * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCuteBear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fur = '#C68B59',
): void {
  ctx.save();
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.arc(cx - size * 0.55, cy - size * 0.52, size * 0.26, 0, Math.PI * 2);
  ctx.arc(cx + size * 0.55, cy - size * 0.52, size * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cy, size * 0.78, size * 0.66, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F7E7D4';
  ctx.beginPath();
  ctx.ellipse(cx, cy + size * 0.14, size * 0.28, size * 0.21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2A211B';
  ctx.beginPath();
  ctx.arc(cx - size * 0.26, cy - size * 0.06, size * 0.08, 0, Math.PI * 2);
  ctx.arc(cx + size * 0.26, cy - size * 0.06, size * 0.08, 0, Math.PI * 2);
  ctx.arc(cx, cy + size * 0.09, size * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawToastMascot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
): void {
  ctx.save();
  ctx.fillStyle = '#C6854B';
  ctx.beginPath();
  ctx.roundRect(cx - size * 0.72, cy - size * 0.52, size * 1.44, size * 1.15, size * 0.24);
  ctx.fill();
  ctx.fillStyle = '#F8E3C6';
  ctx.beginPath();
  ctx.roundRect(cx - size * 0.56, cy - size * 0.36, size * 1.12, size * 0.85, size * 0.16);
  ctx.fill();
  ctx.fillStyle = '#2E2018';
  ctx.beginPath();
  ctx.arc(cx - size * 0.22, cy - size * 0.02, size * 0.08, 0, Math.PI * 2);
  ctx.arc(cx + size * 0.22, cy - size * 0.02, size * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232, 128, 128, 0.55)';
  ctx.beginPath();
  ctx.arc(cx - size * 0.36, cy + size * 0.12, size * 0.11, 0, Math.PI * 2);
  ctx.arc(cx + size * 0.36, cy + size * 0.12, size * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBirthdayCake(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
): void {
  ctx.save();
  ctx.fillStyle = '#F7B2C4';
  ctx.beginPath();
  ctx.roundRect(cx - size, cy - size * 0.55, size * 2, size * 1.1, size * 0.2);
  ctx.fill();
  ctx.fillStyle = '#FFFDF8';
  ctx.fillRect(cx - size, cy - size * 0.55, size * 2, size * 0.34);
  ctx.fillStyle = '#E86C8D';
  ctx.fillRect(cx - size * 0.09, cy - size * 1.1, size * 0.18, size * 0.55);
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.arc(cx, cy - size * 1.24, size * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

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
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2B2523';
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.22, r * 1.03, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - r * 0.34, cy, Math.max(1.5, r * 0.12), 0, Math.PI * 2);
  ctx.arc(cx + r * 0.34, cy, Math.max(1.5, r * 0.12), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(235, 115, 130, 0.55)';
  ctx.beginPath();
  ctx.arc(cx - r * 0.5, cy + r * 0.2, r * 0.16, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.5, cy + r * 0.2, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2B2523';
  ctx.lineWidth = Math.max(1.2, r * 0.1);
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.22, r * 0.24, 0.15, Math.PI - 0.15);
  ctx.stroke();
}
