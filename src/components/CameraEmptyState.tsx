import { Camera, Loader2, RefreshCw, Upload } from 'lucide-react';
import type { CameraStatus } from '../types/booth';

interface CameraEmptyStateProps {
  cameraStatus: CameraStatus;
  cameraError: string | null;
  onStartCamera: () => void;
  onTriggerUpload: () => void;
}

export function CameraEmptyState({
  cameraStatus,
  cameraError,
  onStartCamera,
  onTriggerUpload,
}: CameraEmptyStateProps) {
  let heading = 'Ready for your self-photo session';
  if (cameraStatus === 'requesting') {
    heading = 'Opening your camera...';
  } else if (cameraStatus === 'denied') {
    heading = 'Camera permission needed';
  } else if (cameraStatus === 'unavailable') {
    heading = 'No camera detected';
  }

  const isRetry = cameraStatus === 'denied' || cameraStatus === 'unavailable';

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
      <div
        className="max-w-sm rounded-2xl border p-5"
        style={{
          backgroundColor: 'var(--hb-surface)',
          borderColor: 'var(--hb-border)',
          color: 'var(--hb-ink)',
        }}
      >
        <div
          className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--hb-surface-alt)' }}
        >
          {cameraStatus === 'requesting' ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Camera className="h-5 w-5" />
          )}
        </div>
        <h2 className="text-sm font-bold">{heading}</h2>
        <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--hb-muted)' }}>
          {cameraError ??
            'Everything stays private in your browser. Turn on your webcam or import photos from your device.'}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={cameraStatus === 'requesting'}
            onClick={onStartCamera}
            className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 text-xs font-semibold transition-colors disabled:opacity-60"
            style={{
              backgroundColor: 'var(--hb-accent)',
              color: 'var(--hb-accent-ink)',
            }}
          >
            {isRetry ? <RefreshCw className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
            <span>{isRetry ? 'Retry Camera' : 'Enable Camera'}</span>
          </button>
          <button
            type="button"
            onClick={onTriggerUpload}
            className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-4 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--hb-surface-alt)',
              borderColor: 'var(--hb-border)',
              color: 'var(--hb-ink)',
            }}
          >
            <Upload className="h-4 w-4" />
            <span>Upload Photos</span>
          </button>
        </div>
      </div>
    </div>
  );
}
