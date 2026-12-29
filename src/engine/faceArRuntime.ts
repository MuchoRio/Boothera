import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import type { RawLandmark } from './faceArMath';

const MEDIAPIPE_WASM_ROOT = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const FACE_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

export type FaceArEngineStatus = 'idle' | 'loading' | 'ready' | 'error';

let landmarkerInstance: FaceLandmarker | null = null;
let initPromise: Promise<FaceLandmarker> | null = null;
let engineStatus: FaceArEngineStatus = 'idle';
let engineError: string | null = null;

let lastVideoEl: HTMLVideoElement | null = null;
let lastVideoTime = -1;
let lastTimestampMs = 0;
let lastDetectedAtMs = 0;
let cachedFaces: RawLandmark[][] = [];

export function getFaceArEngineState(): { status: FaceArEngineStatus; error: string | null } {
  return { status: engineStatus, error: engineError };
}

export async function ensureFaceLandmarker(): Promise<FaceLandmarker> {
  if (landmarkerInstance) return landmarkerInstance;
  if (initPromise) return initPromise;

  engineStatus = 'loading';
  engineError = null;

  initPromise = (async () => {
    const vision = await import('@mediapipe/tasks-vision');
    const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_ROOT);
    const commonOpts = {
      runningMode: 'VIDEO' as const,
      numFaces: 4,
      minFaceDetectionConfidence: 0.45,
      minFacePresenceConfidence: 0.45,
      minTrackingConfidence: 0.45,
    };

    try {
      const gpuRunner = await vision.FaceLandmarker.createFromOptions(fileset, {
        ...commonOpts,
        baseOptions: { modelAssetPath: FACE_LANDMARKER_MODEL_URL, delegate: 'GPU' },
      });
      landmarkerInstance = gpuRunner;
      engineStatus = 'ready';
      return gpuRunner;
    } catch {
      const cpuRunner = await vision.FaceLandmarker.createFromOptions(fileset, {
        ...commonOpts,
        baseOptions: { modelAssetPath: FACE_LANDMARKER_MODEL_URL, delegate: 'CPU' },
      });
      landmarkerInstance = cpuRunner;
      engineStatus = 'ready';
      return cpuRunner;
    }
  })().catch((err: unknown) => {
    initPromise = null;
    engineStatus = 'error';
    engineError = err instanceof Error ? err.message : 'Could not load Face AR engine.';
    throw err;
  });

  return initPromise;
}

function nextMonotonicTimestamp(): number {
  const now = Math.round(performance.now());
  lastTimestampMs = now > lastTimestampMs ? now : lastTimestampMs + 1;
  return lastTimestampMs;
}

/**
 * Runs MediaPipe FaceLandmarker on a live video element at most once per unique video frame.
 * Returns cached faces cleanly when called again within the same video frame.
 */
export function detectLiveFaces(video: HTMLVideoElement): ReadonlyArray<ReadonlyArray<RawLandmark>> {
  if (!landmarkerInstance || video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
    return [];
  }
  const sameFrame = video === lastVideoEl && video.currentTime === lastVideoTime;
  if (sameFrame) return cachedFaces;

  try {
    const result = landmarkerInstance.detectForVideo(video, nextMonotonicTimestamp());
    lastVideoEl = video;
    lastVideoTime = video.currentTime;
    lastDetectedAtMs = performance.now();
    cachedFaces = (result.faceLandmarks ?? []).map((face) => face.map((pt) => ({ x: pt.x, y: pt.y, z: pt.z })));
    return cachedFaces;
  } catch {
    return cachedFaces;
  }
}

/**
 * Returns freshest landmarks for shutter / motion capture baking.
 * Reuses live cache if detected within 140ms, otherwise runs one fresh pass if engine is ready.
 */
export function detectFacesForCapture(video: HTMLVideoElement): ReadonlyArray<ReadonlyArray<RawLandmark>> {
  if (video === lastVideoEl && performance.now() - lastDetectedAtMs <= 140 && cachedFaces.length > 0) {
    return cachedFaces;
  }
  return detectLiveFaces(video);
}

export function clearFaceArCache(): void {
  lastVideoEl = null;
  lastVideoTime = -1;
  lastDetectedAtMs = 0;
  cachedFaces = [];
}
