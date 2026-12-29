import type { LiveBlurSpec } from '../config/blurEffect';

export function LiveBlurRadialOverlay({ spec }: { spec: LiveBlurSpec }) {
  if (!spec.active || (spec.mode !== 'zoom' && spec.mode !== 'spin') || spec.zoomPerimeterBlurPx <= 0) return null;
  const mask = 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 20%, rgba(0,0,0,0.85) 72%, rgba(0,0,0,1) 100%)';
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2]"
      style={{
        backdropFilter: `blur(${spec.zoomPerimeterBlurPx}px)`,
        WebkitBackdropFilter: `blur(${spec.zoomPerimeterBlurPx}px)`,
        maskImage: mask,
        WebkitMaskImage: mask,
      }}
    />
  );
}
