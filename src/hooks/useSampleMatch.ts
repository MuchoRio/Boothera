import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_SAMPLE_MATCH_CONFIG, SAMPLE_PANEL_ASPECT,
  getUserSlotCountForSampleMatch, selectSampleCaptureTargets,
} from '../config/sampleLibrary';
import {
  SAMPLE_POSE_PACKS, applyPosePackToPairIds, shuffleAllPairSampleIds,
} from '../config/samplePosePacks';
import { loadImageFileAsShot } from '../engine/captureFrame';
import { resolveEffectiveCaptureMode } from '../engine/captureLifecycle';
import { captureShotWithBurst } from '../engine/motionCapture';
import { createRunGuard } from '../engine/runGuard';
import { playCountdownTick, playShutterClick } from '../engine/shutterAudio';
import { createEmptySlots, resizeSlots, resolveUploadTargetIndices, triggerBlobDownload } from '../engine/slotOperations';
import { STUDIO_MEDIA_KEYS, STUDIO_STORAGE_KEYS, mediaGet, storageGet } from '../engine/studioStorage';
import { useDebouncedStorage } from './useDebouncedStorage';
import { useSampleAssets } from './useSampleAssets';
import { useStickerState } from './useStickerState';
import type {
  CapturedShot, EffectOptions, FaceArFilterId, FilterPreset, FrameOverlayId, FramePreset,
  MotionClipDuration, MotionPlaybackStyle, PaperBackgroundConfig, StripSticker, TimerSeconds,
} from '../types/booth';
import type {
  SampleAssetItem, SampleCaptureMode, SampleFrameStyle, SampleMatchConfig,
  SampleOutputLayout, SamplePairCount, SamplePanelRatioPreset, SamplePoseFit, SamplePosition,
} from '../types/sampleMatch';

interface SharedSampleSettings {
  filter: FilterPreset; effects: Pick<EffectOptions, 'grainLevel' | 'vignette' | 'ledDateStamp' | 'blur'>;
  frame: FramePreset; paperBackground?: PaperBackgroundConfig; caption: string; showDateStamp: boolean;
  mirror: boolean; cameraZoom: number; cameraBrightness: number; hasHardwareWide: boolean; faceArFilter?: FaceArFilterId;
  timerSeconds: TimerSeconds; soundEnabled: boolean; motionDuration: MotionClipDuration; motionStyle: MotionPlaybackStyle;
}

interface PersistedPoseMeta {
  config?: SampleMatchConfig;
  customSamples?: SampleAssetItem[];
  userShots?: Array<CapturedShot | null>;
  stickers?: StripSticker[];
}

interface PersistedPoseMedia {
  customSamples?: SampleAssetItem[];
  editedPoseUrls?: Record<string, string>;
  userShots?: Array<CapturedShot | null>;
}

