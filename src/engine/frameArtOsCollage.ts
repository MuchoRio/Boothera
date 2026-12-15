import type { FrameGalleryTemplate } from '../config/frameGallery';
import type { StripCutGroup } from '../types/booth';
import type { FrameArtMetrics } from './frameArtMotifs';
import { fillDot } from './frameGalleryPrimitives';
import {
  drawAmbientBlurredBackdrop,
  drawGlassMusicCard,
  drawIgPostCardFrame,
  drawIosFocusPillStack,
  drawIosTextSelectionMenu,
  drawMacBrowserFrame,
} from './frameArtOsWidgets';

/** Draws backdrop textures or ambient blurred photo backgrounds for Digital OS templates. */
export function drawDigitalOsBackdrop(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  m: FrameArtMetrics,
  heroImage?: HTMLImageElement | null,
): void {
  if (template.ambientPhotoBackdrop) {
    drawAmbientBlurredBackdrop(ctx, m.width, m.height, heroImage, ['#495246', '#1E241E']);
    return;
  }
  if (template.id === 'win98-nostalgia-4cut') {
    const s = m.width / 500;
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, 3 * s);
    ctx.strokeRect(4 * s, 4 * s, m.width - 8 * s, m.height - 8 * s);
    ctx.strokeStyle = '#6B7280';
    ctx.strokeRect(7 * s, 7 * s, m.width - 14 * s, m.height - 14 * s);
    ctx.restore();
  }
}

/** Draws layered backing chrome right before a cut slot is clipped and rendered. */
export function drawDigitalOsSlotChrome(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  cut: StripCutGroup,
  cutIndex: number,
  m: FrameArtMetrics,
  caption = '',
): void {
  const s = m.width / 500;
  if (template.id === 'macos-ig-collage') {
    if (cutIndex === 0) drawMacBrowserFrame(ctx, cut, s, 'boothera.studio · collage');
    else drawIgPostCardFrame(ctx, cut, s, caption || '@boothera.studio');
  } else if (template.id === 'finder-desktop-2cut') {
    drawMacBrowserFrame(ctx, cut, s, cutIndex === 0 ? 'IMG_001.JPG' : 'IMG_002.JPG');
  } else if (
    template.id === 'ios-lockscreen-story' ||
    template.id === 'imessage-scrapbook' ||
    template.id === 'music-player-story'
  ) {
    const pad = cutIndex === 1 ? 6 * s : 3 * s;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.40)';
    ctx.shadowBlur = 20 * s;
    ctx.shadowOffsetY = 8 * s;
    ctx.fillStyle = cutIndex === 1 ? 'rgba(248, 250, 252, 0.92)' : 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath();
    ctx.roundRect(cut.x - pad, cut.y - pad, cut.width + pad * 2, cut.height + pad * 2, (cut.radius || 14) + pad * 0.5);
    ctx.fill();
    ctx.restore();
  }
}

function drawTopMenuBar(ctx: CanvasRenderingContext2D, w: number, s: number, text: string): void {
  ctx.fillStyle = 'rgba(18, 20, 24, 0.52)';
  ctx.fillRect(0, 0, w, 24 * s);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
  ctx.font = `600 ${Math.max(9, Math.round(10 * s))}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('⌘  Studio   File   Edit   View', 16 * s, 12 * s);
  ctx.textAlign = 'right';
  ctx.fillText(text, w - 16 * s, 12 * s);
}

/** Draws floating foreground OS widgets across Digital OS collage templates. */
export function drawDigitalOsForeground(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  m: FrameArtMetrics,
  omitFooterLabel: boolean,
  caption = '',
): void {
  const w = m.width;
  const h = m.height;
  const s = w / 500;
  ctx.save();

  if (template.id === 'macos-ig-collage') {
    drawIosTextSelectionMenu(ctx, 26 * s, 54 * s, s * 1.04);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = `600 ${Math.max(11, Math.round(12.5 * s))}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.fillText('✦ cpm35', 44 * s, 88 * s);
    drawIosFocusPillStack(ctx, 22 * s, h * 0.585, w * 0.315, s * 1.02);
  } else if (template.id === 'ios-lockscreen-story') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.textAlign = 'center';
    ctx.font = `600 ${Math.round(12 * s)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('Sunday, Dec 15', w / 2, 56 * s);
    ctx.font = `800 ${Math.round(52 * s)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('09:41', w / 2, 108 * s);

    drawGlassMusicCard(ctx, w * 0.565, h * 0.59, w * 0.365, h * 0.145, s * 0.85, caption || 'Boothera');
    for (const bx of [44 * s, w - 44 * s] as const) {
      ctx.fillStyle = 'rgba(24, 28, 36, 0.56)';
      fillDot(ctx, bx, h - 48 * s, 18 * s);
      ctx.fillStyle = '#F8FAFC';
      fillDot(ctx, bx, h - 48 * s, 5 * s);
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath(); ctx.roundRect(w * 0.35, h - 14 * s, w * 0.3, 4 * s, 2 * s); ctx.fill();
  } else if (template.id === 'imessage-scrapbook') {
    drawTopMenuBar(ctx, w, s, 'Messages');
    ctx.fillStyle = 'rgba(59, 130, 246, 0.92)';
    ctx.beginPath(); ctx.roundRect(w * 0.42, 46 * s, w * 0.51, 34 * s, 16 * s); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 ${Math.round(12 * s)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Look at these booth cuts!!', w * 0.675, 63 * s);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
    ctx.beginPath(); ctx.roundRect(w * 0.07, h - 98 * s, w * 0.42, 32 * s, 15 * s); ctx.fill();
    ctx.fillStyle = '#1E293B';
    ctx.fillText(caption || 'So cute ♡', w * 0.28, h - 82 * s);
  } else if (template.id === 'finder-desktop-2cut') {
    drawTopMenuBar(ctx, w, s, 'Tue 09:41');
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath(); ctx.roundRect(w * 0.06, h - 96 * s, 96 * s, 56 * s, 6 * s); ctx.fill();
    ctx.fillStyle = '#422006';
    ctx.font = `italic 700 ${Math.round(12 * s)}px "Caveat", cursive, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(caption || 'keep this!', w * 0.06 + 48 * s, h - 68 * s);
  } else if (template.id === 'win98-nostalgia-4cut') {
    ctx.fillStyle = '#0A246A';
    ctx.fillRect(10 * s, 10 * s, w - 20 * s, 26 * s);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(12 * s)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('BOOTHERA.EXE', 18 * s, 23 * s);
    ctx.textAlign = 'right';
    ctx.fillText('_  □  ×', w - 18 * s, 23 * s);
    const barY = h - 34 * s;
    ctx.fillStyle = '#C0C0C0';
    ctx.fillRect(10 * s, barY, w - 20 * s, 24 * s);
    ctx.fillStyle = '#111827';
    ctx.font = `700 ${Math.round(11 * s)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left';
    if (!omitFooterLabel) ctx.fillText(`▶ START  |  ${caption || 'BOOTHERA.EXE'}`, 18 * s, barY + 12 * s);
  } else if (template.id === 'music-player-story') {
    drawGlassMusicCard(ctx, w * 0.085, h * 0.72, w * 0.83, h * 0.175, s, caption || 'Our Soundtrack');
  }
  ctx.restore();
}
