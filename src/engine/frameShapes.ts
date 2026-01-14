import { getLightLeakCornerForCut, getPoseForCut } from '../config/frameOverlays';
import type { CutShapeId, StripCutGroup } from '../types/booth';

export function traceCutShapePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  baseRadius: number,
  shape: CutShapeId,
): void {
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
    const r = Math.min(w * 0.22, h * 0.34);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.closePath();
    return;
  }

  if (shape === 'ticket') {
    const n = Math.min(w, h) * 0.1;
    ctx.beginPath();
    ctx.moveTo(x + n, y);
    ctx.lineTo(x + w - n, y);
    ctx.arcTo(x + w - n, y + n, x + w, y + n, n);
    ctx.lineTo(x + w, y + h - n);
    ctx.arcTo(x + w - n, y + h - n, x + w - n, y + h, n);
    ctx.lineTo(x + n, y + h);
    ctx.arcTo(x + n, y + h - n, x, y + h - n, n);
    ctx.lineTo(x, y + n);
    ctx.arcTo(x + n, y + n, x + n, y, n);
    ctx.closePath();
    return;
  }

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(baseRadius, w / 2, h / 2));
  ctx.closePath();
}

export function drawFilmRollDecorations(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  cutIndex: number,
  scale: number,
  mutedInkColor: string,
  allFilled: boolean,
): void {
  if (allFilled) {
    const corner = getLightLeakCornerForCut(cutIndex);
    const lx = corner === 'tl' || corner === 'bl' ? cut.x : cut.x + cut.width;
    const ly = corner === 'tl' || corner === 'tr' ? cut.y : cut.y + cut.height;
    const rad = Math.max(cut.width, cut.height) * 0.72;
    const leak = ctx.createRadialGradient(lx, ly, rad * 0.04, lx, ly, rad);
    leak.addColorStop(0, 'rgba(255, 118, 56, 0.32)');
    leak.addColorStop(0.55, 'rgba(255, 178, 92, 0.12)');
    leak.addColorStop(1, 'rgba(255, 178, 92, 0)');
    ctx.save();
    ctx.fillStyle = leak;
    ctx.fillRect(cut.x, cut.y, cut.width, cut.height);
    ctx.restore();
  }

  ctx.save();
  const holeW = 8 * scale;
  const holeH = 5 * scale;
  const count = 6;
  const spacing = cut.width / (count + 1);
  ctx.fillStyle = 'rgba(24, 23, 22, 0.38)';
  for (let i = 1; i <= count; i += 1) {
    const hx = cut.x + spacing * i - holeW / 2;
    ctx.fillRect(hx, cut.y + 5 * scale, holeW, holeH);
    ctx.fillRect(hx, cut.y + cut.height - 5 * scale - holeH, holeW, holeH);
  }

  const code = `${String(cutIndex + 1).padStart(2, '0')}A`;
  ctx.fillStyle = allFilled ? 'rgba(255, 224, 178, 0.9)' : mutedInkColor;
  ctx.font = `600 ${Math.max(9, Math.round(10 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(code, cut.x + 10 * scale, cut.y + cut.height - 14 * scale);
  ctx.restore();
}

export function drawPoseOverlayOnCanvas(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  cutIndex: number,
  scale: number,
): void {
  const pose = getPoseForCut(cutIndex);
  const cx = cut.x + cut.width / 2;
  const cy = cut.y + cut.height / 2;
  const s = Math.min(cut.width, cut.height) * 0.24;

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = Math.max(2, 2.2 * scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (pose.id === 'big-heart' || pose.id === 'mini-heart') {
    const hs = pose.id === 'mini-heart' ? s * 0.65 : s;
    ctx.beginPath();
    ctx.moveTo(cx, cy - hs * 0.28);
    ctx.bezierCurveTo(cx - hs * 0.55, cy - hs * 0.95, cx - hs * 1.25, cy - hs * 0.1, cx, cy + hs * 0.85);
    ctx.bezierCurveTo(cx + hs * 1.25, cy - hs * 0.1, cx + hs * 0.55, cy - hs * 0.95, cx, cy - hs * 0.28);
    ctx.stroke();
  } else if (pose.id === 'cheek-lean') {
    ctx.beginPath();
    ctx.arc(cx - s * 0.5, cy - s * 0.1, s * 0.42, 0, Math.PI * 2);
    ctx.moveTo(cx + s * 0.92, cy - s * 0.1);
    ctx.arc(cx + s * 0.5, cy - s * 0.1, s * 0.42, 0, Math.PI * 2);
    ctx.stroke();
  } else if (pose.id === 'side-peace') {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.7, cy + s * 0.4);
    ctx.lineTo(cx - s * 0.45, cy - s * 0.5);
    ctx.moveTo(cx - s * 0.35, cy + s * 0.4);
    ctx.lineTo(cx - s * 0.18, cy - s * 0.45);
    ctx.moveTo(cx + s * 0.7, cy + s * 0.4);
    ctx.lineTo(cx + s * 0.45, cy - s * 0.5);
    ctx.moveTo(cx + s * 0.35, cy + s * 0.4);
    ctx.lineTo(cx + s * 0.18, cy - s * 0.45);
    ctx.stroke();
  } else if (pose.id === 'shoulder-rest') {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.9, cy + s * 0.45);
    ctx.quadraticCurveTo(cx - s * 0.25, cy - s * 0.5, cx, cy + s * 0.1);
    ctx.quadraticCurveTo(cx + s * 0.25, cy - s * 0.5, cx + s * 0.9, cy + s * 0.45);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.85, Math.PI * 0.15, Math.PI * 0.85);
    ctx.moveTo(cx - s * 0.65, cy - s * 0.2);
    ctx.lineTo(cx + s * 0.65, cy - s * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}
