import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_BLUR_EFFECT, sanitizeBlurEffect } from '../config/blurEffect';
import {
  CAMERA_BRIGHTNESS_DEFAULT,
  clampCameraBrightness,
  clampCameraZoom,
} from '../config/cameraOptics';
import { isFaceArFilterId } from '../config/faceArFilters';
import { DEFAULT_PAPER_BACKGROUND, resolveEffectiveFrame } from '../config/paperPatterns';
import {
  DEFAULT_CAPTION,
  getFilterPreset,
  getFramePreset,
} from '../config/presets';
import { loadImageFileAsDataUrl } from '../engine/captureFrame';
import { STUDIO_MEDIA_KEYS, STUDIO_STORAGE_KEYS, mediaGet, storageGet } from '../engine/studioStorage';
import type {
  EffectOptions,
  FaceArFilterId,
  FilterId,
  FrameId,
  GalleryFrameSelection,
  MotionClipDuration,
  MotionPlaybackStyle,
  PaperBackgroundConfig,
  SplitMode,
  TimerSeconds,
} from '../types/booth';
import { useDebouncedStorage } from './useDebouncedStorage';

export type SampleEffectOptions = Pick<EffectOptions, 'grainLevel' | 'vignette' | 'ledDateStamp' | 'blur'>;

const DEFAULT_SAMPLE_EFFECTS: SampleEffectOptions = {
  grainLevel: 'off',
  vignette: false,
  ledDateStamp: false,
  blur: DEFAULT_BLUR_EFFECT,
};

interface PersistedStudioSettings {
  splitMode?: SplitMode;
  faceArFilter?: FaceArFilterId;
  filterId?: FilterId;
  frameId?: FrameId;
  paperBackground?: PaperBackgroundConfig;
  caption?: string;
  showDateStamp?: boolean;
  mirror?: boolean;
  cameraZoom?: number;
  cameraBrightness?: number;
  showCompositionGrid?: boolean;
  timerSeconds?: TimerSeconds;
  soundEnabled?: boolean;
  motionDuration?: MotionClipDuration;
  motionStyle?: MotionPlaybackStyle;
  sampleEffects?: SampleEffectOptions;
}

interface PersistedStudioMedia {
  paperImageDataUrl?: string | null;
  customFrameOverlayUrl?: string | null;
}

