import { useCallback, useMemo, useState } from 'react';
import { sanitizeFrameOverlayForMode } from '../config/frameOverlays';
import { DEFAULT_PAPER_BACKGROUND, resolveEffectiveFrame } from '../config/paperPatterns';
import {
  COUPLE_POSE_LIBRARY,
  DEFAULT_COUPLE_POSE_SEQUENCE,
  DEFAULT_SOLO_GUIDE_SEQUENCE,
  SOLO_GUIDE_LIBRARY,
  shufflePoseIds,
} from '../config/poseLibrary';
import { getFramePreset } from '../config/presets';
import type {
  FrameId,
  FrameOverlayId,
  FramePreset,
  PaperBackgroundConfig,
  PoseCustomization,
  SplitMode,
} from '../types/booth';

export interface FrameCustomizationState {
  frameId: FrameId;
  selectPresetFrame: (id: FrameId) => void;
  paperBackground: PaperBackgroundConfig;
  setPaperBackground: React.Dispatch<React.SetStateAction<PaperBackgroundConfig>>;
  resolvedFrame: FramePreset;
  frameOverlay: FrameOverlayId;
  setFrameOverlay: React.Dispatch<React.SetStateAction<FrameOverlayId>>;
  bakePoseOverlay: boolean;
  toggleBakePoseOverlay: () => void;
  poseCustomization: PoseCustomization;
  setCutPose: (splitMode: SplitMode, cutIndex: number, poseId: string) => void;
  applyPosePack: (splitMode: SplitMode, packIds: readonly string[]) => void;
  shufflePoses: (splitMode: SplitMode) => void;
  cycleCutPose: (splitMode: SplitMode, cutIndex: number, delta: 1 | -1) => void;
  toggleIdeaCard: () => void;
  uploadPaperImage: (file: File) => void;
  clearPaperImage: () => void;
  uploadPoseRefImage: (file: File) => void;
  clearPoseRefImage: () => void;
  sanitizeOverlayForMode: (nextMode: SplitMode) => void;
}

function readFileAsDataUrl(file: File, onLoad: (url: string) => void): void {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string' && reader.result.startsWith('data:')) {
      onLoad(reader.result);
    }
  };
  reader.readAsDataURL(file);
}

export function useFrameCustomization(): FrameCustomizationState {
  const [frameId, setFrameId] = useState<FrameId>('white');
  const [paperBackground, setPaperBackground] = useState<PaperBackgroundConfig>(DEFAULT_PAPER_BACKGROUND);
  const [frameOverlay, setFrameOverlay] = useState<FrameOverlayId>('none');
  const [bakePoseOverlay, setBakePoseOverlay] = useState<boolean>(false);
  const [poseCustomization, setPoseCustomization] = useState<PoseCustomization>({
    couplePoses: [...DEFAULT_COUPLE_POSE_SEQUENCE],
    soloGuides: [...DEFAULT_SOLO_GUIDE_SEQUENCE],
    showIdeaCard: true,
    customRefImageUrl: null,
  });

  const resolvedFrame = useMemo(
    () => resolveEffectiveFrame(getFramePreset(frameId), paperBackground),
    [frameId, paperBackground],
  );

  const selectPresetFrame = useCallback((id: FrameId) => {
    setFrameId(id);
    setPaperBackground((prev) => ({ ...prev, mode: 'preset', framed1Cut: undefined }));
  }, []);

  const uploadPaperImage = useCallback((file: File) => {
    readFileAsDataUrl(file, (url) => {
      setPaperBackground((prev) => ({ ...prev, mode: 'image', imageDataUrl: url, framed1Cut: undefined }));
    });
  }, []);

  const clearPaperImage = useCallback(() => {
    setPaperBackground((prev) => ({ ...prev, mode: 'preset', imageDataUrl: null, framed1Cut: undefined }));
  }, []);

  const setCutPose = useCallback((splitMode: SplitMode, cutIndex: number, poseId: string) => {
    setPoseCustomization((prev) => {
      const key = splitMode === 'half' ? 'couplePoses' : 'soloGuides';
      const next = [...prev[key]];
      next[cutIndex] = poseId;
      return { ...prev, [key]: next };
    });
  }, []);

  const applyPosePack = useCallback((splitMode: SplitMode, packIds: readonly string[]) => {
    setPoseCustomization((prev) => ({
      ...prev,
      [splitMode === 'half' ? 'couplePoses' : 'soloGuides']: [...packIds],
    }));
  }, []);

  const shufflePoses = useCallback((splitMode: SplitMode) => {
    const pool = splitMode === 'half' ? COUPLE_POSE_LIBRARY : SOLO_GUIDE_LIBRARY;
    setPoseCustomization((prev) => ({
      ...prev,
      [splitMode === 'half' ? 'couplePoses' : 'soloGuides']: shufflePoseIds(pool, 6),
    }));
  }, []);

  const cycleCutPose = useCallback((splitMode: SplitMode, cutIndex: number, delta: 1 | -1) => {
    const pool = splitMode === 'half' ? COUPLE_POSE_LIBRARY : SOLO_GUIDE_LIBRARY;
    setPoseCustomization((prev) => {
      const key = splitMode === 'half' ? 'couplePoses' : 'soloGuides';
      const next = [...prev[key]];
      const curId = next[cutIndex] ?? pool[0]!.id;
      const curPos = Math.max(0, pool.findIndex((p) => p.id === curId));
      next[cutIndex] = pool[(curPos + delta + pool.length) % pool.length]!.id;
      return { ...prev, [key]: next };
    });
  }, []);

  const toggleIdeaCard = useCallback(() => {
    setPoseCustomization((prev) => ({ ...prev, showIdeaCard: !prev.showIdeaCard }));
  }, []);

  const uploadPoseRefImage = useCallback((file: File) => {
    readFileAsDataUrl(file, (url) => {
      setPoseCustomization((prev) => ({ ...prev, customRefImageUrl: url, showIdeaCard: true }));
    });
  }, []);

  const clearPoseRefImage = useCallback(() => {
    setPoseCustomization((prev) => ({ ...prev, customRefImageUrl: null }));
  }, []);

  const sanitizeOverlayForMode = useCallback((nextMode: SplitMode) => {
    setFrameOverlay((prev) => sanitizeFrameOverlayForMode(prev, nextMode));
  }, []);

  const toggleBakePoseOverlay = useCallback(() => setBakePoseOverlay((prev) => !prev), []);

  return {
    frameId,
    selectPresetFrame,
    paperBackground,
    setPaperBackground,
    resolvedFrame,
    frameOverlay,
    setFrameOverlay,
    bakePoseOverlay,
    toggleBakePoseOverlay,
    poseCustomization,
    setCutPose,
    applyPosePack,
    shufflePoses,
    cycleCutPose,
    toggleIdeaCard,
    uploadPaperImage,
    clearPaperImage,
    uploadPoseRefImage,
    clearPoseRefImage,
    sanitizeOverlayForMode,
  };
}
