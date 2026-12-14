import type { CutShapeId } from '../types/booth';

function traceScallopRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const bump = Math.max(12, Math.min(w, h) * 0.14);
  const nx = Math.max(4, Math.round(w / bump));
  const ny = Math.max(3, Math.round(h / bump));
  const dx = w / nx;
  const dy = h / ny;
  const amp = Math.min(dx, dy) * 0.24;

  ctx.beginPath();
  ctx.moveTo(x, y + amp);
  for (let i = 0; i < nx; i += 1) {
    ctx.quadraticCurveTo(x + (i + 0.5) * dx, y - amp * 0.7, x + (i + 1) * dx, y + amp);
  }
  for (let j = 0; j < ny; j += 1) {
    const startY = y + amp + j * ((h - amp * 2) / ny);
    const endY = y + amp + (j + 1) * ((h - amp * 2) / ny);
    ctx.quadraticCurveTo(x + w + amp * 0.7, (startY + endY) / 2, x + w - amp, endY);
  }
  for (let i = nx - 1; i >= 0; i -= 1) {
    ctx.quadraticCurveTo(x + (i + 0.5) * dx, y + h + amp * 0.7, x + i * dx, y + h - amp);
  }
  for (let j = ny - 1; j >= 0; j -= 1) {
    const startY = y + amp + (j + 1) * ((h - amp * 2) / ny);
    const endY = y + amp + j * ((h - amp * 2) / ny);
    ctx.quadraticCurveTo(x - amp * 0.7, (startY + endY) / 2, x + amp, endY);
  }
  ctx.closePath();
}

function traceRoundedStar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const cx = x + w * 0.5;
  const cy = y + h * 0.52;
  const rx = w * 0.48;
  const ry = h * 0.48;
  const irx = rx * 0.54;
  const iry = ry * 0.54;
  const pts: Array<{ px: number; py: number }> = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radX = i % 2 === 0 ? rx : irx;
    const radY = i % 2 === 0 ? ry : iry;
    pts.push({ px: cx + Math.cos(angle) * radX, py: cy + Math.sin(angle) * radY });
  }
  ctx.beginPath();
  const last = pts[pts.length - 1]!;
  const first = pts[0]!;
  ctx.moveTo((last.px + first.px) / 2, (last.py + first.py) / 2);
  for (let i = 0; i < pts.length; i += 1) {
    const curr = pts[i]!;
    const next = pts[(i + 1) % pts.length]!;
    ctx.quadraticCurveTo(curr.px, curr.py, (curr.px + next.px) / 2, (curr.py + next.py) / 2);
  }
  ctx.closePath();
}

export function traceCutShapePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  baseRadius: number,
  shape: CutShapeId,
): void {
  if (shape === 'heart') {
    const cx = x + w * 0.5;
    const topDip = y + h * 0.25;
    const botTip = y + h * 0.96;
    ctx.beginPath();
    ctx.moveTo(cx, botTip);
    ctx.bezierCurveTo(cx - w * 0.56, y + h * 0.66, x - w * 0.04, y + h * 0.14, cx - w * 0.25, y + h * 0.05);
    ctx.bezierCurveTo(cx - w * 0.08, y, cx, y + h * 0.12, cx, topDip);
    ctx.bezierCurveTo(cx, y + h * 0.12, cx + w * 0.08, y, cx + w * 0.25, y + h * 0.05);
    ctx.bezierCurveTo(x + w * 1.04, y + h * 0.14, cx + w * 0.56, y + h * 0.66, cx, botTip);
    ctx.closePath();
    return;
  }

  if (shape === 'arch') {
    const topR = Math.min(w * 0.44, h * 0.48);
    const botR = Math.min(baseRadius, w / 4, h / 4);
    ctx.beginPath();
    ctx.moveTo(x + topR, y);
    ctx.lineTo(x + w - topR, y);
    ctx.arcTo(x + w, y, x + w, y + topR, topR);
    ctx.lineTo(x + w, y + h - botR);
    ctx.arcTo(x + w, y + h, x + w - botR, y + h, botR);
    ctx.lineTo(x + botR, y + h);
    ctx.arcTo(x, y + h, x, y + h - botR, botR);
    ctx.lineTo(x, y + topR);
    ctx.arcTo(x, y, x + topR, y, topR);
    ctx.closePath();
    return;
  }

  if (shape === 'pill') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(w * 0.22, h * 0.34));
    ctx.closePath();
    return;
  }

  if (shape === 'ticket') {
    const n = Math.min(w, h) * 0.1;
    ctx.beginPath();
    ctx.moveTo(x + n, y); ctx.lineTo(x + w - n, y);
    ctx.arcTo(x + w - n, y + n, x + w, y + n, n); ctx.lineTo(x + w, y + h - n);
    ctx.arcTo(x + w - n, y + h - n, x + w - n, y + h, n); ctx.lineTo(x + n, y + h);
    ctx.arcTo(x + n, y + h - n, x, y + h - n, n); ctx.lineTo(x, y + n);
    ctx.arcTo(x + n, y + n, x + n, y, n);
    ctx.closePath();
    return;
  }

  if (shape === 'oval') {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w * 0.48, h * 0.48, 0, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }

  if (shape === 'scallop') { traceScallopRect(ctx, x, y, w, h); return; }
  if (shape === 'star') { traceRoundedStar(ctx, x, y, w, h); return; }

  if (shape === 'clover') {
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx, y + h * 0.16);
    ctx.bezierCurveTo(x + w * 0.12, y - h * 0.08, x - w * 0.08, y + h * 0.14, x + w * 0.16, cy);
    ctx.bezierCurveTo(x - w * 0.08, y + h * 0.86, x + w * 0.12, y + h * 1.08, cx, y + h * 0.84);
    ctx.bezierCurveTo(x + w * 0.88, y + h * 1.08, x + w * 1.08, y + h * 0.86, x + w * 0.84, cy);
    ctx.bezierCurveTo(x + w * 1.08, y + h * 0.14, x + w * 0.88, y - h * 0.08, cx, y + h * 0.16);
    ctx.closePath();
    return;
  }

  if (shape === 'diamond') {
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    const r = Math.min(w, h) * 0.12;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.7, y + r * 0.7);
    ctx.quadraticCurveTo(cx, y, cx + r * 0.7, y + r * 0.7);
    ctx.lineTo(x + w - r * 0.7, cy - r * 0.7);
    ctx.quadraticCurveTo(x + w, cy, x + w - r * 0.7, cy + r * 0.7);
    ctx.lineTo(cx + r * 0.7, y + h - r * 0.7);
    ctx.quadraticCurveTo(cx, y + h, cx - r * 0.7, y + h - r * 0.7);
    ctx.lineTo(x + r * 0.7, cy + r * 0.7);
    ctx.quadraticCurveTo(x, cy, x + r * 0.7, cy - r * 0.7);
    ctx.closePath();
    return;
  }

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(baseRadius, w / 2, h / 2));
  ctx.closePath();
}
