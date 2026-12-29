import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_BLUR_EFFECT, sanitizeBlurEffect } from '../config/blurEffect';
import { CAMERA_BRIGHTNESS_DEFAULT, clampCameraBrightness, clampCameraZoom } from '../config/cameraOptics';
import { DEFAULT_CAPTION, getFilterPreset, getLayoutPreset } from '../config/presets';
import { loadImageFileAsShot } from '../engine/captureFrame';
import { resolveClassicSlotAspects, resolveEffectiveCaptureMode, shouldAutoCloseAfterClassicCapture } from '../engine/captureLifecycle';
import { exportStripMotion, exportStripPng } from '../engine/canvasRenderer';
import { captureShotWithBurst } from '../engine/motionCapture';
import { createRunGuard } from '../engine/runGuard';
import { getTotalSlotCount } from '../engine/layoutMath';
import { DEFAULT_MOOD_LIGHT } from '../engine/moodLightRenderer';
import { DEFAULT_PRINT_WINDOW } from '../engine/printWindowRenderer';
import { playCountdownTick, playShutterClick } from '../engine/shutterAudio';
import {
  getCandidateIndicesForSide, mergeUploadedShots, resolveCaptureTargets, resolveClassicUploadIndices, triggerBlobDownload,
} from '../engine/slotOperations';
import type {
  CaptureMode, CaptureSide, CapturedShot, EffectOptions, FaceArFilterId, FilterId, GalleryFrameSelection,
  LayoutId, MotionClipDuration, MotionPlaybackStyle, SplitMode, TimerSeconds,
} from '../types/booth';
import { useClassicPersistence, type PersistedClassicSession } from './useClassicPersistence';
import { useFrameCustomization } from './useFrameCustomization';
import { useShotSlots } from './useShotSlots';
import { useStickerState } from './useStickerState';

