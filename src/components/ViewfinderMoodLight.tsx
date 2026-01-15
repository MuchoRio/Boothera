import {
  computeMoodSpotCenter,
  getMoodLightPresetSpec,
  rgbaString,
} from '../engine/moodLightRenderer';
import type { MoodLightConfig } from '../types/booth';

interface ViewfinderMoodLightProps {
  moodLight: MoodLightConfig;
}

export function ViewfinderMoodLight({ moodLight }: ViewfinderMoodLightProps) {
  if (!moodLight.enabled) {
    return null;
  }

  const spec = getMoodLightPresetSpec(moodLight.preset);
  const intensity = Math.min(1, Math.max(0.3, moodLight.intensity));
  const { xPct, yPct } = computeMoodSpotCenter(0, 0, 100, 100, moodLight.spot);
  const spotOrigin = `${xPct}% ${yPct}%`;

  const surroundBg = `radial-gradient(circle at ${spotOrigin}, rgba(0, 0, 0, 0) 16%, ${rgbaString(spec.surroundRgba, intensity)} 84%)`;
  const colorEnd = spec.fullFrameTint
    ? rgbaString(spec.colorMid, intensity * 0.65)
    : 'rgba(0, 0, 0, 0)';
  const colorBg = `radial-gradient(circle at ${spotOrigin}, ${rgbaString(spec.colorCore, intensity)} 0%, ${rgbaString(spec.colorMid, intensity)} 42%, ${colorEnd} 80%)`;
  const bloomBg = `radial-gradient(circle at ${spotOrigin}, ${rgbaString(spec.bloomCore, intensity)} 0%, ${rgbaString(spec.bloomMid, intensity)} 40%, rgba(0, 0, 0, 0) 72%)`;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ background: surroundBg }} />
      <div
        className="absolute inset-0"
        style={{ background: colorBg, mixBlendMode: 'color' }}
      />
      <div
        className="absolute inset-0"
        style={{ background: bloomBg, mixBlendMode: 'screen' }}
      />
    </div>
  );
}
