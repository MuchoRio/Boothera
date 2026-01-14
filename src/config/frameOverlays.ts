import type { CutShapeId, FrameOverlayId } from '../types/booth';

export interface FrameOverlayPreset {
  id: FrameOverlayId;
  label: string;
  description: string;
}

export interface CutPosePreset {
  id: string;
  label: string;
}

export type LeakCorner = 'tl' | 'tr' | 'br' | 'bl';

export const FRAME_OVERLAY_PRESETS: readonly FrameOverlayPreset[] = [
  {
    id: 'none',
    label: 'Clean',
    description: 'Clean studio cuts without forced shapes or pose overlays.',
  },
  {
    id: 'poses',
    label: 'Couple Poses',
    description: 'Each cut cycles through a different half-and-half pose guide.',
  },
  {
    id: 'shapes',
    label: 'Shape Mix',
    description: 'Each cut takes a different Korean studio silhouette.',
  },
  {
    id: 'film',
    label: 'Film Roll',
    description: '35mm sprocket strip with per-cut frame codes and corner light leaks.',
  },
];

export const CUT_POSES: readonly CutPosePreset[] = [
  { id: 'big-heart', label: 'Big Heart' },
  { id: 'cheek-lean', label: 'Cheek Lean' },
  { id: 'side-peace', label: 'Side Peace' },
  { id: 'mini-heart', label: 'Mini Heart' },
  { id: 'shoulder-rest', label: 'Shoulder Rest' },
  { id: 'frame-hug', label: 'Frame Hug' },
];

const SHAPE_SEQUENCE: readonly CutShapeId[] = [
  'rect',
  'arch',
  'pill',
  'ticket',
  'arch',
  'rect',
];

const LEAK_CORNERS: readonly LeakCorner[] = ['tl', 'tr', 'br', 'bl'];

export function getPoseForCut(cutIndex: number): CutPosePreset {
  const safeIndex = Math.abs(cutIndex) % CUT_POSES.length;
  return CUT_POSES[safeIndex]!;
}

export function getCutShapeForIndex(
  cutIndex: number,
  frameOverlay: FrameOverlayId,
): CutShapeId {
  if (frameOverlay !== 'shapes') {
    return 'rect';
  }
  const safeIndex = Math.abs(cutIndex) % SHAPE_SEQUENCE.length;
  return SHAPE_SEQUENCE[safeIndex]!;
}

export function getLightLeakCornerForCut(cutIndex: number): LeakCorner {
  const safeIndex = Math.abs(cutIndex) % LEAK_CORNERS.length;
  return LEAK_CORNERS[safeIndex]!;
}