const waitStep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export function useBoothSession(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  initialSplitMode: SplitMode = 'half',
  hasHardwareWide = false,
  faceArFilter: FaceArFilterId = 'none',
) {
  const [layoutId, setLayoutIdState] = useState<LayoutId>('4cut');
  const [splitMode, setSplitModeState] = useState<SplitMode>(initialSplitMode);
  const [captureSide, setCaptureSide] = useState<CaptureSide>('left');
  const [showSplitLine, setShowSplitLine] = useState<boolean>(true);
  const [ghostOverlay, setGhostOverlay] = useState<boolean>(false);
  const [ghostOpacity, setGhostOpacityState] = useState<number>(0.35);
  const [ghostFlip, setGhostFlip] = useState<boolean>(true);

  const [filterId, setFilterId] = useState<FilterId>('seongsu');
  const frameConfig = useFrameCustomization();
  const [effects, setEffects] = useState<EffectOptions>({
    vignette: false, grainLevel: 'off', ledDateStamp: false, blur: DEFAULT_BLUR_EFFECT, printWindow: DEFAULT_PRINT_WINDOW, moodLight: DEFAULT_MOOD_LIGHT,
  });

  const [timerSeconds, setTimerSeconds] = useState<TimerSeconds>(3);
  const [captureMode, setCaptureMode] = useState<CaptureMode>('auto');
  const [motionDuration, setMotionDuration] = useState<MotionClipDuration>(1.5);
  const [motionStyle, setMotionStyle] = useState<MotionPlaybackStyle>('boomerang');
  const [mirror, setMirror] = useState<boolean>(true);
  const [cameraZoom, setCameraZoomState] = useState<number>(1);
  const [cameraBrightness, setCameraBrightnessState] = useState<number>(CAMERA_BRIGHTNESS_DEFAULT);
  const [showCompositionGrid, setShowCompositionGrid] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showDateStamp, setShowDateStamp] = useState<boolean>(true);
  const [caption, setCaption] = useState<string>(DEFAULT_CAPTION);

  const layout = useMemo(() => getLayoutPreset(layoutId), [layoutId]);
  const filter = useMemo(() => getFilterPreset(filterId), [filterId]);
  const cutPoseIds = splitMode === 'half' ? frameConfig.poseCustomization.couplePoses : frameConfig.poseCustomization.soloGuides;
  const totalSlots = useMemo(() => getTotalSlotCount(layout, splitMode), [layout, splitMode]);
  const slotAspects = useMemo(
    () => resolveClassicSlotAspects(layout, effects.printWindow, splitMode, frameConfig.paperBackground, frameConfig.frameId),
    [effects.printWindow, frameConfig.frameId, frameConfig.paperBackground, layout, splitMode],
  );

  const slotState = useShotSlots(8, totalSlots);
  const stickerState = useStickerState();

  const [activeCountdown, setActiveCountdown] = useState<number | null>(null);
  const [activeSlotIndex, setActiveSlotIndex] = useState<number | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [isRecordingMotion, setIsRecordingMotion] = useState<boolean>(false);
  const [flashActive, setFlashActive] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportingMotionFormat, setExportingMotionFormat] = useState<'gif' | 'video' | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const runGuardRef = useRef(createRunGuard());
  const mountedRef = useRef<boolean>(true);
  const layoutIdRef = useRef<LayoutId>(layoutId);
  const splitModeRef = useRef<SplitMode>(splitMode);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; runGuardRef.current.cancel(); };
  }, []);

  const persistedPayload = useMemo<PersistedClassicSession>(() => ({
    layoutId, splitMode, shots: [...slotState.shots], filterId, frameId: frameConfig.frameId,
    paperBackground: frameConfig.paperBackground, frameOverlay: frameConfig.frameOverlay,
    slotFilterOverrides: { ...frameConfig.slotFilterOverrides }, cutOverlayOverrides: { ...frameConfig.cutOverlayOverrides },
    bakePoseOverlay: frameConfig.bakePoseOverlay, poseCustomization: frameConfig.poseCustomization,
    effects, caption, showDateStamp, stickers: [...stickerState.stickers], timerSeconds, motionDuration, motionStyle,
  }), [
    caption, effects, filterId, frameConfig.bakePoseOverlay, frameConfig.cutOverlayOverrides,
    frameConfig.frameId, frameConfig.frameOverlay, frameConfig.paperBackground, frameConfig.poseCustomization,
    frameConfig.slotFilterOverrides, layoutId, motionDuration, motionStyle, showDateStamp,
    slotState.shots, splitMode, stickerState.stickers, timerSeconds,
  ]);
  const handleStorageError = useCallback((err: { quotaExceeded?: boolean; message: string }) => {
    if (!mountedRef.current) return;
    setStatusNotice(err.quotaExceeded ? 'Browser storage is full. Export your strip or clear old shots to keep saving.' : err.message);
  }, []);
  const persistence = useClassicPersistence(persistedPayload, useCallback((saved, restoredCount) => {
    if (saved.layoutId) { layoutIdRef.current = saved.layoutId; setLayoutIdState(saved.layoutId); }
    if (saved.filterId) setFilterId(saved.filterId);
    frameConfig.hydrateFrameState(saved);
    if (saved.effects) setEffects({ ...saved.effects, blur: sanitizeBlurEffect(saved.effects.blur) });
    if (typeof saved.caption === 'string') setCaption(saved.caption);
    if (typeof saved.showDateStamp === 'boolean') setShowDateStamp(saved.showDateStamp);
    if (saved.timerSeconds !== undefined) setTimerSeconds(saved.timerSeconds);
    if (saved.motionDuration !== undefined) setMotionDuration(saved.motionDuration);
    if (saved.motionStyle) setMotionStyle(saved.motionStyle);
    if (Array.isArray(saved.stickers)) stickerState.hydrateStickers(saved.stickers);
    if (Array.isArray(saved.shots)) slotState.hydrateShots(saved.shots, restoredCount);
  }, [frameConfig, slotState, stickerState]), handleStorageError);
  const hydrated = persistence.hydrated;

  const filledCount = useMemo(() => slotState.shots.filter(Boolean).length, [slotState.shots]);
  const effectiveCaptureMode = resolveEffectiveCaptureMode(captureMode, timerSeconds);
  const targetPlan = useMemo(() => resolveCaptureTargets(slotState.shots, splitMode, captureSide, effectiveCaptureMode), [captureSide, effectiveCaptureMode, slotState.shots, splitMode]);
  const nextTargetIndex = targetPlan.targets[0] ?? 0;

  const setGhostOpacity = useCallback((val: number) => {
    setGhostOpacityState(Math.min(0.65, Math.max(0.15, Number.isFinite(val) ? val : 0.35)));
  }, []);
  const setCameraZoom = useCallback((val: number) => setCameraZoomState(clampCameraZoom(val)), []);
  const setCameraBrightness = useCallback((val: number) => setCameraBrightnessState(clampCameraBrightness(val)), []);

  const applyModeState = useCallback((nextLayoutId: LayoutId, nextSplitMode: SplitMode) => {
    runGuardRef.current.cancel();
    const prevSplit = splitModeRef.current;
    const modeChanged = prevSplit !== nextSplitMode;
    layoutIdRef.current = nextLayoutId;
    splitModeRef.current = nextSplitMode;
    const nextPreset = getLayoutPreset(nextLayoutId);
    const nextTotalSlots = getTotalSlotCount(nextPreset, nextSplitMode);
    setLayoutIdState(nextLayoutId);
    setSplitModeState(nextSplitMode);
    frameConfig.sanitizeForLayout(nextSplitMode, nextPreset.slotCount, nextTotalSlots, filterId, modeChanged);
    if (modeChanged) {
      persistence.setShotsForSplit(prevSplit, [...slotState.shots]);
      slotState.hydrateShots(persistence.getShotsForSplit(nextSplitMode) ?? [], nextTotalSlots);
    } else {
      slotState.resizeForMode(nextTotalSlots);
    }
    setStatusNotice(null);
  }, [filterId, frameConfig, persistence, slotState]);

  const setLayoutId = useCallback((nextId: LayoutId) => applyModeState(nextId, splitModeRef.current), [applyModeState]);
  const setSplitMode = useCallback((nextMode: SplitMode) => applyModeState(layoutIdRef.current, nextMode), [applyModeState]);

  const applyGallerySelection = useCallback((selection: GalleryFrameSelection) => {
    applyModeState(selection.layoutId, selection.targetSplitMode ?? 'full');
    frameConfig.setFrameOverlay('none');
    frameConfig.setPaperBackground((prev) => ({
      ...prev, mode: 'custom-color', customColor: selection.bgColor,
      frameTemplateId: selection.frameTemplateId, customFrameOverlayUrl: selection.customFrameOverlayUrl,
      stripFrameStyle: 'framed', framed1Cut: true,
    }));
    setCaption(selection.caption);
    setStatusNotice(`Applied frame: ${selection.label}`);
  }, [applyModeState, frameConfig]);

  const cancelCapture = useCallback(() => {
    runGuardRef.current.cancel();
    setIsCapturing(false); setIsRecordingMotion(false); setActiveCountdown(null); setActiveSlotIndex(null);
  }, []);

  const runCountdownAndCapture = useCallback(async (slotIndex: number, runId: number): Promise<CapturedShot | null> => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      setStatusNotice('Camera feed is not ready. Enable camera or upload photos.');
      return null;
    }
    setActiveSlotIndex(slotIndex);
    try {
      const shot = await captureShotWithBurst({
        video, timerSeconds, motionDuration, soundEnabled, mirror, targetAspect: slotAspects.getAspectForSlot(slotIndex),
        zoom: cameraZoom, brightnessPct: cameraBrightness, hasHardwareWide, faceArFilter,
        isAborted: () => !runGuardRef.current.isCurrent(runId) || !mountedRef.current,
        onCountdownTick: setActiveCountdown, onRecordingChange: setIsRecordingMotion, onTickSound: playCountdownTick,
        onShutterEffect: () => {
          if (soundEnabled) playShutterClick();
          setFlashActive(true);
          window.setTimeout(() => { if (mountedRef.current) setFlashActive(false); }, 240);
        },
      });
      if (!shot || !runGuardRef.current.isCurrent(runId) || !mountedRef.current) return null;
      slotState.updateShotsWithHistory((prev) => { const next = [...prev]; next[slotIndex] = shot; return next; });
      return shot;
    } catch (err) { setStatusNotice(err instanceof Error ? err.message : 'Failed to capture frame.'); return null; }
  }, [cameraBrightness, cameraZoom, faceArFilter, hasHardwareWide, mirror, motionDuration, slotAspects, slotState, soundEnabled, timerSeconds, videoRef]);

  const startAutoSession = useCallback(async (): Promise<boolean> => {
    if (isCapturing) return false;
    const runId = runGuardRef.current.begin();
    setStatusNotice(null); setIsCapturing(true);
    const { targets, replaceAllSelected } = resolveCaptureTargets(slotState.shots, splitMode, captureSide, effectiveCaptureMode);
    const workingSlots = [...slotState.shots];
    if (replaceAllSelected) {
      const clearSet = new Set(getCandidateIndicesForSide(totalSlots, splitMode, captureSide));
      for (const idx of clearSet) workingSlots[idx] = null;
      slotState.updateShotsWithHistory((prev) => prev.map((s, idx) => (clearSet.has(idx) ? null : s)));
    }
    let completed = true;
    for (let i = 0; i < targets.length; i += 1) {
      const idx = targets[i]!;
      if (!runGuardRef.current.isCurrent(runId) || !mountedRef.current) { completed = false; break; }
      const shot = await runCountdownAndCapture(idx, runId);
      if (!shot) { completed = false; break; }
      workingSlots[idx] = shot;
      if (i < targets.length - 1) await waitStep(360);
    }
    if (mountedRef.current && runGuardRef.current.isCurrent(runId)) { setIsCapturing(false); setIsRecordingMotion(false); setActiveCountdown(null); setActiveSlotIndex(null); }
    const nextFilled = workingSlots.filter(Boolean).length;
    if (completed && nextFilled < totalSlots && effectiveCaptureMode === 'single') setStatusNotice(`Captured ${nextFilled}/${totalSlots} · Tap shutter for next frame`);
    return shouldAutoCloseAfterClassicCapture({ completed, wasSingleRetake: false, nextFilledCount: nextFilled, totalSlots });
  }, [captureSide, effectiveCaptureMode, isCapturing, runCountdownAndCapture, slotState, splitMode, totalSlots]);

  const retakeSlot = useCallback(async (slotIndex: number): Promise<boolean> => {
    if (isCapturing || slotIndex < 0 || slotIndex >= totalSlots) return false;
    const runId = runGuardRef.current.begin();
    setStatusNotice(null); setIsCapturing(true);
    const shot = await runCountdownAndCapture(slotIndex, runId);
    if (mountedRef.current && runGuardRef.current.isCurrent(runId)) { setIsCapturing(false); setIsRecordingMotion(false); setActiveCountdown(null); setActiveSlotIndex(null); }
    return shouldAutoCloseAfterClassicCapture({ completed: Boolean(shot), wasSingleRetake: true, nextFilledCount: filledCount, totalSlots });
  }, [filledCount, isCapturing, runCountdownAndCapture, totalSlots]);

  const uploadFiles = useCallback(async (files: FileList | File[], targetSlotIndex?: number) => {
    const list = Array.from(files).slice(0, totalSlots);
    if (list.length === 0) return;
    setStatusNotice(null);
    try {
      const targetIndices = resolveClassicUploadIndices(slotState.shots, list.length, splitMode, captureSide, targetSlotIndex);
      const decoded: CapturedShot[] = [];
      for (let i = 0; i < list.length; i += 1) decoded.push(await loadImageFileAsShot(list[i]!, slotAspects.getAspectForSlot(targetIndices[i] ?? 0)));
      slotState.updateShotsWithHistory((prev) => mergeUploadedShots(prev, decoded, splitMode, captureSide, targetSlotIndex));
    } catch (err) { setStatusNotice(err instanceof Error ? err.message : 'Could not import selected photo.'); }
  }, [captureSide, slotAspects, slotState, splitMode, totalSlots]);

  const replaceSlotShot = useCallback((slotIndex: number, dataUrl: string) => {
    slotState.updateShotsWithHistory((prev) => prev.map((s, idx) => (idx === slotIndex && s ? { ...s, dataUrl, originalUrl: s.originalUrl ?? s.dataUrl, motionFrames: undefined } : s)));
  }, [slotState]);

  const resetSession = useCallback(() => { cancelCapture(); slotState.resetSlots(); setStatusNotice(null); }, [cancelCapture, slotState]);

  const stripRenderOpts = useMemo(() => ({
    layout, splitMode, filter, slotFilterOverrides: frameConfig.slotFilterOverrides, frame: frameConfig.resolvedFrame,
    paperBackground: frameConfig.paperBackground, frameOverlay: frameConfig.frameOverlay, cutOverlayOverrides: frameConfig.cutOverlayOverrides,
    cutPoseIds, bakePoseOverlay: frameConfig.bakePoseOverlay, effects, stickers: stickerState.stickers, caption, showDateStamp,
  }), [
    caption, cutPoseIds, effects, filter, frameConfig.bakePoseOverlay, frameConfig.cutOverlayOverrides,
    frameConfig.frameOverlay, frameConfig.paperBackground, frameConfig.resolvedFrame, frameConfig.slotFilterOverrides,
    layout, showDateStamp, splitMode, stickerState.stickers,
  ]);

  const downloadStrip = useCallback(async () => {
    if (filledCount === 0 || isExporting) return;
    setIsExporting(true); setStatusNotice(null);
    try {
      const { blob, filename } = await exportStripPng(slotState.shots, stripRenderOpts);
      const outcome = triggerBlobDownload(blob, filename);
      setStatusNotice(outcome === 'modal' ? 'Photo ready: tap Share or press & hold to save.' : `Saved ${filename}`);
    } catch (err) { setStatusNotice(err instanceof Error ? err.message : 'Failed to export PNG strip.'); }
    finally { if (mountedRef.current) setIsExporting(false); }
  }, [filledCount, isExporting, slotState.shots, stripRenderOpts]);

  const downloadMotion = useCallback(async (format: 'gif' | 'video') => {
    if (filledCount === 0 || exportingMotionFormat !== null) return;
    setExportingMotionFormat(format); setStatusNotice(`Encoding ${format.toUpperCase()}...`);
    try {
      const { blob, filename } = await exportStripMotion(slotState.shots, stripRenderOpts, motionStyle, format);
      const outcome = triggerBlobDownload(blob, filename);
      setStatusNotice(outcome === 'modal' ? 'Clip ready: tap Share or download below.' : `Saved ${filename}`);
    } catch (err) { setStatusNotice(err instanceof Error ? err.message : `Failed to export ${format.toUpperCase()}.`); }
    finally { if (mountedRef.current) setExportingMotionFormat(null); }
  }, [exportingMotionFormat, filledCount, motionStyle, slotState.shots, stripRenderOpts]);

  return {
    hydrated, layoutId, setLayoutId, layout, splitMode, setSplitMode, captureSide, setCaptureSide,
    showSplitLine, setShowSplitLine, ghostOverlay, setGhostOverlay, ghostOpacity, setGhostOpacity, ghostFlip, setGhostFlip,
    filterId, setFilterId, filter, frameConfig, cutPoseIds, effects, setEffects, timerSeconds, setTimerSeconds, captureMode, setCaptureMode,
    motionDuration, setMotionDuration, motionStyle, setMotionStyle, mirror, setMirror,
    cameraZoom, setCameraZoom, cameraBrightness, setCameraBrightness, showCompositionGrid, setShowCompositionGrid,
    soundEnabled, setSoundEnabled, showDateStamp, setShowDateStamp, caption, setCaption,
    totalSlots, filledCount, nextTargetIndex, targetPlan, shots: slotState.shots, canUndo: slotState.canUndo,
    swapCut: slotState.swapCut, clearSlot: slotState.clearSlot, replaceSlotShot, undoLastChange: slotState.undoLastChange,
    ...stickerState, activeCountdown, activeSlotIndex, isCapturing, isRecordingMotion, flashActive,
    isExporting, exportingMotionFormat, isExportingMotion: exportingMotionFormat !== null, statusNotice,
    startAutoSession, cancelCapture, retakeSlot, uploadFiles, resetSession, downloadStrip, downloadMotion, applyGallerySelection,
  };
}
