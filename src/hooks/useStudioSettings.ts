import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CAMERA_BRIGHTNESS_DEFAULT,
  clampCameraBrightness,
  clampCameraZoom,
} from '../config/cameraOptics';
import { DEFAULT_PAPER_BACKGROUND, resolveEffectiveFrame } from '../config/paperPatterns';
import {
  DEFAULT_CAPTION,
  getFilterPreset,
  getFramePreset,
} from '../config/presets';
import { loadImageFileAsDataUrl } from '../engine/captureFrame';
import { STUDIO_STORAGE_KEYS, storageGet } from '../engine/studioStorage';
import type {
  EffectOptions,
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

export type SampleEffectOptions = Pick<EffectOptions, 'grainLevel' | 'vignette' | 'ledDateStamp'>;

const DEFAULT_SAMPLE_EFFECTS: SampleEffectOptions = {
  grainLevel: 'off',
  vignette: false,
  ledDateStamp: false,
};

interface PersistedStudioSettings {
  splitMode?: SplitMode;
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

export function useStudioSettings() {
  const [hydrated, setHydrated] = useState(false);
  const [splitMode, setSplitMode] = useState<SplitMode>('half');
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
    storageGet<PersistedStudioSettings>(STUDIO_STORAGE_KEYS.studioSettings).then((saved) => {
      if (!active) return;
      if (saved) {
        if (saved.splitMode === 'full' || saved.splitMode === 'half') setSplitMode(saved.splitMode);
        if (saved.filterId) setFilterId(saved.filterId);
        if (saved.frameId) setFrameId(saved.frameId);
        if (saved.paperBackground) setPaperBackground({ ...DEFAULT_PAPER_BACKGROUND, ...saved.paperBackground });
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
          });
        }
      }
      setHydrated(true);
    });
    return () => { active = false; };
  }, []);

  const persistedPayload = useMemo<PersistedStudioSettings>(() => ({
    splitMode, filterId, frameId, paperBackground, caption, showDateStamp, mirror,
    cameraZoom, cameraBrightness, showCompositionGrid, timerSeconds, soundEnabled, motionDuration, motionStyle, sampleEffects,
  }), [
    cameraBrightness, cameraZoom, caption, filterId, frameId, mirror,
    motionDuration, motionStyle, paperBackground, sampleEffects, showCompositionGrid, showDateStamp,
    soundEnabled, splitMode, timerSeconds,
  ]);
  useDebouncedStorage(STUDIO_STORAGE_KEYS.studioSettings, persistedPayload, hydrated);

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
    try {
      const url = await loadImageFileAsDataUrl(file, 1400);
      setPaperBackground((prev) => ({ ...prev, mode: 'image', imageDataUrl: url, framed1Cut: undefined }));
    } catch {
      // Ignore invalid paper uploads quietly in settings controls
    }
  }, []);

  const clearPaperImage = useCallback(() => {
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
    hydrated, splitMode, setSplitMode, filterId, setFilterId, filter, frameId, setFrameId,
    frame, paperBackground, setPaperBackground, selectPresetFrame, uploadPaperImage, clearPaperImage, applyGalleryFrame,
    caption, setCaption, showDateStamp, setShowDateStamp, mirror, setMirror,
    cameraZoom, setCameraZoom, cameraBrightness, setCameraBrightness,
    showCompositionGrid, setShowCompositionGrid, timerSeconds, setTimerSeconds,
    soundEnabled, setSoundEnabled, motionDuration, setMotionDuration,
    motionStyle, setMotionStyle, sampleEffects, setSampleEffects,
  };
}
