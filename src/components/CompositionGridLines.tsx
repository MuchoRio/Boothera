export function CompositionGridLines() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute inset-y-0 left-1/3 w-px bg-white/30" />
      <div className="absolute inset-y-0 left-2/3 w-px bg-white/30" />
      <div className="absolute inset-x-0 top-1/3 h-px bg-white/30" />
      <div className="absolute inset-x-0 top-2/3 h-px bg-white/30" />
    </div>
  );
}
