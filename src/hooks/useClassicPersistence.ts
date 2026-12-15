import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLayoutPreset } from '../config/presets';
import { getTotalSlotCount } from '../engine/layoutMath';
import { createEmptySlots } from '../engine/slotOperations';
import { STUDIO_MEDIA_KEYS, STUDIO_STORAGE_KEYS, mediaGet, storageGet } from '../engine/studioStorage';
import type {
  CapturedShot, EffectOptions, FilterId, FrameId, FrameOverlayId,
  LayoutId, MotionClipDuration, MotionPlaybackStyle, PaperBackgroundConfig,
  PoseCustomization, SplitMode, StripSticker, TimerSeconds,
} from '../types/booth';
import { useDebouncedStorage, type DebouncedStorageOptions } from './useDebouncedStorage';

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

export interface PersistedClassicMedia {
  shots?: Array<CapturedShot | null>;
  shotsBySplit?: Partial<Record<SplitMode, Array<CapturedShot | null>>>;
  paperImageDataUrl?: string | null;
  customFrameOverlayUrl?: string | null;
  poseRefImageUrl?: string | null;
}

export function useClassicPersistence(
  payload: PersistedClassicSession,
  onRestore: (saved: PersistedClassicSession, restoredSlotCount: number) => void,
  onStorageError?: DebouncedStorageOptions['onError'],
) {
  const [hydrated, setHydrated] = useState(false);
  const shotsBySplitRef = useRef<Partial<Record<SplitMode, Array<CapturedShot | null>>>>({});

  useEffect(() => {
    let active = true;
    Promise.all([
      storageGet<PersistedClassicSession>(STUDIO_STORAGE_KEYS.classicSession),
      mediaGet<PersistedClassicMedia>(STUDIO_MEDIA_KEYS.classicMedia),
    ]).then(([savedMeta, savedMedia]) => {
      if (!active) return;
      if (savedMeta || savedMedia) {
        const activeSplit = payload.splitMode ?? 'half';
        const nextLayout = savedMeta?.layoutId ?? payload.layoutId ?? '4cut';
        const restoredCount = getTotalSlotCount(getLayoutPreset(nextLayout), activeSplit);
        const bySplit: Partial<Record<SplitMode, Array<CapturedShot | null>>> = {
          ...(savedMedia?.shotsBySplit ?? {}),
        };
        const legacyShots = savedMedia?.shots ?? savedMeta?.shots;
        if (Array.isArray(legacyShots)) {
          const legacyMode = savedMeta?.splitMode ?? activeSplit;
          if (!bySplit[legacyMode]) bySplit[legacyMode] = legacyShots;
        }
        shotsBySplitRef.current = bySplit;

        const mergedPaperBg = savedMeta?.paperBackground
          ? {
              ...savedMeta.paperBackground,
              imageDataUrl: savedMedia?.paperImageDataUrl ?? savedMeta.paperBackground.imageDataUrl ?? null,
              customFrameOverlayUrl:
                savedMedia?.customFrameOverlayUrl ?? savedMeta.paperBackground.customFrameOverlayUrl ?? null,
            }
          : undefined;
        const mergedPoseCust = savedMeta?.poseCustomization
          ? {
              ...savedMeta.poseCustomization,
              customRefImageUrl: savedMedia?.poseRefImageUrl ?? savedMeta.poseCustomization.customRefImageUrl ?? null,
            }
          : undefined;
        const merged: PersistedClassicSession = {
          ...(savedMeta ?? {}),
          shots: bySplit[activeSplit] ?? createEmptySlots(restoredCount),
          paperBackground: mergedPaperBg,
          poseCustomization: mergedPoseCust,
        };
        onRestore(merged, restoredCount);
      }
      setHydrated(true);
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getShotsForSplit = useCallback((mode: SplitMode) => shotsBySplitRef.current[mode], []);
  const setShotsForSplit = useCallback((mode: SplitMode, shots: Array<CapturedShot | null>) => {
    shotsBySplitRef.current = { ...shotsBySplitRef.current, [mode]: shots };
  }, []);

  const metaPayload = useMemo<PersistedClassicSession>(() => ({
    layoutId: payload.layoutId,
    splitMode: payload.splitMode,
    filterId: payload.filterId,
    frameId: payload.frameId,
    paperBackground: payload.paperBackground
      ? { ...payload.paperBackground, imageDataUrl: null, customFrameOverlayUrl: null }
      : undefined,
    frameOverlay: payload.frameOverlay,
    slotFilterOverrides: payload.slotFilterOverrides,
    cutOverlayOverrides: payload.cutOverlayOverrides,
    bakePoseOverlay: payload.bakePoseOverlay,
    poseCustomization: payload.poseCustomization ? { ...payload.poseCustomization, customRefImageUrl: null } : undefined,
    effects: payload.effects,
    caption: payload.caption,
    showDateStamp: payload.showDateStamp,
    stickers: payload.stickers,
    timerSeconds: payload.timerSeconds,
    motionDuration: payload.motionDuration,
    motionStyle: payload.motionStyle,
  }), [
    payload.bakePoseOverlay, payload.caption, payload.cutOverlayOverrides, payload.effects,
    payload.filterId, payload.frameId, payload.frameOverlay, payload.layoutId,
    payload.motionDuration, payload.motionStyle, payload.paperBackground, payload.poseCustomization,
    payload.showDateStamp, payload.slotFilterOverrides, payload.splitMode, payload.stickers, payload.timerSeconds,
  ]);

  const mediaPayload = useMemo<PersistedClassicMedia>(() => {
    const nextBySplit = payload.splitMode
      ? { ...shotsBySplitRef.current, [payload.splitMode]: payload.shots }
      : shotsBySplitRef.current;
    return {
      shots: payload.shots,
      shotsBySplit: nextBySplit,
      paperImageDataUrl: payload.paperBackground?.imageDataUrl ?? null,
      customFrameOverlayUrl: payload.paperBackground?.customFrameOverlayUrl ?? null,
      poseRefImageUrl: payload.poseCustomization?.customRefImageUrl ?? null,
    };
  }, [
    payload.paperBackground?.customFrameOverlayUrl,
    payload.paperBackground?.imageDataUrl,
    payload.poseCustomization?.customRefImageUrl,
    payload.shots,
    payload.splitMode,
  ]);

  useDebouncedStorage(STUDIO_STORAGE_KEYS.classicSession, metaPayload, hydrated, 150);
  useDebouncedStorage(STUDIO_MEDIA_KEYS.classicMedia, mediaPayload, hydrated, 250, {
    store: 'media',
    onError: onStorageError,
  });
  return { hydrated, getShotsForSplit, setShotsForSplit };
}
