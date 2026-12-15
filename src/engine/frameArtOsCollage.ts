import type { FrameGalleryTemplate } from '../config/frameGallery';
import type { PaperBackgroundConfig, StripCutGroup } from '../types/booth';
import { resolveFrameAnchors, type FrameArtMetrics } from './frameArtMotifs';
import {
  drawAmbientBlurredBackdrop,
  drawGlassMusicCard,
  drawIgPostCardFrame,
  drawIosFocusPillStack,
  drawIosTextSelectionMenu,
  drawMacBrowserFrame,
} from './frameArtOsWidgets';

function hasAsymmetricCollageSpace(template: FrameGalleryTemplate, m: FrameArtMetrics): boolean {
  if (!template.collageSlots || !m.slotRects || m.slotRects.length !== template.collageSlots.length || m.slotRects.length < 2) {
    return false;
  }
  const s0 = m.slotRects[0]!;
  const s1 = m.slotRects[1]!;
  return m.height > m.width * 1.15 && Math.abs(s0.x - s1.x) > m.width * 0.05;
}

/** Returns true when a Digital OS template should draw its blurred photo backdrop instead of user paper. */
export function shouldRenderAmbientBackdrop(
  template: FrameGalleryTemplate,
  paperBackground?: PaperBackgroundConfig,
): boolean {
  if (!template.ambientPhotoBackdrop) return false;
  if (!paperBackground) return true;
  return (
    paperBackground.mode === 'custom-color' &&
    paperBackground.customColor.toLowerCase() === template.bgColor.toLowerCase()
  );
}

/** Draws backdrop textures or ambient blurred photo backgrounds for Digital OS templates. */
export function drawDigitalOsBackdrop(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  m: FrameArtMetrics,
  heroImage?: HTMLImageElement | null,
  paperBackground?: PaperBackgroundConfig,
): void {
  if (shouldRenderAmbientBackdrop(template, paperBackground)) {
    drawAmbientBlurredBackdrop(ctx, m.width, m.height, heroImage, ['#495246', '#1E241E']);
    return;
  }
  if (template.id === 'win98-nostalgia-4cut') {
    const s = Math.min(m.width / 500, m.height / 760);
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
  const { u } = resolveFrameAnchors(m);
  const compact = !hasAsymmetricCollageSpace(template, m);
  if (template.id === 'macos-ig-collage') {
    if (cutIndex === 0) drawMacBrowserFrame(ctx, cut, u, 'boothera.studio', compact);
    else drawIgPostCardFrame(ctx, cut, u, caption || '@boothera.studio', compact);
  } else if (template.id === 'finder-desktop-2cut') {
    drawMacBrowserFrame(ctx, cut, u, `IMG_00${cutIndex + 1}.JPG`, compact);
  } else if (
    template.id === 'ios-lockscreen-story' ||
    template.id === 'imessage-scrapbook' ||
    template.id === 'music-player-story'
  ) {
    const pad = (compact ? 4 : cutIndex === 1 ? 6 : 3) * u;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.36)';
    ctx.shadowBlur = (compact ? 12 : 20) * u;
    ctx.shadowOffsetY = (compact ? 4 : 8) * u;
    ctx.fillStyle = cutIndex === 1 ? 'rgba(248, 250, 252, 0.90)' : 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath();
    ctx.roundRect(cut.x - pad, cut.y - pad, cut.width + pad * 2, cut.height + pad * 2, (cut.radius || 12) + pad * 0.4);
    ctx.fill();
    ctx.restore();
  }
}

