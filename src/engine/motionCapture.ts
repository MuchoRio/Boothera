import { clampCameraBrightness, resolveEffectiveDigitalZoom } from '../config/cameraOptics';
import type { CapturedShot, FaceArFilterId, MotionClipDuration, MotionPlaybackStyle, TimerSeconds } from '../types/booth';
import { captureVideoFrame } from './captureFrame';
import { projectFaceLandmarksToRig, type ProjectedFaceRig } from './faceArMath';
import { drawFaceArFilters } from './faceArRenderer';
import { detectFacesForCapture } from './faceArRuntime';
import { computeZoomedCoverCropRect } from './layoutMath';

export const MOTION_FPS = 8;
export const MOTION_FRAME_WIDTH = 480;
export const MOTION_DURATION_OPTIONS: readonly MotionClipDuration[] = [0, 1.5, 2];

const waitMsDefault = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
let compactBurstCanvas: HTMLCanvasElement | null = null;

export function captureCompactVideoFrame(
  video: HTMLVideoElement,
  mirror: boolean,
  targetAspect: number,
  zoom = 1,
  brightnessPct = 100,
  hasHardwareWide = false,
  faceArFilter: FaceArFilterId = 'none',
): string | null {
  if (video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
    return null;
  }
  const safeAspect = Math.max(0.4, Math.min(2.5, targetAspect));
  const width = MOTION_FRAME_WIDTH;
  const height = Math.max(2, Math.round(width / safeAspect));
  if (!compactBurstCanvas) {
    compactBurstCanvas = document.createElement('canvas');
  }
  if (compactBurstCanvas.width !== width) compactBurstCanvas.width = width;
  if (compactBurstCanvas.height !== height) compactBurstCanvas.height = height;
  const ctx = compactBurstCanvas.getContext('2d');
  if (!ctx) return null;

  const effectiveZoom = resolveEffectiveDigitalZoom(zoom, hasHardwareWide);
  const safeBrightness = clampCameraBrightness(brightnessPct);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (safeBrightness !== 100) {
    ctx.filter = `brightness(${(safeBrightness / 100).toFixed(2)})`;
  }
  if (mirror) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  const crop = computeZoomedCoverCropRect(video.videoWidth, video.videoHeight, safeAspect, effectiveZoom);
  ctx.drawImage(video, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);
  ctx.filter = 'none';
  ctx.restore();

  if (faceArFilter !== 'none') {
    const rawFaces = detectFacesForCapture(video);
    if (rawFaces.length > 0) {
      const rigs = rawFaces
        .map((lm) => projectFaceLandmarksToRig(lm, video.videoWidth, video.videoHeight, width, height, mirror, effectiveZoom))
        .filter((r): r is ProjectedFaceRig => r !== null);
      drawFaceArFilters(ctx, rigs, faceArFilter);
    }
  }

  return compactBurstCanvas.toDataURL('image/jpeg', 0.76);
}

export function downscaleShotForMotionTail(sourceUrl: string, targetAspect: number): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const safeAspect = Math.max(0.4, Math.min(2.5, targetAspect));
      const width = MOTION_FRAME_WIDTH;
      const height = Math.max(2, Math.round(width / safeAspect));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) { resolve(null); return; }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => resolve(null);
    img.src = sourceUrl;
  });
}

