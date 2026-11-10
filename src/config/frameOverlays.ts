import type { CutShapeId, FrameOverlayId, SplitMode } from '../types/booth';
import {
  COUPLE_POSE_LIBRARY,
  SOLO_GUIDE_LIBRARY,
  type PoseIdeaSpec,
  resolvePoseForCut,
  resolveSoloGuideForCut,
} from './poseLibrary';

export interface FrameOverlayPreset {
  id: FrameOverlayId;
  label: string;
  description: string;
  supportedModes: readonly SplitMode[];
}

export type CutPosePreset = PoseIdeaSpec;
export type LeakCorner = 'tl' | 'tr' | 'br' | 'bl';

export const FRAME_OVERLAY_PRESETS: readonly FrameOverlayPreset[] = [
  { id: 'none', label: 'Clean', description: 'Clean studio cuts without forced shapes or pose overlays.', supportedModes: ['full', 'half'] },
  { id: 'poses', label: 'Couple Poses', description: 'Split L | R pose guides with customizable per-cut pose ideas.', supportedModes: ['half'] },
  { id: 'solo-guides', label: 'Solo Guides', description: 'Customizable per-cut framing and expression prompts for solo shoots.', supportedModes: ['full'] },
  { id: 'shapes', label: 'Shape Mix', description: 'Each cut takes a different Korean studio silhouette.', supportedModes: ['full', 'half'] },
  { id: 'film', label: 'Film Roll', description: '35mm sprocket strip with per-cut frame codes and corner light leaks.', supportedModes: ['full', 'half'] },
  { id: 'polaroid', label: 'Instant Border', description: 'Tactile instant-photo inner border with studio frame index.', supportedModes: ['full', 'half'] },
  { id: 'editorial', label: 'Editorial Frame', description: 'Minimalist 35mm viewfinder corner brackets with ISO and cut stamps.', supportedModes: ['full', 'half'] },
  { id: 'stamp', label: 'Stamp Perf', description: 'Postage stamp serrated notches with vintage postmark indices.', supportedModes: ['full', 'half'] },
  { id: 'washi', label: 'Washi Tape', description: 'Diagonal translucent pastel craft tape across frame corners.', supportedModes: ['full', 'half'] },
  { id: 'vhs', label: 'Retro VHS', description: '90s camcorder corner brackets with live REC timecode stamps.', supportedModes: ['full', 'half'] },
];

export const CUT_POSES = COUPLE_POSE_LIBRARY;
export const SOLO_GUIDES = SOLO_GUIDE_LIBRARY;

const SHAPE_SEQUENCE: readonly CutShapeId[] = ['rect', 'arch', 'pill', 'ticket', 'arch', 'rect'];
const LEAK_CORNERS: readonly LeakCorner[] = ['tl', 'tr', 'br', 'bl'];

export function getPoseForCut(cutIndex: number, customIds?: ReadonlyArray<string>): CutPosePreset {
  return resolvePoseForCut(cutIndex, customIds);
}

export function getSoloGuideForCut(cutIndex: number, customIds?: ReadonlyArray<string>): CutPosePreset {
  return resolveSoloGuideForCut(cutIndex, customIds);
}

export function getFrameOverlaysForMode(splitMode: SplitMode): FrameOverlayPreset[] {
  return FRAME_OVERLAY_PRESETS.filter((preset) => preset.supportedModes.includes(splitMode));
}

export function sanitizeFrameOverlayForMode(overlay: FrameOverlayId, splitMode: SplitMode): FrameOverlayId {
  const found = FRAME_OVERLAY_PRESETS.find((preset) => preset.id === overlay);
  if (!found || !found.supportedModes.includes(splitMode)) {
    return 'none';
  }
  return overlay;
}

export function getCutShapeForIndex(cutIndex: number, frameOverlay: FrameOverlayId): CutShapeId {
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
