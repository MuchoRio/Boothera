import { getTemplateCutShape, type FrameGalleryTemplate } from '../config/frameGallery';
import { getLayoutPreset } from '../config/presets';
import type { StripGeometry } from '../types/booth';
import { traceCutShapePath } from './frameShapes';
import {
  drawExtraTemplateBackdrop,
  drawExtraTemplateForeground,
  type FrameArtMetrics,
} from './frameGalleryArtExtra';
import {
  drawBirthdayCake,
  drawCuteBear,
  drawCuteCat,
  drawHeartIcon,
  drawRibbonBow,
  drawSamplePortrait,
  drawToastMascot,
} from './frameGalleryPrimitives';

export function drawFrameTemplateBackdrop(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  geometry: FrameArtMetrics,
): void {
  drawExtraTemplateBackdrop(ctx, template, geometry);
  const { width: w, height: h } = geometry;
  const s = w / 500;
  ctx.save();

  if (template.id === 'ribbon-kitty' || template.id === 'all-hearts' || template.id === 'sweetheart-mix') {
    ctx.fillStyle = 'rgba(233, 119, 155, 0.16)';
    const step = 38 * s;
    for (let y = 24 * s; y < h; y += step) {
      const rowOffset = Math.round(y / step) % 2 === 1 ? step * 0.5 : 0;
      for (let x = 20 * s; x < w; x += step) {
        ctx.beginPath();
        ctx.arc(x + rowOffset, y, 3.2 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (template.id === 'matcha-grid') {
    ctx.fillStyle = 'rgba(85, 128, 66, 0.13)';
    for (let x = 0; x < w; x += 36 * s) {
      ctx.fillRect(x, 0, 18 * s, h);
    }
  } else if (template.id === 'cloudy-story') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(76 * s, 56 * s, 32 * s, 0, Math.PI * 2);
    ctx.arc(114 * s, 50 * s, 38 * s, 0, Math.PI * 2);
    ctx.arc(154 * s, 58 * s, 26 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w - 130 * s, h - 66 * s, 28 * s, 0, Math.PI * 2);
    ctx.arc(w - 92 * s, h - 76 * s, 36 * s, 0, Math.PI * 2);
    ctx.arc(w - 52 * s, h - 64 * s, 24 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (template.id === 'bday-cake') {
    const confetti = ['#F472B6', '#FBBF24', '#60A5FA', '#34D399'];
    for (let i = 0; i < 18; i += 1) {
      ctx.fillStyle = confetti[i % confetti.length]!;
      const cx = ((i * 89) % (w - 40 * s)) + 20 * s;
      const cy = ((i * 137) % (h - 40 * s)) + 20 * s;
      ctx.fillRect(cx, cy, 7 * s, 3.5 * s);
    }
  }
  ctx.restore();
}

export function drawFrameTemplateForeground(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  geometry: FrameArtMetrics,
  omitFooterLabel = false,
): void {
  const { width: w, height: h, footerY, footerHeight } = geometry;
  const s = w / 500;
  const footCenterY = footerHeight > 0 ? footerY + footerHeight * 0.56 : h - 38 * s;

  drawExtraTemplateForeground(ctx, template, geometry, omitFooterLabel);

  ctx.save();
  ctx.fillStyle = template.inkColor;

  if (template.id === 'toasty') {
    drawCuteBear(ctx, w - 34 * s, 128 * s, 26 * s, '#D49A6A');
    drawToastMascot(ctx, 32 * s, Math.max(140 * s, h - 220 * s), 20 * s);
    drawCuteBear(ctx, w - 58 * s, h - 42 * s, 30 * s, '#C98A55');
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(18 * s)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('TOASTY DAY', 32 * s, footCenterY);
    }
  } else if (template.id === 'ribbon-kitty') {
    drawRibbonBow(ctx, 44 * s, 152 * s, 16 * s, '#E9779B');
    drawRibbonBow(ctx, w - 36 * s, 290 * s, 15 * s, '#E9779B');
    drawCuteCat(ctx, 64 * s, h - 44 * s, 32 * s, '#232020', '#F497A9');
    drawHeartIcon(ctx, w - 62 * s, h - 62 * s, 12 * s, '#E9779B');
    if (!omitFooterLabel) {
      ctx.fillStyle = '#D64878';
      ctx.font = `italic 700 ${Math.round(20 * s)}px "Caveat", cursive, sans-serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText('SO CUTE', w - 32 * s, footCenterY);
    }
  } else if (template.id === 'sweetheart-mix') {
    drawRibbonBow(ctx, w - 48 * s, 200 * s, 15 * s, '#F08CAE');
    drawCuteCat(ctx, w * 0.39, h - 44 * s, 28 * s, '#242121', '#F497A9');
    drawCuteBear(ctx, w * 0.61, h - 42 * s, 28 * s, '#D9A06C');
    if (!omitFooterLabel) {
      ctx.font = `italic 700 ${Math.round(18 * s)}px "Caveat", cursive, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('i love you', w / 2, h - 14 * s);
    }
  } else if (template.id === 'all-hearts') {
    drawHeartIcon(ctx, 42 * s, 34 * s, 10 * s, '#E86C8D');
    drawHeartIcon(ctx, w - 42 * s, 34 * s, 10 * s, '#E86C8D');
    drawCuteCat(ctx, w * 0.36, h - 42 * s, 28 * s, '#242121', '#F497A9');
    drawCuteBear(ctx, w * 0.64, h - 40 * s, 28 * s, '#D9A06C');
    ctx.font = `italic 700 ${Math.round(17 * s)}px "Caveat", cursive, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('all hearts club', w / 2, 38 * s);
  } else if (template.id === 'now-playing') {
    const barW = w - 68 * s;
    const barY = footCenterY - 14 * s;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.roundRect(34 * s, barY, barW, 5 * s, 3 * s);
    ctx.fill();
    ctx.fillStyle = '#52B788';
    ctx.beginPath();
    ctx.roundRect(34 * s, barY, barW * 0.62, 5 * s, 3 * s);
    ctx.fill();
    if (!omitFooterLabel) {
      ctx.fillStyle = '#F3F4F8';
      ctx.font = `700 ${Math.round(14 * s)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.fillText('PLAYING · BOOTHERA FM', 34 * s, footCenterY + 12 * s);
      ctx.textAlign = 'right';
      ctx.fillText('02:14', w - 34 * s, footCenterY + 12 * s);
    }
  } else if (template.id === 'vinyl-track') {
    const vx = w - 58 * s;
    const vy = footCenterY;
    ctx.fillStyle = '#1E1B18';
    ctx.beginPath();
    ctx.arc(vx, vy, 28 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#D97B8A';
    ctx.beginPath();
    ctx.arc(vx, vy, 10 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FAF8F4';
    ctx.beginPath();
    ctx.arc(vx, vy, 3.2 * s, 0, Math.PI * 2);
    ctx.fill();
    if (!omitFooterLabel) {
      ctx.fillStyle = template.inkColor;
      ctx.font = `700 ${Math.round(15 * s)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('SIDE A · TRACK 01', 34 * s, footCenterY);
    }
  } else if (template.id === 'bday-cake') {
    drawBirthdayCake(ctx, w - 74 * s, footCenterY + 4 * s, 28 * s);
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(20 * s)}px "Caveat", cursive, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('HAPPY BDAY!', 34 * s, footCenterY);
    }
  } else if (template.id === 'party-grid') {
    ctx.fillStyle = '#F28482';
    ctx.beginPath();
    ctx.ellipse(w - 30 * s, 54 * s, 11 * s, 14 * s, 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#84A59D';
    ctx.beginPath();
    ctx.ellipse(30 * s, h - 48 * s, 11 * s, 14 * s, -0.16, 0, Math.PI * 2);
    ctx.fill();
    if (!omitFooterLabel) {
      ctx.fillStyle = template.inkColor;
      ctx.font = `700 ${Math.round(15 * s)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PARTY TIME', w / 2, footCenterY);
    }
  } else if (template.id === 'film-series') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    for (let y = 18 * s; y < h - 18 * s; y += 28 * s) {
      ctx.fillRect(8 * s, y, 9 * s, 14 * s);
      ctx.fillRect(w - 17 * s, y, 9 * s, 14 * s);
    }
    if (!omitFooterLabel) {
      ctx.fillStyle = '#F4B942';
      ctx.font = `700 ${Math.round(14 * s)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('KODAK 400 · SERIES 01', w / 2, footCenterY);
    }
  } else if (template.id === 'seoul-diary') {
    ctx.save();
    ctx.translate(46 * s, 32 * s);
    ctx.rotate(-0.28);
    ctx.fillStyle = 'rgba(244, 198, 206, 0.88)';
    ctx.fillRect(-26 * s, -9 * s, 52 * s, 18 * s);
    ctx.restore();
    ctx.save();
    ctx.translate(w - 46 * s, footerY - 8 * s);
    ctx.rotate(-0.28);
    ctx.fillStyle = 'rgba(196, 224, 240, 0.88)';
    ctx.fillRect(-26 * s, -9 * s, 52 * s, 18 * s);
    ctx.restore();
    if (!omitFooterLabel) {
      ctx.fillStyle = template.inkColor;
      ctx.font = `700 ${Math.round(15 * s)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SEOUL DIARY · 2026', w / 2, footCenterY);
    }
  } else if (template.id === 'cloudy-story') {
    drawHeartIcon(ctx, 54 * s, h - 56 * s, 13 * s, '#60A5FA');
    ctx.font = `700 ${Math.round(18 * s)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CLOUDY STORY', w / 2, 48 * s);
  } else if (template.id === 'matcha-grid') {
    drawCuteBear(ctx, w - 42 * s, h - 38 * s, 21 * s, '#9A714B');
    if (!omitFooterLabel) {
      ctx.font = `700 ${Math.round(15 * s)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('MATCHA CLUB', 26 * s, footCenterY);
    }
  }
  ctx.restore();
}

export function renderFrameTemplatePreview(
  canvas: HTMLCanvasElement,
  template: FrameGalleryTemplate,
  mode: 'empty' | 'sample',
  geometryScale = 0.5,
  geometryCompute: (layout: ReturnType<typeof getLayoutPreset>, scale: number) => StripGeometry,
): void {
  const layout = getLayoutPreset(template.layoutId);
  const geometry = geometryCompute(layout, geometryScale);
  if (canvas.width !== geometry.width) canvas.width = geometry.width;
  if (canvas.height !== geometry.height) canvas.height = geometry.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, geometry.width, geometry.height);
  ctx.fillStyle = template.bgColor;
  ctx.fillRect(0, 0, geometry.width, geometry.height);
  drawFrameTemplateBackdrop(ctx, template, geometry);

  geometry.cuts.forEach((cut, idx) => {
    const shape = getTemplateCutShape(template, idx) ?? 'rect';
    ctx.save();
    traceCutShapePath(ctx, cut.x, cut.y, cut.width, cut.height, cut.radius, shape);
    ctx.clip();
    if (mode === 'sample') {
      drawSamplePortrait(ctx, cut.x, cut.y, cut.width, cut.height, idx);
    } else {
      ctx.fillStyle = template.slotBgColor;
      ctx.fillRect(cut.x, cut.y, cut.width, cut.height);
    }
    ctx.restore();

    ctx.save();
    traceCutShapePath(ctx, cut.x, cut.y, cut.width, cut.height, cut.radius, shape);
    ctx.strokeStyle = template.slotBorderColor;
    ctx.lineWidth = Math.max(1.2, 2 * geometryScale);
    ctx.stroke();
    ctx.restore();
  });

  drawFrameTemplateForeground(ctx, template, geometry);
}
