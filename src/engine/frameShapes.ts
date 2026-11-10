import {
  getLightLeakCornerForCut,
  getPoseForCut,
  getSoloGuideForCut,
} from '../config/frameOverlays';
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

export function drawInstantBorderDecorations(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  cutIndex: number,
  scale: number,
): void {
  const inset = Math.max(5 * scale, Math.round(cut.width * 0.025));
  const bottomBand = Math.max(18 * scale, Math.round(cut.height * 0.085));
  ctx.save();
  ctx.fillStyle = '#FAF8F4';
  ctx.fillRect(cut.x, cut.y, cut.width, inset);
  ctx.fillRect(cut.x, cut.y, inset, cut.height);
  ctx.fillRect(cut.x + cut.width - inset, cut.y, inset, cut.height);
  ctx.fillRect(cut.x, cut.y + cut.height - bottomBand, cut.width, bottomBand);

  ctx.strokeStyle = 'rgba(28, 25, 23, 0.2)';
  ctx.lineWidth = Math.max(1, scale);
  ctx.strokeRect(
    cut.x + inset,
    cut.y + inset,
    cut.width - inset * 2,
    cut.height - inset - bottomBand,
  );

  ctx.fillStyle = '#524D46';
  ctx.font = `600 ${Math.max(8, Math.round(9.5 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `NO.${String(cutIndex + 1).padStart(2, '0')}`,
    cut.x + cut.width - inset - 2 * scale,
    cut.y + cut.height - bottomBand / 2,
  );
  ctx.restore();
}

export function drawEditorialFrameDecorations(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  cutIndex: number,
  scale: number,
): void {
  const pad = Math.max(8 * scale, cut.width * 0.04);
  const arm = Math.max(10 * scale, Math.min(cut.width, cut.height) * 0.08);
  const x1 = cut.x + pad;
  const y1 = cut.y + pad;
  const x2 = cut.x + cut.width - pad;
  const y2 = cut.y + cut.height - pad;

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)';
  ctx.lineWidth = Math.max(1.5, 1.8 * scale);
  ctx.lineCap = 'square';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
  ctx.shadowBlur = 4 * scale;

  ctx.beginPath();
  ctx.moveTo(x1, y1 + arm); ctx.lineTo(x1, y1); ctx.lineTo(x1 + arm, y1);
  ctx.moveTo(x2 - arm, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1 + arm);
  ctx.moveTo(x1, y2 - arm); ctx.lineTo(x1, y2); ctx.lineTo(x1 + arm, y2);
  ctx.moveTo(x2 - arm, y2); ctx.lineTo(x2, y2); ctx.lineTo(x2, y2 - arm);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = `600 ${Math.max(8, Math.round(9.5 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText('ISO 400', x1 + 6 * scale, y1 + 4 * scale);
  ctx.textAlign = 'right';
  ctx.fillText('F/2.8', x2 - 6 * scale, y1 + 4 * scale);

  ctx.textBaseline = 'bottom';
  ctx.textAlign = 'left';
  ctx.fillText(`FRAME ${String(cutIndex + 1).padStart(2, '0')}`, x1 + 6 * scale, y2 - 4 * scale);
  ctx.restore();
}

export function drawSoloGuideOnCanvas(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  cutIndex: number,
  scale: number,
  customIds?: ReadonlyArray<string>,
): void {
  const guide = getSoloGuideForCut(cutIndex, customIds);
  const cx = cut.x + cut.width / 2;
  const cy = cut.y + cut.height / 2;
  const s = Math.min(cut.width, cut.height);

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.lineWidth = Math.max(1.5, 1.8 * scale);
  ctx.setLineDash([4 * scale, 4 * scale]);
  ctx.beginPath();

  if (guide.id === 'portrait-oval') {
    ctx.ellipse(cx, cy - s * 0.04, s * 0.24, s * 0.32, 0, 0, Math.PI * 2);
  } else if (guide.id === 'thirds') {
    ctx.moveTo(cut.x + cut.width / 3, cut.y); ctx.lineTo(cut.x + cut.width / 3, cut.y + cut.height);
    ctx.moveTo(cut.x + (cut.width * 2) / 3, cut.y); ctx.lineTo(cut.x + (cut.width * 2) / 3, cut.y + cut.height);
    ctx.moveTo(cut.x, cut.y + cut.height / 3); ctx.lineTo(cut.x + cut.width, cut.y + cut.height / 3);
    ctx.moveTo(cut.x, cut.y + (cut.height * 2) / 3); ctx.lineTo(cut.x + cut.width, cut.y + (cut.height * 2) / 3);
  } else if (guide.id === 'headroom') {
    ctx.moveTo(cut.x + cut.width * 0.16, cut.y + cut.height * 0.28);
    ctx.lineTo(cut.x + cut.width * 0.84, cut.y + cut.height * 0.28);
    ctx.moveTo(cx, cut.y + cut.height * 0.16);
    ctx.lineTo(cx, cut.y + cut.height * 0.84);
  } else if (guide.id === 'closeup' || guide.id === 'goofy-blep') {
    ctx.arc(cx, cy, s * 0.26, 0, Math.PI * 2);
  } else if (guide.id === 'soft-tilt') {
    ctx.moveTo(cut.x + cut.width * 0.24, cut.y + cut.height * 0.24);
    ctx.lineTo(cut.x + cut.width * 0.78, cut.y + cut.height * 0.42);
  } else if (guide.id === 'chin-rest') {
    ctx.moveTo(cx - s * 0.24, cy + s * 0.14); ctx.lineTo(cx, cy + s * 0.34); ctx.lineTo(cx + s * 0.24, cy + s * 0.14);
  } else {
    ctx.rect(cut.x + cut.width * 0.12, cut.y + cut.height * 0.12, cut.width * 0.76, cut.height * 0.76);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawPoseOverlayOnCanvas(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  cutIndex: number,
  scale: number,
  customIds?: ReadonlyArray<string>,
): void {
  const pose = getPoseForCut(cutIndex, customIds);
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
  } else if (pose.id === 'cheek-lean' || pose.id === 'serious-blep' || pose.id === 'shy-smug' || pose.id === 'grumpy-prop' || pose.id === 'jealous-snack') {
    ctx.beginPath();
    ctx.arc(cx - s * 0.52, cy - s * 0.08, s * 0.4, 0, Math.PI * 2);
    ctx.moveTo(cx + s * 0.92, cy - s * 0.08);
    ctx.arc(cx + s * 0.52, cy - s * 0.08, s * 0.4, 0, Math.PI * 2);
    ctx.stroke();
  } else if (pose.id === 'side-peace' || pose.id === 'finger-gun') {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.7, cy + s * 0.4); ctx.lineTo(cx - s * 0.45, cy - s * 0.5);
    ctx.moveTo(cx - s * 0.35, cy + s * 0.4); ctx.lineTo(cx - s * 0.18, cy - s * 0.45);
    ctx.moveTo(cx + s * 0.7, cy + s * 0.4); ctx.lineTo(cx + s * 0.45, cy - s * 0.5);
    ctx.moveTo(cx + s * 0.35, cy + s * 0.4); ctx.lineTo(cx + s * 0.18, cy - s * 0.45);
    ctx.stroke();
  } else if (pose.id === 'shoulder-rest') {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.9, cy + s * 0.45);
    ctx.quadraticCurveTo(cx - s * 0.25, cy - s * 0.5, cx, cy + s * 0.1);
    ctx.quadraticCurveTo(cx + s * 0.25, cy - s * 0.5, cx + s * 0.9, cy + s * 0.45);
    ctx.stroke();
  } else if (pose.id === 'crown-halo') {
    ctx.beginPath();
    ctx.ellipse(cx + s * 0.52, cy - s * 0.45, s * 0.38, s * 0.14, 0, 0, Math.PI * 2);
    ctx.moveTo(cx - s * 0.85, cy - s * 0.25); ctx.lineTo(cx - s * 0.65, cy - s * 0.65); ctx.lineTo(cx - s * 0.42, cy - s * 0.28);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.85, Math.PI * 0.15, Math.PI * 0.85);
    ctx.moveTo(cx - s * 0.65, cy - s * 0.2); ctx.lineTo(cx + s * 0.65, cy - s * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}
