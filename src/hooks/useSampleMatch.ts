import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FEATURE_FLAGS } from '../config/featureFlags';
import {
  BUILTIN_SAMPLE_ASSETS,
  DEFAULT_SAMPLE_MATCH_CONFIG,
  SAMPLE_PANEL_ASPECT,
  clampSamplePanelAspect,
  getUserSlotCountForSampleMatch,
  resolveSampleForPair,
} from '../config/sampleLibrary';
import { captureVideoFrame, loadImageFileAsShot } from '../engine/captureFrame';
import { exportSampleMatchPng } from '../engine/sampleMatchRenderer';
import { playCountdownTick, playShutterClick } from '../engine/shutterAudio';
import { createEmptySlots, resizeSlots, triggerBlobDownload } from '../engine/slotOperations';
import type {
  CapturedShot, EffectOptions, FilterPreset, FramePreset, PaperBackgroundConfig, TimerSeconds,
} from '../types/booth';
import type {
  SampleAssetItem, SampleCategory, SampleFrameStyle, SampleMatchConfig, SamplePairCount, SamplePosition,
} from '../types/sampleMatch';

interface SharedSampleSettings {
  filter: FilterPreset;
  effects: EffectOptions;
  frame: FramePreset;
  paperBackground: PaperBackgroundConfig;
  caption: string;
  showDateStamp: boolean;
  mirror: boolean;
  cameraZoom: number;
  cameraBrightness: number;
  timerSeconds: TimerSeconds;
  soundEnabled: boolean;
}

