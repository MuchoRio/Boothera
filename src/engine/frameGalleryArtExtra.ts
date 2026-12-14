import type { FrameGalleryTemplate } from '../config/frameGallery';
import {
  drawOutlinedBunny,
  drawOutlinedDuck,
  drawOutlinedFrog,
  drawOutlinedPanda,
  drawOutlinedShiba,
} from './frameArtCritters';
import { drawOutlinedToast } from './frameArtCharacters';
import {
  drawBalloonCluster,
  drawCoquetteBow,
  drawGlossyHeart,
  drawHeartGarland,
  drawOutlinedCrown,
  drawOutlinedStrawberry,
  resolveFrameAnchors,
  type FrameArtMetrics,
} from './frameArtMotifs';
import {
  drawBubbleSet,
  drawCassetteDeck,
  drawGapScript,
  drawSparkleBurst,
  drawStickerStar,
} from './frameArtStickerMotifs';
import { fillDot } from './frameGalleryPrimitives';

export type { FrameArtMetrics, SlotRectBox } from './frameArtMotifs';

function footerLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/** Draws paper backdrop textures for the 12 extra Frame Gallery templates. */
export function drawExtraTemplateBackdrop(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  m: FrameArtMetrics,
): void {
  const { width: w, height: h } = m;
  const s = w / 500;
  ctx.save();

  if (template.id === 'bunny-milk') {
    ctx.fillStyle = 'rgba(96, 134, 214, 0.16)';
    for (let y = 26 * s; y < h; y += 42 * s) {
      for (let x = 22 * s; x < w; x += 42 * s) fillDot(ctx, x, y, 3.2 * s);
    }
  } else if (template.id === 'froggy-pond' || template.id === 'panda-bamboo') {
    ctx.fillStyle = 'rgba(56, 142, 60, 0.12)';
    for (let x = 0; x < w; x += 40 * s) ctx.fillRect(x, 0, 16 * s, h);
  } else if (template.id === 'strawberry-cream') {
    ctx.fillStyle = 'rgba(225, 29, 72, 0.08)';
    const band = 26 * s;
    for (let x = 0; x < w; x += band * 2) ctx.fillRect(x, 0, band, h);
    for (let y = 0; y < h; y += band * 2) ctx.fillRect(0, y, w, band);
  } else if (template.id === 'y2k-cyber') {
    ctx.strokeStyle = 'rgba(59, 91, 219, 0.14)';
    ctx.lineWidth = Math.max(1, s);
    for (let x = 0; x <= w; x += 36 * s) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += 36 * s) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  } else if (template.id === 'starlight-tarot') {
    ctx.fillStyle = 'rgba(246, 224, 141, 0.42)';
    for (let i = 0; i < 20; i += 1) {
      fillDot(ctx, ((i * 97) % (w - 30 * s)) + 15 * s, ((i * 151) % (h - 30 * s)) + 15 * s, 2.3 * s);
    }
  } else if (template.id === 'kpop-photocard') {
    drawSparkleBurst(ctx, 42 * s, 44 * s, 14 * s, 'rgba(139, 92, 246, 0.4)');
    drawSparkleBurst(ctx, w - 44 * s, h - 80 * s, 16 * s, 'rgba(139, 92, 246, 0.4)');
  }
  ctx.restore();
}

