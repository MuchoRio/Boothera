import { useEffect, useRef, useState } from 'react';
import { Check, ShieldCheck, ShieldOff } from 'lucide-react';
import {
  DELETE_CONFIRM_OPTIONS,
  type DeleteConfirmChoice,
  type DeleteConfirmStatus,
} from '../engine/deleteConfirmPolicy';

interface DeleteGuardMenuProps {
  status: DeleteConfirmStatus;
  onSelectChoice: (choice: DeleteConfirmChoice) => void;
}

export function DeleteGuardMenu({ status, onSelectChoice }: DeleteGuardMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Delete photo warning: ${status.label}`}
        aria-expanded={open}
        aria-haspopup="menu"
        title={`Delete Warning: ${status.label}`}
        className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors"
        style={{
          backgroundColor: 'var(--hb-surface)',
          borderColor: open ? 'var(--hb-accent)' : 'var(--hb-border)',
          color: status.active ? 'var(--hb-ink)' : 'var(--hb-muted)',
        }}
      >
        {status.active ? <ShieldCheck className="h-4 w-4" /> : <ShieldOff className="h-4 w-4" />}
        {!status.active && (
          <span
            aria-hidden="true"
            className="absolute right-1.5 bottom-1.5 h-2 w-2 rounded-full border border-white/80"
            style={{ backgroundColor: '#D97706' }}
          />
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Photo delete confirmation policy"
          className="hb-drawer-in absolute right-0 top-12 z-50 w-56 space-y-1 rounded-xl border p-2 shadow-xl"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
        >
          <div className="border-b px-2 pb-1.5" style={{ borderColor: 'var(--hb-border)' }}>
            <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
              Delete Warning
            </p>
            <p className="text-xs font-semibold" style={{ color: 'var(--hb-ink)' }}>
              {status.label}
            </p>
          </div>

          {DELETE_CONFIRM_OPTIONS.map((opt) => {
            const active = status.activeChoice === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  onSelectChoice(opt.id);
                  setOpen(false);
                }}
                className="flex h-9 w-full items-center justify-between gap-2 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-surface-alt)' : 'transparent',
                  color: 'var(--hb-ink)',
                }}
              >
                <span>{opt.label}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--hb-accent)' }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
