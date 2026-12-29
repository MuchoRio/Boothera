import { parseFaceArFilter, type FaceArColorVariant } from '../config/faceArFilters';
import type { FaceArFilterId } from '../types/booth';
import type { ProjectedFaceRig } from './faceArMath';
import {
  FACE_AR_OUTLINE,
  drawBlushPair,
  drawPointedEar,
  drawRoundEar,
  drawWhiskers,
} from './faceArPrimitives';
import { drawHeartIcon, fillDot } from './frameGalleryPrimitives';

const OUTLINE = FACE_AR_OUTLINE;

function drawFoxFilter(ctx: CanvasRenderingContext2D, rig: ProjectedFaceRig, v: FaceArColorVariant): void {
  const ew = rig.faceWidth * 0.44;
  const eh = rig.faceHeight * 0.48;
  drawPointedEar(ctx, rig.crownLeft, rig.roll, -1, ew, eh, v.outer, v.inner, v.tip);
  drawPointedEar(ctx, rig.crownRight, rig.roll, 1, ew, eh, v.outerRight ?? v.outer, v.inner, v.tip);
  drawBlushPair(ctx, rig, v.blushRgba, 0.15);
  drawWhiskers(ctx, rig, v.whiskers ?? 'rgba(255, 248, 240, 0.92)', 0.24, 0.017);

  ctx.save();
  ctx.translate(rig.nose.x, rig.nose.y);
  ctx.rotate(rig.roll);
  const nw = rig.faceWidth * 0.12;
  const nh = rig.faceHeight * 0.072;
  ctx.fillStyle = v.nose;
  ctx.beginPath();
  ctx.moveTo(-nw, -nh * 0.4);
  ctx.quadraticCurveTo(0, -nh * 0.95, nw, -nh * 0.4);
  ctx.quadraticCurveTo(nw * 0.4, nh * 0.75, 0, nh);
  ctx.quadraticCurveTo(-nw * 0.4, nh * 0.75, -nw, -nh * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.ellipse(-nw * 0.28, -nh * 0.22, nw * 0.22, nh * 0.18, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDogFilter(ctx: CanvasRenderingContext2D, rig: ProjectedFaceRig, v: FaceArColorVariant): void {
  const ew = rig.faceWidth * 0.34;
  const eh = rig.faceHeight * 0.44;
  for (const [anchor, side] of [[rig.crownLeft, -1], [rig.crownRight, 1]] as const) {
    ctx.save();
    ctx.translate(anchor.x + side * rig.faceWidth * 0.12, anchor.y + rig.faceHeight * 0.03);
    ctx.rotate(rig.roll + side * 0.38);
    ctx.fillStyle = v.outer;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = Math.max(2, ew * 0.09);
    ctx.beginPath();
    ctx.ellipse(side * ew * 0.14, eh * 0.16, ew * 0.46, eh * 0.56, side * 0.18, 0, Math.PI * 2);
    ctx.fill();
    if (v.marking === 'dalmatian') {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = v.accent ?? '#292524';
      fillDot(ctx, side * ew * 0.28, -eh * 0.08, ew * 0.18);
      fillDot(ctx, -side * ew * 0.05, eh * 0.32, ew * 0.16);
      fillDot(ctx, side * ew * 0.32, eh * 0.42, ew * 0.12);
      ctx.restore();
    }
    ctx.stroke();
    ctx.fillStyle = v.inner;
    ctx.beginPath();
    ctx.ellipse(side * ew * 0.12, eh * 0.2, ew * 0.24, eh * 0.34, side * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Cute signature Kuro Inu tan eyebrow dots above eyes
  if (v.marking === 'shiba-brows') {
    const browOffset = rig.faceHeight * 0.11;
    const upX = Math.sin(rig.roll);
    const upY = -Math.cos(rig.roll);
    for (const [eye, dir] of [[rig.leftEye, 1], [rig.rightEye, -1]] as const) {
      ctx.save();
      ctx.translate(
        eye.x + dir * rig.faceWidth * 0.06 + upX * browOffset,
        eye.y + dir * Math.sin(rig.roll) * rig.faceWidth * 0.06 + upY * browOffset,
      );
      ctx.rotate(rig.roll);
      ctx.fillStyle = v.accent ?? '#E2B47E';
      ctx.beginPath();
      ctx.ellipse(0, 0, rig.faceWidth * 0.052, rig.faceHeight * 0.032, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawBlushPair(ctx, rig, v.blushRgba, 0.14);

  if (rig.mouthOpenRatio > 0.085) {
    const ext = Math.min(1, (rig.mouthOpenRatio - 0.085) / 0.14);
    const tw = rig.faceWidth * (0.14 + ext * 0.04);
    const th = rig.faceHeight * (0.14 + ext * 0.15);
    ctx.save();
    ctx.translate(rig.mouthCenter.x, rig.mouthCenter.y + rig.faceHeight * 0.02);
    ctx.rotate(rig.roll);
    ctx.fillStyle = '#FF7A9A';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = Math.max(1.8, tw * 0.09);
    ctx.beginPath();
    ctx.moveTo(-tw * 0.65, 0);
    ctx.bezierCurveTo(-tw * 0.85, th * 0.72, -tw * 0.38, th, 0, th);
    ctx.bezierCurveTo(tw * 0.38, th, tw * 0.85, th * 0.72, tw * 0.65, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#DF4B72';
    ctx.lineWidth = Math.max(1.4, tw * 0.07);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, th * 0.08);
    ctx.lineTo(0, th * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(rig.nose.x, rig.nose.y);
  ctx.rotate(rig.roll);
  const nw = rig.faceWidth * 0.155;
  const nh = rig.faceHeight * 0.092;
  ctx.fillStyle = v.nose;
  ctx.beginPath();
  ctx.ellipse(0, 0, nw, nh, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.beginPath();
  ctx.ellipse(-nw * 0.32, -nh * 0.28, nw * 0.24, nh * 0.2, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = v.marking === 'shiba-brows' ? 'rgba(226, 180, 126, 0.72)' : (v.accent ?? 'rgba(92, 54, 30, 0.55)');
  for (const [fx, fy] of [[-1.4, 0.9], [-1.75, 1.3], [-1.15, 1.35], [1.4, 0.9], [1.75, 1.3], [1.15, 1.35]] as const) {
    fillDot(ctx, fx * nw * 0.72, fy * nh, Math.max(1.3, nw * 0.1));
  }
  ctx.restore();
}

function drawCatFilter(ctx: CanvasRenderingContext2D, rig: ProjectedFaceRig, v: FaceArColorVariant): void {
  const ew = rig.faceWidth * 0.4;
  const eh = rig.faceHeight * 0.4;
  const stripe = v.marking === 'tabby' ? v.accent : undefined;
  drawPointedEar(ctx, rig.crownLeft, rig.roll, -1, ew, eh, v.outer, v.inner, v.tip, stripe);
  drawPointedEar(ctx, rig.crownRight, rig.roll, 1, ew, eh, v.outerRight ?? v.outer, v.inner, v.tip, stripe);
  drawBlushPair(ctx, rig, v.blushRgba, 0.15);
  drawWhiskers(ctx, rig, v.whiskers ?? OUTLINE, 0.24, 0.016);

  ctx.save();
  ctx.translate(rig.nose.x, rig.nose.y);
  ctx.rotate(rig.roll);
  const nr = rig.faceWidth * 0.095;
  ctx.fillStyle = v.nose;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(1.6, nr * 0.14);
  ctx.beginPath();
  ctx.moveTo(-nr, -nr * 0.45);
  ctx.quadraticCurveTo(0, -nr * 0.85, nr, -nr * 0.45);
  ctx.quadraticCurveTo(nr * 0.45, nr * 0.55, 0, nr * 0.72);
  ctx.quadraticCurveTo(-nr * 0.45, nr * 0.55, -nr, -nr * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawBunnyFilter(ctx: CanvasRenderingContext2D, rig: ProjectedFaceRig, v: FaceArColorVariant): void {
  const ew = rig.faceWidth * 0.27;
  const eh = rig.faceHeight * 0.68;
  for (const [anchor, side, flop] of [[rig.crownLeft, -1, false], [rig.crownRight, 1, true]] as const) {
    ctx.save();
    ctx.translate(anchor.x, anchor.y);
    ctx.rotate(rig.roll + side * 0.16);
    ctx.fillStyle = v.outer;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = Math.max(2, ew * 0.09);
    ctx.beginPath();
    ctx.ellipse(0, -eh * 0.46, ew * 0.44, eh * 0.52, flop ? 0.12 : 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = v.inner;
    ctx.beginPath();
    ctx.ellipse(0, -eh * 0.44, ew * 0.23, eh * 0.36, flop ? 0.12 : 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawBlushPair(ctx, rig, v.blushRgba, 0.15);
  drawHeartIcon(ctx, rig.leftCheek.x, rig.leftCheek.y, rig.faceWidth * 0.052, v.accent ?? '#F472B6');
  drawHeartIcon(ctx, rig.rightCheek.x, rig.rightCheek.y, rig.faceWidth * 0.052, v.accent ?? '#F472B6');
  drawWhiskers(ctx, rig, v.whiskers ?? 'rgba(255, 255, 255, 0.92)', 0.2, 0.015);

  ctx.save();
  ctx.translate(rig.nose.x, rig.nose.y);
  ctx.rotate(rig.roll);
  ctx.fillStyle = v.nose;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(1.5, rig.faceWidth * 0.014);
  ctx.beginPath();
  ctx.ellipse(0, 0, rig.faceWidth * 0.085, rig.faceHeight * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawBearFilter(ctx: CanvasRenderingContext2D, rig: ProjectedFaceRig, v: FaceArColorVariant): void {
  const er = rig.faceWidth * 0.22;
  drawRoundEar(ctx, rig.crownLeft, rig.roll, er, v.outer, v.inner);
  drawRoundEar(ctx, rig.crownRight, rig.roll, er, v.outer, v.inner);
  drawBlushPair(ctx, rig, v.blushRgba, 0.15);

  ctx.save();
  ctx.translate(rig.nose.x, rig.nose.y + rig.faceHeight * 0.02);
  ctx.rotate(rig.roll);
  ctx.fillStyle = v.snout ?? 'rgba(253, 235, 208, 0.86)';
  ctx.beginPath();
  ctx.ellipse(0, rig.faceHeight * 0.02, rig.faceWidth * 0.17, rig.faceHeight * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = v.nose;
  ctx.beginPath();
  ctx.ellipse(0, -rig.faceHeight * 0.018, rig.faceWidth * 0.088, rig.faceHeight * 0.052, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPandaFilter(ctx: CanvasRenderingContext2D, rig: ProjectedFaceRig, v: FaceArColorVariant): void {
  const er = rig.faceWidth * 0.22;
  const rim = v.marking === 'red-panda' ? '#FFF4E6' : undefined;
  drawRoundEar(ctx, rig.crownLeft, rig.roll, er, v.outer, v.inner, rim);
  drawRoundEar(ctx, rig.crownRight, rig.roll, er, v.outer, v.inner, rim);
  drawBlushPair(ctx, rig, v.blushRgba, 0.15);

  ctx.save();
  ctx.translate(rig.crownLeft.x - er * 0.6, rig.crownLeft.y - er * 0.55);
  ctx.rotate(rig.roll - 0.55);
  ctx.fillStyle = v.accent ?? '#4ADE80';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(1.6, er * 0.09);
  ctx.beginPath();
  ctx.ellipse(0, 0, er * 0.55, er * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(rig.nose.x, rig.nose.y);
  ctx.rotate(rig.roll);
  ctx.fillStyle = v.nose;
  ctx.beginPath();
  ctx.ellipse(0, 0, rig.faceWidth * 0.1, rig.faceHeight * 0.056, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(-rig.faceWidth * 0.03, -rig.faceHeight * 0.015, rig.faceWidth * 0.024, rig.faceHeight * 0.014, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFaceArFilters(
  ctx: CanvasRenderingContext2D,
  rigs: ReadonlyArray<ProjectedFaceRig>,
  filterId: FaceArFilterId,
): void {
  const { animal, variant } = parseFaceArFilter(filterId);
  if (!animal || !variant || rigs.length === 0) return;
  ctx.save();
  for (const rig of rigs) {
    if (animal === 'fox') drawFoxFilter(ctx, rig, variant);
    else if (animal === 'dog') drawDogFilter(ctx, rig, variant);
    else if (animal === 'cat') drawCatFilter(ctx, rig, variant);
    else if (animal === 'bunny') drawBunnyFilter(ctx, rig, variant);
    else if (animal === 'bear') drawBearFilter(ctx, rig, variant);
    else if (animal === 'panda') drawPandaFilter(ctx, rig, variant);
  }
  ctx.restore();
}
