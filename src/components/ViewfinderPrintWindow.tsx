import {
  STAGGER_FACTORS,
  computePrintWindowRect,
  getPrintWindowFontSpec,
  getPrintWindowToneSpec,
} from '../config/printWindowConfig';
import type { PrintWindowConfig } from '../types/booth';

interface ViewfinderPrintWindowProps {
  printWindow: PrintWindowConfig;
  isHalfSlot?: boolean;
  showNote?: boolean;
}

const ORGANIC_GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.65'/%3E%3C/svg%3E\")";

export function ViewfinderPrintWindow({
  printWindow,
  isHalfSlot = false,
  showNote = true,
}: ViewfinderPrintWindowProps) {
  if (!printWindow.enabled) {
    return null;
  }

  const box = computePrintWindowRect(0, 0, 100, 100, printWindow, isHalfSlot);
  const spec = getPrintWindowToneSpec(printWindow.tone);
  const fontSpec = getPrintWindowFontSpec(printWindow.noteFont);
  const isBoxOnly = printWindow.outputMode === 'box-only';
  const rawLines = printWindow.noteText.replace(/\r/g, '').split('\n').slice(0, 4);
  const hasNotes = rawLines.some((line) => line.trim().length > 0);

  const outerFilterStyle: React.CSSProperties | null = isBoxOnly
    ? { backgroundColor: 'rgba(12, 11, 10, 0.74)' }
    : spec.outerFilter
      ? { backdropFilter: spec.outerFilter, WebkitBackdropFilter: spec.outerFilter }
      : null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {outerFilterStyle && (
        <>
          <div className="absolute inset-x-0 top-0" style={{ ...outerFilterStyle, height: `${box.y}%` }} />
          <div
            className="absolute inset-x-0"
            style={{
              ...outerFilterStyle,
              top: `${box.y + box.height}%`,
              height: `${Math.max(0, 100 - box.y - box.height)}%`,
            }}
          />
          <div
            className="absolute left-0"
            style={{ ...outerFilterStyle, top: `${box.y}%`, width: `${box.x}%`, height: `${box.height}%` }}
          />
          <div
            className="absolute"
            style={{
              ...outerFilterStyle,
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
          border: isBoxOnly ? '1.5px solid rgba(255, 255, 255, 0.85)' : '1px solid rgba(15, 13, 11, 0.55)',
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
            opacity: Math.min(0.45, spec.fineGrainAlpha * 3.8),
            backgroundImage: ORGANIC_GRAIN_SVG,
            mixBlendMode: 'overlay',
          }}
        />
        {isBoxOnly && (
          <span className="font-mono-tabular absolute left-2 top-2 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            BOX ONLY
          </span>
        )}
      </div>

      {showNote && hasNotes && (
        <div
          className="font-handwritten absolute font-bold text-white"
          style={{
            left: `${isBoxOnly ? box.x + box.width * 0.08 : box.noteX}%`,
            top: `${isBoxOnly ? box.y + box.height * 0.66 : box.noteStartY}%`,
            width: `${isBoxOnly ? box.width * 0.84 : box.noteMaxWidth}%`,
            fontFamily: fontSpec.cssFamily,
            fontSize: isHalfSlot
              ? 'clamp(10px, 1.5vw, 15px)'
              : isBoxOnly
                ? 'clamp(11px, 1.8vw, 18px)'
                : 'clamp(13px, 2.3vw, 24px)',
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
              box.noteSide === 'right' || isBoxOnly ? factor * 100 : (0.28 - factor * 0.5) * 100;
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
