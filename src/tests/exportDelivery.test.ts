import { describe, expect, it } from 'vitest';
import {
  deliverExportBlob,
  detectExportEnvironment,
  subscribeExportSaveSheet,
  type ExportDeliveryPayload,
} from '../engine/exportDelivery';

describe('exportDelivery', () => {
  it('detects iOS Safari, iPadOS touch desktop UA, and social in-app browsers accurately', () => {
    const igIos = detectExportEnvironment({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 Instagram 358.0.0.0.12',
    });
    expect(igIos).toEqual({
      isIos: true,
      isInAppBrowser: true,
      inAppName: 'Instagram',
      shouldUseSaveSheet: true,
    });

    const safariIos = detectExportEnvironment({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
    });
    expect(safariIos).toEqual({
      isIos: true,
      isInAppBrowser: false,
      inAppName: null,
      shouldUseSaveSheet: true,
    });

    const ipadDesktopUa = detectExportEnvironment({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
      platform: 'MacIntel',
      maxTouchPoints: 5,
    });
    expect(ipadDesktopUa.isIos).toBe(true);
    expect(ipadDesktopUa.shouldUseSaveSheet).toBe(true);

    const tiktokAndroid = detectExportEnvironment({
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 BytedanceWebview/d8a21c6',
    });
    expect(tiktokAndroid).toEqual({
      isIos: false,
      isInAppBrowser: true,
      inAppName: 'TikTok',
      shouldUseSaveSheet: true,
    });

    const macChrome = detectExportEnvironment({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
      platform: 'MacIntel',
      maxTouchPoints: 0,
    });
    expect(macChrome).toEqual({
      isIos: false,
      isInAppBrowser: false,
      inAppName: null,
      shouldUseSaveSheet: false,
    });

    const malformed = detectExportEnvironment({ userAgent: '', platform: '', maxTouchPoints: 0 });
    expect(malformed.shouldUseSaveSheet).toBe(false);
  });

  it('routes exports to subscribed save-sheet listener when shouldUseSaveSheet is true and unsubscribes cleanly', () => {
    const received: ExportDeliveryPayload[] = [];
    const unsubscribe = subscribeExportSaveSheet((payload) => {
      received.push(payload);
    });

    const blob = new Blob(['png-bytes'], { type: 'image/png' });
    const env = { isIos: true, isInAppBrowser: true, inAppName: 'Instagram', shouldUseSaveSheet: true };
    const outcome = deliverExportBlob(blob, 'boothera-test.png', env);

    expect(outcome).toBe('modal');
    expect(received).toHaveLength(1);
    expect(received[0]?.filename).toBe('boothera-test.png');
    expect(received[0]?.env.inAppName).toBe('Instagram');

    unsubscribe();
  });
});
