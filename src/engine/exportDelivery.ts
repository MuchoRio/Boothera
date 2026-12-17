export interface ExportEnvInfo {
  isIos: boolean;
  isInAppBrowser: boolean;
  inAppName: string | null;
  shouldUseSaveSheet: boolean;
}

export interface ExportDeliveryPayload {
  blob: Blob;
  filename: string;
  env: ExportEnvInfo;
}

export type ExportDeliveryOutcome = 'modal' | 'downloaded';
export type ShareFileResult = 'shared' | 'cancelled' | 'unsupported' | 'failed';

const IN_APP_PATTERNS: ReadonlyArray<{ pattern: RegExp; label: string }> = [
  { pattern: /Instagram/i, label: 'Instagram' },
  { pattern: /TikTok|BytedanceWebview|Musical_ly/i, label: 'TikTok' },
  { pattern: /FBAN|FBAV|FB_IAB/i, label: 'Facebook' },
  { pattern: /Line\//i, label: 'LINE' },
  { pattern: /Snapchat/i, label: 'Snapchat' },
  { pattern: /WhatsApp/i, label: 'WhatsApp' },
  { pattern: /Twitter|LinkedInApp|MicroMessenger|wv\)/i, label: 'In-App Browser' },
];

const BLOB_REVOKE_DELAY_MS = 60_000;

/** Detect iOS Safari and mobile in-app WebViews where <a download> fails or opens dead-end tabs. */
export function detectExportEnvironment(override?: {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
}): ExportEnvInfo {
  const ua = override?.userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  const platform = override?.platform ?? (typeof navigator !== 'undefined' ? navigator.platform : '');
  const maxTouchPoints = override?.maxTouchPoints ?? (typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0);

  const isIos = /iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
  const matchedInApp = IN_APP_PATTERNS.find((entry) => entry.pattern.test(ua));
  const inAppName = matchedInApp?.label ?? null;
  const isInAppBrowser = inAppName !== null;

  return {
    isIos,
    isInAppBrowser,
    inAppName,
    shouldUseSaveSheet: isIos || isInAppBrowser,
  };
}

/** Trigger standard anchor download with a safe 60-second blob URL lifetime. */
export function downloadBlobFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), BLOB_REVOKE_DELAY_MS);
}

/** Convert an exported Blob into a Data URL so iOS WKWebView long-press Save to Photos works cleanly. */
export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not encode image preview.'));
    };
    reader.onerror = () => reject(new Error('Could not read exported blob.'));
    reader.readAsDataURL(blob);
  });
}

function buildShareFile(blob: Blob, filename: string): File {
  const mime = blob.type || (filename.endsWith('.gif') ? 'image/gif' : filename.endsWith('.webm') || filename.endsWith('.mp4') ? 'video/mp4' : 'image/png');
  return new File([blob], filename, { type: mime });
}

export function canNativeShareFile(blob: Blob, filename: string): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function' || typeof File === 'undefined') {
    return false;
  }
  try {
    const file = buildShareFile(blob, filename);
    if (typeof navigator.canShare === 'function') {
      return navigator.canShare({ files: [file] });
    }
    return true;
  } catch {
    return false;
  }
}

export async function shareExportFile(blob: Blob, filename: string): Promise<ShareFileResult> {
  if (!canNativeShareFile(blob, filename)) return 'unsupported';
  try {
    const file = buildShareFile(blob, filename);
    await navigator.share({ files: [file], title: 'Boothera Photo' });
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
    return 'failed';
  }
}

type ExportSaveListener = (payload: ExportDeliveryPayload) => void;
let activeSaveListener: ExportSaveListener | null = null;

export function subscribeExportSaveSheet(listener: ExportSaveListener): () => void {
  activeSaveListener = listener;
  return () => {
    if (activeSaveListener === listener) activeSaveListener = null;
  };
}

/** Route exported files to the in-app Save Sheet on iOS/WebViews or download directly on desktop. */
export function deliverExportBlob(
  blob: Blob,
  filename: string,
  envOverride?: ExportEnvInfo,
): ExportDeliveryOutcome {
  const env = envOverride ?? detectExportEnvironment();
  if (env.shouldUseSaveSheet && activeSaveListener) {
    activeSaveListener({ blob, filename, env });
    return 'modal';
  }
  downloadBlobFile(blob, filename);
  return 'downloaded';
}
