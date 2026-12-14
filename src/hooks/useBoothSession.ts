import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CAMERA_BRIGHTNESS_DEFAULT, clampCameraBrightness, clampCameraZoom } from '../config/cameraOptics';
import { DEFAULT_CAPTION, getFilterPreset, getLayoutPreset } from '../config/presets';
import { loadImageFileAsShot } from '../engine/captureFrame';
import { exportStripMotion, exportStripPng } from '../engine/canvasRenderer';
import { captureShotWithBurst } from '../engine/motionCapture';
import { createRunGuard } from '../engine/runGuard';
import { getSlotAspect, getTotalSlotCount } from '../engine/layoutMath';
import { DEFAULT_MOOD_LIGHT } from '../engine/moodLightRenderer';
import { DEFAULT_PRINT_WINDOW } from '../engine/printWindowRenderer';
import { playCountdownTick, playShutterClick } from '../engine/shutterAudio';
import { mergeUploadedShots, resolveCaptureTargets, triggerBlobDownload } from '../engine/slotOperations';
import type {
  CaptureSide, CapturedShot, EffectOptions, FilterId, GalleryFrameSelection, LayoutId,
  MotionClipDuration, MotionPlaybackStyle, SplitMode, TimerSeconds,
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
    vignette: false, grainLevel: 'off', ledDateStamp: false, printWindow: DEFAULT_PRINT_WINDOW, moodLight: DEFAULT_MOOD_LIGHT,
  });

  const [timerSeconds, setTimerSeconds] = useState<TimerSeconds>(3);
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
  const slotAspect = useMemo(() => getSlotAspect(layout, splitMode), [layout, splitMode]);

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
  const hydrated = useClassicPersistence(persistedPayload, useCallback((saved, restoredCount) => {
    if (saved.layoutId) { layoutIdRef.current = saved.layoutId; setLayoutIdState(saved.layoutId); }
    if (saved.splitMode) { splitModeRef.current = saved.splitMode; setSplitModeState(saved.splitMode); }
    if (saved.filterId) setFilterId(saved.filterId);
    frameConfig.hydrateFrameState(saved);
    if (saved.effects) setEffects(saved.effects);
    if (typeof saved.caption === 'string') setCaption(saved.caption);
    if (typeof saved.showDateStamp === 'boolean') setShowDateStamp(saved.showDateStamp);
    if (saved.timerSeconds !== undefined) setTimerSeconds(saved.timerSeconds);
    if (saved.motionDuration !== undefined) setMotionDuration(saved.motionDuration);
    if (saved.motionStyle) setMotionStyle(saved.motionStyle);
    if (Array.isArray(saved.stickers)) stickerState.hydrateStickers(saved.stickers);
    if (Array.isArray(saved.shots)) slotState.hydrateShots(saved.shots, restoredCount);
  }, [frameConfig, slotState, stickerState]), handleStorageError);

  const filledCount = useMemo(() => slotState.shots.filter(Boolean).length, [slotState.shots]);
  const targetPlan = useMemo(() => resolveCaptureTargets(slotState.shots, splitMode, captureSide), [slotState.shots, splitMode, captureSide]);
  const nextTargetIndex = targetPlan.targets[0] ?? 0;

  const setGhostOpacity = useCallback((val: number) => {
    setGhostOpacityState(Math.min(0.65, Math.max(0.15, Number.isFinite(val) ? val : 0.35)));
  }, []);
  const setCameraZoom = useCallback((val: number) => setCameraZoomState(clampCameraZoom(val)), []);
  const setCameraBrightness = useCallback((val: number) => setCameraBrightnessState(clampCameraBrightness(val)), []);

  const applyModeState = useCallback((nextLayoutId: LayoutId, nextSplitMode: SplitMode) => {
    runGuardRef.current.cancel();
    const modeChanged = splitModeRef.current !== nextSplitMode;
    layoutIdRef.current = nextLayoutId;
    splitModeRef.current = nextSplitMode;
    const nextPreset = getLayoutPreset(nextLayoutId);
    const nextTotalSlots = getTotalSlotCount(nextPreset, nextSplitMode);
    setLayoutIdState(nextLayoutId);
    setSplitModeState(nextSplitMode);
    frameConfig.sanitizeForLayout(nextSplitMode, nextPreset.slotCount, nextTotalSlots, filterId, modeChanged);
    slotState.resizeForMode(nextTotalSlots);
    setStatusNotice(null);
  }, [filterId, frameConfig, slotState]);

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

  const runCountdownAndCapture = useCallback(async (slotIndex: number, runId: number): Promise<boolean> => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      setStatusNotice('Camera feed is not ready. Enable camera or upload photos.');
      return false;
    }
    setActiveSlotIndex(slotIndex);
    try {
      const shot = await captureShotWithBurst({
        video, timerSeconds, motionDuration, soundEnabled, mirror, targetAspect: slotAspect,
        zoom: cameraZoom, brightnessPct: cameraBrightness, hasHardwareWide,
        isAborted: () => !runGuardRef.current.isCurrent(runId) || !mountedRef.current,
        onCountdownTick: setActiveCountdown, onRecordingChange: setIsRecordingMotion, onTickSound: playCountdownTick,
        onShutterEffect: () => {
          if (soundEnabled) playShutterClick();
          setFlashActive(true);
          window.setTimeout(() => { if (mountedRef.current) setFlashActive(false); }, 240);
        },
      });
      if (!shot || !runGuardRef.current.isCurrent(runId) || !mountedRef.current) return false;
      slotState.updateShotsWithHistory((prev) => { const next = [...prev]; next[slotIndex] = shot; return next; });
      return true;
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Failed to capture frame.');
      return false;
    }
  }, [cameraBrightness, cameraZoom, hasHardwareWide, mirror, motionDuration, slotAspect, slotState, soundEnabled, timerSeconds, videoRef]);

  const startAutoSession = useCallback(async () => {
    if (isCapturing) return;
    const runId = runGuardRef.current.begin();
    setStatusNotice(null);
    setIsCapturing(true);
    const { targets, replaceAllSelected } = resolveCaptureTargets(slotState.shots, splitMode, captureSide);
    if (replaceAllSelected) {
      const targetSet = new Set(targets);
      slotState.updateShotsWithHistory((prev) => prev.map((s, idx) => (targetSet.has(idx) ? null : s)));
    }
    for (const idx of targets) {
      if (!runGuardRef.current.isCurrent(runId) || !mountedRef.current) break;
      if (!(await runCountdownAndCapture(idx, runId))) break;
      await waitStep(360);
    }
    if (mountedRef.current && runGuardRef.current.isCurrent(runId)) {
      setIsCapturing(false); setIsRecordingMotion(false); setActiveCountdown(null); setActiveSlotIndex(null);
    }
  }, [captureSide, isCapturing, runCountdownAndCapture, slotState, splitMode]);

  const retakeSlot = useCallback(async (slotIndex: number) => {
    if (isCapturing || slotIndex < 0 || slotIndex >= totalSlots) return;
    const runId = runGuardRef.current.begin();
    setStatusNotice(null);
    setIsCapturing(true);
    await runCountdownAndCapture(slotIndex, runId);
    if (mountedRef.current && runGuardRef.current.isCurrent(runId)) {
      setIsCapturing(false); setIsRecordingMotion(false); setActiveCountdown(null); setActiveSlotIndex(null);
    }
  }, [isCapturing, runCountdownAndCapture, totalSlots]);

  const uploadFiles = useCallback(async (files: FileList | File[], targetSlotIndex?: number) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    setStatusNotice(null);
    try {
      const decoded: CapturedShot[] = [];
      for (const file of list.slice(0, totalSlots)) decoded.push(await loadImageFileAsShot(file, slotAspect));
      slotState.updateShotsWithHistory((prev) => mergeUploadedShots(prev, decoded, splitMode, captureSide, targetSlotIndex));
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Could not import selected photo.');
    }
  }, [captureSide, slotAspect, slotState, splitMode, totalSlots]);

  const replaceSlotShot = useCallback((slotIndex: number, dataUrl: string) => {
    slotState.updateShotsWithHistory((prev) => prev.map((s, idx) => (
      idx === slotIndex && s ? { ...s, dataUrl, originalUrl: s.originalUrl ?? s.dataUrl, motionFrames: undefined } : s
    )));
  }, [slotState]);

  const resetSession = useCallback(() => {
    cancelCapture();
    slotState.resetSlots();
    setStatusNotice(null);
  }, [cancelCapture, slotState]);

  const stripRenderOpts = useMemo(() => ({
    layout, splitMode, filter, slotFilterOverrides: frameConfig.slotFilterOverrides,
    frame: frameConfig.resolvedFrame, paperBackground: frameConfig.paperBackground,
    frameOverlay: frameConfig.frameOverlay, cutOverlayOverrides: frameConfig.cutOverlayOverrides,
    cutPoseIds, bakePoseOverlay: frameConfig.bakePoseOverlay, effects,
    stickers: stickerState.stickers, caption, showDateStamp,
  }), [
    caption, cutPoseIds, effects, filter, frameConfig.bakePoseOverlay, frameConfig.cutOverlayOverrides,
    frameConfig.frameOverlay, frameConfig.paperBackground, frameConfig.resolvedFrame,
    frameConfig.slotFilterOverrides, layout, showDateStamp, splitMode, stickerState.stickers,
  ]);

  const downloadStrip = useCallback(async () => {
    if (filledCount === 0 || isExporting) return;
    setIsExporting(true);
    setStatusNotice(null);
    try {
      const { blob, filename } = await exportStripPng(slotState.shots, stripRenderOpts);
      triggerBlobDownload(blob, filename);
      setStatusNotice(`Saved ${filename}`);
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Failed to export PNG strip.');
    } finally { if (mountedRef.current) setIsExporting(false); }
  }, [filledCount, isExporting, slotState.shots, stripRenderOpts]);

  const downloadMotion = useCallback(async (format: 'gif' | 'video') => {
    if (filledCount === 0 || exportingMotionFormat !== null) return;
    setExportingMotionFormat(format);
    setStatusNotice(`Encoding ${format.toUpperCase()}...`);
    try {
      const { blob, filename } = await exportStripMotion(slotState.shots, stripRenderOpts, motionStyle, format);
      triggerBlobDownload(blob, filename);
      setStatusNotice(`Saved ${filename}`);
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : `Failed to export ${format.toUpperCase()}.`);
    } finally { if (mountedRef.current) setExportingMotionFormat(null); }
  }, [exportingMotionFormat, filledCount, motionStyle, slotState.shots, stripRenderOpts]);

  return {
    hydrated, layoutId, setLayoutId, layout, splitMode, setSplitMode, captureSide, setCaptureSide,
    showSplitLine, setShowSplitLine, ghostOverlay, setGhostOverlay, ghostOpacity, setGhostOpacity, ghostFlip, setGhostFlip,
    filterId, setFilterId, filter, frameConfig, cutPoseIds, effects, setEffects, timerSeconds, setTimerSeconds,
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
