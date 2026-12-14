import type { FrameOverlayId, StripCutGroup } from '../types/booth';

function drawMatBevel(ctx: CanvasRenderingContext2D, cut: StripCutGroup, scale: number): void {
  const inset = Math.max(6 * scale, Math.min(cut.width, cut.height) * 0.036);
  const x = cut.x + inset;
  const y = cut.y + inset;
  const w = cut.width - inset * 2;
  const h = cut.height - inset * 2;
  ctx.save();
  ctx.fillStyle = '#F7F4EC';
  ctx.fillRect(cut.x, cut.y, cut.width, inset);
  ctx.fillRect(cut.x, cut.y + cut.height - inset, cut.width, inset);
  ctx.fillRect(cut.x, cut.y, inset, cut.height);
  ctx.fillRect(cut.x + cut.width - inset, cut.y, inset, cut.height);

  ctx.lineWidth = Math.max(1.5, 2.2 * scale);
  ctx.strokeStyle = 'rgba(24, 21, 18, 0.28)';
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.stroke();

  ctx.strokeStyle = 'rgba(24, 21, 18, 0.14)';
  ctx.lineWidth = Math.max(1, scale);
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function drawPhotoCorners(ctx: CanvasRenderingContext2D, cut: StripCutGroup, scale: number): void {
  const s = Math.max(14 * scale, Math.min(cut.width, cut.height) * 0.11);
  const corners: Array<[number, number, number, number, number, number]> = [
    [cut.x, cut.y, cut.x + s, cut.y, cut.x, cut.y + s],
    [cut.x + cut.width, cut.y, cut.x + cut.width - s, cut.y, cut.x + cut.width, cut.y + s],
    [cut.x, cut.y + cut.height, cut.x + s, cut.y + cut.height, cut.x, cut.y + cut.height - s],
    [cut.x + cut.width, cut.y + cut.height, cut.x + cut.width - s, cut.y + cut.height, cut.x + cut.width, cut.y + cut.height - s],
  ];
  ctx.save();
  for (const [x0, y0, x1, y1, x2, y2] of corners) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 + (x1 > x0 ? 2 : -2) * scale, y1); ctx.lineTo(x2, y2 + (y2 > y0 ? 2 : -2) * scale); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#1E1B18';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = 'rgba(232, 200, 146, 0.65)';
    ctx.lineWidth = Math.max(1, 1.2 * scale);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.restore();
}

