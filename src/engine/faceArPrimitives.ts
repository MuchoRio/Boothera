import type { Point2D, ProjectedFaceRig } from './faceArMath';

export const FACE_AR_OUTLINE = '#3D271E';

export function drawBlushPair(
  ctx: CanvasRenderingContext2D,
  rig: ProjectedFaceRig,
  rgbaInner: string,
  radiusScale = 0.145,
): void {
  const r = rig.faceWidth * radiusScale;
  for (const pt of [rig.leftCheek, rig.rightCheek]) {
    const grad = ctx.createRadialGradient(pt.x, pt.y, r * 0.1, pt.x, pt.y, r);
    grad.addColorStop(0, rgbaInner);
    grad.addColorStop(1, 'rgba(255, 160, 180, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawWhiskers(
  ctx: CanvasRenderingContext2D,
  rig: ProjectedFaceRig,
  strokeColor: string,
  lengthScale = 0.23,
  lineScale = 0.017,
): void {
  const len = rig.faceWidth * lengthScale;
  const lw = Math.max(1.4, rig.faceWidth * lineScale);
  ctx.save();
  ctx.translate(rig.nose.x, rig.nose.y + rig.faceHeight * 0.03);
  ctx.rotate(rig.roll);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  const startX = rig.faceWidth * 0.15;
  const angles = [-0.22, 0.02, 0.24];
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < angles.length; i += 1) {
      const a = angles[i]!;
      const sy = (i - 1) * rig.faceHeight * 0.038;
      ctx.beginPath();
      ctx.moveTo(side * startX, sy);
      ctx.quadraticCurveTo(
        side * (startX + len * 0.55),
        sy + Math.sin(a) * len * 0.35 - rig.faceHeight * 0.015,
        side * (startX + len),
        sy + Math.sin(a) * len * 0.85,
      );
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawPointedEar(
  ctx: CanvasRenderingContext2D,
  anchor: Point2D,
  roll: number,
  side: -1 | 1,
  w: number,
  h: number,
  outerColor: string,
  innerColor: string,
  tipColor?: string,
  stripeColor?: string,
): void {
  ctx.save();
  ctx.translate(anchor.x, anchor.y);
  ctx.rotate(roll + side * 0.24);
  ctx.lineWidth = Math.max(2, w * 0.075);
  ctx.strokeStyle = FACE_AR_OUTLINE;
  ctx.lineJoin = 'round';

  ctx.fillStyle = outerColor;
  ctx.beginPath();
  ctx.moveTo(-w * 0.52, h * 0.12);
  ctx.quadraticCurveTo(-w * 0.44, -h * 0.55, 0, -h);
  ctx.quadraticCurveTo(w * 0.44, -h * 0.55, w * 0.52, h * 0.12);
  ctx.quadraticCurveTo(0, h * 0.28, -w * 0.52, h * 0.12);
  ctx.closePath();
  ctx.fill();

  if (tipColor || stripeColor) {
    ctx.save();
    ctx.clip();
    if (tipColor) {
      ctx.fillStyle = tipColor;
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.9, w * 0.34, h * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stripeColor) {
      ctx.strokeStyle = stripeColor;
      ctx.lineWidth = Math.max(2, w * 0.085);
      ctx.lineCap = 'round';
      for (const yRatio of [-0.62, -0.38]) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.44, h * yRatio);
        ctx.lineTo(-w * 0.16, h * (yRatio + 0.06));
        ctx.moveTo(w * 0.44, h * yRatio);
        ctx.lineTo(w * 0.16, h * (yRatio + 0.06));
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  ctx.stroke();

  ctx.fillStyle = innerColor;
  ctx.beginPath();
  ctx.moveTo(-w * 0.28, h * 0.04);
  ctx.quadraticCurveTo(-w * 0.22, -h * 0.36, 0, -h * 0.64);
  ctx.quadraticCurveTo(w * 0.22, -h * 0.36, w * 0.28, h * 0.04);
  ctx.quadraticCurveTo(0, h * 0.12, -w * 0.28, h * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawRoundEar(
  ctx: CanvasRenderingContext2D,
  anchor: Point2D,
  roll: number,
  r: number,
  outerColor: string,
  innerColor: string,
  rimColor?: string,
): void {
  ctx.save();
  ctx.translate(anchor.x, anchor.y);
  ctx.rotate(roll);
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.strokeStyle = rimColor ?? FACE_AR_OUTLINE;
  ctx.fillStyle = outerColor;
  ctx.beginPath();
  ctx.arc(0, -r * 0.25, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (rimColor) {
    ctx.lineWidth = Math.max(1.5, r * 0.07);
    ctx.strokeStyle = FACE_AR_OUTLINE;
    ctx.beginPath();
    ctx.arc(0, -r * 0.25, r * 1.04, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = innerColor;
  ctx.beginPath();
  ctx.arc(0, -r * 0.2, r * 0.54, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