export async function runCountdownWithMotion(params: {
  video: HTMLVideoElement;
  timerSeconds: TimerSeconds;
  motionDuration: MotionClipDuration;
  soundEnabled: boolean;
  mirror: boolean;
  targetAspect: number;
  zoom: number;
  brightnessPct: number;
  hasHardwareWide: boolean;
  faceArFilter?: FaceArFilterId;
  isAborted: () => boolean;
  onCountdownTick: (sec: number | null) => void;
  onRecordingChange: (recording: boolean) => void;
  onTickSound: (isLast: boolean) => void;
}): Promise<{ ok: boolean; motionFrames: string[] | undefined }> {
  const maxFrames = Math.max(0, Math.round(params.motionDuration * MOTION_FPS));
  const frames: string[] = [];
  let intervalId: number | null = null;
  let recordingActive = false;

  const beginRecording = () => {
    if (recordingActive || maxFrames <= 0) return;
    recordingActive = true;
    params.onRecordingChange(true);
    const pushFrame = () => {
      if (params.isAborted()) return;
      const frame = captureCompactVideoFrame(
        params.video, params.mirror, params.targetAspect, params.zoom, params.brightnessPct, params.hasHardwareWide, params.faceArFilter,
      );
      if (frame) {
        frames.push(frame);
        if (frames.length > maxFrames) frames.shift();
      }
    };
    pushFrame();
    intervalId = window.setInterval(pushFrame, Math.round(1000 / MOTION_FPS));
  };

  try {
    if (params.timerSeconds === 0) {
      if (maxFrames > 0) {
        beginRecording();
        const totalMs = Math.round(params.motionDuration * 1000);
        const stepMs = 150;
        for (let elapsed = 0; elapsed < totalMs; elapsed += stepMs) {
          if (params.isAborted()) return { ok: false, motionFrames: undefined };
          await waitMsDefault(Math.min(stepMs, totalMs - elapsed));
        }
      }
      return params.isAborted()
        ? { ok: false, motionFrames: undefined }
        : { ok: true, motionFrames: frames.length > 1 ? [...frames] : undefined };
    }

    const triggerSec = maxFrames > 0 ? Math.min(params.timerSeconds, Math.ceil(params.motionDuration)) : 0;
    for (let sec: number = params.timerSeconds; sec >= 1; sec -= 1) {
      if (params.isAborted()) return { ok: false, motionFrames: undefined };
      params.onCountdownTick(sec);
      if (params.soundEnabled) params.onTickSound(sec === 1);
      if (triggerSec > 0 && sec <= triggerSec) beginRecording();
      await waitMsDefault(1000);
    }

    if (params.isAborted()) return { ok: false, motionFrames: undefined };
    return { ok: true, motionFrames: frames.length > 1 ? [...frames] : undefined };
  } finally {
    if (intervalId !== null) window.clearInterval(intervalId);
    params.onRecordingChange(false);
    params.onCountdownTick(null);
  }
}

export async function captureShotWithBurst(params: {
  video: HTMLVideoElement;
  timerSeconds: TimerSeconds;
  motionDuration: MotionClipDuration;
  soundEnabled: boolean;
  mirror: boolean;
  targetAspect: number;
  zoom: number;
  brightnessPct: number;
  hasHardwareWide: boolean;
  faceArFilter?: FaceArFilterId;
  isAborted: () => boolean;
  onCountdownTick: (sec: number | null) => void;
  onRecordingChange: (recording: boolean) => void;
  onTickSound: (isLast: boolean) => void;
  onShutterEffect: () => void;
}): Promise<CapturedShot | null> {
  const burst = await runCountdownWithMotion(params);
  if (!burst.ok) return null;
  params.onShutterEffect();
  const rawShot = captureVideoFrame(
    params.video, params.mirror, params.targetAspect, params.zoom, params.brightnessPct, params.hasHardwareWide, params.faceArFilter,
  );
  if (!burst.motionFrames) return rawShot;
  const motionTail = await downscaleShotForMotionTail(rawShot.dataUrl, params.targetAspect);
  return { ...rawShot, motionFrames: motionTail ? [...burst.motionFrames, motionTail] : burst.motionFrames };
}

export function hasAnyMotionFrames(shots: ReadonlyArray<CapturedShot | null>): boolean {
  return shots.some((shot) => Boolean(shot?.motionFrames && shot.motionFrames.length > 1));
}

export function getMaxMotionFrameCount(shots: ReadonlyArray<CapturedShot | null>): number {
  return shots.reduce((max, shot) => Math.max(max, shot?.motionFrames?.length ?? 0), 0);
}

export function buildPlaybackSequence(frameCount: number, style: MotionPlaybackStyle): number[] {
  if (frameCount <= 0) return [];
  if (frameCount === 1) return [0];
  const forward = Array.from({ length: frameCount }, (_, i) => i);
  if (style === 'loop' || frameCount === 2) return forward;
  const backward = Array.from({ length: frameCount - 2 }, (_, i) => frameCount - 2 - i);
  return [...forward, ...backward];
}

export function getShotsAtMotionStep(
  shots: ReadonlyArray<CapturedShot | null>,
  stepIndex: number,
  style: MotionPlaybackStyle,
  clampShorterSlots = false,
): Array<CapturedShot | null> {
  return shots.map((shot) => {
    if (!shot?.motionFrames || shot.motionFrames.length < 2) return shot;
    if (clampShorterSlots && style === 'loop') {
      const clampedIdx = Math.max(0, Math.min(stepIndex, shot.motionFrames.length - 1));
      const frameUrl = shot.motionFrames[clampedIdx];
      return frameUrl ? { ...shot, dataUrl: frameUrl } : shot;
    }
    const seq = buildPlaybackSequence(shot.motionFrames.length, style);
    const frameIdx = seq[((stepIndex % seq.length) + seq.length) % seq.length] ?? 0;
    const frameUrl = shot.motionFrames[frameIdx];
    return frameUrl ? { ...shot, dataUrl: frameUrl } : shot;
  });
}
