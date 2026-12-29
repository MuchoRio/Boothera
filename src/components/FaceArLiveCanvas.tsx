import { useEffect, useRef, useState } from 'react';
import { resolveEffectiveDigitalZoom } from '../config/cameraOptics';
import { projectFaceLandmarksToRig, smoothFaceRigs, type ProjectedFaceRig } from '../engine/faceArMath';
import { drawFaceArFilters } from '../engine/faceArRenderer';
import {
  clearFaceArCache,
  detectLiveFaces,
  ensureFaceLandmarker,
  getFaceArEngineState,
  type FaceArEngineStatus,
} from '../engine/faceArRuntime';
import type { FaceArFilterId } from '../types/booth';

interface FaceArLiveCanvasProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isCameraReady: boolean;
  filterId: FaceArFilterId;
  mirror: boolean;
  cameraZoom: number;
  hasHardwareWide: boolean;
}

/**
 * Renders live MediaPipe FaceLandmarker Animal AR filters aligned with Boothera's
 * cover-crop, mirror, and digital zoom transform directly over the live video feed.
 */
export function FaceArLiveCanvas({
  videoRef,
  isCameraReady,
  filterId,
  mirror,
  cameraZoom,
  hasHardwareWide,
}: FaceArLiveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevRigsRef = useRef<ProjectedFaceRig[]>([]);
  const filterIdRef = useRef<FaceArFilterId>(filterId);
  filterIdRef.current = filterId;
  const isActive = filterId !== 'none' && isCameraReady;
  const [engineStatus, setEngineStatus] = useState<FaceArEngineStatus>(() => getFaceArEngineState().status);

  useEffect(() => {
    prevRigsRef.current = [];
  }, [mirror, cameraZoom, hasHardwareWide]);

  useEffect(() => {
    if (!isActive) return;
    let cancelled = false;
    let rafId = 0;

    const existing = getFaceArEngineState();
    setEngineStatus(existing.status === 'ready' ? 'ready' : 'loading');

    ensureFaceLandmarker()
      .then(() => {
        if (!cancelled) setEngineStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setEngineStatus('error');
      });

    const effectiveZoom = resolveEffectiveDigitalZoom(cameraZoom, hasHardwareWide);

    const renderFrame = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (canvas && video && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const targetW = Math.max(1, Math.round(rect.width * dpr));
          const targetH = Math.max(1, Math.round(rect.height * dpr));
          if (canvas.width !== targetW) canvas.width = targetW;
          if (canvas.height !== targetH) canvas.height = targetH;

          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, targetW, targetH);
            const rawFaces = detectLiveFaces(video);
            if (rawFaces.length > 0) {
              const projected = rawFaces
                .map((lm) => projectFaceLandmarksToRig(lm, video.videoWidth, video.videoHeight, targetW, targetH, mirror, effectiveZoom))
                .filter((r): r is ProjectedFaceRig => r !== null);
              const smoothed = smoothFaceRigs(prevRigsRef.current, projected);
              prevRigsRef.current = smoothed;
              drawFaceArFilters(ctx, smoothed, filterIdRef.current);
            } else {
              prevRigsRef.current = [];
            }
          }
        }
      }
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      clearFaceArCache();
    };
  }, [cameraZoom, hasHardwareWide, isActive, mirror, videoRef]);

  if (filterId === 'none' || !isCameraReady) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
      />
      {engineStatus === 'loading' && (
        <span
          role="status"
          className="font-mono-tabular pointer-events-none absolute right-2 bottom-2 z-20 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white"
        >
          Loading AR...
        </span>
      )}
      {engineStatus === 'error' && (
        <span
          role="status"
          className="font-mono-tabular pointer-events-none absolute right-2 bottom-2 z-20 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-amber-200"
        >
          AR needs internet
        </span>
      )}
    </>
  );
}