const waitStep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export function useSampleMatch(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  settings: SharedSampleSettings,
) {
  const [enabled, setEnabled] = useState(!FEATURE_FLAGS.showClassicStripModes);
  const [config, setConfig] = useState<SampleMatchConfig>(DEFAULT_SAMPLE_MATCH_CONFIG);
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

  const cancelRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cancelRef.current = true;
    };
  }, []);

  const allSamples = useMemo<readonly SampleAssetItem[]>(
    () => [...customSamples, ...BUILTIN_SAMPLE_ASSETS],
    [customSamples],
  );
  const pairSamples = useMemo(
    () => Array.from({ length: config.pairCount }, (_, idx) => resolveSampleForPair(idx, config, allSamples)),
    [allSamples, config],
  );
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
  const pairAspects = useMemo(
    () => pairSamples.map((s) => clampSamplePanelAspect(s ? aspectByUrl[s.url] : undefined)),
    [aspectByUrl, pairSamples],
  );
  const safePairIndex = Math.min(activePairIndex, config.pairCount - 1);
  const userSlotCount = getUserSlotCountForSampleMatch(config.pairCount);
  const filledCount = useMemo(() => userShots.filter(Boolean).length, [userShots]);
  const nextEmptySlot = useMemo(() => {
    const emptyIdx = userShots.findIndex((s) => s === null);
    return emptyIdx >= 0 ? emptyIdx : 0;
  }, [userShots]);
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
  const setFrameStyle = useCallback((frameStyle: SampleFrameStyle) => setConfig((prev) => ({ ...prev, frameStyle })), []);
  const setFilterOnlyUser = useCallback((filterOnlyUser: boolean) => setConfig((prev) => ({ ...prev, filterOnlyUser })), []);

  const setPairCount = useCallback((pairCount: SamplePairCount) => {
    setConfig((prev) => ({ ...prev, pairCount }));
    setUserShots((prev) => resizeSlots(prev, getUserSlotCountForSampleMatch(pairCount)));
    setActivePairIndex((prev) => Math.min(prev, pairCount - 1));
    setSelectedUserSlot(null);
  }, []);

  const uploadCustomSample = useCallback((file: File, category: SampleCategory = 'solo', pairIdx?: number) => {
    const targetPair = pairIdx ?? safePairIndex;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string' || !reader.result.startsWith('data:')) return;
      const id = `custom-${Date.now()}`;
      const label = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Custom Sample';
      const item: SampleAssetItem = { id, filename: file.name, label: label.slice(0, 24), category, url: reader.result, isCustom: true };
      setCustomSamples((prev) => [item, ...prev]);
      setConfig((prev) => {
        const nextPairIds = [...prev.pairSampleIds];
        nextPairIds[targetPair] = id;
        return { ...prev, sampleId: targetPair === 0 ? id : prev.sampleId, pairSampleIds: nextPairIds };
      });
      setStatusNotice(`Loaded sample "${item.label}" for Pair 0${targetPair + 1}`);
    };
    reader.readAsDataURL(file);
  }, [safePairIndex]);

  const cancelCapture = useCallback(() => {
    cancelRef.current = true;
    setIsCapturing(false);
    setActiveCountdown(null);
    setActiveCaptureSlot(null);
  }, []);

  const runCountdownAndCapture = useCallback(async (slotIdx: number): Promise<boolean> => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      setStatusNotice('Camera feed is not ready. Allow camera or upload a photo.');
      return false;
    }
    setActiveCaptureSlot(slotIdx);
    for (let sec: number = settings.timerSeconds; sec >= 1; sec -= 1) {
      if (cancelRef.current || !mountedRef.current) return false;
      setActiveCountdown(sec);
      if (settings.soundEnabled) playCountdownTick(sec === 1);
      await waitStep(1000);
    }
    if (cancelRef.current || !mountedRef.current) return false;

    setActiveCountdown(null);
    if (settings.soundEnabled) playShutterClick();
    setFlashActive(true);
    window.setTimeout(() => { if (mountedRef.current) setFlashActive(false); }, 240);

    try {
      const targetAspect = pairAspects[slotIdx] ?? SAMPLE_PANEL_ASPECT;
      const shot = captureVideoFrame(video, settings.mirror, targetAspect, settings.cameraZoom, settings.cameraBrightness);
      setUserShots((prev) => {
        const next = [...prev];
        next[slotIdx] = shot;
        return next;
      });
      return true;
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Failed to capture frame.');
      return false;
    }
  }, [pairAspects, settings.cameraBrightness, settings.cameraZoom, settings.mirror, settings.soundEnabled, settings.timerSeconds, videoRef]);

  const startCapture = useCallback(async () => {
    if (isCapturing) return;
    cancelRef.current = false;
    setStatusNotice(null);
    setIsCapturing(true);

    let targets: number[];
    if (selectedUserSlot !== null && selectedUserSlot < userSlotCount) {
      targets = [selectedUserSlot];
      setSelectedUserSlot(null);
    } else {
      const empties = userShots.map((s, idx) => (s === null ? idx : -1)).filter((idx) => idx >= 0);
      targets = empties.length > 0 ? empties : Array.from({ length: userSlotCount }, (_, i) => i);
      if (empties.length === 0) setUserShots(createEmptySlots(userSlotCount));
    }

    let completed = true;
    for (const idx of targets) {
      if (cancelRef.current || !mountedRef.current) { completed = false; break; }
      const ok = await runCountdownAndCapture(idx);
      if (!ok) { completed = false; break; }
      if (targets.length > 1) await waitStep(320);
    }

    if (mountedRef.current) {
      setIsCapturing(false);
      setActiveCountdown(null);
      setActiveCaptureSlot(null);
      if (completed) setIsCameraOpen(false);
    }
  }, [isCapturing, runCountdownAndCapture, selectedUserSlot, userShots, userSlotCount]);

  const uploadUserPhotos = useCallback(async (files: FileList | File[], targetIdx?: number) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    setStatusNotice(null);
    try {
      const targetAspect = pairAspects[targetIdx ?? nextEmptySlot] ?? SAMPLE_PANEL_ASPECT;
      const decoded: CapturedShot[] = [];
      for (const file of list.slice(0, userSlotCount)) {
        decoded.push(await loadImageFileAsShot(file, targetAspect));
      }
      setUserShots((prev) => {
        const next = [...prev];
        if (typeof targetIdx === 'number' && decoded[0] && targetIdx < next.length) {
          next[targetIdx] = decoded[0];
          return next;
        }
        let cursor = 0;
        for (let i = 0; i < next.length && cursor < decoded.length; i += 1) {
          if (next[i] === null) { next[i] = decoded[cursor] ?? null; cursor += 1; }
        }
        for (let i = 0; i < next.length && cursor < decoded.length; i += 1) {
          next[i] = decoded[cursor] ?? next[i] ?? null; cursor += 1;
        }
        return next;
      });
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Could not import selected photo.');
    }
  }, [nextEmptySlot, pairAspects, userSlotCount]);

  const clearUserShots = useCallback(() => {
    cancelCapture();
    setUserShots(createEmptySlots(userSlotCount));
    setStatusNotice(null);
  }, [cancelCapture, userSlotCount]);

  const downloadPng = useCallback(async () => {
    if (filledCount === 0 || isExporting) return;
    setIsExporting(true);
    setStatusNotice(null);
    try {
      const { blob, filename } = await exportSampleMatchPng({
        config,
        pairSampleUrls: pairSamples.map((s) => s?.url ?? null),
        pairAspects,
        userShots,
        filter: settings.filter,
        frame: settings.frame,
        paperBackground: settings.paperBackground,
        grainLevel: settings.effects.grainLevel,
        vignette: settings.effects.vignette,
        ledDateStamp: settings.effects.ledDateStamp,
        caption: settings.caption,
        showDateStamp: settings.showDateStamp,
      });
      triggerBlobDownload(blob, filename);
      setStatusNotice(`Saved ${filename}`);
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Failed to export Sample Match PNG.');
    } finally {
      if (mountedRef.current) setIsExporting(false);
    }
  }, [
    config, filledCount, isExporting, pairAspects, pairSamples, settings.caption,
    settings.effects.grainLevel, settings.effects.ledDateStamp, settings.effects.vignette,
    settings.filter, settings.frame, settings.paperBackground, settings.showDateStamp, userShots,
  ]);

  return {
    enabled, setEnabled, config, allSamples, pairSamples, pairAspects, activePairIndex: safePairIndex,
    setActivePairIndex, userShots, userSlotCount, filledCount, focusUserSlot,
    isCameraOpen, setIsCameraOpen, isCapturing, activeCountdown, flashActive, isExporting,
    statusNotice, selectedUserSlot, setSelectedUserSlot, setSampleId, setSamplePosition,
    swapPosition, setFrameStyle, setPairCount, setFilterOnlyUser, uploadCustomSample,
    startCapture, cancelCapture, uploadUserPhotos, clearUserShots, downloadPng,
  };
}
