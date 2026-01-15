import { getPoseForCut } from '../config/frameOverlays';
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
  const showPose = frameOverlay === 'poses';

  if (!showLine && !showPose) {
    return null;
  }

  const pose = getPoseForCut(cutIndex);
  const leftOpacity = activeSide === 'left' || splitMode === 'full' ? 0.92 : 0.48;
  const rightOpacity = activeSide === 'right' || splitMode === 'full' ? 0.92 : 0.48;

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

        {showPose && (pose.id === 'big-heart' || pose.id === 'mini-heart') && (
          <g>
            <path
              d={
                pose.id === 'mini-heart'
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
                pose.id === 'mini-heart'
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

        {showPose && pose.id === 'cheek-lean' && (
          <g fill="none" strokeWidth="2.5">
            <circle cx="150" cy="135" r="34" stroke={`rgba(255, 255, 255, ${leftOpacity})`} />
            <circle cx="250" cy="135" r="34" stroke={`rgba(255, 255, 255, ${rightOpacity})`} />
          </g>
        )}

        {showPose && pose.id === 'side-peace' && (
          <g fill="none" strokeWidth="2.5" strokeLinecap="round">
            <path d="M 130 185 L 150 115 M 162 185 L 172 118" stroke={`rgba(255, 255, 255, ${leftOpacity})`} />
            <path d="M 270 185 L 250 115 M 238 185 L 228 118" stroke={`rgba(255, 255, 255, ${rightOpacity})`} />
          </g>
        )}

        {showPose && pose.id === 'shoulder-rest' && (
          <g fill="none" strokeWidth="2.5" strokeLinecap="round">
            <path d="M 120 190 Q 170 110 200 160" stroke={`rgba(255, 255, 255, ${leftOpacity})`} />
            <path d="M 280 190 Q 230 110 200 160" stroke={`rgba(255, 255, 255, ${rightOpacity})`} />
          </g>
        )}

        {showPose && pose.id === 'frame-hug' && (
          <g fill="none" strokeWidth="2.5" strokeLinecap="round">
            <path d="M 120 120 Q 150 95 200 125" stroke={`rgba(255, 255, 255, ${leftOpacity})`} />
            <path d="M 280 120 Q 250 95 200 125" stroke={`rgba(255, 255, 255, ${rightOpacity})`} />
          </g>
        )}
      </svg>

      {showPose && (
        <span className="font-mono-tabular absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white">
          Cut {String(cutIndex + 1).padStart(2, '0')}: {pose.label}
        </span>
      )}
    </div>
  );
}
