import { useCallback, useMemo, useState } from 'react';
import {
  CAMERA_BRIGHTNESS_DEFAULT,
  clampCameraBrightness,
  clampCameraZoom,
} from '../config/cameraOptics';
import {
  DEFAULT_CAPTION,
  getFilterPreset,
  getFramePreset,
} from '../config/presets';
import type {
  EffectOptions,
  FilterId,
  FrameId,
  SplitMode,
  TimerSeconds,
} from '../types/booth';

const DEFAULT_SAMPLE_EFFECTS: Pick<EffectOptions, 'grainLevel' | 'vignette' | 'ledDateStamp'> = {
  grainLevel: 'off',
  vignette: false,
  ledDateStamp: false,
};

export function useStudioSettings() {
  const [splitMode, setSplitMode] = useState<SplitMode>('half');
  const [filterId, setFilterId] = useState<FilterId>('seongsu');
  const [frameId, setFrameId] = useState<FrameId>('white');
  const [caption, setCaption] = useState<string>(DEFAULT_CAPTION);
  const [showDateStamp, setShowDateStamp] = useState<boolean>(true);
  const [mirror, setMirror] = useState<boolean>(true);
  const [cameraZoom, setCameraZoomState] = useState<number>(1);
  const [cameraBrightness, setCameraBrightnessState] = useState<number>(CAMERA_BRIGHTNESS_DEFAULT);
  const [showCompositionGrid, setShowCompositionGrid] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<TimerSeconds>(3);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const filter = useMemo(() => getFilterPreset(filterId), [filterId]);
  const frame = useMemo(() => getFramePreset(frameId), [frameId]);

  const setCameraZoom = useCallback((val: number) => setCameraZoomState(clampCameraZoom(val)), []);
  const setCameraBrightness = useCallback(
    (val: number) => setCameraBrightnessState(clampCameraBrightness(val)),
    [],
  );

  return {
    splitMode,
    setSplitMode,
    filterId,
    setFilterId,
    filter,
    frameId,
    setFrameId,
    frame,
    caption,
    setCaption,
    showDateStamp,
    setShowDateStamp,
    mirror,
    setMirror,
    cameraZoom,
    setCameraZoom,
    cameraBrightness,
    setCameraBrightness,
    showCompositionGrid,
    setShowCompositionGrid,
    timerSeconds,
    setTimerSeconds,
    soundEnabled,
    setSoundEnabled,
    sampleEffects: DEFAULT_SAMPLE_EFFECTS,
  };
}