const waitStep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export function useSampleMatch(videoRef: React.RefObject<HTMLVideoElement | null>, settings: SharedSampleSettings) {
  const [hydrated, setHydrated] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [config, setConfig] = useState<SampleMatchConfig>(DEFAULT_SAMPLE_MATCH_CONFIG);
  const stickerState = useStickerState();
  const [userShots, setUserShots] = useState<Array<CapturedShot | null>>(() => createEmptySlots(1));
  const [activePairIndex, setActivePairIndex] = useState<number>(0);
  const [selectedUserSlot, setSelectedUserSlot] = useState<number | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isRecordingMotion, setIsRecordingMotion] = useState(false);
  const [activeCountdown, setActiveCountdown] = useState<number | null>(null);
  const [activeCaptureSlot, setActiveCaptureSlot] = useState<number | null>(null);
  const [flashActive, setFlashActive] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportingMotionFormat, setExportingMotionFormat] = useState<'gif' | 'video' | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const runGuardRef = useRef(createRunGuard()); const mountedRef = useRef(true);
  const safePairIndex = Math.min(activePairIndex, config.pairCount - 1);
  const assets = useSampleAssets(config, safePairIndex, setConfig, setStatusNotice, mountedRef);
  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; runGuardRef.current.cancel(); }; }, []);

  useEffect(() => {
    let active = true;
    Promise.all([storageGet<PersistedPoseMeta>(STUDIO_STORAGE_KEYS.poseSession), mediaGet<PersistedPoseMedia>(STUDIO_MEDIA_KEYS.poseMedia)]).then(([savedMeta, savedMedia]) => {
      if (!active) return;
      if (savedMeta?.config) setConfig((prev) => ({ ...prev, ...savedMeta.config }));
      const restoredSamples = savedMedia?.customSamples ?? savedMeta?.customSamples;
      if (Array.isArray(restoredSamples)) assets.setCustomSamples(restoredSamples.slice(0, 24));
      if (savedMedia?.editedPoseUrls && typeof savedMedia.editedPoseUrls === 'object') assets.setEditedPoseUrls(savedMedia.editedPoseUrls);
      const targetCount = getUserSlotCountForSampleMatch(savedMeta?.config?.pairCount ?? 1);
      const restoredShots = savedMedia?.userShots ?? savedMeta?.userShots;
      if (Array.isArray(restoredShots)) setUserShots(resizeSlots(restoredShots, targetCount));
      if (Array.isArray(savedMeta?.stickers)) stickerState.hydrateStickers(savedMeta.stickers);
      setHydrated(true);
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistedPoseMeta = useMemo<PersistedPoseMeta>(() => ({ config, stickers: [...stickerState.stickers] }), [config, stickerState.stickers]);
  const persistedPoseMedia = useMemo<PersistedPoseMedia>(() => ({ customSamples: assets.customSamples, editedPoseUrls: assets.editedPoseUrls, userShots }), [assets.customSamples, assets.editedPoseUrls, userShots]);
  const handleStorageError = useCallback((err: { quotaExceeded?: boolean; message: string }) => { if (mountedRef.current) setStatusNotice(err.quotaExceeded ? 'Browser storage is full. Export your strip or clear old shots to keep saving.' : err.message); }, []);
  useDebouncedStorage(STUDIO_STORAGE_KEYS.poseSession, persistedPoseMeta, hydrated, 150);
  useDebouncedStorage(STUDIO_MEDIA_KEYS.poseMedia, persistedPoseMedia, hydrated, 250, { store: 'media', onError: handleStorageError });

  const userSlotCount = getUserSlotCountForSampleMatch(config.pairCount);
  const filledCount = useMemo(() => userShots.filter(Boolean).length, [userShots]);
  const nextEmptySlot = useMemo(() => Math.max(0, userShots.findIndex((s) => s === null)), [userShots]);
  const focusUserSlot = Math.min(Math.max(0, userSlotCount - 1), activeCaptureSlot ?? selectedUserSlot ?? nextEmptySlot);

  const setSampleId = useCallback((sampleId: string, pairIdx?: number) => {
    const targetPair = pairIdx ?? safePairIndex;
    setConfig((prev) => {
      const nextIds = [...prev.pairSampleIds]; nextIds[targetPair] = sampleId;
      return { ...prev, sampleId: targetPair === 0 ? sampleId : prev.sampleId, pairSampleIds: nextIds };
    });
  }, [safePairIndex]);

  const patchConfig = useCallback((patch: Partial<SampleMatchConfig>) => setConfig((p) => ({ ...p, ...patch })), []);
  const setSamplePosition = useCallback((samplePosition: SamplePosition) => patchConfig({ samplePosition }), [patchConfig]);
  const swapPosition = useCallback(() => setConfig((p) => ({ ...p, samplePosition: p.samplePosition === 'top' ? 'bottom' : 'top' })), []);
  const setOutputLayout = useCallback((outputLayout: SampleOutputLayout) => patchConfig({ outputLayout }), [patchConfig]);
  const toggleOutputLayout = useCallback(() => setConfig((p) => ({ ...p, outputLayout: p.outputLayout === 'side' ? 'stack' : 'side' })), []);
  const setFrameStyle = useCallback((frameStyle: SampleFrameStyle) => patchConfig({ frameStyle }), [patchConfig]);
  const setCaptureMode = useCallback((captureMode: SampleCaptureMode) => patchConfig({ captureMode }), [patchConfig]);
  const setFilterOnlyUser = useCallback((filterOnlyUser: boolean) => patchConfig({ filterOnlyUser }), [patchConfig]);
  const setCutStyle = useCallback((cutStyle: FrameOverlayId) => patchConfig({ cutStyle }), [patchConfig]);
  const setCutStyleOnlyUser = useCallback((cutStyleOnlyUser: boolean) => patchConfig({ cutStyleOnlyUser }), [patchConfig]);
  const setPanelRatio = useCallback((panelRatio: SamplePanelRatioPreset) => patchConfig({ panelRatio }), [patchConfig]);
  const setPoseFit = useCallback((poseFit: SamplePoseFit) => patchConfig({ poseFit }), [patchConfig]);

  const applySamplePosePack = useCallback((packId: string) => {
    const pack = SAMPLE_POSE_PACKS.find((p) => p.id === packId);
    if (!pack) return;
    setConfig((prev) => { const nextIds = applyPosePackToPairIds(pack, assets.allSamples, prev.pairSampleIds, prev.pairCount); return { ...prev, sampleId: nextIds[0] ?? prev.sampleId, pairSampleIds: nextIds }; });
    setStatusNotice(`Applied ${pack.label} pack`);
  }, [assets.allSamples]);

  const shuffleAllPairs = useCallback((pool: readonly SampleAssetItem[] = assets.allSamples) => {
    const source = pool.length > 0 ? pool : assets.allSamples;
    setConfig((prev) => { const nextIds = shuffleAllPairSampleIds(source, 3, prev.pairSampleIds); return { ...prev, sampleId: nextIds[0] ?? prev.sampleId, pairSampleIds: nextIds }; });
  }, [assets.allSamples]);

  const setPairCount = useCallback((pairCount: SamplePairCount) => {
    setConfig((prev) => ({ ...prev, pairCount }));
    setUserShots((prev) => resizeSlots(prev, getUserSlotCountForSampleMatch(pairCount)));
    setActivePairIndex((prev) => Math.min(prev, pairCount - 1));
    setSelectedUserSlot(null);
  }, []);

  const cancelCapture = useCallback(() => {
    runGuardRef.current.cancel();
    setIsCapturing(false); setIsRecordingMotion(false); setActiveCountdown(null); setActiveCaptureSlot(null);
  }, []);

  const runCountdownAndCapture = useCallback(async (slotIdx: number, runId: number): Promise<CapturedShot | null> => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      setStatusNotice('Camera feed is not ready. Allow camera or upload a photo.');
      return null;
    }
    setActiveCaptureSlot(slotIdx);
    try {
      const shot = await captureShotWithBurst({
        video, timerSeconds: settings.timerSeconds, motionDuration: settings.motionDuration,
        soundEnabled: settings.soundEnabled, mirror: settings.mirror,
        targetAspect: assets.pairAspects[slotIdx] ?? SAMPLE_PANEL_ASPECT,
        zoom: settings.cameraZoom, brightnessPct: settings.cameraBrightness, hasHardwareWide: settings.hasHardwareWide,
        faceArFilter: settings.faceArFilter,
        isAborted: () => !runGuardRef.current.isCurrent(runId) || !mountedRef.current,
        onCountdownTick: setActiveCountdown, onRecordingChange: setIsRecordingMotion, onTickSound: playCountdownTick,
        onShutterEffect: () => {
          if (settings.soundEnabled) playShutterClick();
          setFlashActive(true);
          window.setTimeout(() => { if (mountedRef.current) setFlashActive(false); }, 240);
        },
      });
      if (!shot || !runGuardRef.current.isCurrent(runId) || !mountedRef.current) return null;
      setUserShots((prev) => { const next = [...prev]; next[slotIdx] = shot; return next; });
      return shot;
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Failed to capture frame.');
      return null;
    }
  }, [assets.pairAspects, settings.cameraBrightness, settings.cameraZoom, settings.faceArFilter, settings.hasHardwareWide, settings.mirror, settings.motionDuration, settings.soundEnabled, settings.timerSeconds, videoRef]);

  const startCapture = useCallback(async () => {
    if (isCapturing) return;
    const runId = runGuardRef.current.begin();
    setStatusNotice(null); setIsCapturing(true);
    const effectiveMode = resolveEffectiveCaptureMode(config.captureMode, settings.timerSeconds);
    const { targets, resetBeforeCapture } = selectSampleCaptureTargets(userShots, selectedUserSlot, userSlotCount, effectiveMode);
    const workingSlots: Array<CapturedShot | null> = resetBeforeCapture ? createEmptySlots(userSlotCount) : [...userShots];
    if (selectedUserSlot !== null && selectedUserSlot >= 0 && selectedUserSlot < userSlotCount) setSelectedUserSlot(null);
    else if (resetBeforeCapture) setUserShots(createEmptySlots(userSlotCount));
    let completed = true;
    for (let i = 0; i < targets.length; i += 1) {
      const idx = targets[i]!;
      if (!runGuardRef.current.isCurrent(runId) || !mountedRef.current) { completed = false; break; }
      const shot = await runCountdownAndCapture(idx, runId);
      if (!shot) { completed = false; break; }
      workingSlots[idx] = shot;
      if (i < targets.length - 1) {
        await waitStep(settings.timerSeconds === 0 ? 600 : 450);
        if (!runGuardRef.current.isCurrent(runId) || !mountedRef.current) { completed = false; break; }
      }
    }
    if (mountedRef.current && runGuardRef.current.isCurrent(runId)) {
      setIsCapturing(false); setIsRecordingMotion(false); setActiveCountdown(null); setActiveCaptureSlot(null);
      const allFilled = workingSlots.every(Boolean);
      if (completed && allFilled) setIsCameraOpen(false);
      else if (completed && !allFilled) {
        const nextEmpty = workingSlots.findIndex((s) => s === null);
        const lastIdx = targets[targets.length - 1] ?? 0;
        setStatusNotice(`Captured Pair 0${lastIdx + 1} (${workingSlots.filter(Boolean).length}/${userSlotCount}) · Ready for Pair 0${nextEmpty + 1}`);
      }
    }
  }, [config.captureMode, isCapturing, runCountdownAndCapture, selectedUserSlot, settings.timerSeconds, userShots, userSlotCount]);

  const uploadUserPhotos = useCallback(async (files: FileList | File[], targetIdx?: number) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    const destinations = resolveUploadTargetIndices(userShots, list.length, targetIdx);
    if (destinations.length === 0) return;
    setStatusNotice(null);
    try {
      const decoded: Array<{ destIdx: number; shot: CapturedShot }> = [];
      for (let i = 0; i < destinations.length; i += 1) {
        const destIdx = destinations[i]!; const file = list[i];
        if (file) decoded.push({ destIdx, shot: await loadImageFileAsShot(file, assets.pairAspects[destIdx] ?? SAMPLE_PANEL_ASPECT) });
      }
      if (!mountedRef.current) return;
      setUserShots((prev) => {
        const next = [...prev]; for (const { destIdx, shot } of decoded) if (destIdx >= 0 && destIdx < next.length) next[destIdx] = shot; return next;
      });
    } catch (err) { if (mountedRef.current) setStatusNotice(err instanceof Error ? err.message : 'Could not import selected photo.'); }
  }, [assets.pairAspects, userShots]);

  const clearUserShots = useCallback(() => {
    cancelCapture(); setUserShots(createEmptySlots(userSlotCount)); stickerState.clearStickers(); setStatusNotice(null);
  }, [cancelCapture, stickerState, userSlotCount]);

  const retakeSlot = useCallback((slotIdx: number) => {
    cancelCapture();
    const safeIdx = Math.min(Math.max(0, slotIdx), userSlotCount - 1);
    setSelectedUserSlot(safeIdx); setIsCameraOpen(true);
    setStatusNotice(userSlotCount > 1 ? `Retaking Pair 0${safeIdx + 1} · Press Shoot or Space` : 'Ready to retake photo · Press Shoot or Space');
  }, [cancelCapture, userSlotCount]);

  const replaceUserShot = useCallback((slotIdx: number, dataUrl: string) => {
    setUserShots((prev) => {
      const existing = prev[slotIdx];
      if (!existing) return prev;
      const next = [...prev]; next[slotIdx] = { ...existing, dataUrl, originalUrl: existing.originalUrl ?? existing.dataUrl, motionFrames: undefined }; return next;
    });
    setStatusNotice(userSlotCount > 1 ? `Cropped Pair 0${slotIdx + 1}` : 'Cropped photo');
  }, [userSlotCount]);

  const retakeAll = useCallback(() => {
    cancelCapture(); setUserShots(createEmptySlots(userSlotCount)); setSelectedUserSlot(null); setIsCameraOpen(true); setStatusNotice(null);
  }, [cancelCapture, userSlotCount]);

  const baseRenderOpts = useMemo(() => ({
    config, pairSampleUrls: assets.pairSamples.map((s) => s?.url ?? null), pairAspects: assets.pairAspects, userShots,
    filter: settings.filter, frame: settings.frame, paperBackground: settings.paperBackground,
    grainLevel: settings.effects.grainLevel, vignette: settings.effects.vignette,
    ledDateStamp: settings.effects.ledDateStamp, blur: settings.effects.blur, caption: settings.caption, showDateStamp: settings.showDateStamp,
    stickers: stickerState.stickers,
  }), [assets.pairAspects, assets.pairSamples, config, settings.caption, settings.effects.blur, settings.effects.grainLevel, settings.effects.ledDateStamp, settings.effects.vignette, settings.filter, settings.frame, settings.paperBackground, settings.showDateStamp, stickerState.stickers, userShots]);

  const downloadPng = useCallback(async () => {
    if (filledCount === 0 || isExporting) return;
    setIsExporting(true); setStatusNotice(null);
    try {
      const { exportSampleMatchPng } = await import('../engine/sampleMatchExporter');
      const { blob, filename } = await exportSampleMatchPng(baseRenderOpts);
      const outcome = triggerBlobDownload(blob, filename);
      setStatusNotice(outcome === 'modal' ? 'Photo ready: tap Share or press & hold to save.' : `Saved ${filename}`);
    } catch (err) { setStatusNotice(err instanceof Error ? err.message : 'Failed to export Pose Match PNG.'); }
    finally { if (mountedRef.current) setIsExporting(false); }
  }, [baseRenderOpts, filledCount, isExporting]);

  const downloadMotion = useCallback(async (format: 'gif' | 'video') => {
    if (filledCount === 0 || exportingMotionFormat !== null) return;
    setExportingMotionFormat(format); setStatusNotice(`Encoding ${format.toUpperCase()}...`);
    try {
      const { exportSampleMatchMotion } = await import('../engine/sampleMatchExporter');
      const { blob, filename } = await exportSampleMatchMotion(baseRenderOpts, settings.motionStyle, format);
      const outcome = triggerBlobDownload(blob, filename);
      setStatusNotice(outcome === 'modal' ? 'Clip ready: tap Share or download below.' : `Saved ${filename}`);
    } catch (err) { setStatusNotice(err instanceof Error ? err.message : `Failed to export ${format.toUpperCase()}.`); }
    finally { if (mountedRef.current) setExportingMotionFormat(null); }
  }, [baseRenderOpts, exportingMotionFormat, filledCount, settings.motionStyle]);

  return {
    hydrated, enabled, setEnabled, config, allSamples: assets.allSamples, pairSamples: assets.pairSamples, pairAspects: assets.pairAspects,
    activePairIndex: safePairIndex, setActivePairIndex, userShots, userSlotCount, filledCount, focusUserSlot,
    isCameraOpen, setIsCameraOpen, isCapturing, isRecordingMotion, activeCountdown, flashActive, isExporting,
    exportingMotionFormat, isExportingMotion: exportingMotionFormat !== null,
    statusNotice, selectedUserSlot, setSelectedUserSlot, setSampleId, setSamplePosition, swapPosition, setOutputLayout,
    toggleOutputLayout, setFrameStyle, setPairCount, setCaptureMode, setFilterOnlyUser, setCutStyle, setCutStyleOnlyUser, setPanelRatio, setPoseFit,
    applySamplePosePack, shuffleAllPairs, uploadCustomSample: assets.uploadCustomSample, addEditedCustomSample: assets.addEditedCustomSample,
    savePoseCropOverride: assets.savePoseCropOverride, resetPoseCropOverride: assets.resetPoseCropOverride,
    removeCustomSample: assets.removeCustomSample, isSampleEdited: assets.isSampleEdited,
    startCapture, cancelCapture, uploadUserPhotos, replaceUserShot, clearUserShots, retakeSlot, retakeAll, downloadPng, downloadMotion, ...stickerState,
  };
}
