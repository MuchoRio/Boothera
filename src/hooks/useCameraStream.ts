import { useCallback, useEffect, useRef, useState } from 'react';
import { createRunGuard } from '../engine/runGuard';
import type { CameraStatus } from '../types/booth';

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

  const [status, setStatus] = useState<CameraStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [devices, setDevices] = useState<CameraDeviceOption[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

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
      const videoConstraint: MediaTrackConstraints = targetDevice
        ? { deviceId: { exact: targetDevice }, width: { ideal: 1280 }, height: { ideal: 960 } }
        : { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } };

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraint,
          audio: false,
        });
        if (!mountedRef.current || !streamGuardRef.current.isCurrent(reqId)) {
          stopMediaStream(stream);
          return;
        }
        streamRef.current = stream;
        attachStream(stream);
        setStatus('ready');

        const activeTrack = stream.getVideoTracks()[0];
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

  const stopCamera = useCallback(() => {
    streamGuardRef.current.cancel();
    stopMediaStream(streamRef.current);
    streamRef.current = null;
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

  return {
    videoRef,
    status,
    errorMessage,
    devices,
    selectedDeviceId,
    startCamera,
    reattachStream,
    stopCamera,
  };
}