function drawTopMenuBar(ctx: CanvasRenderingContext2D, w: number, hMax: number, u: number, text: string): void {
  const barH = Math.min(22 * u, Math.max(14 * u, hMax));
  ctx.fillStyle = 'rgba(18, 20, 24, 0.56)';
  ctx.fillRect(0, 0, w, barH);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.90)';
  ctx.font = `600 ${Math.max(8, Math.round(9.5 * u))}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('⌘  Studio   File   Edit', 14 * u, barH / 2);
  ctx.textAlign = 'right';
  ctx.fillText(text, w - 14 * u, barH / 2);
}

/** Draws floating foreground OS widgets scaled cleanly for both asymmetric Story/2-Cut and standard grids. */
export function drawDigitalOsForeground(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  m: FrameArtMetrics,
  omitFooterLabel: boolean,
  caption = '',
): void {
  const anchors = resolveFrameAnchors(m);
  const { u, w, h, footY, first, second } = anchors;
  const isCollage = hasAsymmetricCollageSpace(template, m);
  ctx.save();

  if (!isCollage && template.ambientPhotoBackdrop) {
    if (first.y > 26 * u) drawTopMenuBar(ctx, w, first.y - 6 * u, u, template.title);
    if (!omitFooterLabel) {
      ctx.fillStyle = '#F8FAFC';
      ctx.font = `700 ${Math.round(14 * u)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption || template.defaultCaption, 26 * u, footY);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.textAlign = 'right';
      ctx.fillText('✦ OS STUDIO', w - 26 * u, footY);
    }
    ctx.restore();
    return;
  }

  if (template.id === 'macos-ig-collage') {
    const topSpace = Math.max(36 * u, first.y - 42 * u);
    drawIosTextSelectionMenu(ctx, first.x, Math.max(8 * u, topSpace * 0.24), u);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = `600 ${Math.max(10, Math.round(11.5 * u))}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.fillText('✦ cpm35', first.x + 12 * u, Math.max(42 * u, topSpace * 0.68));
    const pillTop = first.y + first.height + 16 * u;
    const pillW = Math.max(80 * u, second.x - first.x - 18 * u);
    const pillMaxH = Math.max(80 * u, h - pillTop - 22 * u);
    drawIosFocusPillStack(ctx, first.x, pillTop, pillW, pillMaxH, u);
  } else if (template.id === 'ios-lockscreen-story') {
    const midHeadY = Math.max(54 * u, first.y * 0.48);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(11 * u)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('Sunday, Dec 15', w / 2, midHeadY - 30 * u);
    ctx.font = `800 ${Math.round(46 * u)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('09:41', w / 2, midHeadY + 4 * u);
    const cardX = second.x + second.width + 16 * u;
    const cardW = Math.max(90 * u, first.x + first.width - cardX);
    drawGlassMusicCard(ctx, cardX, second.y + 8 * u, cardW, Math.max(76 * u, second.height * 0.68), u * 0.9, caption || 'Boothera');
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath(); ctx.roundRect(w * 0.35, h - 14 * u, w * 0.3, 4 * u, 2 * u); ctx.fill();
  } else if (template.id === 'imessage-scrapbook') {
    drawTopMenuBar(ctx, w, first.y - 6 * u, u, 'Messages');
    const bW = Math.min(220 * u, w * 0.46);
    ctx.fillStyle = 'rgba(59, 130, 246, 0.92)';
    ctx.beginPath(); ctx.roundRect(w - bW - 22 * u, Math.max(30 * u, first.y - 44 * u), bW, 30 * u, 14 * u); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 ${Math.round(11 * u)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Look at these booth cuts!!', w - bW / 2 - 22 * u, Math.max(45 * u, first.y - 29 * u));
    ctx.fillStyle = 'rgba(241, 245, 249, 0.90)';
    ctx.beginPath(); ctx.roundRect(first.x, h - 78 * u, Math.min(180 * u, w * 0.4), 30 * u, 14 * u); ctx.fill();
    ctx.fillStyle = '#1E293B';
    ctx.fillText(caption || 'So cute ♡', first.x + Math.min(90 * u, w * 0.2), h - 63 * u);
  } else if (template.id === 'finder-desktop-2cut') {
    drawTopMenuBar(ctx, w, first.y - 6 * u, u, 'Tue 09:41');
    const noteY = Math.max(first.y + first.height + 16 * u, h - 78 * u);
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath(); ctx.roundRect(first.x, noteY, 94 * u, 46 * u, 6 * u); ctx.fill();
    ctx.fillStyle = '#422006';
    ctx.font = `italic 700 ${Math.round(12 * u)}px "Caveat", cursive, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(caption || 'keep this!', first.x + 47 * u, noteY + 23 * u);
  } else if (template.id === 'win98-nostalgia-4cut') {
    const topH = Math.min(24 * u, Math.max(16 * u, first.y - 6 * u));
    ctx.fillStyle = '#0A246A';
    ctx.fillRect(10 * u, 8 * u, w - 20 * u, topH);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(11 * u)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('BOOTHERA.EXE', 16 * u, 8 * u + topH / 2);
    ctx.textAlign = 'right';
    ctx.fillText('_  □  ×', w - 16 * u, 8 * u + topH / 2);
    const barY = h - 30 * u;
    ctx.fillStyle = '#C0C0C0';
    ctx.fillRect(10 * u, barY, w - 20 * u, 22 * u);
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'left';
    if (!omitFooterLabel) ctx.fillText(`▶ START  |  ${caption || 'BOOTHERA.EXE'}`, 16 * u, barY + 11 * u);
  } else if (template.id === 'music-player-story') {
    const top = Math.max(first.y + first.height, second.y + second.height) + 18 * u;
    const cardH = Math.min(130 * u, Math.max(76 * u, h - top - 24 * u));
    drawGlassMusicCard(ctx, first.x, top, first.width, cardH, u, caption || 'Our Soundtrack');
  }
  ctx.restore();
}
