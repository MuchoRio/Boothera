import { useEffect, useId, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import {
  DELETE_CONFIRM_OPTIONS,
  type DeleteConfirmChoice,
  type DeleteConfirmRequest,
} from '../engine/deleteConfirmPolicy';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';

interface DeleteConfirmModalProps {
  request: DeleteConfirmRequest | null;
  onCancel: () => void;
  onConfirm: (choice: DeleteConfirmChoice) => void;
}

export function DeleteConfirmModal({ request, onCancel, onConfirm }: DeleteConfirmModalProps) {
  const [selectedChoice, setSelectedChoice] = useState<DeleteConfirmChoice>('always');
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (request) setSelectedChoice('always');
  }, [request]);

  useDialogFocusTrap(dialogRef, Boolean(request), onCancel);

  if (!request) return null;

  const activeOption = DELETE_CONFIRM_OPTIONS.find((opt) => opt.id === selectedChoice) ?? DELETE_CONFIRM_OPTIONS[0]!;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="hb-drawer-in w-full max-w-md rounded-2xl border p-5 shadow-2xl"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: '#B91C1C', color: '#FFFFFF' }}
            >
              <Trash2 className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 id={titleId} className="text-sm font-bold leading-snug">
                {request.title}
              </h2>
              <p id={descId} className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--hb-muted)' }}>
                {request.message}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close delete confirmation"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="mt-4 space-y-2 rounded-xl border p-3"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
            Ask again
          </p>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3" role="group" aria-label="Delete alert frequency">
            {DELETE_CONFIRM_OPTIONS.map((opt) => {
              const active = selectedChoice === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedChoice(opt.id)}
                  className="h-9 shrink-0 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <p className="text-[11px] leading-snug" style={{ color: 'var(--hb-muted)' }}>
            {activeOption.hint} · Re-enable anytime from the header shield icon.
          </p>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full border px-4 text-xs font-semibold transition-colors"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(selectedChoice)}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full px-4 text-xs font-bold transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#B91C1C', color: '#FFFFFF' }}
          >
            {request.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
