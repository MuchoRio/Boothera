import { computeZoomedCoverCropRect } from './layoutMath';

export interface RawLandmark {
  x: number;
  y: number;
  z?: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface ProjectedFaceRig {
  forehead: Point2D;
  crownCenter: Point2D;
  crownLeft: Point2D;
  crownRight: Point2D;
  leftTemple: Point2D;
  rightTemple: Point2D;
  leftEye: Point2D;
  rightEye: Point2D;
  nose: Point2D;
  leftCheek: Point2D;
  rightCheek: Point2D;
  mouthCenter: Point2D;
  chin: Point2D;
  faceWidth: number;
  faceHeight: number;
  roll: number;
  mouthOpenRatio: number;
  yawFactor: number;
}

// Canonical MediaPipe 468/478 FaceMesh landmark indices
const LM_FOREHEAD = 10;
const LM_CHIN = 152;
const LM_NOSE_TIP = 1;
const LM_LEFT_EYE_OUTER = 33;
const LM_RIGHT_EYE_OUTER = 263;
const LM_LEFT_TEMPLE = 234;
const LM_RIGHT_TEMPLE = 454;
const LM_LEFT_CHEEK = 50;
const LM_RIGHT_CHEEK = 280;
const LM_UPPER_LIP = 13;
const LM_LOWER_LIP = 14;
const MIN_LANDMARK_COUNT = 455;

function dist2D(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function lerpPoint(a: Point2D, b: Point2D, t: number): Point2D {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

/**
 * Projects raw MediaPipe normalized landmarks into final display canvas coordinates,
 * matching Boothera's cover-crop, digital zoom, and horizontal mirror semantics exactly.
 */
export function projectFaceLandmarksToRig(
  landmarks: ReadonlyArray<RawLandmark>,
  srcW: number,
  srcH: number,
  outW: number,
  outH: number,
  mirror: boolean,
  effectiveZoom = 1,
): ProjectedFaceRig | null {
  if (landmarks.length < MIN_LANDMARK_COUNT || srcW <= 0 || srcH <= 0 || outW <= 0 || outH <= 0) {
    return null;
  }

  const crop = computeZoomedCoverCropRect(srcW, srcH, outW / outH, effectiveZoom);
  const project = (idx: number): Point2D => {
    const lm = landmarks[idx]!;
    const ux = (lm.x * srcW - crop.sx) / crop.sw;
    const uy = (lm.y * srcH - crop.sy) / crop.sh;
    return {
      x: (mirror ? 1 - ux : ux) * outW,
      y: uy * outH,
    };
  };

  const forehead = project(LM_FOREHEAD);
  const chin = project(LM_CHIN);
  const nose = project(LM_NOSE_TIP);
  const upperLip = project(LM_UPPER_LIP);
  const lowerLip = project(LM_LOWER_LIP);

  // Swap subject-left/right when mirrored so viewer-left is always smaller X when upright
  const leftEye = project(mirror ? LM_RIGHT_EYE_OUTER : LM_LEFT_EYE_OUTER);
  const rightEye = project(mirror ? LM_LEFT_EYE_OUTER : LM_RIGHT_EYE_OUTER);
  const leftTemple = project(mirror ? LM_RIGHT_TEMPLE : LM_LEFT_TEMPLE);
  const rightTemple = project(mirror ? LM_LEFT_TEMPLE : LM_RIGHT_TEMPLE);
  const leftCheek = project(mirror ? LM_RIGHT_CHEEK : LM_LEFT_CHEEK);
  const rightCheek = project(mirror ? LM_LEFT_CHEEK : LM_RIGHT_CHEEK);

  const faceWidth = Math.max(12, dist2D(leftTemple, rightTemple));
  const faceHeight = Math.max(12, dist2D(forehead, chin));
  const roll = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);

  const cosR = Math.cos(roll);
  const sinR = Math.sin(roll);
  // In Canvas 2D (+x right, +y down), local head UP is (sinR, -cosR)
  const upX = sinR;
  const upY = -cosR;

  const crownLift = faceHeight * 0.14;
  const crownCenter: Point2D = {
    x: forehead.x + upX * crownLift,
    y: forehead.y + upY * crownLift,
  };
  const earSpread = faceWidth * 0.36;
  const earDrop = faceHeight * 0.04;
  const crownLeft: Point2D = {
    x: crownCenter.x - cosR * earSpread - upX * earDrop,
    y: crownCenter.y - sinR * earSpread - upY * earDrop,
  };
  const crownRight: Point2D = {
    x: crownCenter.x + cosR * earSpread - upX * earDrop,
    y: crownCenter.y + sinR * earSpread - upY * earDrop,
  };

  const mouthCenter = lerpPoint(upperLip, lowerLip, 0.5);
  const mouthOpenRatio = Math.min(1, Math.max(0, dist2D(upperLip, lowerLip) / faceHeight));

  const templeMid = lerpPoint(leftTemple, rightTemple, 0.5);
  const noseOffsetX = (nose.x - templeMid.x) * cosR + (nose.y - templeMid.y) * sinR;
  const yawFactor = Math.max(-1, Math.min(1, noseOffsetX / (faceWidth * 0.32)));

  return {
    forehead, crownCenter, crownLeft, crownRight,
    leftTemple, rightTemple, leftEye, rightEye,
    nose, leftCheek, rightCheek, mouthCenter, chin,
    faceWidth, faceHeight, roll, mouthOpenRatio, yawFactor,
  };
}

/** Adaptive multi-face EMA smoothing to eliminate landmark micro-jitter while staying snappy. */
export function smoothFaceRigs(
  prevRigs: ReadonlyArray<ProjectedFaceRig>,
  nextRigs: ReadonlyArray<ProjectedFaceRig>,
  baseAlpha = 0.58,
): ProjectedFaceRig[] {
  if (prevRigs.length === 0 || nextRigs.length === 0) return [...nextRigs];
  const usedPrev = new Set<number>();

  return nextRigs.map((next) => {
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < prevRigs.length; i += 1) {
      if (usedPrev.has(i)) continue;
      const d = dist2D(prevRigs[i]!.nose, next.nose);
      if (d < bestDist && d < next.faceWidth * 0.85) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) return next;
    usedPrev.add(bestIdx);
    const prev = prevRigs[bestIdx]!;
    // Increase responsiveness automatically during fast head motion
    const speedRatio = Math.min(1, bestDist / Math.max(1, next.faceWidth * 0.16));
    const t = Math.min(0.92, baseAlpha + speedRatio * 0.32);

    return {
      forehead: lerpPoint(prev.forehead, next.forehead, t),
      crownCenter: lerpPoint(prev.crownCenter, next.crownCenter, t),
      crownLeft: lerpPoint(prev.crownLeft, next.crownLeft, t),
      crownRight: lerpPoint(prev.crownRight, next.crownRight, t),
      leftTemple: lerpPoint(prev.leftTemple, next.leftTemple, t),
      rightTemple: lerpPoint(prev.rightTemple, next.rightTemple, t),
      leftEye: lerpPoint(prev.leftEye, next.leftEye, t),
      rightEye: lerpPoint(prev.rightEye, next.rightEye, t),
      nose: lerpPoint(prev.nose, next.nose, t),
      leftCheek: lerpPoint(prev.leftCheek, next.leftCheek, t),
      rightCheek: lerpPoint(prev.rightCheek, next.rightCheek, t),
      mouthCenter: lerpPoint(prev.mouthCenter, next.mouthCenter, t),
      chin: lerpPoint(prev.chin, next.chin, t),
      faceWidth: prev.faceWidth + (next.faceWidth - prev.faceWidth) * t,
      faceHeight: prev.faceHeight + (next.faceHeight - prev.faceHeight) * t,
      roll: lerpAngle(prev.roll, next.roll, t),
      mouthOpenRatio: prev.mouthOpenRatio + (next.mouthOpenRatio - prev.mouthOpenRatio) * Math.min(0.9, t + 0.12),
      yawFactor: prev.yawFactor + (next.yawFactor - prev.yawFactor) * t,
    };
  });
}
