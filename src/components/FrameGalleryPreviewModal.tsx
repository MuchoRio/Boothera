import { useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';
import type { FrameGalleryTemplate } from '../config/frameGallery';
import { renderCustomPngFramePreview } from '../engine/customFrameStorage';
import { renderFrameTemplatePreview } from '../engine/frameGalleryArt';
import { computeStripGeometry } from '../engine/layoutMath';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';
import type { LayoutId } from '../types/booth';

export type FramePreviewTarget =
  | { kind: 'template'; template: FrameGalleryTemplate }
  | { kind: 'custom'; id: string; title: string; layoutId: LayoutId; dataUrl: string };

interface FrameGalleryPreviewModalProps {
  target: FramePreviewTarget | null;
  previewMode: 'empty' | 'sample';
  onChangePreviewMode: (mode: 'empty' | 'sample') => void;
  onClose: () => void;
  onUseFrame: (target: FramePreviewTarget) => void;
}

export function FrameGalleryPreviewModal({
  target,
  previewMode,
  onChangePreviewMode,
  onClose,
  onUseFrame,
}: FrameGalleryPreviewModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useDialogFocusTrap(dialogRef, Boolean(target), onClose);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !target) return;
    let cancelled = false;
    const compute = (layout: Parameters<typeof computeStripGeometry>[0], s: number, cs?: Parameters<typeof computeStripGeometry>[3]) =>
      computeStripGeometry(layout, s, 'full', cs);
    if (target.kind === 'template') {
      renderFrameTemplatePreview(canvas, target.template, previewMode, 0.72, compute);
    } else {
      renderCustomPngFramePreview(canvas, target.layoutId, target.dataUrl, previewMode, 0.72, compute, () => cancelled);
    }
    return () => { cancelled = true; };
  }, [previewMode, target]);

  if (!target) return null;
  const title = target.kind === 'template' ? target.template.title : target.title;
  const subtitle = target.kind === 'template'
    ? target.template.subtitle
    : `Custom transparent PNG frame mapped to ${target.layoutId} layout`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="frame-preview-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
      >
        <div className="flex items-start justify-between gap-3 border-b px-4 py-3" style={{ borderColor: 'var(--hb-border)' }}>
          <div className="min-w-0">
            <h2 id="frame-preview-title" className="truncate text-sm font-bold">{title}</h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--hb-muted)' }}>{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close frame preview"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="flex flex-1 items-center justify-center overflow-auto p-5"
          style={{ backgroundColor: 'var(--hb-surface-alt)' }}
        >
          <canvas
            ref={canvasRef}
            className="max-h-[58dvh] w-auto rounded-lg shadow-lg"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t px-4 py-3" style={{ borderColor: 'var(--hb-border)' }}>
          <div
            role="group"
            aria-label="Preview fill mode"
            className="inline-flex rounded-xl border p-0.5"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            {([
              { id: 'empty' as const, label: 'Empty Cutouts' },
              { id: 'sample' as const, label: 'Sample Photos' },
            ]).map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={previewMode === m.id}
                onClick={() => onChangePreviewMode(m.id)}
                className="h-7 shrink-0 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: previewMode === m.id ? 'var(--hb-ink)' : 'transparent',
                  color: previewMode === m.id ? 'var(--hb-surface)' : 'var(--hb-muted)',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onUseFrame(target)}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
          >
            <Check className="h-3.5 w-3.5" />
            Use This Frame
          </button>
        </div>
      </div>
    </div>
  );
}
