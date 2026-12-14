import { traceCutShapePath } from './cutShapePaths';

export function drawBunny(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number): void {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#6086D6';
  ctx.lineWidth = Math.max(1.2, s * 0.08);
  ctx.beginPath(); ctx.ellipse(cx - s * 0.28, cy - s * 0.62, s * 0.18, s * 0.44, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx + s * 0.28, cy - s * 0.62, s * 0.18, s * 0.44, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FBCFE8';
  ctx.beginPath(); ctx.ellipse(cx - s * 0.28, cy - s * 0.62, s * 0.08, s * 0.26, -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + s * 0.28, cy - s * 0.62, s * 0.08, s * 0.26, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.05, s * 0.68, s * 0.56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#25396B';
  ctx.beginPath(); ctx.arc(cx - s * 0.22, cy, s * 0.08, 0, Math.PI * 2); ctx.arc(cx + s * 0.22, cy, s * 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F472B6';
  ctx.beginPath(); ctx.arc(cx - s * 0.36, cy + s * 0.14, s * 0.1, 0, Math.PI * 2); ctx.arc(cx + s * 0.36, cy + s * 0.14, s * 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFrog(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number): void {
  ctx.save();
  ctx.fillStyle = '#6EE7B7';
  ctx.beginPath(); ctx.arc(cx - s * 0.42, cy - s * 0.38, s * 0.25, 0, Math.PI * 2); ctx.arc(cx + s * 0.42, cy - s * 0.38, s * 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.12, s * 0.78, s * 0.54, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(cx - s * 0.42, cy - s * 0.38, s * 0.14, 0, Math.PI * 2); ctx.arc(cx + s * 0.42, cy - s * 0.38, s * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14532D';
  ctx.beginPath(); ctx.arc(cx - s * 0.42, cy - s * 0.38, s * 0.07, 0, Math.PI * 2); ctx.arc(cx + s * 0.42, cy - s * 0.38, s * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FB7185';
  ctx.beginPath(); ctx.arc(cx - s * 0.44, cy + s * 0.2, s * 0.11, 0, Math.PI * 2); ctx.arc(cx + s * 0.44, cy + s * 0.2, s * 0.11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawShiba(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number): void {
  ctx.save();
  ctx.fillStyle = '#E5A852';
  ctx.beginPath(); ctx.moveTo(cx - s * 0.62, cy - s * 0.16); ctx.lineTo(cx - s * 0.7, cy - s * 0.78); ctx.lineTo(cx - s * 0.16, cy - s * 0.46); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + s * 0.62, cy - s * 0.16); ctx.lineTo(cx + s * 0.7, cy - s * 0.78); ctx.lineTo(cx + s * 0.16, cy - s * 0.46); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.06, s * 0.74, s * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.22, s * 0.54, s * 0.34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#292524';
  ctx.beginPath(); ctx.arc(cx - s * 0.25, cy - s * 0.02, s * 0.08, 0, Math.PI * 2); ctx.arc(cx + s * 0.25, cy - s * 0.02, s * 0.08, 0, Math.PI * 2); ctx.arc(cx, cy + s * 0.16, s * 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawDuckling(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number): void {
  ctx.save();
  ctx.fillStyle = '#FDE047';
  ctx.beginPath(); ctx.arc(cx, cy, s * 0.68, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F97316';
  ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.16, s * 0.25, s * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1E293B';
  ctx.beginPath(); ctx.arc(cx - s * 0.24, cy - s * 0.08, s * 0.08, 0, Math.PI * 2); ctx.arc(cx + s * 0.24, cy - s * 0.08, s * 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawPanda(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number): void {
  ctx.save();
  ctx.fillStyle = '#1F2937';
  ctx.beginPath(); ctx.arc(cx - s * 0.52, cy - s * 0.48, s * 0.24, 0, Math.PI * 2); ctx.arc(cx + s * 0.52, cy - s * 0.48, s * 0.24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.05, s * 0.74, s * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1F2937';
  ctx.beginPath(); ctx.ellipse(cx - s * 0.28, cy, s * 0.18, s * 0.22, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + s * 0.28, cy, s * 0.18, s * 0.22, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(cx - s * 0.26, cy - s * 0.03, s * 0.06, 0, Math.PI * 2); ctx.arc(cx + s * 0.26, cy - s * 0.03, s * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1F2937';
  ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.18, s * 0.1, s * 0.07, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawStrawberry(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number): void {
  ctx.save();
  ctx.fillStyle = '#FB7185';
  ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.1, s * 0.58, s * 0.64, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#22C55E';
  ctx.beginPath(); ctx.moveTo(cx - s * 0.44, cy - s * 0.36); ctx.lineTo(cx, cy - s * 0.6); ctx.lineTo(cx + s * 0.44, cy - s * 0.36); ctx.lineTo(cx, cy - s * 0.18); ctx.fill();
  ctx.fillStyle = '#FFFDF7';
  const seeds: ReadonlyArray<readonly [number, number]> = [[-0.2, 0], [0.2, 0.04], [0, 0.3], [-0.2, 0.38], [0.2, 0.38]];
  seeds.forEach(([dx, dy]) => {
    ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, s * 0.05, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

export function drawCrescentMoon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, color = '#F6E08D', mask = '#171A30'): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(cx, cy, s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = mask;
  ctx.beginPath(); ctx.arc(cx + s * 0.38, cy - s * 0.24, s * 0.82, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawCrown(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number): void {
  ctx.save();
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.8, cy + s * 0.45); ctx.lineTo(cx - s * 0.9, cy - s * 0.4); ctx.lineTo(cx - s * 0.32, cy);
  ctx.lineTo(cx, cy - s * 0.64); ctx.lineTo(cx + s * 0.32, cy); ctx.lineTo(cx + s * 0.9, cy - s * 0.4);
  ctx.lineTo(cx + s * 0.8, cy + s * 0.45); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#EC4899';
  ctx.beginPath(); ctx.arc(cx, cy - s * 0.64, s * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawSparkleFour(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, color = '#F6E08D'): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - s); ctx.quadraticCurveTo(cx, cy, cx + s, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + s); ctx.quadraticCurveTo(cx, cy, cx - s, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - s); ctx.fill();
  ctx.restore();
}

export function drawShapeBadge(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, shape: 'star' | 'clover', color: string): void {
  ctx.save();
  ctx.fillStyle = color;
  traceCutShapePath(ctx, cx - s, cy - s, s * 2, s * 2, 0, shape);
  ctx.fill();
  ctx.restore();
}
