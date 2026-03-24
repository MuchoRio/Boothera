import type { ReactNode } from 'react';

interface DispenserChuteProps {
  isDelivering: boolean;
  deliveryKey: number;
  children: ReactNode;
}

export function DispenserChute({ isDelivering, deliveryKey, children }: DispenserChuteProps) {
  return (
    <div
      className="flex flex-col items-center rounded-xl border px-3 pt-4 pb-5 sm:px-5"
      style={{ backgroundColor: 'var(--hb-chute-bg)', borderColor: 'var(--hb-border)' }}
    >
      <div
        className="relative z-10 -mb-2 w-40 border px-3 py-2 text-center shadow-xs"
        style={{
          backgroundColor: 'var(--hb-surface)',
          borderColor: 'var(--hb-ink)',
          boxShadow: '3px 3px 0 var(--hb-border)',
        }}
      >
        <p className="font-mono-tabular text-[10px] font-bold tracking-[0.18em] leading-tight uppercase">
          PHOTOS
          <br />
          DELIVERED
          <br />
          HERE
        </p>
      </div>

      <div
        className="hb-chute-stripes w-full max-w-[340px] rounded-sm border p-3 pt-5 shadow-sm"
        style={{
          borderColor: 'var(--hb-ink)',
          boxShadow: '4px 4px 0 var(--hb-border)',
        }}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-1.5 h-2.5 w-[92%] rounded-full border bg-[#121110]"
          style={{ borderColor: 'var(--hb-muted)' }}
        />

        <div className="flex min-h-[210px] items-start justify-center overflow-hidden rounded-xs border border-[#2c2925] bg-[#181716] px-3 pt-2 pb-4">
          <div
            key={deliveryKey}
            data-delivering={isDelivering ? 'true' : 'false'}
            className={`flex w-full justify-center ${isDelivering ? 'hb-strip-deliver' : ''}`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
