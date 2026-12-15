import { fillDot } from './frameGalleryPrimitives';
import { computeCoverCropRect } from './layoutMath';
import type { StripCutGroup } from '../types/booth';

/** Draws a blurred, softly dimmed cover-cropped backdrop from the user's photo (or ambient gradient). */
export function drawAmbientBlurredBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  heroImg: HTMLImageElement | null | undefined,
  fallbackStops: readonly [string, string] = ['#424B42', '#1C201C'],
): void {
  ctx.save();
  if (heroImg && heroImg.naturalWidth > 0 && heroImg.naturalHeight > 0) {
    const pad = Math.max(24, w * 0.08);
    const crop = computeCoverCropRect(heroImg.naturalWidth, heroImg.naturalHeight, w / h);
    ctx.filter = `blur(${Math.round(Math.max(12, Math.min(w, h) * 0.042))}px) saturate(1.16) brightness(0.74)`;
    ctx.drawImage(heroImg, crop.sx, crop.sy, crop.sw, crop.sh, -pad, -pad, w + pad * 2, h + pad * 2);
    ctx.filter = 'none';
  } else {
    const grad = ctx.createLinearGradient(0, 0, w * 0.85, h);
    grad.addColorStop(0, fallbackStops[0]);
    grad.addColorStop(1, fallbackStops[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
  const veil = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.12, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  veil.addColorStop(0, 'rgba(18, 22, 20, 0.10)');
  veil.addColorStop(1, 'rgba(10, 12, 11, 0.44)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/** Draws a frosted macOS Safari browser frame + top toolbar directly behind/around a photo cut. */
export function drawMacBrowserFrame(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  s: number,
  urlLabel = 'boothera.studio · 35mm',
  compact = false,
): void {
  const pad = (compact ? 4 : 7) * s;
  const maxAvailTop = Math.max(10 * s, cut.y - 3 * s);
  const desiredTop = (compact ? 18 : 42) * s;
  const topBarH = Math.min(desiredTop, compact ? maxAvailTop : desiredTop);
  const singleRow = compact || topBarH < 28 * s;
  const x = cut.x - pad;
  const y = cut.y - topBarH;
  const w = cut.width + pad * 2;
  const h = cut.height + topBarH + pad;
  const r = (compact ? 8 : 12) * s;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.36)';
  ctx.shadowBlur = (compact ? 12 : 22) * s;
  ctx.shadowOffsetY = (compact ? 4 : 9) * s;
  ctx.fillStyle = 'rgba(232, 232, 230, 0.90)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, topBarH, [r, r, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = Math.max(1, 1.1 * s);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();

  const dotY = singleRow ? y + topBarH * 0.5 : y + 10.5 * s;
  const dotR = (singleRow ? 2.8 : 3.6) * s;
  const dots: ReadonlyArray<string> = ['#FF5F57', '#FEBC2E', '#28C840'];
  dots.forEach((col, i) => {
    ctx.fillStyle = col;
    fillDot(ctx, x + ((singleRow ? 10 : 14) + i * (singleRow ? 9 : 13)) * s, dotY, dotR);
  });

  const barY = singleRow ? y + topBarH * 0.18 : y + 20 * s;
  const barH = singleRow ? topBarH * 0.64 : 16 * s;
  const pillX = singleRow ? x + 40 * s : x + 36 * s;
  const pillW = Math.max(36 * s, w - (singleRow ? 50 : 58) * s);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.64)';
  ctx.beginPath();
  ctx.roundRect(pillX, barY, pillW, barH, 5 * s);
  ctx.fill();

  if (!singleRow) {
    ctx.strokeStyle = 'rgba(72, 76, 80, 0.62)';
    ctx.lineWidth = Math.max(1, 1.3 * s);
    ctx.beginPath();
    ctx.moveTo(x + 18 * s, barY + 4 * s);
    ctx.lineTo(x + 13 * s, barY + 8 * s);
    ctx.lineTo(x + 18 * s, barY + 12 * s);
    ctx.moveTo(x + 25 * s, barY + 4 * s);
    ctx.lineTo(x + 30 * s, barY + 8 * s);
    ctx.lineTo(x + 25 * s, barY + 12 * s);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(65, 70, 74, 0.78)';
  ctx.font = `500 ${Math.max(7, Math.round((singleRow ? 7.5 : 8.5) * s))}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(urlLabel, pillX + pillW / 2, barY + barH / 2 + 0.5 * s);
  ctx.restore();
}

/** Draws a frosted white Instagram post card wrapping the photo cut with action icons below. */
export function drawIgPostCardFrame(
  ctx: CanvasRenderingContext2D,
  cut: StripCutGroup,
  s: number,
  handle = '@boothera.studio',
  compact = false,
): void {
  const pad = (compact ? 4 : 8) * s;
  const topH = compact ? 5 * s : 22 * s;
  const botH = compact ? 6 * s : 30 * s;
  const x = cut.x - pad;
  const y = cut.y - topH;
  const w = cut.width + pad * 2;
  const h = cut.height + topH + botH;
  const r = (compact ? 9 : 14) * s;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
  ctx.shadowBlur = (compact ? 12 : 24) * s;
  ctx.shadowOffsetY = (compact ? 4 : 10) * s;
  ctx.fillStyle = 'rgba(248, 248, 246, 0.94)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.restore();

  if (compact) return;

  ctx.save();
  ctx.fillStyle = 'rgba(92, 98, 108, 0.78)';
  ctx.font = `italic 600 ${Math.max(9, Math.round(10 * s))}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(handle, cut.x + cut.width / 2, y + topH * 0.54);

  const iy = cut.y + cut.height + botH * 0.5;
  ctx.strokeStyle = 'rgba(42, 46, 54, 0.78)';
  ctx.lineWidth = Math.max(1.2, 1.5 * s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const hx = x + 18 * s;
  ctx.beginPath();
  ctx.moveTo(hx, iy + 5 * s);
  ctx.bezierCurveTo(hx - 8 * s, iy - 1 * s, hx - 6 * s, iy - 7 * s, hx, iy - 3 * s);
  ctx.bezierCurveTo(hx + 6 * s, iy - 7 * s, hx + 8 * s, iy - 1 * s, hx, iy + 5 * s);
  ctx.stroke();

  ctx.beginPath(); ctx.arc(x + 36 * s, iy - 0.5 * s, 5.2 * s, 0, Math.PI * 2); ctx.stroke();

  const sx = x + 53 * s;
  ctx.beginPath();
  ctx.moveTo(sx - 5 * s, iy - 4 * s); ctx.lineTo(sx + 6 * s, iy - 4 * s); ctx.lineTo(sx, iy + 5 * s);
  ctx.closePath(); ctx.stroke();

  const bx = x + w - 18 * s;
  ctx.beginPath();
  ctx.moveTo(bx - 4.5 * s, iy - 5 * s); ctx.lineTo(bx + 4.5 * s, iy - 5 * s);
  ctx.lineTo(bx + 4.5 * s, iy + 5.5 * s); ctx.lineTo(bx, iy + 2.5 * s); ctx.lineTo(bx - 4.5 * s, iy + 5.5 * s);
  ctx.closePath(); ctx.stroke();
  ctx.restore();
}

/** Draws an iOS dark frosted text selection popover (`Select | Select All | Paste`). */
export function drawIosTextSelectionMenu(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  const items = ['Select', 'Select All', 'Paste', '▸'];
  const widths = [44, 62, 46, 20].map((v) => v * s);
  const totalW = widths.reduce((a, b) => a + b, 0);
  const h = 23 * s;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 12 * s;
  ctx.fillStyle = 'rgba(30, 32, 36, 0.84)';
  ctx.beginPath();
  ctx.roundRect(x, y, totalW, h, 8 * s);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.font = `500 ${Math.max(8, Math.round(9 * s))}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let cursor = x;
  items.forEach((label, idx) => {
    const bw = widths[idx]!;
    if (idx > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(cursor, y + 4 * s, 1 * s, h - 8 * s);
    }
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(label, cursor + bw / 2, y + h / 2 + 0.5 * s);
    cursor += bw;
  });
  ctx.restore();
}

/** Draws the stacked 4-pill iOS Focus / Control strip inside bounded vertical height. */
export function drawIosFocusPillStack(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, maxH: number, s: number): void {
  const pills: ReadonlyArray<{ label: string; light?: boolean }> = [
    { label: 'Do Not Disturb' },
    { label: '▶   ♡   ♪' },
    { label: '✧  ˚  ♡  ·  ₊', light: true },
    { label: '35mm Studio' },
  ];
  const gap = Math.min(8 * s, Math.max(4 * s, maxH * 0.05));
  const ph = Math.min(26 * s, Math.max(14 * s, (maxH - gap * 3) / 4));

  ctx.save();
  pills.forEach((p, idx) => {
    const py = y + idx * (ph + gap);
    ctx.fillStyle = p.light ? 'rgba(255, 255, 255, 0.90)' : 'rgba(24, 28, 28, 0.62)';
    ctx.beginPath();
    ctx.roundRect(x, py, w, ph, ph / 2);
    ctx.fill();
    ctx.strokeStyle = p.light ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = Math.max(0.8, 1 * s);
    ctx.stroke();

    ctx.fillStyle = p.light ? '#25292E' : '#F1F5F9';
    fillDot(ctx, x + Math.min(13 * s, ph * 0.45), py + ph / 2, Math.max(2.2, ph * 0.14));
    ctx.font = `600 ${Math.max(7.5, Math.round(Math.min(9 * s, ph * 0.4)))}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.label, x + w * 0.5, py + ph / 2 + 0.5 * s);
  });
  ctx.restore();
}

/** Draws a frosted translucent Apple Music player card overlay. */
export function drawGlassMusicCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  s: number,
  title: string,
): void {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 22, 26, 0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(16 * s, h * 0.22));
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = Math.max(1, 1.2 * s);
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 ${Math.max(9.5, Math.round(Math.min(13 * s, h * 0.2)))}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x + 14 * s, y + h * 0.28);

  const barX = x + 14 * s;
  const barW = Math.max(24 * s, w - 28 * s);
  const barY = y + h * 0.54;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.beginPath(); ctx.roundRect(barX, barY, barW, 4 * s, 2 * s); ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath(); ctx.roundRect(barX, barY, barW * 0.58, 4 * s, 2 * s); ctx.fill();
  fillDot(ctx, barX + barW * 0.58, barY + 2 * s, 4 * s);

  ctx.font = `600 ${Math.max(9, Math.round(Math.min(13 * s, h * 0.2)))}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('⏮   ⏸   ⏭', x + w / 2, y + h * 0.79);
  ctx.restore();
}
