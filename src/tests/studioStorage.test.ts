import { describe, expect, it } from 'vitest';
import {
  STUDIO_MEDIA_KEYS,
  STUDIO_STORAGE_KEYS,
  mediaGet,
  mediaSetChecked,
  storageDelete,
  storageGet,
  storageSet,
  storageSetChecked,
} from '../engine/studioStorage';

describe('studioStorage', () => {
  it('degrades gracefully when IndexedDB is unavailable in Node/headless test runtimes', async () => {
    await expect(storageSet(STUDIO_STORAGE_KEYS.appMode, { hasEnteredBooth: true })).resolves.toBeUndefined();
    await expect(storageSetChecked(STUDIO_STORAGE_KEYS.appMode, { hasEnteredBooth: true })).resolves.toEqual({ ok: true });
    await expect(storageGet(STUDIO_STORAGE_KEYS.appMode)).resolves.toBeNull();
    await expect(mediaSetChecked(STUDIO_MEDIA_KEYS.poseMedia, { userShots: [] })).resolves.toEqual({ ok: true });
    await expect(mediaGet(STUDIO_MEDIA_KEYS.poseMedia)).resolves.toBeNull();
    await expect(storageDelete(STUDIO_STORAGE_KEYS.appMode)).resolves.toBeUndefined();
  });
});
