import type { MotionPlaybackStyle } from '../types/booth';
import { getMaxMotionFrameCount, getShotsAtMotionStep } from './motionCapture';
import { exportAnimatedStripGif, exportAnimatedStripVideo } from './motionExporter';
import { renderSampleMatchCanvas, type SampleMatchRenderOptions } from './sampleMatchRenderer';

function buildSampleMatchStamp(date = new Date()): string {
  return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}-${String(date.getHours()).padStart(2, '0')}${String(date.getMinutes()).padStart(2, '0')}`;
}

export async function exportSampleMatchPng(
  options: SampleMatchRenderOptions,
): Promise<{ blob: Blob; filename: string }> {
  const exportCanvas = document.createElement('canvas');
  await renderSampleMatchCanvas(exportCanvas, { ...options, scale: 2, selectedStickerId: null });
  const blob = await new Promise<Blob>((resolve, reject) => {
    exportCanvas.toBlob(
      (res) => (res ? resolve(res) : reject(new Error('Could not encode Pose Match PNG.'))),
      'image/png',
      1,
    );
  });
  return { blob, filename: `boothera-pose-${buildSampleMatchStamp(options.date)}.png` };
}

export async function exportSampleMatchMotion(
  options: SampleMatchRenderOptions,
  style: MotionPlaybackStyle,
  format: 'gif' | 'video',
): Promise<{ blob: Blob; filename: string }> {
  const frameCount = getMaxMotionFrameCount(options.userShots);
  const params = {
    frameCount,
    style,
    baseFilename: `boothera-pose-live-${buildSampleMatchStamp(options.date)}`,
    renderStepCanvas: async (targetCanvas: HTMLCanvasElement, stepIdx: number) => {
      const stepShots = getShotsAtMotionStep(options.userShots, stepIdx, 'loop', true);
      await renderSampleMatchCanvas(targetCanvas, { ...options, userShots: stepShots, scale: 1, selectedStickerId: null });
    },
  };
  return format === 'gif' ? exportAnimatedStripGif(params) : exportAnimatedStripVideo(params);
}
