import type { FrameGalleryTemplate } from '../config/frameGallery';
import {
  drawBunny,
  drawCrescentMoon,
  drawCrown,
  drawDuckling,
  drawFrog,
  drawPanda,
  drawShapeBadge,
  drawShiba,
  drawSparkleFour,
  drawStrawberry,
} from './frameGalleryPrimitivesExtra';

export interface FrameArtMetrics {
  width: number;
  height: number;
  footerY: number;
  footerHeight: number;
}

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
    for (let y = 26 * s; y < h; y += 44 * s) {
      for (let x = 22 * s; x < w; x += 44 * s) {
        ctx.beginPath(); ctx.arc(x, y, 3.2 * s, 0, Math.PI * 2); ctx.fill();
      }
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
    ctx.fillStyle = 'rgba(246, 224, 141, 0.35)';
    for (let i = 0; i < 20; i += 1) {
      ctx.beginPath();
      ctx.arc(((i * 97) % (w - 30 * s)) + 15 * s, ((i * 151) % (h - 30 * s)) + 15 * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (template.id === 'kpop-photocard') {
    ctx.fillStyle = 'rgba(139, 92, 246, 0.14)';
    drawSparkleFour(ctx, 42 * s, 44 * s, 14 * s, 'rgba(139, 92, 246, 0.35)');
    drawSparkleFour(ctx, w - 44 * s, h - 80 * s, 16 * s, 'rgba(139, 92, 246, 0.35)');
  }
  ctx.restore();
}

export function drawExtraTemplateForeground(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  m: FrameArtMetrics,
  omitFooterLabel: boolean,
): void {
  const { width: w, height: h, footerY, footerHeight } = m;
  const s = w / 500;
  const footY = footerHeight > 0 ? footerY + footerHeight * 0.56 : h - 38 * s;

  ctx.save();
  ctx.fillStyle = template.inkColor;

  if (template.id === 'bunny-milk') {
    drawBunny(ctx, w - 44 * s, 140 * s, 24 * s);
    drawBunny(ctx, w - 54 * s, h - 42 * s, 26 * s);
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(17 * s)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('BUNNY MILK', 30 * s, footY);
    }
  } else if (template.id === 'froggy-pond') {
    drawShapeBadge(ctx, 40 * s, 150 * s, 13 * s, 'clover', '#4ADE80');
    drawFrog(ctx, w - 58 * s, h - 40 * s, 28 * s);
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(17 * s)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('RIBBIT CLUB', 30 * s, footY);
    }
  } else if (template.id === 'shiba-bakery') {
    drawShiba(ctx, w - 56 * s, footY, 27 * s);
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(17 * s)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('SHIBA BAKERY', 32 * s, footY);
    }
  } else if (template.id === 'duckling-splash') {
    drawDuckling(ctx, w - 56 * s, h - 54 * s, 28 * s);
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(17 * s)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('QUACK CLUB', 32 * s, footY);
    }
  } else if (template.id === 'panda-bamboo') {
    drawPanda(ctx, w - 46 * s, h - 40 * s, 22 * s);
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(15 * s)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('BAMBOO BENTO', 26 * s, footY);
    }
  } else if (template.id === 'strawberry-cream') {
    drawStrawberry(ctx, 42 * s, 170 * s, 20 * s);
    drawStrawberry(ctx, w - 54 * s, h - 42 * s, 24 * s);
    if (!omitFooterLabel) {
      ctx.font = `italic 700 ${Math.round(19 * s)}px "Caveat", cursive, sans-serif`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('BERRY SWEET', 32 * s, footY);
    }
  } else if (template.id === 'starlight-tarot') {
    drawCrescentMoon(ctx, w - 52 * s, footY, 22 * s, '#F6E08D', template.bgColor);
    drawSparkleFour(ctx, 44 * s, 140 * s, 12 * s, '#F6E08D');
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(15 * s)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('STARLIGHT · 01', 32 * s, footY);
    }
  } else if (template.id === 'y2k-cyber') {
    drawShapeBadge(ctx, w - 48 * s, footY, 18 * s, 'star', '#3B5BDB');
    drawSparkleFour(ctx, 40 * s, 160 * s, 11 * s, '#3B5BDB');
    if (!omitFooterLabel) {
      ctx.font = `800 ${Math.round(16 * s)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('CYBER Y2K', 32 * s, footY);
    }
  } else if (template.id === 'postage-stamp') {
    ctx.strokeStyle = 'rgba(62, 45, 32, 0.35)';
    ctx.lineWidth = Math.max(1.2, 1.5 * s);
    ctx.beginPath(); ctx.arc(w - 54 * s, footY, 20 * s, 0, Math.PI * 2); ctx.stroke();
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(15 * s)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('AIRMAIL · 2026', 32 * s, footY);
    }
  } else if (template.id === 'kpop-photocard') {
    drawSparkleFour(ctx, w - 48 * s, h - 56 * s, 15 * s, '#8B5CF6');
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(16 * s)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('BIAS CARD · 01', 32 * s, footY);
    }
  } else if (template.id === 'cassette-tape') {
    ctx.strokeStyle = 'rgba(248, 212, 119, 0.5)';
    ctx.lineWidth = Math.max(1.5, 2 * s);
    ctx.beginPath(); ctx.arc(w - 72 * s, footY, 10 * s, 0, Math.PI * 2); ctx.arc(w - 42 * s, footY, 10 * s, 0, Math.PI * 2); ctx.stroke();
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(14 * s)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('MIXTAPE VOL.2', 32 * s, footY);
    }
  } else if (template.id === 'confetti-crown') {
    drawCrown(ctx, w - 58 * s, footY, 22 * s);
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(18 * s)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('ROYAL BDAY', 32 * s, footY);
    }
  }
  ctx.restore();
}
