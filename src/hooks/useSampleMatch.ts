import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BUILTIN_SAMPLE_ASSETS, DEFAULT_SAMPLE_MATCH_CONFIG, SAMPLE_PANEL_ASPECT,
  clampSamplePanelAspect, createCustomSampleAsset, getUserSlotCountForSampleMatch,
  resolveSampleForPair, selectSampleCaptureTargets,
} from '../config/sampleLibrary';
import { captureVideoFrame, loadImageFileAsDataUrl, loadImageFileAsShot } from '../engine/captureFrame';
import { createRunGuard } from '../engine/runGuard';
import { exportSampleMatchPng } from '../engine/sampleMatchRenderer';
import { playCountdownTick, playShutterClick } from '../engine/shutterAudio';
import { createEmptySlots, resizeSlots, resolveUploadTargetIndices, triggerBlobDownload } from '../engine/slotOperations';
import { useStickerState } from './useStickerState';
import type { CapturedShot, EffectOptions, FilterPreset, FramePreset, PaperBackgroundConfig, TimerSeconds } from '../types/booth';
import type {
  SampleAssetItem, SampleCaptureMode, SampleCategory, SampleFrameStyle, SampleMatchConfig,
  SampleOutputLayout, SamplePairCount, SamplePosition,
} from '../types/sampleMatch';

interface SharedSampleSettings {
  filter: FilterPreset; effects: Pick<EffectOptions, 'grainLevel' | 'vignette' | 'ledDateStamp'>;
  frame: FramePreset; paperBackground?: PaperBackgroundConfig; caption: string; showDateStamp: boolean;
  mirror: boolean; cameraZoom: number; cameraBrightness: number; hasHardwareWide: boolean;
  timerSeconds: TimerSeconds; soundEnabled: boolean;
}