export function useStudioSettings() {
  const [hydrated, setHydrated] = useState(false);
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const [splitMode, setSplitMode] = useState<SplitMode>('half');
  const [faceArFilter, setFaceArFilter] = useState<FaceArFilterId>('none');
  const [filterId, setFilterId] = useState<FilterId>('seongsu');
  const [frameId, setFrameId] = useState<FrameId>('white');
  const [paperBackground, setPaperBackground] = useState<PaperBackgroundConfig>(DEFAULT_PAPER_BACKGROUND);
  const [caption, setCaption] = useState<string>(DEFAULT_CAPTION);
  const [showDateStamp, setShowDateStamp] = useState<boolean>(true);
  const [mirror, setMirror] = useState<boolean>(true);
  const [cameraZoom, setCameraZoomState] = useState<number>(1);
  const [cameraBrightness, setCameraBrightnessState] = useState<number>(CAMERA_BRIGHTNESS_DEFAULT);
  const [showCompositionGrid, setShowCompositionGrid] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<TimerSeconds>(3);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [motionDuration, setMotionDuration] = useState<MotionClipDuration>(1.5);
  const [motionStyle, setMotionStyle] = useState<MotionPlaybackStyle>('boomerang');
  const [sampleEffects, setSampleEffects] = useState<SampleEffectOptions>(DEFAULT_SAMPLE_EFFECTS);

  useEffect(() => {
    let active = true;
    Promise.all([
      storageGet<PersistedStudioSettings>(STUDIO_STORAGE_KEYS.studioSettings),
      mediaGet<PersistedStudioMedia>(STUDIO_MEDIA_KEYS.studioSettingsMedia),
    ]).then(([saved, savedMedia]) => {
      if (!active) return;
      if (saved) {
        if (saved.splitMode === 'full' || saved.splitMode === 'half') setSplitMode(saved.splitMode);
        if (isFaceArFilterId(saved.faceArFilter)) setFaceArFilter(saved.faceArFilter);
        if (saved.filterId) setFilterId(saved.filterId);
        if (saved.frameId) setFrameId(saved.frameId);
        if (saved.paperBackground || savedMedia) {
          const basePaper = { ...DEFAULT_PAPER_BACKGROUND, ...(saved.paperBackground ?? {}) };
          setPaperBackground({
            ...basePaper,
            imageDataUrl: savedMedia?.paperImageDataUrl ?? basePaper.imageDataUrl ?? null,
            customFrameOverlayUrl: savedMedia?.customFrameOverlayUrl ?? basePaper.customFrameOverlayUrl ?? null,
          });
        }
        if (typeof saved.caption === 'string') setCaption(saved.caption);
        if (typeof saved.showDateStamp === 'boolean') setShowDateStamp(saved.showDateStamp);
        if (typeof saved.mirror === 'boolean') setMirror(saved.mirror);
        if (typeof saved.cameraZoom === 'number') setCameraZoomState(clampCameraZoom(saved.cameraZoom));
        if (typeof saved.cameraBrightness === 'number') setCameraBrightnessState(clampCameraBrightness(saved.cameraBrightness));
        if (typeof saved.showCompositionGrid === 'boolean') setShowCompositionGrid(saved.showCompositionGrid);
        if (saved.timerSeconds === 0 || saved.timerSeconds === 3 || saved.timerSeconds === 5 || saved.timerSeconds === 10) {
          setTimerSeconds(saved.timerSeconds);
        }
        if (typeof saved.soundEnabled === 'boolean') setSoundEnabled(saved.soundEnabled);
        if (saved.motionDuration === 0 || saved.motionDuration === 1.5 || saved.motionDuration === 2) {
          setMotionDuration(saved.motionDuration);
        }
        if (saved.motionStyle === 'loop' || saved.motionStyle === 'boomerang') setMotionStyle(saved.motionStyle);
        if (saved.sampleEffects) {
          setSampleEffects({
            grainLevel: saved.sampleEffects.grainLevel === 'subtle' || saved.sampleEffects.grainLevel === 'strong' ? saved.sampleEffects.grainLevel : 'off',
            vignette: Boolean(saved.sampleEffects.vignette),
            ledDateStamp: Boolean(saved.sampleEffects.ledDateStamp),
            blur: sanitizeBlurEffect(saved.sampleEffects.blur),
          });
        }
      }
      setHydrated(true);
    });
    return () => { active = false; };
  }, []);

  const persistedPayload = useMemo<PersistedStudioSettings>(() => ({
    splitMode, faceArFilter, filterId, frameId,
    paperBackground: { ...paperBackground, imageDataUrl: null, customFrameOverlayUrl: null },
    caption, showDateStamp, mirror,
    cameraZoom, cameraBrightness, showCompositionGrid, timerSeconds, soundEnabled, motionDuration, motionStyle, sampleEffects,
  }), [
    cameraBrightness, cameraZoom, caption, faceArFilter, filterId, frameId, mirror,
    motionDuration, motionStyle, paperBackground, sampleEffects, showCompositionGrid, showDateStamp,
    soundEnabled, splitMode, timerSeconds,
  ]);
  const persistedMedia = useMemo<PersistedStudioMedia>(() => ({
    paperImageDataUrl: paperBackground.imageDataUrl ?? null,
    customFrameOverlayUrl: paperBackground.customFrameOverlayUrl ?? null,
  }), [paperBackground.customFrameOverlayUrl, paperBackground.imageDataUrl]);
  const handleStorageError = useCallback((err: { quotaExceeded?: boolean; message: string }) => {
    setStorageNotice(err.quotaExceeded ? 'Browser storage is full. Export your strip or clear old media to keep saving.' : err.message);
  }, []);
  useDebouncedStorage(STUDIO_STORAGE_KEYS.studioSettings, persistedPayload, hydrated);
  useDebouncedStorage(STUDIO_MEDIA_KEYS.studioSettingsMedia, persistedMedia, hydrated, 250, {
    store: 'media',
    onError: handleStorageError,
  });

  const filter = useMemo(() => getFilterPreset(filterId), [filterId]);
  const frame = useMemo(
    () => resolveEffectiveFrame(getFramePreset(frameId), paperBackground),
    [frameId, paperBackground],
  );

  const selectPresetFrame = useCallback((id: FrameId) => {
    setFrameId(id);
    setPaperBackground((prev) => ({ ...prev, mode: 'preset', framed1Cut: undefined }));
  }, []);

  const uploadPaperImage = useCallback(async (file: File) => {
    setStorageNotice(null);
    try {
      const url = await loadImageFileAsDataUrl(file, 1400);
      setPaperBackground((prev) => ({ ...prev, mode: 'image', imageDataUrl: url, framed1Cut: undefined }));
    } catch (err) {
      setStorageNotice(err instanceof Error ? err.message : 'Could not import paper background image.');
    }
  }, []);

  const clearPaperImage = useCallback(() => {
    setStorageNotice(null);
    setPaperBackground((prev) => ({ ...prev, mode: 'preset', imageDataUrl: null, framed1Cut: undefined }));
  }, []);

  const applyGalleryFrame = useCallback((selection: Omit<GalleryFrameSelection, 'nonce'>) => {
    setPaperBackground((prev) => ({
      ...prev,
      mode: 'custom-color',
      customColor: selection.bgColor,
      frameTemplateId: selection.frameTemplateId,
      customFrameOverlayUrl: selection.customFrameOverlayUrl,
      stripFrameStyle: 'framed',
      framed1Cut: true,
    }));
    setCaption(selection.caption);
  }, []);

  const setCameraZoom = useCallback((val: number) => setCameraZoomState(clampCameraZoom(val)), []);
  const setCameraBrightness = useCallback((val: number) => setCameraBrightnessState(clampCameraBrightness(val)), []);

  return {
    hydrated, storageNotice, splitMode, setSplitMode, faceArFilter, setFaceArFilter, filterId, setFilterId, filter, frameId, setFrameId,
    frame, paperBackground, setPaperBackground, selectPresetFrame, uploadPaperImage, clearPaperImage, applyGalleryFrame,
    caption, setCaption, showDateStamp, setShowDateStamp, mirror, setMirror,
    cameraZoom, setCameraZoom, cameraBrightness, setCameraBrightness,
    showCompositionGrid, setShowCompositionGrid, timerSeconds, setTimerSeconds,
    soundEnabled, setSoundEnabled, motionDuration, setMotionDuration,
    motionStyle, setMotionStyle, sampleEffects, setSampleEffects,
  };
}
