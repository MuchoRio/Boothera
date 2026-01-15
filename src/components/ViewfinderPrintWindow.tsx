import {
  STAGGER_FACTORS,
  computePrintWindowRect,
  getPrintWindowFontSpec,
  getPrintWindowToneSpec,
} from '../config/printWindowConfig';
import type { PrintWindowConfig } from '../types/booth';

interface ViewfinderPrintWindowProps {
  printWindow: PrintWindowConfig;
}

export function ViewfinderPrintWindow({ printWindow }: ViewfinderPrintWindowProps) {
  if (!printWindow.enabled) {
    return null;
  }

  const box = computePrintWindowRect(0, 0, 100, 100, printWindow);
  const spec = getPrintWindowToneSpec(printWindow.tone);
  const fontSpec = getPrintWindowFontSpec(printWindow.noteFont);
  const rawLines = printWindow.noteText.replace(/\r/g, '').split('\n').slice(0, 4);
  const hasNotes = rawLines.some((line) => line.trim().length > 0);

  const outerStripStyle: React.CSSProperties | null = spec.outerFilter
    ? { backdropFilter: spec.outerFilter, WebkitBackdropFilter: spec.outerFilter }
    : null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {outerStripStyle && (
        <>
          <div className="absolute inset-x-0 top-0" style={{ ...outerStripStyle, height: `${box.y}%` }} />
          <div
            className="absolute inset-x-0"
            style={{
              ...outerStripStyle,
              top: `${box.y + box.height}%`,
              height: `${Math.max(0, 100 - box.y - box.height)}%`,
            }}
          />
          <div
            className="absolute left-0"
            style={{ ...outerStripStyle, top: `${box.y}%`, width: `${box.x}%`, height: `${box.height}%` }}
          />
          <div
            className="absolute"
            style={{
              ...outerStripStyle,
              left: `${box.x + box.width}%`,
              top: `${box.y}%`,
              width: `${Math.max(0, 100 - box.x - box.width)}%`,
              height: `${box.height}%`,
            }}
          />
        </>
      )}

      <div
        className="absolute overflow-hidden"
        style={{
          left: `${box.x}%`,
          top: `${box.y}%`,
          width: `${box.width}%`,
          height: `${box.height}%`,
          backdropFilter: spec.outerFilter ? undefined : spec.insetFilter,
          WebkitBackdropFilter: spec.outerFilter ? undefined : spec.insetFilter,
          backgroundColor: spec.insetWashRgba ?? 'transparent',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
          border: '1px solid rgba(15, 13, 11, 0.55)',
          borderBottom: '2px solid rgba(235, 232, 224, 0.75)',
        }}
      >
        <div
          className="absolute inset-x-0 top-0 h-[4%]"
          style={{ background: 'linear-gradient(to bottom, rgba(15,13,11,0.85), rgba(15,13,11,0))' }}
        />
        <div
          className="absolute inset-0"
          style={{
            opacity: Math.min(0.28, spec.fineGrainAlpha * 2.2),
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 0)',
            backgroundSize: '3px 3px',
          }}
        />
      </div>

      {hasNotes && (
        <div
          className="font-handwritten absolute font-bold text-white"
          style={{
            left: `${box.noteX}%`,
            top: `${box.noteStartY}%`,
            width: `${box.noteMaxWidth}%`,
            fontFamily: fontSpec.cssFamily,
            fontSize: 'clamp(13px, 2.3vw, 24px)',
            lineHeight: 1.38,
            textShadow: '0 2px 6px rgba(0, 0, 0, 0.58)',
          }}
        >
          {rawLines.map((line, idx) => {
            if (!line.trim()) {
              return <div key={idx} className="h-[1.2em]" />;
            }
            const factor = printWindow.staggeredNote ? (STAGGER_FACTORS[idx] ?? 0.3) : 0;
            const shiftPct =
              box.noteSide === 'right' ? factor * 100 : (0.28 - factor * 0.5) * 100;
            return (
              <div key={idx} style={{ paddingLeft: `${Math.max(0, shiftPct)}%` }}>
                {line}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
