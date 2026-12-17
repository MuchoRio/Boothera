import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Download, Share2, Smartphone, X } from 'lucide-react';
import {
  blobToDataUrl,
  canNativeShareFile,
  downloadBlobFile,
  shareExportFile,
  subscribeExportSaveSheet,
  type ExportDeliveryPayload,
} from '../engine/exportDelivery';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';

export function ExportSaveModal() {
  const [payload, setPayload] = useState<ExportDeliveryPayload | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => subscribeExportSaveSheet((nextPayload) => {
    setShareFeedback(null);
    setPayload(nextPayload);
  }), []);

  const isVideo = Boolean(payload?.blob.type.startsWith('video/'));

  useEffect(() => {
    if (!payload) {
      setPreviewUrl(null);
      return;
    }
    let cancelled = false;
    if (isVideo) {
      const objectUrl = URL.createObjectURL(payload.blob);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setPreviewUrl(null);
    blobToDataUrl(payload.blob)
      .then((dataUrl) => { if (!cancelled) setPreviewUrl(dataUrl); })
      .catch(() => {
        if (!cancelled) setPreviewUrl(URL.createObjectURL(payload.blob));
      });
    return () => { cancelled = true; };
  }, [isVideo, payload]);

  const handleClose = useCallback(() => {
    setPayload(null);
    setShareFeedback(null);
  }, []);

  useDialogFocusTrap(dialogRef, Boolean(payload), handleClose);

  const supportsShare = useMemo(
    () => (payload ? canNativeShareFile(payload.blob, payload.filename) : false),
    [payload],
  );

  if (!payload) return null;

  const hintText = isVideo
    ? 'Tap Save / Share below to save to Photos or Files, or use Download File.'
    : payload.env.inAppName
      ? `Opened in ${payload.env.inAppName}: press & hold the image below and choose Save to Photos, or tap Share.`
      : 'Press & hold the image below to Save to Photos, or tap Save / Share below.';

  const handleShare = async () => {
    if (!payload || isSharing) return;
    setIsSharing(true);
    setShareFeedback(null);
    const result = await shareExportFile(payload.blob, payload.filename);
    setIsSharing(false);
    if (result === 'shared') {
      setShareFeedback('Shared! Saved to your device.');
    } else if (result === 'failed' || result === 'unsupported') {
      setShareFeedback('Share was unavailable here. Press & hold the photo above to save.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="hb-drawer-in flex w-full max-w-md flex-col rounded-2xl border p-4 shadow-2xl sm:p-5"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
            >
              <Smartphone className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 id={titleId} className="text-sm font-bold leading-snug">
                {isVideo ? 'Save Your Motion Clip' : 'Save Your Photo'}
              </h2>
              <p className="font-mono-tabular truncate text-[11px]" style={{ color: 'var(--hb-muted)' }}>
                {payload.filename}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close save sheet"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p
          id={descId}
          className="mt-3 rounded-xl border px-3 py-2 text-xs leading-relaxed"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          {hintText}
        </p>

        <div
          className="mt-3 flex min-h-[180px] max-h-[50dvh] items-center justify-center overflow-auto rounded-xl border p-2"
          style={{ backgroundColor: '#161514', borderColor: 'var(--hb-border)' }}
        >
          {previewUrl ? (
            isVideo ? (
              <video
                src={previewUrl}
                controls
                playsInline
                loop
                muted
                className="mx-auto block max-h-[46dvh] w-auto max-w-full rounded-lg shadow-md"
              />
            ) : (
              <img
                src={previewUrl}
                alt={payload.filename}
                className="mx-auto block max-h-[46dvh] w-auto max-w-full rounded-lg object-contain shadow-md"
                style={{ WebkitTouchCallout: 'default', userSelect: 'auto' }}
              />
            )
          ) : (
            <span className="text-xs text-white/70">Preparing preview...</span>
          )}
        </div>

        {shareFeedback && (
          <p role="status" className="mt-2.5 text-center text-xs font-medium" style={{ color: 'var(--hb-muted)' }}>
            {shareFeedback}
          </p>
        )}

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {supportsShare && (
            <button
              type="button"
              disabled={isSharing}
              onClick={handleShare}
              className="inline-flex h-11 flex-1 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-bold disabled:opacity-45"
              style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
            >
              <Share2 className="h-4 w-4" />
              <span>{isSharing ? 'Opening Share...' : isVideo ? 'Share / Save Video' : 'Save / Share to Photos'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => downloadBlobFile(payload.blob, payload.filename)}
            className={`inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-xs font-semibold ${
              supportsShare ? '' : 'flex-1'
            }`}
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <Download className="h-4 w-4" />
            <span>Download File</span>
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-full border px-4 text-xs font-semibold"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
