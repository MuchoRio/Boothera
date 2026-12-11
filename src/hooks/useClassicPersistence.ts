import { useEffect, useMemo, useState } from 'react';
import { getLayoutPreset } from '../config/presets';
import { getTotalSlotCount } from '../engine/layoutMath';
import { STUDIO_STORAGE_KEYS, storageGet } from '../engine/studioStorage';
import type {
  CapturedShot, EffectOptions, FilterId, FrameId, FrameOverlayId,
  LayoutId, MotionClipDuration, MotionPlaybackStyle, PaperBackgroundConfig,
  PoseCustomization, SplitMode, StripSticker, TimerSeconds,
} from '../types/booth';
import { useDebouncedStorage } from './useDebouncedStorage';

export interface PersistedClassicSession {
  layoutId?: LayoutId;
  splitMode?: SplitMode;
  shots?: Array<CapturedShot | null>;
  filterId?: FilterId;
  frameId?: FrameId;
  paperBackground?: PaperBackgroundConfig;
  frameOverlay?: FrameOverlayId;
  slotFilterOverrides?: Record<number, FilterId>;
  cutOverlayOverrides?: Record<number, FrameOverlayId>;
  bakePoseOverlay?: boolean;
  poseCustomization?: PoseCustomization;
  effects?: EffectOptions;
  caption?: string;
  showDateStamp?: boolean;
  stickers?: StripSticker[];
  timerSeconds?: TimerSeconds;
  motionDuration?: MotionClipDuration;
  motionStyle?: MotionPlaybackStyle;
}

export function useClassicPersistence(
  payload: PersistedClassicSession,
  onRestore: (saved: PersistedClassicSession, restoredSlotCount: number) => void,
): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    storageGet<PersistedClassicSession>(STUDIO_STORAGE_KEYS.classicSession).then((saved) => {
      if (!active) return;
      if (saved) {
        const nextLayout = saved.layoutId ?? payload.layoutId ?? '4cut';
        const nextSplit = saved.splitMode ?? payload.splitMode ?? 'half';
        const restoredCount = getTotalSlotCount(getLayoutPreset(nextLayout), nextSplit);
        onRestore(saved, restoredCount);
      }
      setHydrated(true);
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const memoizedPayload = useMemo(() => payload, [payload]);
  useDebouncedStorage(STUDIO_STORAGE_KEYS.classicSession, memoizedPayload, hydrated);
  return hydrated;
}
