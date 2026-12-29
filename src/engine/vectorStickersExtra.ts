import { fillDot } from './frameGalleryPrimitives';

const INK = '#3D271E';

function drawMiniPointedEar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  side: -1 | 1,
  w: number,
  h: number,
  outer: string,
  inner: string,
  tip?: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(side * 0.25);
  ctx.fillStyle = outer;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.2, w * 0.1);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, h * 0.1);
  ctx.quadraticCurveTo(-w * 0.4, -h * 0.55, 0, -h);
  ctx.quadraticCurveTo(w * 0.4, -h * 0.55, w * 0.5, h * 0.1);
  ctx.closePath();
  ctx.fill();
  if (tip) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = tip;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.9, w * 0.34, h * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.stroke();
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.moveTo(-w * 0.26, 0);
  ctx.quadraticCurveTo(-w * 0.2, -h * 0.35, 0, -h * 0.62);
  ctx.quadraticCurveTo(w * 0.2, -h * 0.35, w * 0.26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Paints extended animal faces and transparent-backed ear prop Deco stickers. */
export function paintExtraVectorStickerGlyph(ctx: CanvasRenderingContext2D, id: string, r: number): boolean {
  if (id === 'fox') {
    drawMiniPointedEar(ctx, -r * 0.44, -r * 0.24, -1, r * 0.46, r * 0.64, '#E86F2C', '#FFF3E2', '#4A2511');
    drawMiniPointedEar(ctx, r * 0.44, -r * 0.24, 1, r * 0.46, r * 0.64, '#E86F2C', '#FFF3E2', '#4A2511');
    ctx.fillStyle = '#E86F2C';
    ctx.strokeStyle = INK;
    ctx.lineWidth = r * 0.08;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.12, r * 0.74, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF6EA';
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, r * 0.32, r * 0.36, r * 0.26, -0.2, 0, Math.PI * 2);
    ctx.ellipse(r * 0.34, r * 0.32, r * 0.36, r * 0.26, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    fillDot(ctx, -r * 0.25, r * 0.04, r * 0.085);
    fillDot(ctx, r * 0.25, r * 0.04, r * 0.085);
    fillDot(ctx, 0, r * 0.24, r * 0.095);
    return true;
  }

  if (id === 'cat') {
    drawMiniPointedEar(ctx, -r * 0.44, -r * 0.22, -1, r * 0.44, r * 0.56, '#FFF9F5', '#F9A8C9');
    drawMiniPointedEar(ctx, r * 0.44, -r * 0.22, 1, r * 0.44, r * 0.56, '#FFF9F5', '#F9A8C9');
    ctx.fillStyle = '#FFF9F5';
    ctx.strokeStyle = INK;
    ctx.lineWidth = r * 0.08;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.12, r * 0.74, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FBCFE8';
    fillDot(ctx, -r * 0.4, r * 0.22, r * 0.12);
    fillDot(ctx, r * 0.4, r * 0.22, r * 0.12);
    ctx.fillStyle = INK;
    fillDot(ctx, -r * 0.25, r * 0.04, r * 0.085);
    fillDot(ctx, r * 0.25, r * 0.04, r * 0.085);
    ctx.fillStyle = '#F472B6';
    fillDot(ctx, 0, r * 0.19, r * 0.08);
    return true;
  }

  if (id === 'bear') {
    ctx.fillStyle = '#C98A55';
    ctx.strokeStyle = INK;
    ctx.lineWidth = r * 0.08;
    for (const sx of [-1, 1] as const) {
      ctx.beginPath();
      ctx.arc(sx * r * 0.52, -r * 0.36, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FDEBD0';
      fillDot(ctx, sx * r * 0.52, -r * 0.36, r * 0.13);
      ctx.fillStyle = '#C98A55';
    }
    ctx.beginPath();
    ctx.ellipse(0, r * 0.1, r * 0.72, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDEBD0';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.26, r * 0.3, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    fillDot(ctx, -r * 0.25, r * 0.02, r * 0.085);
    fillDot(ctx, r * 0.25, r * 0.02, r * 0.085);
    fillDot(ctx, 0, r * 0.18, r * 0.09);
    return true;
  }

  if (id === 'panda') {
    ctx.fillStyle = '#272424';
    fillDot(ctx, -r * 0.52, -r * 0.36, r * 0.26);
    fillDot(ctx, r * 0.52, -r * 0.36, r * 0.26);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = INK;
    ctx.lineWidth = r * 0.08;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.1, r * 0.72, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#272424';
    ctx.beginPath();
    ctx.ellipse(-r * 0.26, r * 0.06, r * 0.17, r * 0.13, -0.25, 0, Math.PI * 2);
    ctx.ellipse(r * 0.26, r * 0.06, r * 0.17, r * 0.13, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    fillDot(ctx, -r * 0.24, r * 0.04, r * 0.05);
    fillDot(ctx, r * 0.24, r * 0.04, r * 0.05);
    ctx.fillStyle = '#F9A8C9';
    fillDot(ctx, -r * 0.42, r * 0.26, r * 0.1);
    fillDot(ctx, r * 0.42, r * 0.26, r * 0.1);
    ctx.fillStyle = '#272424';
    fillDot(ctx, 0, r * 0.22, r * 0.085);
    return true;
  }

  if (id === 'hamster') {
    ctx.fillStyle = '#F5BA78';
    ctx.strokeStyle = INK;
    ctx.lineWidth = r * 0.08;
    fillDot(ctx, -r * 0.48, -r * 0.42, r * 0.19);
    fillDot(ctx, r * 0.48, -r * 0.42, r * 0.19);
    ctx.beginPath();
    ctx.ellipse(0, r * 0.12, r * 0.76, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, r * 0.28, r * 0.34, r * 0.28, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.34, r * 0.28, r * 0.34, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F9A8C9';
    fillDot(ctx, -r * 0.44, r * 0.28, r * 0.11);
    fillDot(ctx, r * 0.44, r * 0.28, r * 0.11);
    ctx.fillStyle = INK;
    fillDot(ctx, -r * 0.24, r * 0.02, r * 0.085);
    fillDot(ctx, r * 0.24, r * 0.02, r * 0.085);
    ctx.fillStyle = '#F472B6';
    fillDot(ctx, 0, r * 0.18, r * 0.07);
    return true;
  }

  if (id === 'kuro-neko') {
    drawMiniPointedEar(ctx, -r * 0.44, -r * 0.22, -1, r * 0.44, r * 0.56, '#232023', '#F472B6');
    drawMiniPointedEar(ctx, r * 0.44, -r * 0.22, 1, r * 0.44, r * 0.56, '#232023', '#F472B6');
    ctx.fillStyle = '#232023';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.12, r * 0.74, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    fillDot(ctx, -r * 0.26, r * 0.04, r * 0.11);
    fillDot(ctx, r * 0.26, r * 0.04, r * 0.11);
    ctx.fillStyle = '#18181B';
    fillDot(ctx, -r * 0.26, r * 0.04, r * 0.055);
    fillDot(ctx, r * 0.26, r * 0.04, r * 0.055);
    ctx.fillStyle = '#F472B6';
    fillDot(ctx, 0, r * 0.2, r * 0.08);
    return true;
  }

  if (id === 'kuro-inu') {
    ctx.fillStyle = '#272424';
    ctx.beginPath(); ctx.moveTo(-r * 0.64, -r * 0.14); ctx.lineTo(-r * 0.72, -r * 0.78); ctx.lineTo(-r * 0.18, -r * 0.46); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r * 0.64, -r * 0.14); ctx.lineTo(r * 0.72, -r * 0.78); ctx.lineTo(r * 0.18, -r * 0.46); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, r * 0.08, r * 0.76, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E2B47E';
    ctx.beginPath(); ctx.ellipse(0, r * 0.26, r * 0.5, r * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    fillDot(ctx, -r * 0.24, -r * 0.16, r * 0.075);
    fillDot(ctx, r * 0.24, -r * 0.16, r * 0.075);
    ctx.fillStyle = '#18181B';
    fillDot(ctx, -r * 0.26, r * 0.02, r * 0.085);
    fillDot(ctx, r * 0.26, r * 0.02, r * 0.085);
    fillDot(ctx, 0, r * 0.2, r * 0.09);
    return true;
  }

  if (id === 'shiro-kitsune') {
    drawMiniPointedEar(ctx, -r * 0.44, -r * 0.24, -1, r * 0.46, r * 0.64, '#FFFDF9', '#FFE4E6', '#E11D48');
    drawMiniPointedEar(ctx, r * 0.44, -r * 0.24, 1, r * 0.46, r * 0.64, '#FFFDF9', '#FFE4E6', '#E11D48');
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = r * 0.08;
    ctx.beginPath(); ctx.ellipse(0, r * 0.12, r * 0.74, r * 0.58, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F43F5E';
    fillDot(ctx, -r * 0.42, r * 0.22, r * 0.1);
    fillDot(ctx, r * 0.42, r * 0.22, r * 0.1);
    ctx.fillStyle = INK;
    fillDot(ctx, -r * 0.25, r * 0.04, r * 0.085);
    fillDot(ctx, r * 0.25, r * 0.04, r * 0.085);
    ctx.fillStyle = '#BE123C';
    fillDot(ctx, 0, r * 0.24, r * 0.085);
    return true;
  }

  if (id === 'kuro-kuma') {
    ctx.fillStyle = '#2D2826';
    for (const sx of [-1, 1] as const) {
      fillDot(ctx, sx * r * 0.52, -r * 0.36, r * 0.26);
      ctx.fillStyle = '#8C786C';
      fillDot(ctx, sx * r * 0.52, -r * 0.36, r * 0.13);
      ctx.fillStyle = '#2D2826';
    }
    ctx.beginPath(); ctx.ellipse(0, r * 0.1, r * 0.72, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#A69082';
    ctx.beginPath(); ctx.ellipse(0, r * 0.26, r * 0.3, r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    fillDot(ctx, -r * 0.25, r * 0.02, r * 0.075);
    fillDot(ctx, r * 0.25, r * 0.02, r * 0.075);
    ctx.fillStyle = '#171413';
    fillDot(ctx, 0, r * 0.18, r * 0.09);
    return true;
  }

  if (id === 'fox-ears') {
    drawMiniPointedEar(ctx, -r * 0.52, r * 0.35, -1, r * 0.6, r * 0.92, '#E86F2C', '#FFF3E2', '#4A2511');
    drawMiniPointedEar(ctx, r * 0.52, r * 0.35, 1, r * 0.6, r * 0.92, '#E86F2C', '#FFF3E2', '#4A2511');
    return true;
  }

  if (id === 'cat-ears') {
    drawMiniPointedEar(ctx, -r * 0.5, r * 0.35, -1, r * 0.58, r * 0.84, '#FFF9F5', '#F9A8C9');
    drawMiniPointedEar(ctx, r * 0.5, r * 0.35, 1, r * 0.58, r * 0.84, '#FFF9F5', '#F9A8C9');
    return true;
  }

  if (id === 'puppy-ears') {
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(side * r * 0.58, -r * 0.02);
      ctx.rotate(side * 0.38);
      ctx.fillStyle = '#B8743E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1.4, r * 0.08);
      ctx.beginPath();
      ctx.ellipse(0, r * 0.12, r * 0.34, r * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8C4F23';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.14, r * 0.17, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return true;
  }

  return false;
}