const waitStep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export function useSampleMatch(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  settings: SharedSampleSettings,
) {
  const [enabled, setEnabled] = useState(true);
  const [config, setConfig] = useState<SampleMatchConfig>(DEFAULT_SAMPLE_MATCH_CONFIG);
  const stickerState = useStickerState();
  const [customSamples, setCustomSamples] = useState<SampleAssetItem[]>([]);
  const [aspectByUrl, setAspectByUrl] = useState<Record<string, number>>({});
  const [userShots, setUserShots] = useState<Array<CapturedShot | null>>(() => createEmptySlots(1));
  const [activePairIndex, setActivePairIndex] = useState<number>(0);
  const [selectedUserSlot, setSelectedUserSlot] = useState<number | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [activeCountdown, setActiveCountdown] = useState<number | null>(null);
  const [activeCaptureSlot, setActiveCaptureSlot] = useState<number | null>(null);
  const [flashActive, setFlashActive] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const runGuardRef = useRef(createRunGuard());
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      runGuardRef.current.cancel();
    };
  }, []);

  const allSamples = useMemo<readonly SampleAssetItem[]>(() => [...customSamples, ...BUILTIN_SAMPLE_ASSETS], [customSamples]);
  const pairSamples = useMemo(() => Array.from({ length: config.pairCount }, (_, idx) => resolveSampleForPair(idx, config, allSamples)), [allSamples, config]);
  useEffect(() => {
    let cancelled = false;
    pairSamples.forEach((sample) => {
      if (!sample || aspectByUrl[sample.url] !== undefined) return;
      const img = new Image();
      img.onload = () => {
        if (cancelled || img.naturalWidth <= 0 || img.naturalHeight <= 0) return;
        const clamped = clampSamplePanelAspect(img.naturalWidth / img.naturalHeight);
        setAspectByUrl((prev) => (prev[sample.url] === clamped ? prev : { ...prev, [sample.url]: clamped }));
      };
      img.src = sample.url;
    });
    return () => { cancelled = true; };
  }, [aspectByUrl, pairSamples]);
  const pairAspects = useMemo(() => pairSamples.map((s) => clampSamplePanelAspect(s ? aspectByUrl[s.url] : undefined)), [aspectByUrl, pairSamples]);
  const safePairIndex = Math.min(activePairIndex, config.pairCount - 1);
  const userSlotCount = getUserSlotCountForSampleMatch(config.pairCount);
  const filledCount = useMemo(() => userShots.filter(Boolean).length, [userShots]);
  const nextEmptySlot = useMemo(() => Math.max(0, userShots.findIndex((s) => s === null)), [userShots]);
  const focusUserSlot = Math.min(Math.max(0, userSlotCount - 1), activeCaptureSlot ?? selectedUserSlot ?? nextEmptySlot);

  const setSampleId = useCallback((sampleId: string, pairIdx?: number) => {
    const targetPair = pairIdx ?? safePairIndex;
    setConfig((prev) => {
      const nextPairIds = [...prev.pairSampleIds];
      nextPairIds[targetPair] = sampleId;
      return { ...prev, sampleId: targetPair === 0 ? sampleId : prev.sampleId, pairSampleIds: nextPairIds };
    });
  }, [safePairIndex]);

  const setSamplePosition = useCallback((samplePosition: SamplePosition) => setConfig((prev) => ({ ...prev, samplePosition })), []);
  const swapPosition = useCallback(() => setConfig((p) => ({ ...p, samplePosition: p.samplePosition === 'top' ? 'bottom' : 'top' })), []);
  const setOutputLayout = useCallback((outputLayout: SampleOutputLayout) => setConfig((prev) => ({ ...prev, outputLayout })), []);
  const toggleOutputLayout = useCallback(() => setConfig((prev) => ({ ...prev, outputLayout: prev.outputLayout === 'side' ? 'stack' : 'side' })), []);
  const setFrameStyle = useCallback((frameStyle: SampleFrameStyle) => setConfig((prev) => ({ ...prev, frameStyle })), []);
  const setCaptureMode = useCallback((captureMode: SampleCaptureMode) => setConfig((prev) => ({ ...prev, captureMode })), []);
  const setFilterOnlyUser = useCallback((filterOnlyUser: boolean) => setConfig((prev) => ({ ...prev, filterOnlyUser })), []);

  const setPairCount = useCallback((pairCount: SamplePairCount) => {
    setConfig((prev) => ({ ...prev, pairCount }));
    setUserShots((prev) => resizeSlots(prev, getUserSlotCountForSampleMatch(pairCount)));
    setActivePairIndex((prev) => Math.min(prev, pairCount - 1));
    setSelectedUserSlot(null);
  }, []);

  const addEditedCustomSample = useCallback((rawName: string, dataUrl: string, category: SampleCategory = 'solo', pairIdx?: number) => {
    const targetPair = pairIdx ?? safePairIndex;
    const item = createCustomSampleAsset({ name: rawName || 'Custom Pose' }, dataUrl, category);
    setCustomSamples((prev) => [item, ...prev].slice(0, 24));
    setConfig((prev) => {
      const nextPairIds = [...prev.pairSampleIds];
      nextPairIds[targetPair] = item.id;
      return { ...prev, sampleId: targetPair === 0 ? item.id : prev.sampleId, pairSampleIds: nextPairIds };
    });
    setStatusNotice(`Saved pose "${item.label}" for Pair 0${targetPair + 1}`);
  }, [safePairIndex]);

  const uploadCustomSample = useCallback(async (file: File, category: SampleCategory = 'solo', pairIdx?: number) => {
    setStatusNotice(null);
    try {
      const dataUrl = await loadImageFileAsDataUrl(file, 1280);
      if (!mountedRef.current) return;
      addEditedCustomSample(file.name, dataUrl, category, pairIdx);
    } catch (err) { if (mountedRef.current) setStatusNotice(err instanceof Error ? err.message : 'Could not load custom pose.'); }
  }, [addEditedCustomSample]);

  const cancelCapture = useCallback(() => {
    runGuardRef.current.cancel();
    setIsCapturing(false);
    setActiveCountdown(null);
    setActiveCaptureSlot(null);
  }, []);

  const runCountdownAndCapture = useCallback(async (slotIdx: number, runId: number): Promise<CapturedShot | null> => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      setStatusNotice('Camera feed is not ready. Allow camera or upload a photo.');
      return null;
    }
    setActiveCaptureSlot(slotIdx);
    for (let sec: number = settings.timerSeconds; sec >= 1; sec -= 1) {
      if (!runGuardRef.current.isCurrent(runId) || !mountedRef.current) return null;
      setActiveCountdown(sec);
      if (settings.soundEnabled) playCountdownTick(sec === 1);
      await waitStep(1000);
    }
    if (!runGuardRef.current.isCurrent(runId) || !mountedRef.current) return null;

    setActiveCountdown(null);
    if (settings.soundEnabled) playShutterClick();
    setFlashActive(true);
    window.setTimeout(() => { if (mountedRef.current) setFlashActive(false); }, 240);

    try {
      const targetAspect = pairAspects[slotIdx] ?? SAMPLE_PANEL_ASPECT;
      const shot = captureVideoFrame(video, settings.mirror, targetAspect, settings.cameraZoom, settings.cameraBrightness, settings.hasHardwareWide);
      if (!runGuardRef.current.isCurrent(runId) || !mountedRef.current) return null;
      setUserShots((prev) => { const next = [...prev]; next[slotIdx] = shot; return next; });
      return shot;
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Failed to capture frame.');
      return null;
    }
  }, [pairAspects, settings.cameraBrightness, settings.cameraZoom, settings.hasHardwareWide, settings.mirror, settings.soundEnabled, settings.timerSeconds, videoRef]);

  const startCapture = useCallback(async () => {
    if (isCapturing) return;
    const runId = runGuardRef.current.begin();
    setStatusNotice(null);
    setIsCapturing(true);

    const { targets, resetBeforeCapture } = selectSampleCaptureTargets(
      userShots, selectedUserSlot, userSlotCount, config.captureMode,
    );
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
        await waitStep(settings.timerSeconds === 0 ? 800 : 450);
        if (!runGuardRef.current.isCurrent(runId) || !mountedRef.current) { completed = false; break; }
      }
    }

    if (mountedRef.current && runGuardRef.current.isCurrent(runId)) {
      setIsCapturing(false);
      setActiveCountdown(null);
      setActiveCaptureSlot(null);
      const allFilled = workingSlots.every(Boolean);
      if (completed && allFilled) {
        setIsCameraOpen(false);
      } else if (completed && !allFilled) {
        const nextEmpty = workingSlots.findIndex((s) => s === null);
        const filledNow = workingSlots.filter(Boolean).length;
        const lastIdx = targets[targets.length - 1] ?? 0;
        setStatusNotice(`Captured Pair 0${lastIdx + 1} (${filledNow}/${userSlotCount}) · Ready for Pair 0${nextEmpty + 1}`);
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
      const decodedPairs: Array<{ destIdx: number; shot: CapturedShot }> = [];
      for (let i = 0; i < destinations.length; i += 1) {
        const destIdx = destinations[i]!;
        const file = list[i];
        if (!file) continue;
        const targetAspect = pairAspects[destIdx] ?? SAMPLE_PANEL_ASPECT;
        decodedPairs.push({ destIdx, shot: await loadImageFileAsShot(file, targetAspect) });
      }
      if (!mountedRef.current) return;
      setUserShots((prev) => {
        const next = [...prev];
        for (const { destIdx, shot } of decodedPairs) if (destIdx >= 0 && destIdx < next.length) next[destIdx] = shot;
        return next;
      });
    } catch (err) { if (mountedRef.current) setStatusNotice(err instanceof Error ? err.message : 'Could not import selected photo.'); }
  }, [pairAspects, userShots]);

  const clearUserShots = useCallback(() => {
    cancelCapture();
    setUserShots(createEmptySlots(userSlotCount));
    stickerState.clearStickers();
    setStatusNotice(null);
  }, [cancelCapture, stickerState, userSlotCount]);

  const retakeSlot = useCallback((slotIdx: number) => {
    cancelCapture();
    const safeIdx = Math.min(Math.max(0, slotIdx), userSlotCount - 1);
    setSelectedUserSlot(safeIdx);
    setIsCameraOpen(true);
    setStatusNotice(userSlotCount > 1 ? `Retaking Pair 0${safeIdx + 1} · Press Shoot or Space` : 'Ready to retake photo · Press Shoot or Space');
  }, [cancelCapture, userSlotCount]);

  const replaceUserShot = useCallback((slotIdx: number, dataUrl: string) => {
    setUserShots((prev) => {
      const existing = prev[slotIdx];
      if (!existing) return prev;
      const next = [...prev];
      next[slotIdx] = { ...existing, dataUrl, originalUrl: existing.originalUrl ?? existing.dataUrl };
      return next;
    });
    setStatusNotice(userSlotCount > 1 ? `Cropped Pair 0${slotIdx + 1}` : 'Cropped photo');
  }, [userSlotCount]);

  const retakeAll = useCallback(() => {
    cancelCapture();
    setUserShots(createEmptySlots(userSlotCount));
    setSelectedUserSlot(null);
    setIsCameraOpen(true);
    setStatusNotice(null);
  }, [cancelCapture, userSlotCount]);

  const downloadPng = useCallback(async () => {
    if (filledCount === 0 || isExporting) return;
    setIsExporting(true);
    setStatusNotice(null);
    try {
      const { blob, filename } = await exportSampleMatchPng({
        config, pairSampleUrls: pairSamples.map((s) => s?.url ?? null), pairAspects, userShots,
        filter: settings.filter, frame: settings.frame, paperBackground: settings.paperBackground,
        grainLevel: settings.effects.grainLevel, vignette: settings.effects.vignette,
        ledDateStamp: settings.effects.ledDateStamp, caption: settings.caption, showDateStamp: settings.showDateStamp,
        stickers: stickerState.stickers,
      });
      triggerBlobDownload(blob, filename);
      setStatusNotice(`Saved ${filename}`);
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Failed to export Pose Match PNG.');
    } finally { if (mountedRef.current) setIsExporting(false); }
  }, [config, filledCount, isExporting, pairAspects, pairSamples, settings.caption, settings.effects.grainLevel, settings.effects.ledDateStamp, settings.effects.vignette, settings.filter, settings.frame, settings.paperBackground, settings.showDateStamp, stickerState.stickers, userShots]);

  return {
    enabled, setEnabled, config, allSamples, pairSamples, pairAspects, activePairIndex: safePairIndex,
    setActivePairIndex, userShots, userSlotCount, filledCount, focusUserSlot,
    isCameraOpen, setIsCameraOpen, isCapturing, activeCountdown, flashActive, isExporting,
    statusNotice, selectedUserSlot, setSelectedUserSlot, setSampleId, setSamplePosition,
    swapPosition, setOutputLayout, toggleOutputLayout, setFrameStyle, setPairCount, setCaptureMode, setFilterOnlyUser, uploadCustomSample, addEditedCustomSample,
    startCapture, cancelCapture, uploadUserPhotos, replaceUserShot, clearUserShots, retakeSlot, retakeAll, downloadPng,
    ...stickerState,
  };
}
