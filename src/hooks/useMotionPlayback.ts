import { useEffect, useMemo, useState } from 'react';
import {
  MOTION_FPS,
  buildPlaybackSequence,
  getMaxMotionFrameCount,
  getShotsAtMotionStep,
  hasAnyMotionFrames,
} from '../engine/motionCapture';
import type { CapturedShot, MotionPlaybackStyle } from '../types/booth';

export function useMotionPlayback(
  shots: ReadonlyArray<CapturedShot | null>,
  motionStyle: MotionPlaybackStyle,
  pausedByCamera: boolean,
) {
  const hasMotion = useMemo(() => hasAnyMotionFrames(shots), [shots]);
  const maxFrames = useMemo(() => getMaxMotionFrameCount(shots), [shots]);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [step, setStep] = useState(0);

  const cycleLen = useMemo(() => Math.max(1, buildPlaybackSequence(maxFrames, motionStyle).length), [maxFrames, motionStyle]);

  useEffect(() => {
    if (!hasMotion || pausedByCamera || !isPlaying || cycleLen <= 1) {
      return;
    }
    const id = window.setInterval(() => {
      setStep((prev) => (prev + 1) % cycleLen);
    }, Math.round(1000 / MOTION_FPS));
    return () => window.clearInterval(id);
  }, [cycleLen, hasMotion, isPlaying, pausedByCamera]);

  const activeShots = useMemo(() => {
    if (!hasMotion || pausedByCamera || !isPlaying) return shots;
    return getShotsAtMotionStep(shots, step, motionStyle);
  }, [hasMotion, isPlaying, motionStyle, pausedByCamera, shots, step]);

  return {
    hasMotion,
    isPlaying,
    togglePlay: () => setIsPlaying((p) => !p),
    activeShots,
  };
}
