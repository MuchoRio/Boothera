export const CAMERA_ZOOM_MIN = 0.5;
export const CAMERA_ZOOM_DEFAULT = 1;
export const CAMERA_ZOOM_MAX = 4;
export const CAMERA_ZOOM_STEP = 0.25;
export const CAMERA_ZOOM_PRESETS: ReadonlyArray<number> = [0.5, 1, 1.5, 2, 4];

export const CAMERA_BRIGHTNESS_MIN = 80;
export const CAMERA_BRIGHTNESS_MAX = 130;
export const CAMERA_BRIGHTNESS_DEFAULT = 100;

export function clampCameraZoom(value: number): number {
  if (!Number.isFinite(value)) return CAMERA_ZOOM_DEFAULT;
  const rounded = Math.round(value * 100) / 100;
  return Math.min(CAMERA_ZOOM_MAX, Math.max(CAMERA_ZOOM_MIN, rounded));
}

export function isWideZoom(zoom: number): boolean {
  return clampCameraZoom(zoom) < 0.999;
}

export function findUltraWideDevice<T extends { deviceId: string; label: string }>(
  devices: ReadonlyArray<T>,
): T | null {
  return devices.find(
    (d) => /ultra\s*-?\s*wide|0\.5x?|wide\s*angle/i.test(d.label) && !/telephoto/i.test(d.label),
  ) ?? null;
}

export function stepCameraZoom(current: number, direction: 1 | -1): number {
  return clampCameraZoom(clampCameraZoom(current) + direction * CAMERA_ZOOM_STEP);
}

export function clampCameraBrightness(value: number): number {
  if (!Number.isFinite(value)) return CAMERA_BRIGHTNESS_DEFAULT;
  return Math.min(CAMERA_BRIGHTNESS_MAX, Math.max(CAMERA_BRIGHTNESS_MIN, Math.round(value)));
}

export function formatZoomLabel(zoom: number): string {
  const safe = clampCameraZoom(zoom);
  const formatted = Number.isInteger(safe) ? String(safe) : String(safe).replace(/\.?0+$/, '');
  return `${formatted}x`;
}

export function composeVideoFilter(baseCssFilter: string, brightnessPct: number): string {
  const safeBrightness = clampCameraBrightness(brightnessPct);
  if (safeBrightness === CAMERA_BRIGHTNESS_DEFAULT) {
    return baseCssFilter;
  }
  const boost = `brightness(${(safeBrightness / 100).toFixed(2)})`;
  if (!baseCssFilter || baseCssFilter === 'none') {
    return boost;
  }
  return `${baseCssFilter} ${boost}`;
}

export function composeVideoTransform(mirror: boolean, zoom: number, hardwareZoomActive = false): string {
  const safeZoom = clampCameraZoom(zoom);
  const parts: string[] = [];
  if (mirror) parts.push('scaleX(-1)');
  if (!hardwareZoomActive && safeZoom > 1.001) parts.push(`scale(${safeZoom})`);
  return parts.length > 0 ? parts.join(' ') : 'none';
}
