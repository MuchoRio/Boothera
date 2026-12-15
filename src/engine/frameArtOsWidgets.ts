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
    ctx.filter = `blur(${Math.round(Math.max(12, w * 0.042))}px) saturate(1.16) brightness(0.74)`;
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
): void {
  const pad = 7 * s;
  const topBarH = 42 * s;
  const x = cut.x - pad;
  const y = cut.y - topBarH;
  const w = cut.width + pad * 2;
  const h = cut.height + topBarH + pad;
  const r = 12 * s;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
  ctx.shadowBlur = 22 * s;
  ctx.shadowOffsetY = 9 * s;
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
  ctx.lineWidth = Math.max(1, 1.2 * s);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();

  const dots: ReadonlyArray<string> = ['#FF5F57', '#FEBC2E', '#28C840'];
  dots.forEach((col, i) => {
    ctx.fillStyle = col;
    fillDot(ctx, x + (14 + i * 13) * s, y + 11 * s, 3.8 * s);
  });

  const barY = y + 20 * s;
  const barH = 16 * s;
  const pillX = x + 36 * s;
  const pillW = Math.max(40 * s, w - 58 * s);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.beginPath();
  ctx.roundRect(pillX, barY, pillW, barH, 6 * s);
  ctx.fill();

  ctx.strokeStyle = 'rgba(72, 76, 80, 0.62)';
  ctx.lineWidth = Math.max(1, 1.4 * s);
  ctx.beginPath();
  ctx.moveTo(x + 18 * s, barY + 4 * s);
  ctx.lineTo(x + 13 * s, barY + 8 * s);
  ctx.lineTo(x + 18 * s, barY + 12 * s);
  ctx.moveTo(x + 25 * s, barY + 4 * s);
  ctx.lineTo(x + 30 * s, barY + 8 * s);
  ctx.lineTo(x + 25 * s, barY + 12 * s);
  ctx.stroke();

  ctx.fillStyle = 'rgba(65, 70, 74, 0.72)';
  ctx.font = `500 ${Math.max(8, Math.round(8.5 * s))}px "Plus Jakarta Sans", sans-serif`;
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
): void {
  const pad = 8 * s;
  const topH = 22 * s;
  const botH = 30 * s;
  const x = cut.x - pad;
  const y = cut.y - topH;
  const w = cut.width + pad * 2;
  const h = cut.height + topH + botH;
  const r = 14 * s;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 24 * s;
  ctx.shadowOffsetY = 10 * s;
  ctx.fillStyle = 'rgba(248, 248, 246, 0.94)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.restore();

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

  const cx = x + 36 * s;
  ctx.beginPath();
  ctx.arc(cx, iy - 0.5 * s, 5.2 * s, 0, Math.PI * 2);
  ctx.stroke();

  const sx = x + 53 * s;
  ctx.beginPath();
  ctx.moveTo(sx - 5 * s, iy - 4 * s);
  ctx.lineTo(sx + 6 * s, iy - 4 * s);
  ctx.lineTo(sx, iy + 5 * s);
  ctx.closePath();
  ctx.stroke();

  const bx = x + w - 18 * s;
  ctx.beginPath();
  ctx.moveTo(bx - 4.5 * s, iy - 5 * s);
  ctx.lineTo(bx + 4.5 * s, iy - 5 * s);
  ctx.lineTo(bx + 4.5 * s, iy + 5.5 * s);
  ctx.lineTo(bx, iy + 2.5 * s);
  ctx.lineTo(bx - 4.5 * s, iy + 5.5 * s);
  ctx.closePath();
  ctx.stroke();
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

/** Draws the stacked 4-pill iOS Focus / Control strip next to the collage card. */
export function drawIosFocusPillStack(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, s: number): void {
  const pills: ReadonlyArray<{ label: string; glyph: 'moon' | 'music' | 'spark' | 'heart'; light?: boolean }> = [
    { label: 'Do Not Disturb', glyph: 'moon' },
    { label: '▶   ♡   ♪', glyph: 'music' },
    { label: '✧  ˚  ♡  ·  ₊', glyph: 'spark', light: true },
    { label: 'Captured 35mm', glyph: 'heart' },
  ];
  const ph = 26 * s;
  const gap = 8 * s;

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
    fillDot(ctx, x + 13 * s, py + ph / 2, 3.8 * s);
    ctx.font = `600 ${Math.max(8, Math.round(9 * s))}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.label, x + w * 0.5, py + ph / 2 + 0.5 * s);
    for (let d = 0; d < 3; d += 1) fillDot(ctx, x + w - (17 - d * 4) * s, py + ph / 2, 1.3 * s);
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
  ctx.roundRect(x, y, w, h, 16 * s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = Math.max(1, 1.2 * s);
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 ${Math.max(11, Math.round(13 * s))}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x + 18 * s, y + h * 0.28);

  const barX = x + 18 * s;
  const barW = w - 36 * s;
  const barY = y + h * 0.54;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.beginPath(); ctx.roundRect(barX, barY, barW, 4 * s, 2 * s); ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath(); ctx.roundRect(barX, barY, barW * 0.58, 4 * s, 2 * s); ctx.fill();
  fillDot(ctx, barX + barW * 0.58, barY + 2 * s, 4.5 * s);

  ctx.font = `600 ${Math.max(10, Math.round(13 * s))}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('⏮   ⏸   ⏭', x + w / 2, y + h * 0.78);
  ctx.restore();
}