function drawContactSheet(ctx: CanvasRenderingContext2D, cut: StripCutGroup, cutIndex: number, scale: number): void {
  const bandH = Math.max(13 * scale, Math.round(cut.height * 0.068));
  const frameNum = 35 + cutIndex;
  ctx.save();
  ctx.fillStyle = 'rgba(18, 17, 16, 0.92)';
  ctx.fillRect(cut.x, cut.y, cut.width, bandH);
  ctx.fillRect(cut.x, cut.y + cut.height - bandH, cut.width, bandH);

  ctx.fillStyle = '#F4B942';
  ctx.font = `700 ${Math.max(7.5, Math.round(8.8 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(`> ${frameNum}A`, cut.x + 8 * scale, cut.y + bandH / 2);
  ctx.fillText(`BOOTHERA 400`, cut.x + 8 * scale, cut.y + cut.height - bandH / 2);

  ctx.textAlign = 'right';
  ctx.fillText(`35MM`, cut.x + cut.width - 8 * scale, cut.y + bandH / 2);
  ctx.fillText(`${frameNum}`, cut.x + cut.width - 8 * scale, cut.y + cut.height - bandH / 2);
  ctx.restore();
}

function drawCraftStitch(ctx: CanvasRenderingContext2D, cut: StripCutGroup, scale: number): void {
  const pad = Math.max(7 * scale, Math.min(cut.width, cut.height) * 0.032);
  const rad = Math.max(3, 6 * scale);
  ctx.save();
  ctx.lineWidth = Math.max(1.2, 1.8 * scale);
  ctx.lineCap = 'round';
  ctx.setLineDash([5.5 * scale, 4 * scale]);
  ctx.strokeStyle = 'rgba(20, 17, 15, 0.35)';
  ctx.beginPath(); ctx.roundRect(cut.x + pad + 1 * scale, cut.y + pad + 1 * scale, cut.width - pad * 2, cut.height - pad * 2, rad); ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 250, 240, 0.92)';
  ctx.beginPath(); ctx.roundRect(cut.x + pad, cut.y + pad, cut.width - pad * 2, cut.height - pad * 2, rad); ctx.stroke();
  ctx.restore();
}

function drawDigicamHud(ctx: CanvasRenderingContext2D, cut: StripCutGroup, cutIndex: number, scale: number): void {
  const pad = Math.max(8 * scale, cut.width * 0.038);
  const x1 = cut.x + pad;
  const y1 = cut.y + pad;
  const x2 = cut.x + cut.width - pad;
  const y2 = cut.y + cut.height - pad;
  const cx = cut.x + cut.width / 2;
  const cy = cut.y + cut.height / 2;
  const bw = Math.min(cut.width, cut.height) * 0.14;
  const arm = Math.max(5 * scale, bw * 0.35);

  ctx.save();
  ctx.strokeStyle = 'rgba(134, 239, 172, 0.88)';
  ctx.lineWidth = Math.max(1.2, 1.6 * scale);
  ctx.beginPath();
  ctx.moveTo(cx - bw, cy - bw + arm); ctx.lineTo(cx - bw, cy - bw); ctx.lineTo(cx - bw + arm, cy - bw);
  ctx.moveTo(cx + bw - arm, cy - bw); ctx.lineTo(cx + bw, cy - bw); ctx.lineTo(cx + bw, cy - bw + arm);
  ctx.moveTo(cx - bw, cy + bw - arm); ctx.lineTo(cx - bw, cy + bw); ctx.lineTo(cx - bw + arm, cy + bw);
  ctx.moveTo(cx + bw - arm, cy + bw); ctx.lineTo(cx + bw, cy + bw); ctx.lineTo(cx + bw, cy + bw - arm);
  ctx.stroke();

  const batW = 15 * scale;
  const batH = 8 * scale;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.strokeRect(x2 - batW - 2 * scale, y1 + 1 * scale, batW, batH);
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(x2 - batW, y1 + 2.6 * scale, batW * 0.72, batH - 3.2 * scale);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 3 * scale;
  ctx.font = `700 ${Math.max(8, Math.round(9 * scale))}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText('FINE 4M', x1, y1);
  ctx.textBaseline = 'bottom';
  ctx.fillText('ISO 800  F/2.8', x1, y2);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FDBA74';
  ctx.fillText(`IMG_0${cutIndex + 1}`, x2, y2);
  ctx.restore();
}

function drawPhotocardLace(ctx: CanvasRenderingContext2D, cut: StripCutGroup, scale: number): void {
  const r = Math.max(4 * scale, Math.min(cut.width, cut.height) * 0.025);
  const step = r * 2.1;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 252, 247, 0.9)';
  ctx.fillStyle = 'rgba(255, 252, 247, 0.85)';
  ctx.lineWidth = Math.max(1.2, 1.6 * scale);
  for (let x = cut.x + r * 1.4; x <= cut.x + cut.width - r * 1.4; x += step) {
    ctx.beginPath(); ctx.arc(x, cut.y + r * 0.4, r, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, cut.y + cut.height - r * 0.4, r, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, cut.y + r * 0.9, Math.max(1, r * 0.22), 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, cut.y + cut.height - r * 0.9, Math.max(1, r * 0.22), 0, Math.PI * 2); ctx.fill();
  }
  for (let y = cut.y + r * 1.4; y <= cut.y + cut.height - r * 1.4; y += step) {
    ctx.beginPath(); ctx.arc(cut.x + r * 0.4, y, r, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cut.x + cut.width - r * 0.4, y, r, Math.PI / 2, Math.PI * 1.5); ctx.stroke();
  }
  ctx.restore();
}

export function drawExtraCutOverlayDecorations(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  overlay: FrameOverlayId,
  cutIndex: number,
  scale: number,
): boolean {
  if (overlay === 'bevel') { drawMatBevel(ctx, cut, scale); return true; }
  if (overlay === 'corners') { drawPhotoCorners(ctx, cut, scale); return true; }
  if (overlay === 'contact') { drawContactSheet(ctx, cut, cutIndex, scale); return true; }
  if (overlay === 'stitch') { drawCraftStitch(ctx, cut, scale); return true; }
  if (overlay === 'digicam') { drawDigicamHud(ctx, cut, cutIndex, scale); return true; }
  if (overlay === 'lace') { drawPhotocardLace(ctx, cut, scale); return true; }
  return false;
}
