import { describe, expect, it } from 'vitest';
import { MAX_UPLOAD_BYTES, assertImageUpload } from '../engine/captureFrame';

describe('assertImageUpload', () => {
  it('accepts valid image MIME types within the 15 MB limit', () => {
    expect(() =>
      assertImageUpload({ name: 'pose.jpg', type: 'image/jpeg', size: 1024 }),
    ).not.toThrow();
    expect(() =>
      assertImageUpload({ name: 'edge.png', type: 'image/png', size: MAX_UPLOAD_BYTES }),
    ).not.toThrow();
  });

  it('rejects non-image MIME types', () => {
    expect(() =>
      assertImageUpload({ name: 'doc.pdf', type: 'application/pdf', size: 1024 }),
    ).toThrow(/Unsupported file type/i);
    expect(() =>
      assertImageUpload({ name: 'notes.txt', type: 'text/plain', size: 128 }),
    ).toThrow(/Unsupported file type/i);
  });

  it('rejects image files exceeding MAX_UPLOAD_BYTES', () => {
    expect(() =>
      assertImageUpload({ name: 'huge.webp', type: 'image/webp', size: MAX_UPLOAD_BYTES + 1 }),
    ).toThrow(/15 MB/i);
  });
});