/** Draws cohesive single-scene foreground illustrations for the 12 extra Frame Gallery templates. */
export function drawExtraTemplateForeground(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  m: FrameArtMetrics,
  omitFooterLabel: boolean,
): void {
  const { u, w, footY, first, second, last, gap01Y } = resolveFrameAnchors(m);
  ctx.save();

  if (template.id === 'bunny-milk') {
    drawCoquetteBow(ctx, first.x + 20 * u, first.y + 12 * u, 24 * u, '#93C5FD');
    drawOutlinedBunny(ctx, first.x + first.width - 16 * u, first.y + 22 * u, 22 * u, 'peek');
    if (gap01Y !== null) drawGapScript(ctx, 'sweet milk', w * 0.5, gap01Y, 17 * u, '#3B66B8');
    drawGlossyHeart(ctx, last.x + 14 * u, last.y + last.height - 14 * u, 14 * u, '#60A5FA');
    drawOutlinedBunny(ctx, w - 58 * u, footY - 4 * u, 31 * u, 'full');
    if (!omitFooterLabel) footerLabel(ctx, 'BUNNY MILK', 30 * u, footY, `800 ${Math.round(17 * u)}px "Plus Jakarta Sans", sans-serif`, template.inkColor);
  } else if (template.id === 'froggy-pond') {
    drawOutlinedFrog(ctx, first.x + 18 * u, first.y + 18 * u, 23 * u, 'peek');
    drawGlossyHeart(ctx, first.x + first.width - 14 * u, first.y + 14 * u, 14 * u, '#4ADE80');
    if (gap01Y !== null) {
      drawHeartGarland(ctx, w * 0.24, w * 0.42, gap01Y, 3, 9 * u, '#4ADE80');
      drawGapScript(ctx, 'ribbit!', w * 0.66, gap01Y, 18 * u, '#2B6E2F');
    }
    drawOutlinedFrog(ctx, w - 58 * u, footY - 4 * u, 30 * u, 'full');
    if (!omitFooterLabel) footerLabel(ctx, 'RIBBIT CLUB', 30 * u, footY, `800 ${Math.round(17 * u)}px "Plus Jakarta Sans", sans-serif`, template.inkColor);
  } else if (template.id === 'shiba-bakery') {
    drawOutlinedToast(ctx, first.x + first.width - 18 * u, first.y + 12 * u, 22 * u, false);
    drawOutlinedShiba(ctx, second.x + 16 * u, second.y + second.height * 0.55, 24 * u, 'peek');
    if (gap01Y !== null) drawGapScript(ctx, 'fresh baked', w * 0.52, gap01Y, 17 * u, '#9A5121');
    drawOutlinedShiba(ctx, w - 58 * u, footY - 4 * u, 31 * u, 'full');
    if (!omitFooterLabel) footerLabel(ctx, 'SHIBA BAKERY', 30 * u, footY, `800 ${Math.round(17 * u)}px "Plus Jakarta Sans", sans-serif`, template.inkColor);
  } else if (template.id === 'duckling-splash') {
    drawBubbleSet(ctx, first.x + first.width - 18 * u, first.y + 18 * u, 26 * u);
    drawOutlinedDuck(ctx, second.x + 16 * u, second.y + second.height * 0.5, 23 * u, 'peek');
    if (gap01Y !== null) drawGapScript(ctx, 'splash!', w * 0.5, gap01Y, 18 * u, '#0284C7');
    drawOutlinedDuck(ctx, w - 58 * u, footY - 4 * u, 31 * u, 'full');
    if (!omitFooterLabel) footerLabel(ctx, 'QUACK CLUB', 30 * u, footY, `800 ${Math.round(17 * u)}px "Plus Jakarta Sans", sans-serif`, template.inkColor);
  } else if (template.id === 'panda-bamboo') {
    drawOutlinedPanda(ctx, first.x + 18 * u, first.y + 18 * u, 23 * u, 'peek');
    drawGlossyHeart(ctx, second.x + second.width - 14 * u, second.y + 20 * u, 14 * u, '#65A30D');
    drawOutlinedPanda(ctx, w - 54 * u, footY - 4 * u, 29 * u, 'full');
    if (!omitFooterLabel) footerLabel(ctx, 'BAMBOO BENTO', 26 * u, footY, `800 ${Math.round(15 * u)}px "Plus Jakarta Sans", sans-serif`, template.inkColor);
  } else if (template.id === 'strawberry-cream') {
    drawHeartGarland(ctx, first.x + 22 * u, first.x + first.width - 22 * u, Math.max(16 * u, first.y * 0.52), 5, 9.5 * u, '#E11D48');
    drawCoquetteBow(ctx, first.x + 18 * u, first.y + 14 * u, 24 * u, '#FB7185');
    drawOutlinedStrawberry(ctx, second.x + second.width - 14 * u, second.y + second.height * 0.52, 21 * u);
    if (gap01Y !== null) drawGapScript(ctx, 'berry sweet', w * 0.5, gap01Y, 17 * u, '#BE123C');
    drawOutlinedStrawberry(ctx, w - 56 * u, footY - 2 * u, 27 * u);
    if (!omitFooterLabel) footerLabel(ctx, 'BERRY SWEET', 30 * u, footY, `italic 800 ${Math.round(20 * u)}px "Caveat", cursive, sans-serif`, template.inkColor);
  } else if (template.id === 'kpop-photocard') {
    drawStickerStar(ctx, first.x + 14 * u, first.y + 12 * u, 20 * u, '#A78BFA');
    drawSparkleBurst(ctx, first.x + first.width - 14 * u, first.y + 16 * u, 18 * u, '#8B5CF6');
    drawSparkleBurst(ctx, last.x + 16 * u, last.y + last.height - 14 * u, 18 * u, '#A78BFA');
    if (gap01Y !== null) drawGapScript(ctx, 'my bias', w * 0.5, gap01Y, 18 * u, '#6D28D9');
    drawGlossyHeart(ctx, w - 48 * u, footY, 16 * u, '#A78BFA');
    if (!omitFooterLabel) footerLabel(ctx, 'BIAS CARD · 01', 30 * u, footY, `800 ${Math.round(16 * u)}px "Plus Jakarta Sans", sans-serif`, template.inkColor);
  } else if (template.id === 'confetti-crown') {
    drawOutlinedCrown(ctx, first.x + 18 * u, first.y + 8 * u, 24 * u);
    drawBalloonCluster(ctx, first.x + first.width - 18 * u, first.y + 16 * u, 24 * u);
    drawStickerStar(ctx, last.x + 14 * u, last.y + last.height - 14 * u, 17 * u, '#FBBF24');
    drawOutlinedCrown(ctx, w - 60 * u, footY - 2 * u, 25 * u);
    if (!omitFooterLabel) footerLabel(ctx, 'ROYAL BDAY', 30 * u, footY, `800 ${Math.round(18 * u)}px "Plus Jakarta Sans", sans-serif`, template.inkColor);
  } else if (template.id === 'starlight-tarot') {
    const cx = w - 52 * u;
    ctx.fillStyle = '#F6E08D';
    ctx.beginPath(); ctx.arc(cx, footY, 24 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = template.bgColor;
    ctx.beginPath(); ctx.arc(cx + 9 * u, footY - 4 * u, 20 * u, 0, Math.PI * 2); ctx.fill();
    drawSparkleBurst(ctx, w - 96 * u, footY - 8 * u, 13 * u, '#F6E08D');
    if (!omitFooterLabel) footerLabel(ctx, 'STARLIGHT · 01', 32 * u, footY, `700 ${Math.round(15 * u)}px "JetBrains Mono", monospace`, template.inkColor);
  } else if (template.id === 'y2k-cyber') {
    drawStickerStar(ctx, w - 48 * u, footY, 21 * u, '#3B5BDB', '#1E293B');
    drawSparkleBurst(ctx, w - 92 * u, footY, 13 * u, '#3B5BDB');
    if (!omitFooterLabel) footerLabel(ctx, 'CYBER Y2K', 32 * u, footY, `800 ${Math.round(16 * u)}px "JetBrains Mono", monospace`, template.inkColor);
  } else if (template.id === 'postage-stamp') {
    ctx.strokeStyle = 'rgba(62, 45, 32, 0.42)';
    ctx.lineWidth = Math.max(1.4, 1.8 * u);
    ctx.beginPath(); ctx.arc(w - 58 * u, footY, 22 * u, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(w - 58 * u, footY, 15 * u, 0, Math.PI * 2); ctx.stroke();
    if (!omitFooterLabel) footerLabel(ctx, 'AIRMAIL · 2026', 32 * u, footY, `700 ${Math.round(15 * u)}px "JetBrains Mono", monospace`, template.inkColor);
  } else if (template.id === 'cassette-tape') {
    drawCassetteDeck(ctx, w - 66 * u, footY, 24 * u);
    if (!omitFooterLabel) footerLabel(ctx, 'MIXTAPE VOL.2', 30 * u, footY, `700 ${Math.round(14 * u)}px "JetBrains Mono", monospace`, template.inkColor);
  }
  ctx.restore();
}
