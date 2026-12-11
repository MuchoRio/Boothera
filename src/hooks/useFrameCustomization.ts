import { useCallback, useMemo, useState } from 'react';
import { assertImageUpload } from '../engine/captureFrame';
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
import {
  applyFilterOverrideForScope,
  applyOverlayOverrideForScope,
  pruneCutOverlayOverrides,
  pruneSlotFilterOverrides,
  type CutStyleTargetScope,
  type FilterTargetScope,
} from '../config/slotStyleOverrides';
import type {
  FilterId,
  FrameId,
  FrameOverlayId,
  FramePreset,
  PaperBackgroundConfig,
  PoseCustomization,
  SplitMode,
  StyleOverridesMap,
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
  slotFilterOverrides: Readonly<Record<number, FilterId>>;
  cutOverlayOverrides: Readonly<Record<number, FrameOverlayId>>;
  styleOverrides: StyleOverridesMap;
  applyFilterOverride: (
    scope: FilterTargetScope,
    nextFilterId: FilterId,
    defaultFilterId: FilterId,
    totalSlots: number,
    splitMode: SplitMode,
    onChangeDefault: (id: FilterId) => void,
  ) => void;
  clearSlotFilterOverrides: () => void;
  applyOverlayForScope: (scope: CutStyleTargetScope, nextOverlay: FrameOverlayId, splitMode: SplitMode) => void;
  clearCutOverlayOverrides: () => void;
  sanitizeForLayout: (
    nextMode: SplitMode,
    nextCutCount: number,
    nextTotalSlots: number,
    defaultFilterId: FilterId,
    splitModeChanged: boolean,
  ) => void;
  hydrateFrameState: (saved: {
    frameId?: FrameId;
    paperBackground?: PaperBackgroundConfig;
    frameOverlay?: FrameOverlayId;
    slotFilterOverrides?: Record<number, FilterId>;
    cutOverlayOverrides?: Record<number, FrameOverlayId>;
    bakePoseOverlay?: boolean;
    poseCustomization?: PoseCustomization;
  }) => void;
}

function readFileAsDataUrl(file: File, onLoad: (url: string) => void): void {
  try {
    assertImageUpload(file);
  } catch {
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => undefined;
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
  const [slotFilterOverrides, setSlotFilterOverrides] = useState<Record<number, FilterId>>({});
  const [cutOverlayOverrides, setCutOverlayOverrides] = useState<Record<number, FrameOverlayId>>({});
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

  const applyFilterOverride = useCallback(
    (
      scope: FilterTargetScope,
      nextFilterId: FilterId,
      defaultFilterId: FilterId,
      totalSlots: number,
      splitMode: SplitMode,
      onChangeDefault: (id: FilterId) => void,
    ) => {
      const result = applyFilterOverrideForScope(
        scope,
        nextFilterId,
        defaultFilterId,
        slotFilterOverrides,
        totalSlots,
        splitMode,
      );
      if (result.defaultFilterId !== defaultFilterId) {
        onChangeDefault(result.defaultFilterId);
      }
      setSlotFilterOverrides(result.overrides);
    },
    [slotFilterOverrides],
  );

  const clearSlotFilterOverrides = useCallback(() => setSlotFilterOverrides({}), []);

  const applyOverlayForScope = useCallback(
    (scope: CutStyleTargetScope, nextOverlay: FrameOverlayId, splitMode: SplitMode) => {
      const result = applyOverlayOverrideForScope(scope, nextOverlay, frameOverlay, cutOverlayOverrides, splitMode);
      if (result.defaultOverlay !== frameOverlay) {
        setFrameOverlay(result.defaultOverlay);
      }
      setCutOverlayOverrides(result.overrides);
    },
    [cutOverlayOverrides, frameOverlay],
  );

  const clearCutOverlayOverrides = useCallback(() => setCutOverlayOverrides({}), []);

  const sanitizeForLayout = useCallback(
    (nextMode: SplitMode, nextCutCount: number, nextTotalSlots: number, defaultFilterId: FilterId, splitModeChanged: boolean) => {
      const safeDefault = sanitizeFrameOverlayForMode(frameOverlay, nextMode);
      setFrameOverlay(safeDefault);
      setCutOverlayOverrides((prev) => pruneCutOverlayOverrides(prev, safeDefault, nextCutCount, nextMode));
      setSlotFilterOverrides((prev) => pruneSlotFilterOverrides(prev, defaultFilterId, nextTotalSlots, splitModeChanged));
    },
    [frameOverlay],
  );

  const styleOverrides = useMemo<StyleOverridesMap>(
    () => ({ slotFilters: slotFilterOverrides, cutOverlays: cutOverlayOverrides }),
    [cutOverlayOverrides, slotFilterOverrides],
  );

  const toggleBakePoseOverlay = useCallback(() => setBakePoseOverlay((prev) => !prev), []);

  const hydrateFrameState = useCallback(
    (saved: {
      frameId?: FrameId;
      paperBackground?: PaperBackgroundConfig;
      frameOverlay?: FrameOverlayId;
      slotFilterOverrides?: Record<number, FilterId>;
      cutOverlayOverrides?: Record<number, FrameOverlayId>;
      bakePoseOverlay?: boolean;
      poseCustomization?: PoseCustomization;
    }) => {
      if (saved.frameId) setFrameId(saved.frameId);
      if (saved.paperBackground) setPaperBackground({ ...DEFAULT_PAPER_BACKGROUND, ...saved.paperBackground });
      if (saved.frameOverlay) setFrameOverlay(saved.frameOverlay);
      if (saved.slotFilterOverrides) setSlotFilterOverrides(saved.slotFilterOverrides);
      if (saved.cutOverlayOverrides) setCutOverlayOverrides(saved.cutOverlayOverrides);
      if (typeof saved.bakePoseOverlay === 'boolean') setBakePoseOverlay(saved.bakePoseOverlay);
      if (saved.poseCustomization) setPoseCustomization(saved.poseCustomization);
    },
    [],
  );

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
    slotFilterOverrides,
    cutOverlayOverrides,
    styleOverrides,
    applyFilterOverride,
    clearSlotFilterOverrides,
    applyOverlayForScope,
    clearCutOverlayOverrides,
    sanitizeForLayout,
    hydrateFrameState,
  };
}
