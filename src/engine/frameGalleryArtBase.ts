import type { FrameGalleryTemplate } from '../config/frameGallery';
import { drawOutlinedBear, drawOutlinedKitty, drawOutlinedToast } from './frameArtCharacters';
import {
  drawBalloonCluster,
  drawCakeIllustrated,
  drawCoquetteBow,
  drawGlossyHeart,
  drawHeartGarland,
  drawOutlinedCrown,
  resolveFrameAnchors,
  type FrameArtMetrics,
} from './frameArtMotifs';
import {
  drawGapScript,
  drawSparkleBurst,
  drawStickerStar,
  drawVinylDisc,
  drawWashiTapeStrip,
} from './frameArtStickerMotifs';
import { fillDot } from './frameGalleryPrimitives';

function footerText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
  align: CanvasTextAlign = 'left',
): void {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/** Draws paper backdrop textures for the 12 core Frame Gallery templates. */
export function drawBaseTemplateBackdrop(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  m: FrameArtMetrics,
): void {
  const { width: w, height: h } = m;
  const s = w / 500;
  ctx.save();

  if (template.id === 'ribbon-kitty' || template.id === 'all-hearts' || template.id === 'sweetheart-mix') {
    ctx.fillStyle = 'rgba(233, 119, 155, 0.17)';
    const step = 36 * s;
    for (let y = 22 * s; y < h; y += step) {
      const shift = Math.round(y / step) % 2 === 1 ? step * 0.5 : 0;
      for (let x = 18 * s; x < w; x += step) fillDot(ctx, x + shift, y, 3.2 * s);
    }
  } else if (template.id === 'matcha-grid') {
    ctx.fillStyle = 'rgba(85, 128, 66, 0.13)';
    for (let x = 0; x < w; x += 36 * s) ctx.fillRect(x, 0, 18 * s, h);
  } else if (template.id === 'cloudy-story') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    const clouds: ReadonlyArray<readonly [number, number, number]> = [
      [76, 54, 32], [114, 48, 38], [154, 56, 26],
      [w / s - 130, h / s - 68, 28], [w / s - 92, h / s - 78, 36], [w / s - 52, h / s - 66, 24],
    ];
    for (const [cx, cy, rad] of clouds) fillDot(ctx, cx * s, cy * s, rad * s);
  } else if (template.id === 'bday-cake') {
    const confetti = ['#F472B6', '#FBBF24', '#60A5FA', '#34D399'];
    for (let i = 0; i < 20; i += 1) {
      ctx.fillStyle = confetti[i % confetti.length]!;
      ctx.fillRect(((i * 89) % (w - 40 * s)) + 20 * s, ((i * 137) % (h - 40 * s)) + 20 * s, 8 * s, 4 * s);
    }
  }
  ctx.restore();
}

