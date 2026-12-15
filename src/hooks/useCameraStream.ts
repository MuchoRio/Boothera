import { useCallback, useEffect, useRef, useState } from 'react';
import { findUltraWideDevice, isWideZoom } from '../config/cameraOptics';
import { createRunGuard } from '../engine/runGuard';
import type { CameraStatus } from '../types/booth';

type ZoomTrackCapabilities = MediaTrackCapabilities & {
  zoom?: { min?: number; max?: number; step?: number };
};

export interface CameraDeviceOption {
  deviceId: string;
  label: string;
}

function stopMediaStream(stream: MediaStream | null): void {
  if (!stream) {
    return;
  }
  for (const track of stream.getTracks()) {
    track.stop();
  }
}

export function useCameraStream() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mountedRef = useRef(true);
  const streamGuardRef = useRef(createRunGuard());
  const primaryDeviceIdRef = useRef<string | null>(null);
  const opticalZoomAppliedRef = useRef(false);

  const [status, setStatus] = useState<CameraStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [devices, setDevices] = useState<CameraDeviceOption[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [hasOpticalWide, setHasOpticalWide] = useState(false);
  const [isHardwareWideActive, setIsHardwareWideActive] = useState(false);

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) {
      return;
    }
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = list
        .filter((d) => d.kind === 'videoinput')
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label.trim() || `Camera ${idx + 1}`,
        }));
      setDevices(videoInputs);
    } catch {
      // Device labels are optional; ignore enumeration errors.
    }
  }, []);

  const attachStream = useCallback((stream: MediaStream | null) => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      if (stream) {
        videoRef.current.play().catch(() => undefined);
      }
    }
  }, []);

  const reattachStream = useCallback(() => {
    attachStream(streamRef.current);
  }, [attachStream]);

  const startCamera = useCallback(
    async (deviceId?: string) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('unavailable');
        setErrorMessage('Camera API is unavailable in this browser context. You can upload photos directly.');
        return;
      }

      const reqId = streamGuardRef.current.begin();
      setStatus('requesting');
      setErrorMessage(null);
      stopMediaStream(streamRef.current);
      streamRef.current = null;

      const targetDevice = deviceId ?? selectedDeviceId;
      const primaryConstraint: MediaTrackConstraints = targetDevice
        ? { deviceId: { exact: targetDevice }, width: { ideal: 1920 }, height: { ideal: 1080 } }
        : { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } };
      const fallbackConstraint: MediaTrackConstraints = targetDevice
        ? { deviceId: { exact: targetDevice } }
        : { facingMode: 'user' };

      const defaultConstraint: MediaTrackConstraints = { facingMode: 'user' };
      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: primaryConstraint, audio: false });
        } catch (firstErr) {
          const errName = firstErr instanceof DOMException ? firstErr.name : '';
          if (targetDevice && (errName === 'NotFoundError' || errName === 'OverconstrainedError')) {
            try {
              stream = await navigator.mediaDevices.getUserMedia({ video: fallbackConstraint, audio: false });
            } catch (deviceErr) {
              const devName = deviceErr instanceof DOMException ? deviceErr.name : '';
              if (devName === 'NotFoundError' || devName === 'OverconstrainedError') {
                setSelectedDeviceId('');
                stream = await navigator.mediaDevices.getUserMedia({ video: defaultConstraint, audio: false });
              } else {
                throw deviceErr;
              }
            }
          } else if (errName === 'OverconstrainedError') {
            stream = await navigator.mediaDevices.getUserMedia({ video: defaultConstraint, audio: false });
          } else {
            throw firstErr;
          }
        }
        if (!mountedRef.current || !streamGuardRef.current.isCurrent(reqId)) {
          stopMediaStream(stream);
          return;
        }
        streamRef.current = stream;
        attachStream(stream);
        setStatus('ready');

        const activeTrack = stream.getVideoTracks()[0];
        const caps = activeTrack && typeof activeTrack.getCapabilities === 'function'
          ? (activeTrack.getCapabilities() as ZoomTrackCapabilities)
          : null;
        setHasOpticalWide(typeof caps?.zoom?.min === 'number' && caps.zoom.min < 0.99);
        const activeId = activeTrack?.getSettings().deviceId;
        if (activeId) {
          setSelectedDeviceId(activeId);
        }
        await refreshDevices();
      } catch (err) {
        if (!mountedRef.current || !streamGuardRef.current.isCurrent(reqId)) {
          return;
        }
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError' || name === 'SecurityError') {
          setStatus('denied');
          setErrorMessage('Camera access was blocked. Allow camera permission or upload photos to build your strip.');
        } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
          setStatus('unavailable');
          setErrorMessage('No active camera was detected. Connect a webcam or upload photos directly.');
        } else {
          setStatus('unavailable');
          setErrorMessage('Could not start camera stream. Retry or upload photos directly.');
        }
      }
    },
    [attachStream, refreshDevices, selectedDeviceId],
  );

  const applyZoomMode = useCallback(async (targetZoom: number) => {
    const stream = streamRef.current;
    if (!stream) return;
    const track = stream.getVideoTracks()[0];
    if (!track) return;
    const caps = typeof track.getCapabilities === 'function'
      ? (track.getCapabilities() as ZoomTrackCapabilities)
      : null;
    const hasOpticalWide = typeof caps?.zoom?.min === 'number' && caps.zoom.min < 0.99;

    if (isWideZoom(targetZoom)) {
      if (hasOpticalWide && caps?.zoom?.min !== undefined) {
        const nextZoom = Math.max(caps.zoom.min, targetZoom);
        try {
          await track.applyConstraints({ advanced: [{ zoom: nextZoom } as MediaTrackConstraintSet] });
          opticalZoomAppliedRef.current = true;
          setIsHardwareWideActive(true);
          return;
        } catch {
          try {
            await track.applyConstraints({ zoom: nextZoom } as MediaTrackConstraints);
            opticalZoomAppliedRef.current = true;
            setIsHardwareWideActive(true);
            return;
          } catch {
            // Fall back to ultra-wide device or sensor headroom framing below.
          }
        }
      }
      const ultraWide = findUltraWideDevice(devices);
      if (ultraWide) {
        if (ultraWide.deviceId !== selectedDeviceId) {
          primaryDeviceIdRef.current = selectedDeviceId || null;
          await startCamera(ultraWide.deviceId);
        }
        setIsHardwareWideActive(true);
        return;
      }
      setIsHardwareWideActive(false);
      return;
    }

    if (opticalZoomAppliedRef.current && typeof caps?.zoom?.min === 'number') {
      await track
        .applyConstraints({ advanced: [{ zoom: Math.max(caps.zoom.min, 1) } as MediaTrackConstraintSet] })
        .catch(() => undefined);
      opticalZoomAppliedRef.current = false;
    }
    if (primaryDeviceIdRef.current && primaryDeviceIdRef.current !== selectedDeviceId) {
      const prevId = primaryDeviceIdRef.current;
      primaryDeviceIdRef.current = null;
      await startCamera(prevId);
    }
    setIsHardwareWideActive(false);
  }, [devices, selectedDeviceId, startCamera]);

  const stopCamera = useCallback(() => {
    streamGuardRef.current.cancel();
    stopMediaStream(streamRef.current);
    streamRef.current = null;
    opticalZoomAppliedRef.current = false;
    setHasOpticalWide(false);
    setIsHardwareWideActive(false);
    attachStream(null);
    setStatus('idle');
  }, [attachStream]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      streamGuardRef.current.cancel();
      stopMediaStream(streamRef.current);
      streamRef.current = null;
    };
  }, []);

  const hasHardwareWide = hasOpticalWide || Boolean(findUltraWideDevice(devices));

  return {
    videoRef,
    status,
    errorMessage,
    devices,
    selectedDeviceId,
    hasHardwareWide,
    isHardwareWideActive,
    startCamera,
    applyZoomMode,
    reattachStream,
    stopCamera,
  };
}
