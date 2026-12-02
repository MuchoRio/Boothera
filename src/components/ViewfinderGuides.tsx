import { getPoseForCut, getSoloGuideForCut } from '../config/frameOverlays';
import { getCouplePoseVector } from '../config/poseVectors';
import type { FrameOverlayId, SplitMode } from '../types/booth';

interface ViewfinderGuidesProps {
  splitMode: SplitMode;
  showSplitLine: boolean;
  frameOverlay: FrameOverlayId;
  cutIndex: number;
  activeSide: 'left' | 'right';
  customPoseIds?: ReadonlyArray<string>;
}

export function ViewfinderGuides({
  splitMode,
  showSplitLine,
  frameOverlay,
  cutIndex,
  activeSide,
  customPoseIds,
}: ViewfinderGuidesProps) {
  const showLine = splitMode === 'half' && showSplitLine;
  const showCouplePose = splitMode === 'half' && frameOverlay === 'poses';
  const showSoloGuide = splitMode === 'full' && frameOverlay === 'solo-guides';
  const showCorners = frameOverlay === 'editorial' || frameOverlay === 'vhs';

  if (!showLine && !showCouplePose && !showSoloGuide && !showCorners) {
    return null;
  }

  const couplePose = getPoseForCut(cutIndex, customPoseIds);
  const poseVector = getCouplePoseVector(couplePose.id);
  const soloGuide = getSoloGuideForCut(cutIndex, customPoseIds);
  const leftOpacity = activeSide === 'left' || splitMode === 'full' ? 0.94 : 0.52;
  const rightOpacity = activeSide === 'right' || splitMode === 'full' ? 0.94 : 0.52;
  const activeLabel = showCouplePose ? couplePose.label : showSoloGuide ? soloGuide.label : null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {showLine && (
        <div
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 border-l-[1.5px] border-dashed border-white/85"
          style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.45))' }}
        />
      )}

      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        style={{ filter: 'drop-shadow(0 1px 3px rgba(0, 0, 0, 0.72))' }}
      >
        {showCorners && (
          <g fill="none" stroke="rgba(255, 255, 255, 0.85)" strokeWidth="2" strokeLinecap="square">
            <path d="M 18 42 L 18 18 L 42 18" />
            <path d="M 358 18 L 382 18 L 382 42" />
            <path d="M 18 258 L 18 282 L 42 282" />
            <path d="M 358 282 L 382 282 L 382 258" />
          </g>
        )}

        {showCouplePose && (
          <g fill="none" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <g stroke={`rgba(255, 255, 255, ${leftOpacity})`}>
              {poseVector.leftPaths.map((d, idx) => (
                <path key={`l-${idx}`} d={d} />
              ))}
            </g>
            <g stroke={`rgba(255, 255, 255, ${rightOpacity})`}>
              {poseVector.rightPaths.map((d, idx) => (
                <path key={`r-${idx}`} d={d} />
              ))}
            </g>
            {poseVector.accentPaths && (
              <g stroke="rgba(255, 255, 255, 0.92)">
                {poseVector.accentPaths.map((d, idx) => (
                  <path key={`a-${idx}`} d={d} />
                ))}
              </g>
            )}
          </g>
        )}

        {showSoloGuide && (
          <g fill="none" stroke="rgba(255, 255, 255, 0.85)" strokeWidth="2" strokeDasharray="6 5">
            {soloGuide.id === 'portrait-oval' && <ellipse cx="200" cy="142" rx="72" ry="96" />}
            {soloGuide.id === 'thirds' && (
              <>
                <line x1="133" y1="0" x2="133" y2="300" /><line x1="267" y1="0" x2="267" y2="300" />
                <line x1="0" y1="100" x2="400" y2="100" /><line x1="0" y1="200" x2="400" y2="200" />
              </>
            )}
            {soloGuide.id === 'headroom' && (
              <><line x1="70" y1="84" x2="330" y2="84" /><line x1="200" y1="45" x2="200" y2="255" /></>
            )}
            {(soloGuide.id === 'closeup' || soloGuide.id === 'goofy-blep') && <circle cx="200" cy="150" r="80" />}
            {soloGuide.id === 'soft-tilt' && <line x1="95" y1="74" x2="310" y2="128" />}
            {soloGuide.id === 'chin-rest' && <path d="M 150 185 L 200 225 L 250 185" />}
            {(soloGuide.id === 'wide-frame' || soloGuide.id === 'cool-deadpan' || soloGuide.id === 'peace-pop') && (
              <rect x="46" y="36" width="308" height="228" rx="6" />
            )}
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
