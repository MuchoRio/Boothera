import { traceCutShapePath } from './cutShapePaths';
import { drawHeartIcon, drawRibbonBow, fillDot } from './frameGalleryPrimitives';
import { paintExtraVectorStickerGlyph } from './vectorStickersExtra';

export interface VectorStickerSpec {
  id: string;
  label: string;
  content: string;
}

export const VECTOR_STICKER_PREFIX = 'vec:';

export const VECTOR_STICKERS: readonly VectorStickerSpec[] = [
  { id: 'bow', label: 'Silk Bow', content: 'vec:bow' },
  { id: 'heart-gloss', label: 'Glossy Heart', content: 'vec:heart-gloss' },
  { id: 'y2k-star', label: 'Chrome Star', content: 'vec:y2k-star' },
  { id: 'sparkle', label: 'Sparkles', content: 'vec:sparkle' },
  { id: 'bunny', label: 'Milk Bunny', content: 'vec:bunny' },
  { id: 'fox', label: 'Red Fox', content: 'vec:fox' },
  { id: 'shiro-kitsune', label: 'Shiro Kitsune', content: 'vec:shiro-kitsune' },
  { id: 'cat', label: 'Shiro Neko', content: 'vec:cat' },
  { id: 'kuro-neko', label: 'Kuro Neko', content: 'vec:kuro-neko' },
  { id: 'shiba', label: 'Shiba Pup', content: 'vec:shiba' },
  { id: 'kuro-inu', label: 'Kuro Inu', content: 'vec:kuro-inu' },
  { id: 'bear', label: 'Honey Kuma', content: 'vec:bear' },
  { id: 'kuro-kuma', label: 'Kuro Kuma', content: 'vec:kuro-kuma' },
  { id: 'panda', label: 'Panda', content: 'vec:panda' },
  { id: 'hamster', label: 'Hammy', content: 'vec:hamster' },
  { id: 'fox-ears', label: 'Fox Ears', content: 'vec:fox-ears' },
  { id: 'puppy-ears', label: 'Puppy Ears', content: 'vec:puppy-ears' },
  { id: 'cat-ears', label: 'Kitty Ears', content: 'vec:cat-ears' },
  { id: 'frog', label: 'Froggy', content: 'vec:frog' },
  { id: 'cat-paw', label: 'Kitty Paw', content: 'vec:cat-paw' },
  { id: 'duck', label: 'Duckling', content: 'vec:duck' },
  { id: 'crown', label: 'Gold Crown', content: 'vec:crown' },
  { id: 'strawberry', label: 'Strawberry', content: 'vec:strawberry' },
  { id: 'cherry', label: 'Cherries', content: 'vec:cherry' },
  { id: 'clover', label: '4-Leaf Clover', content: 'vec:clover' },
  { id: 'moon', label: 'Dream Moon', content: 'vec:moon' },
  { id: 'washi', label: 'Washi Strip', content: 'vec:washi' },
  { id: 'bubble-cute', label: 'Cute Tag', content: 'vec:bubble-cute' },
];

export function isVectorSticker(content: string): boolean {
  return content.startsWith(VECTOR_STICKER_PREFIX);
}

export function getVectorStickerId(content: string): string {
  return content.slice(VECTOR_STICKER_PREFIX.length);
}

export function getVectorStickerLabel(content: string): string {
  const id = getVectorStickerId(content);
  return VECTOR_STICKERS.find((v) => v.id === id)?.label ?? id;
}

