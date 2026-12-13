import { describe, expect, it } from 'vitest';
import { encodeGifFrames, encodeGifFramesFromBuffers } from '../engine/gifEncoder';
import {
  buildPlaybackSequence,
  getMaxMotionFrameCount,
  getShotsAtMotionStep,
  hasAnyMotionFrames,
} from '../engine/motionCapture';
import type { CapturedShot } from '../types/booth';

function makeSolidImageData(width: number, height: number, r: number, g: number, b: number): ImageData {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = 255;
  }
  return { width, height, data, colorSpace: 'srgb' } as ImageData;
}

describe('motionCapture & gifEncoder', () => {
  it('builds loop and boomerang playback sequences deterministically', () => {
    expect(buildPlaybackSequence(4, 'loop')).toEqual([0, 1, 2, 3]);
    expect(buildPlaybackSequence(4, 'boomerang')).toEqual([0, 1, 2, 3, 2, 1]);
    expect(buildPlaybackSequence(2, 'boomerang')).toEqual([0, 1]);
    expect(buildPlaybackSequence(0, 'loop')).toEqual([]);
  });

  it('detects animated shots and resolves mixed animated + static slots per step', () => {
    const animated: CapturedShot = {
      id: 'a1',
      dataUrl: 'data:image/png;base64,FINAL',
      motionFrames: ['data:image/jpeg;base64,F0', 'data:image/jpeg;base64,F1', 'data:image/jpeg;base64,F2'],
      source: 'camera',
      capturedAt: 1,
    };
    const staticShot: CapturedShot = {
      id: 'u1',
      dataUrl: 'data:image/png;base64,STATIC',
      source: 'upload',
      capturedAt: 2,
    };

    expect(hasAnyMotionFrames([staticShot, null])).toBe(false);
    expect(hasAnyMotionFrames([staticShot, animated])).toBe(true);
    expect(getMaxMotionFrameCount([staticShot, animated])).toBe(3);

    const step0 = getShotsAtMotionStep([staticShot, animated], 0, 'boomerang');
    const step3 = getShotsAtMotionStep([staticShot, animated], 3, 'boomerang');
    expect(step0[0]?.dataUrl).toBe('data:image/png;base64,STATIC');
    expect(step0[1]?.dataUrl).toBe('data:image/jpeg;base64,F0');
    expect(step3[1]?.dataUrl).toBe('data:image/jpeg;base64,F1');
  });

  it('encodes valid GIF89a binary frames with NETSCAPE2.0 loop extension and trailer', () => {
    const f1 = makeSolidImageData(12, 10, 255, 80, 120);
    const f2 = makeSolidImageData(12, 10, 40, 180, 220);
    const bytes = encodeGifFrames([f1, f2], 12, 10, 125);

    const header = String.fromCharCode(...bytes.slice(0, 6));
    expect(header).toBe('GIF89a');
    expect(bytes[bytes.length - 1]).toBe(0x3b);
    const decodedAscii = String.fromCharCode(...bytes.filter((b) => b >= 32 && b <= 126));
    expect(decodedAscii).toContain('NETSCAPE2.0');
  });

  it('handles multi-color gradients that exercise LZW dictionary growth and clear-code resets', () => {
    const makeGradient = (shift: number): ImageData => {
      const w = 64;
      const h = 64;
      const data = new Uint8ClampedArray(w * h * 4);
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
          const idx = (y * w + x) * 4;
          data[idx] = (x * 4 + shift) & 255;
          data[idx + 1] = (y * 4 + shift * 2) & 255;
          data[idx + 2] = ((x + y) * 3 + shift) & 255;
          data[idx + 3] = 255;
        }
      }
      return { width: w, height: h, data, colorSpace: 'srgb' } as ImageData;
    };

    const bytes = encodeGifFrames([makeGradient(0), makeGradient(45)], 64, 64, 125);
    expect(String.fromCharCode(...bytes.slice(0, 6))).toBe('GIF89a');
    expect(bytes[bytes.length - 1]).toBe(0x3b);
    expect(bytes.length).toBeGreaterThan(1000);

    const directBytes = encodeGifFramesFromBuffers([makeGradient(0).data, makeGradient(45).data], 64, 64, 125);
    expect(directBytes).toEqual(bytes);
  });

  it('clamps shorter slots smoothly during boomerang export steps without mid-cycle wraps', () => {
    const longer: CapturedShot = {
      id: 'long',
      dataUrl: 'data:image/jpeg;base64,L',
      motionFrames: ['F0', 'F1', 'F2', 'F3'],
      source: 'camera',
      capturedAt: 1,
    };
    const shorter: CapturedShot = {
      id: 'short',
      dataUrl: 'data:image/jpeg;base64,S',
      motionFrames: ['S0', 'S1', 'S2'],
      source: 'camera',
      capturedAt: 2,
    };
    const seq = buildPlaybackSequence(4, 'boomerang');
    const shortTrace = seq.map((step) => getShotsAtMotionStep([longer, shorter], step, 'loop', true)[1]?.dataUrl);
    expect(shortTrace).toEqual(['S0', 'S1', 'S2', 'S2', 'S2', 'S1']);
  });
});
