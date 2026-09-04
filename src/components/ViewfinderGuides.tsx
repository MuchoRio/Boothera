import { getPoseForCut, getSoloGuideForCut } from '../config/frameOverlays';
import type { FrameOverlayId, SplitMode } from '../types/booth';

interface ViewfinderGuidesProps {
  splitMode: SplitMode;
  showSplitLine: boolean;
  frameOverlay: FrameOverlayId;
  cutIndex: number;
  activeSide: 'left' | 'right';
}

export function ViewfinderGuides({
  splitMode,
  showSplitLine,
  frameOverlay,
  cutIndex,
  activeSide,
}: ViewfinderGuidesProps) {
  const showLine = splitMode === 'half' && showSplitLine;
  const showCouplePose = splitMode === 'half' && frameOverlay === 'poses';
  const showSoloGuide = splitMode === 'full' && frameOverlay === 'solo-guides';
  const showEditorial = frameOverlay === 'editorial';

  if (!showLine && !showCouplePose && !showSoloGuide && !showEditorial) {
    return null;
  }

  const couplePose = getPoseForCut(cutIndex);
  const soloGuide = getSoloGuideForCut(cutIndex);
  const leftOpacity = activeSide === 'left' || splitMode === 'full' ? 0.92 : 0.48;
  const rightOpacity = activeSide === 'right' || splitMode === 'full' ? 0.92 : 0.48;
  const activeLabel = showCouplePose ? couplePose.label : showSoloGuide ? soloGuide.label : null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="h-full w-full">
        {showLine && (
          <line
            x1="200"
            y1="0"
            x2="200"
            y2="300"
            stroke="rgba(255, 255, 255, 0.85)"
            strokeWidth="1.5"
            strokeDasharray="6 5"
          />
        )}

        {showEditorial && (
          <g fill="none" stroke="rgba(255, 255, 255, 0.85)" strokeWidth="2" strokeLinecap="square">
            <path d="M 18 42 L 18 18 L 42 18" />
            <path d="M 358 18 L 382 18 L 382 42" />
            <path d="M 18 258 L 18 282 L 42 282" />
            <path d="M 358 282 L 382 282 L 382 258" />
          </g>
        )}

        {showCouplePose && (couplePose.id === 'big-heart' || couplePose.id === 'mini-heart') && (
          <g>
            <path
              d={
                couplePose.id === 'mini-heart'
                  ? 'M 200 128 C 188 108, 156 108, 156 134 C 156 158, 184 176, 200 192'
                  : 'M 200 108 C 180 74, 128 74, 128 118 C 128 158, 174 186, 200 212'
              }
              fill="none"
              stroke={`rgba(255, 255, 255, ${leftOpacity})`}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d={
                couplePose.id === 'mini-heart'
                  ? 'M 200 128 C 212 108, 244 108, 244 134 C 244 158, 216 176, 200 192'
                  : 'M 200 108 C 220 74, 272 74, 272 118 C 272 158, 226 186, 200 212'
              }
              fill="none"
              stroke={`rgba(255, 255, 255, ${rightOpacity})`}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {showCouplePose && couplePose.id === 'cheek-lean' && (
          <g fill="none" strokeWidth="2.5">
            <circle cx="150" cy="135" r="34" stroke={`rgba(255, 255, 255, ${leftOpacity})`} />
            <circle cx="250" cy="135" r="34" stroke={`rgba(255, 255, 255, ${rightOpacity})`} />
          </g>
        )}

        {showCouplePose && couplePose.id === 'side-peace' && (
          <g fill="none" strokeWidth="2.5" strokeLinecap="round">
            <path d="M 130 185 L 150 115 M 162 185 L 172 118" stroke={`rgba(255, 255, 255, ${leftOpacity})`} />
            <path d="M 270 185 L 250 115 M 238 185 L 228 118" stroke={`rgba(255, 255, 255, ${rightOpacity})`} />
          </g>
        )}

        {showCouplePose && couplePose.id === 'shoulder-rest' && (
          <g fill="none" strokeWidth="2.5" strokeLinecap="round">
            <path d="M 120 190 Q 170 110 200 160" stroke={`rgba(255, 255, 255, ${leftOpacity})`} />
            <path d="M 280 190 Q 230 110 200 160" stroke={`rgba(255, 255, 255, ${rightOpacity})`} />
          </g>
        )}

        {showCouplePose && couplePose.id === 'frame-hug' && (
          <g fill="none" strokeWidth="2.5" strokeLinecap="round">
            <path d="M 120 120 Q 150 95 200 125" stroke={`rgba(255, 255, 255, ${leftOpacity})`} />
            <path d="M 280 120 Q 250 95 200 125" stroke={`rgba(255, 255, 255, ${rightOpacity})`} />
          </g>
        )}

        {showSoloGuide && (
          <g fill="none" stroke="rgba(255, 255, 255, 0.85)" strokeWidth="2" strokeDasharray="6 5">
            {soloGuide.id === 'portrait-oval' && <ellipse cx="200" cy="142" rx="72" ry="96" />}
            {soloGuide.id === 'thirds' && (
              <>
                <line x1="133" y1="0" x2="133" y2="300" />
                <line x1="267" y1="0" x2="267" y2="300" />
                <line x1="0" y1="100" x2="400" y2="100" />
                <line x1="0" y1="200" x2="400" y2="200" />
              </>
            )}
            {soloGuide.id === 'headroom' && (
              <>
                <line x1="70" y1="84" x2="330" y2="84" />
                <line x1="200" y1="45" x2="200" y2="255" />
              </>
            )}
            {soloGuide.id === 'closeup' && <circle cx="200" cy="150" r="80" />}
            {soloGuide.id === 'soft-tilt' && <line x1="95" y1="74" x2="310" y2="128" />}
            {soloGuide.id === 'wide-frame' && <rect x="46" y="36" width="308" height="228" rx="6" />}
          </g>
        )}
      </svg>

      {activeLabel && (
        <span className="font-mono-tabular absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white">
          Cut {String(cutIndex + 1).padStart(2, '0')}: {activeLabel}
        </span>
      )}
    </div>
  );
}
