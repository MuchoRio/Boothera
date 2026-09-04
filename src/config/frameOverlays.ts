import type { CutShapeId, FrameOverlayId, SplitMode } from '../types/booth';

export interface FrameOverlayPreset {
  id: FrameOverlayId;
  label: string;
  description: string;
  supportedModes: readonly SplitMode[];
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
    supportedModes: ['full', 'half'],
  },
  {
    id: 'poses',
    label: 'Couple Poses',
    description: 'Split L | R pose guides connecting both halves per cut.',
    supportedModes: ['half'],
  },
  {
    id: 'solo-guides',
    label: 'Solo Guides',
    description: 'Per-cut portrait framing and composition guides for solo shoots.',
    supportedModes: ['full'],
  },
  {
    id: 'shapes',
    label: 'Shape Mix',
    description: 'Each cut takes a different Korean studio silhouette.',
    supportedModes: ['full', 'half'],
  },
  {
    id: 'film',
    label: 'Film Roll',
    description: '35mm sprocket strip with per-cut frame codes and corner light leaks.',
    supportedModes: ['full', 'half'],
  },
  {
    id: 'polaroid',
    label: 'Instant Border',
    description: 'Tactile instant-photo inner border with studio frame index.',
    supportedModes: ['full', 'half'],
  },
  {
    id: 'editorial',
    label: 'Editorial Frame',
    description: 'Minimalist 35mm viewfinder corner brackets with ISO and cut stamps.',
    supportedModes: ['full', 'half'],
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

export const SOLO_GUIDES: readonly CutPosePreset[] = [
  { id: 'portrait-oval', label: 'Portrait Oval' },
  { id: 'thirds', label: 'Rule of Thirds' },
  { id: 'headroom', label: 'Golden Headroom' },
  { id: 'closeup', label: 'Close-Up Focus' },
  { id: 'soft-tilt', label: 'Soft Tilt' },
  { id: 'wide-frame', label: 'Wide Frame' },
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

export function getSoloGuideForCut(cutIndex: number): CutPosePreset {
  const safeIndex = Math.abs(cutIndex) % SOLO_GUIDES.length;
  return SOLO_GUIDES[safeIndex]!;
}

export function getFrameOverlaysForMode(splitMode: SplitMode): FrameOverlayPreset[] {
  return FRAME_OVERLAY_PRESETS.filter((preset) => preset.supportedModes.includes(splitMode));
}

export function sanitizeFrameOverlayForMode(
  overlay: FrameOverlayId,
  splitMode: SplitMode,
): FrameOverlayId {
  const found = FRAME_OVERLAY_PRESETS.find((preset) => preset.id === overlay);
  if (!found || !found.supportedModes.includes(splitMode)) {
    return 'none';
  }
  return overlay;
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
