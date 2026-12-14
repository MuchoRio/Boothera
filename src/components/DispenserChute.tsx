import type { ReactNode, RefObject } from 'react';

interface DispenserChuteProps {
  isDelivering: boolean;
  statusText?: string;
  isLive?: boolean;
  toolbar?: ReactNode;
  overlay?: ReactNode;
  scrollableViewport?: boolean;
  viewportRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}

export function DispenserChute({
  isDelivering,
  statusText,
  isLive = false,
  toolbar,
  overlay,
  scrollableViewport = false,
  viewportRef,
  children,
}: DispenserChuteProps) {
  const displayStatus = statusText ?? (isDelivering ? 'PRINTING' : 'READY');

  return (
    <div
      className="rounded-2xl border p-3 sm:p-3.5"
      style={{ backgroundColor: 'var(--hb-chute-bezel)', borderColor: 'var(--hb-border)' }}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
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
            className={`h-2 w-2 rounded-full ${isLive ? 'animate-pulse' : ''}`}
            style={{ backgroundColor: 'var(--hb-accent)' }}
          />
          <span>{displayStatus}</span>
        </span>
      </div>

      {toolbar && <div className="mb-2.5">{toolbar}</div>}

      <div
        aria-hidden="true"
        className="mx-auto mb-1.5 h-2.5 w-full rounded-full bg-[#151413]"
      />

      <div className="relative overflow-hidden rounded-lg bg-[#161514]">
        <div
          ref={viewportRef}
          className={`flex min-h-[220px] items-start justify-center pt-2 pb-3 ${
            scrollableViewport ? 'max-h-[min(60dvh,560px)] sm:max-h-[min(62dvh,600px)] overflow-y-auto px-1.5 sm:px-3 scroll-smooth' : 'overflow-hidden px-3'
          }`}
        >
          <div
            data-delivering={isDelivering ? 'true' : 'false'}
            className={`flex w-full items-center justify-center ${isDelivering ? 'hb-strip-deliver' : ''}`}
          >
            {children}
          </div>
        </div>
        {overlay}
      </div>
    </div>
  );
}
