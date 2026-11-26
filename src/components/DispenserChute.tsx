import type { ReactNode } from 'react';

interface DispenserChuteProps {
  isDelivering: boolean;
  children: ReactNode;
}

export function DispenserChute({ isDelivering, children }: DispenserChuteProps) {
  return (
    <div
      className="rounded-2xl border p-4 sm:p-5"
      style={{ backgroundColor: 'var(--hb-chute-bezel)', borderColor: 'var(--hb-border)' }}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span
          className="font-mono-tabular text-[11px] font-bold tracking-[0.16em] uppercase"
          style={{ color: 'var(--hb-muted)' }}
        >
          35MM PRINT TRAY
        </span>
        <span
          className="font-mono-tabular inline-flex items-center gap-1.5 text-[11px] font-semibold"
          style={{ color: 'var(--hb-accent)' }}
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: 'var(--hb-accent)' }}
          />
          <span>{isDelivering ? 'PRINTING' : 'READY'}</span>
        </span>
      </div>

      <div
        aria-hidden="true"
        className="mx-auto mb-1.5 h-2.5 w-full rounded-full bg-[#151413]"
      />

      <div className="flex min-h-[210px] items-start justify-center overflow-hidden rounded-lg bg-[#161514] px-3 pt-2 pb-5">
        <div
          data-delivering={isDelivering ? 'true' : 'false'}
          className={`flex w-full items-center justify-center ${isDelivering ? 'hb-strip-deliver' : ''}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