/** Draws cohesive single-scene foreground illustrations for the 12 core Frame Gallery templates. */
export function drawBaseTemplateForeground(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  m: FrameArtMetrics,
  omitFooterLabel: boolean,
): void {
  const a = resolveFrameAnchors(m);
  const { u, w, h, footY, first, second, third, last, gap01Y, gap12Y } = a;
  ctx.save();

  if (template.id === 'toasty') {
    drawOutlinedToast(ctx, first.x + first.width - 18 * u, first.y + 12 * u, 24 * u, false);
    if (gap01Y !== null) {
      drawHeartGarland(ctx, w * 0.24, w * 0.44, gap01Y, 3, 9.5 * u, '#E89B6C');
      drawGapScript(ctx, 'sweet day', w * 0.66, gap01Y, 17 * u, '#784426');
    }
    drawOutlinedBear(ctx, second.x + second.width - 14 * u, second.y + second.height * 0.44, 24 * u, '#C98A55', 'peek');
    drawGlossyHeart(ctx, third.x + 14 * u, third.y + third.height * 0.72, 14 * u, '#EC8B9C');
    drawOutlinedToast(ctx, w - 58 * u, footY - 4 * u, 31 * u, true);
    drawGlossyHeart(ctx, w - 18 * u, footY - 20 * u, 10 * u, '#EC6B91');
    if (!omitFooterLabel) footerText(ctx, 'TOASTY DAY', 28 * u, footY, `800 ${Math.round(18 * u)}px "Plus Jakarta Sans", sans-serif`, template.inkColor);
  } else if (template.id === 'ribbon-kitty') {
    drawCoquetteBow(ctx, first.x + 22 * u, first.y + 10 * u, 26 * u, '#F48FB1');
    drawOutlinedKitty(ctx, first.x + first.width - 16 * u, first.y + 18 * u, 23 * u, '#242020', true, 'peek');
    if (gap01Y !== null) {
      drawGlossyHeart(ctx, w * 0.26, gap01Y, 10.5 * u, '#E9779B');
      drawGapScript(ctx, 'You & Me', w * 0.5, gap01Y, 18 * u, '#C03B6A');
      drawGlossyHeart(ctx, w * 0.74, gap01Y, 10.5 * u, '#E9779B');
    }
    drawOutlinedKitty(ctx, third.x + 16 * u, third.y + third.height * 0.7, 21 * u, '#242020', false, 'full');
    drawCoquetteBow(ctx, second.x + second.width - 14 * u, second.y + second.height * 0.55, 19 * u, '#F48FB1');
    drawOutlinedKitty(ctx, 64 * u, footY - 5 * u, 33 * u, '#242020', true, 'full');
    drawGlossyHeart(ctx, w - 26 * u, footY - 18 * u, 11 * u, '#E9779B');
    if (!omitFooterLabel) footerText(ctx, 'SO CUTE', w - 42 * u, footY + 4 * u, `italic 800 ${Math.round(21 * u)}px "Caveat", cursive, sans-serif`, '#D64878', 'right');
  } else if (template.id === 'sweetheart-mix') {
    drawHeartGarland(ctx, first.x + 24 * u, first.x + first.width - 24 * u, Math.max(18 * u, first.y * 0.52), 5, 10.5 * u, '#EC6B91');
    drawOutlinedKitty(ctx, second.x + second.width - 38 * u, second.y + 6 * u, 17 * u, '#242121', true, 'peek');
    drawOutlinedBear(ctx, second.x + second.width - 8 * u, second.y + 6 * u, 17 * u, '#D9A06C', 'peek');
    drawGlossyHeart(ctx, third.x + 12 * u, third.y + third.height * 0.45, 15 * u, '#EC6B91');
    if (gap12Y !== null) drawGapScript(ctx, 'bestie!', w * 0.5, gap12Y, 17 * u, '#B9426C');
    drawOutlinedKitty(ctx, w * 0.41, footY - 8 * u, 28 * u, '#242121', true, 'full');
    drawOutlinedBear(ctx, w * 0.59, footY - 7 * u, 28 * u, '#D9A06C', 'full');
    drawGlossyHeart(ctx, w * 0.5, footY - 26 * u, 11 * u, '#EC6B91');
    if (!omitFooterLabel) footerText(ctx, 'i love you', w * 0.5, h - 13 * u, `italic 700 ${Math.round(17 * u)}px "Caveat", cursive, sans-serif`, template.inkColor, 'center');
  } else if (template.id === 'all-hearts') {
    drawGlossyHeart(ctx, 40 * u, 28 * u, 13 * u, '#E86C8D');
    drawGlossyHeart(ctx, w - 40 * u, 28 * u, 13 * u, '#E86C8D');
    footerText(ctx, 'all hearts club', w * 0.5, 29 * u, `italic 700 ${Math.round(18 * u)}px "Caveat", cursive, sans-serif`, template.inkColor, 'center');
    drawCoquetteBow(ctx, second.x + second.width - 14 * u, second.y + 18 * u, 21 * u, '#F48FB1');
    drawGlossyHeart(ctx, third.x + 14 * u, third.y + 22 * u, 15 * u, '#EC6B91');
    drawOutlinedKitty(ctx, w * 0.37, footY - 6 * u, 29 * u, '#242121', true, 'full');
    drawOutlinedBear(ctx, w * 0.63, footY - 5 * u, 29 * u, '#D9A06C', 'full');
    drawGlossyHeart(ctx, w * 0.5, footY - 24 * u, 12 * u, '#E86C8D');
  } else if (template.id === 'bday-cake') {
    drawStickerStar(ctx, first.x + 16 * u, first.y + 14 * u, 18 * u, '#FBBF24');
    drawBalloonCluster(ctx, first.x + first.width - 18 * u, first.y + 16 * u, 26 * u);
    if (gap01Y !== null) drawGapScript(ctx, 'make a wish!', w * 0.5, gap01Y, 18 * u, '#C02669');
    drawOutlinedCrown(ctx, last.x + 16 * u, last.y + last.height - 16 * u, 19 * u);
    drawCakeIllustrated(ctx, w - 62 * u, footY - 2 * u, 28 * u);
    if (!omitFooterLabel) footerText(ctx, 'HAPPY BDAY!', 30 * u, footY, `800 ${Math.round(20 * u)}px "Caveat", cursive, sans-serif`, template.inkColor);
  } else if (template.id === 'party-grid') {
    drawOutlinedCrown(ctx, first.x + 16 * u, first.y + 10 * u, 21 * u);
    drawBalloonCluster(ctx, second.x + second.width - 16 * u, second.y + 14 * u, 24 * u);
    drawStickerStar(ctx, last.x + 14 * u, last.y + last.height - 12 * u, 18 * u, '#F472B6');
    drawStickerStar(ctx, w * 0.24, footY, 14 * u, '#FBBF24');
    drawStickerStar(ctx, w * 0.76, footY, 14 * u, '#60A5FA');
    if (!omitFooterLabel) footerText(ctx, 'PARTY TIME', w * 0.5, footY, `800 ${Math.round(16 * u)}px "Plus Jakarta Sans", sans-serif`, template.inkColor, 'center');
  } else if (template.id === 'seoul-diary') {
    drawWashiTapeStrip(ctx, first.x + 24 * u, first.y + 8 * u, 60 * u, -0.42, 'rgba(244, 182, 194, 0.9)', 'rgba(255,255,255,0.45)');
    drawWashiTapeStrip(ctx, second.x + second.width - 22 * u, second.y + 10 * u, 58 * u, 0.45, 'rgba(176, 204, 182, 0.9)', 'rgba(255,255,255,0.4)');
    drawWashiTapeStrip(ctx, last.x + last.width - 24 * u, last.y + last.height - 8 * u, 58 * u, -0.38, 'rgba(244, 182, 194, 0.9)', 'rgba(255,255,255,0.45)');
    if (gap01Y !== null) drawGapScript(ctx, 'memories · 2026', w * 0.5, gap01Y, 17 * u, '#5A4236');
    if (!omitFooterLabel) footerText(ctx, 'SEOUL DIARY · 2026', w * 0.5, footY, `700 ${Math.round(15 * u)}px "JetBrains Mono", monospace`, template.inkColor, 'center');
  } else if (template.id === 'now-playing') {
    const barW = w - 68 * u;
    const barY = footY - 14 * u;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath(); ctx.roundRect(34 * u, barY, barW, 5 * u, 3 * u); ctx.fill();
    ctx.fillStyle = '#52B788';
    ctx.beginPath(); ctx.roundRect(34 * u, barY, barW * 0.62, 5 * u, 3 * u); ctx.fill();
    fillDot(ctx, 34 * u + barW * 0.62, barY + 2.5 * u, 5 * u);
    if (!omitFooterLabel) {
      footerText(ctx, 'PLAYING · BOOTHERA FM', 34 * u, footY + 12 * u, `700 ${Math.round(14 * u)}px "JetBrains Mono", monospace`, '#F3F4F8');
      footerText(ctx, '02:14', w - 34 * u, footY + 12 * u, `700 ${Math.round(14 * u)}px "JetBrains Mono", monospace`, '#F3F4F8', 'right');
    }
  } else if (template.id === 'vinyl-track') {
    drawVinylDisc(ctx, w - 54 * u, footY, 29 * u, '#D97B8A');
    if (!omitFooterLabel) footerText(ctx, 'SIDE A · TRACK 01', 32 * u, footY, `700 ${Math.round(15 * u)}px "JetBrains Mono", monospace`, template.inkColor);
  } else if (template.id === 'film-series') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (let y = 18 * u; y < h - 18 * u; y += 28 * u) {
      ctx.fillRect(8 * u, y, 9 * u, 14 * u);
      ctx.fillRect(w - 17 * u, y, 9 * u, 14 * u);
    }
    if (!omitFooterLabel) footerText(ctx, 'KODAK 400 · SERIES 01', w * 0.5, footY, `700 ${Math.round(14 * u)}px "JetBrains Mono", monospace`, '#F4B942', 'center');
  } else if (template.id === 'cloudy-story') {
    drawGlossyHeart(ctx, 48 * u, h - 54 * u, 15 * u, '#60A5FA');
    drawSparkleBurst(ctx, w - 50 * u, 52 * u, 15 * u, '#60A5FA');
    footerText(ctx, 'CLOUDY STORY', w * 0.5, 46 * u, `800 ${Math.round(18 * u)}px "Plus Jakarta Sans", sans-serif`, template.inkColor, 'center');
  } else if (template.id === 'matcha-grid') {
    drawOutlinedBear(ctx, w - 52 * u, footY - 4 * u, 26 * u, '#9A714B', 'full');
    drawGlossyHeart(ctx, w - 94 * u, footY, 11 * u, '#65A30D');
    if (!omitFooterLabel) footerText(ctx, 'MATCHA CLUB', 26 * u, footY, `800 ${Math.round(16 * u)}px "Plus Jakarta Sans", sans-serif`, template.inkColor);
  }
  ctx.restore();
}