function paintStickerGlyph(ctx: CanvasRenderingContext2D, id: string, r: number): void {
  if (paintExtraVectorStickerGlyph(ctx, id, r)) return;
  if (id === 'bow') {
    drawRibbonBow(ctx, 0, 0, r * 0.9, '#F472B6');
    ctx.strokeStyle = '#F472B6'; ctx.lineWidth = r * 0.18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.14, r * 0.1); ctx.lineTo(-r * 0.45, r * 0.72);
    ctx.moveTo(r * 0.14, r * 0.1); ctx.lineTo(r * 0.45, r * 0.72); ctx.stroke();
    return;
  }
  if (id === 'heart-gloss') {
    drawHeartIcon(ctx, 0, 0, r * 0.85, '#FB7185');
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath(); ctx.ellipse(-r * 0.34, -r * 0.25, r * 0.16, r * 0.09, -0.5, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (id === 'y2k-star') {
    ctx.fillStyle = '#FACC15';
    traceCutShapePath(ctx, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8, 0, 'star');
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.2, r * 0.14, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (id === 'sparkle') {
    ctx.fillStyle = '#60A5FA';
    const drawFour = (cx: number, cy: number, s: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - s); ctx.quadraticCurveTo(cx, cy, cx + s, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy + s); ctx.quadraticCurveTo(cx, cy, cx - s, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy - s); ctx.fill();
    };
    drawFour(-r * 0.15, 0, r * 0.65);
    ctx.fillStyle = '#F472B6';
    drawFour(r * 0.48, -r * 0.45, r * 0.32);
    return;
  }
  if (id === 'bunny') {
    ctx.fillStyle = '#FFFDF9'; ctx.strokeStyle = '#334155'; ctx.lineWidth = r * 0.08;
    ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.55, r * 0.2, r * 0.46, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r * 0.3, -r * 0.55, r * 0.2, r * 0.46, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, r * 0.12, r * 0.72, r * 0.58, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F472B6';
    fillDot(ctx, -r * 0.36, r * 0.22, r * 0.12); fillDot(ctx, r * 0.36, r * 0.22, r * 0.12);
    ctx.fillStyle = '#1E293B';
    fillDot(ctx, -r * 0.24, r * 0.04, r * 0.09); fillDot(ctx, r * 0.24, r * 0.04, r * 0.09);
    return;
  }
  if (id === 'frog') {
    ctx.fillStyle = '#86EFAC';
    fillDot(ctx, -r * 0.4, -r * 0.36, r * 0.26); fillDot(ctx, r * 0.4, -r * 0.36, r * 0.26);
    ctx.beginPath(); ctx.ellipse(0, r * 0.14, r * 0.78, r * 0.56, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    fillDot(ctx, -r * 0.4, -r * 0.36, r * 0.15); fillDot(ctx, r * 0.4, -r * 0.36, r * 0.15);
    ctx.fillStyle = '#14532D';
    fillDot(ctx, -r * 0.4, -r * 0.36, r * 0.08); fillDot(ctx, r * 0.4, -r * 0.36, r * 0.08);
    ctx.fillStyle = '#FB7185';
    fillDot(ctx, -r * 0.44, r * 0.22, r * 0.12); fillDot(ctx, r * 0.44, r * 0.22, r * 0.12);
    return;
  }
  if (id === 'shiba') {
    ctx.fillStyle = '#E5A852';
    ctx.beginPath(); ctx.moveTo(-r * 0.65, -r * 0.15); ctx.lineTo(-r * 0.72, -r * 0.8); ctx.lineTo(-r * 0.18, -r * 0.48); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r * 0.65, -r * 0.15); ctx.lineTo(r * 0.72, -r * 0.8); ctx.lineTo(r * 0.18, -r * 0.48); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, r * 0.08, r * 0.76, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath(); ctx.ellipse(0, r * 0.24, r * 0.56, r * 0.36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#292524';
    fillDot(ctx, -r * 0.26, 0, r * 0.09); fillDot(ctx, r * 0.26, 0, r * 0.09); fillDot(ctx, 0, r * 0.18, r * 0.09);
    return;
  }
  if (id === 'cat-paw') {
    ctx.fillStyle = '#FBCFE8';
    ctx.beginPath(); ctx.ellipse(0, r * 0.24, r * 0.54, r * 0.44, 0, 0, Math.PI * 2); ctx.fill();
    [-0.5, -0.18, 0.18, 0.5].forEach((ox, idx) => {
      const oy = idx === 0 || idx === 3 ? -r * 0.26 : -r * 0.46;
      ctx.beginPath(); ctx.ellipse(ox * r, oy, r * 0.15, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#F472B6';
    ctx.beginPath(); ctx.ellipse(0, r * 0.28, r * 0.28, r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (id === 'duck') {
    ctx.fillStyle = '#FDE047';
    fillDot(ctx, 0, r * 0.05, r * 0.68);
    ctx.fillStyle = '#F97316';
    ctx.beginPath(); ctx.ellipse(0, r * 0.22, r * 0.26, r * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1E293B';
    fillDot(ctx, -r * 0.26, -r * 0.05, r * 0.09); fillDot(ctx, r * 0.26, -r * 0.05, r * 0.09);
    return;
  }
  if (id === 'crown') {
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, r * 0.45); ctx.lineTo(-r * 0.82, -r * 0.42); ctx.lineTo(-r * 0.3, r * 0.02);
    ctx.lineTo(0, -r * 0.62); ctx.lineTo(r * 0.3, r * 0.02); ctx.lineTo(r * 0.82, -r * 0.42);
    ctx.lineTo(r * 0.72, r * 0.45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath(); ctx.arc(0, -r * 0.62, r * 0.12, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (id === 'strawberry') {
    ctx.fillStyle = '#FB7185';
    ctx.beginPath(); ctx.ellipse(0, r * 0.14, r * 0.62, r * 0.68, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22C55E';
    ctx.beginPath(); ctx.moveTo(-r * 0.48, -r * 0.38); ctx.lineTo(0, -r * 0.64); ctx.lineTo(r * 0.48, -r * 0.38); ctx.lineTo(0, -r * 0.18); ctx.fill();
    ctx.fillStyle = '#FFFDF7';
    const seeds: ReadonlyArray<readonly [number, number]> = [[-0.2, 0], [0.2, 0.04], [0, 0.34], [-0.22, 0.4], [0.22, 0.42]];
    seeds.forEach(([sx, sy]) => {
      ctx.beginPath(); ctx.arc(sx * r, sy * r, r * 0.05, 0, Math.PI * 2); ctx.fill();
    });
    return;
  }
  if (id === 'cherry') {
    ctx.strokeStyle = '#15803D'; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.34, r * 0.2); ctx.quadraticCurveTo(-r * 0.08, -r * 0.55, r * 0.18, -r * 0.66);
    ctx.moveTo(r * 0.38, r * 0.28); ctx.quadraticCurveTo(r * 0.25, -r * 0.35, r * 0.18, -r * 0.66); ctx.stroke();
    ctx.fillStyle = '#E11D48';
    fillDot(ctx, -r * 0.34, r * 0.32, r * 0.32); fillDot(ctx, r * 0.38, r * 0.36, r * 0.32);
    return;
  }
  if (id === 'clover') {
    ctx.fillStyle = '#4ADE80';
    traceCutShapePath(ctx, -r * 0.85, -r * 0.85, r * 1.7, r * 1.7, 0, 'clover');
    ctx.fill();
    return;
  }
  if (id === 'moon') {
    ctx.fillStyle = '#FDE047';
    ctx.beginPath(); ctx.arc(-r * 0.06, 0, r * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(r * 0.26, -r * 0.18, r * 0.56, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (id === 'washi') {
    ctx.save(); ctx.rotate(-0.14);
    ctx.fillStyle = 'rgba(244, 180, 206, 0.92)';
    ctx.fillRect(-r * 0.9, -r * 0.3, r * 1.8, r * 0.6);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let x = -r * 0.7; x <= r * 0.7; x += r * 0.36) {
      ctx.beginPath(); ctx.arc(x, 0, r * 0.08, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }
  ctx.fillStyle = '#18181B';
  ctx.beginPath(); ctx.roundRect(-r * 0.9, -r * 0.44, r * 1.8, r * 0.88, r * 0.44); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.font = `800 ${Math.round(r * 0.46)}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('SO CUTE', 0, r * 0.03);
}

export function drawVectorSticker(
  ctx: CanvasRenderingContext2D,
  id: string,
  size: number,
  outlined: boolean,
): void {
  const r = size * 0.52;
  ctx.save();
  if (outlined && !id.endsWith('-ears')) {
    ctx.save();
    ctx.shadowColor = 'rgba(23, 22, 21, 0.24)';
    ctx.shadowBlur = Math.max(3, size * 0.12);
    ctx.shadowOffsetY = Math.max(1, size * 0.04);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    if (id === 'bubble-cute' || id === 'washi') {
      ctx.roundRect(-r * 1.04, -r * 0.56, r * 2.08, r * 1.12, r * 0.52);
    } else {
      ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  } else if (outlined && id.endsWith('-ears')) {
    ctx.shadowColor = 'rgba(23, 22, 21, 0.28)';
    ctx.shadowBlur = Math.max(3, size * 0.12);
    ctx.shadowOffsetY = Math.max(1, size * 0.04);
  }
  paintStickerGlyph(ctx, id, r * 0.86);
  ctx.restore();
}
