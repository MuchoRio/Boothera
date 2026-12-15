const DB_NAME = 'boothera-studio-db';
const STORE_NAME = 'kv';
const MEDIA_STORE_NAME = 'media';
const DB_VERSION = 2;

export type StudioStoreName = typeof STORE_NAME | typeof MEDIA_STORE_NAME;

export interface StorageWriteResult {
  ok: boolean;
  quotaExceeded?: boolean;
  error?: string;
}

export const STUDIO_STORAGE_KEYS = {
  appMode: 'boothera:app-mode:v1',
  studioSettings: 'boothera:studio-settings:v1',
  poseSession: 'boothera:pose-session:v1',
  classicSession: 'boothera:classic-session:v1',
} as const;

export const STUDIO_MEDIA_KEYS = {
  poseMedia: 'boothera:pose-media:v2',
  classicMedia: 'boothera:classic-media:v2',
  studioSettingsMedia: 'boothera:studio-settings-media:v1',
  customFrames: 'boothera:custom-frames:v1',
} as const;

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openStudioDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
        if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) {
          db.createObjectStore(MEDIA_STORE_NAME);
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        db.onclose = () => {
          dbPromise = null;
        };
        resolve(db);
      };
      request.onerror = () => {
        dbPromise = null;
        resolve(null);
      };
      request.onblocked = () => {
        dbPromise = null;
        resolve(null);
      };
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });

  return dbPromise;
}

export async function storageGet<T>(key: string, storeName: StudioStoreName = STORE_NAME): Promise<T | null> {
  const db = await openStudioDatabase();
  if (!db) return null;

  return new Promise<T | null>((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function storageSetChecked<T>(
  key: string,
  value: T,
  storeName: StudioStoreName = STORE_NAME,
): Promise<StorageWriteResult> {
  const db = await openStudioDatabase();
  if (!db) return { ok: true };

  return new Promise<StorageWriteResult>((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.put(value, key);
      let settled = false;
      const finish = (res: StorageWriteResult) => {
        if (settled) return;
        settled = true;
        resolve(res);
      };
      tx.oncomplete = () => finish({ ok: true });
      req.onerror = () => {
        const err = req.error;
        const quotaExceeded = err?.name === 'QuotaExceededError';
        finish({ ok: false, quotaExceeded, error: err?.message ?? 'Storage write failed.' });
      };
      tx.onabort = () => {
        const err = tx.error;
        const quotaExceeded = err?.name === 'QuotaExceededError';
        finish({ ok: false, quotaExceeded, error: err?.message ?? 'Storage transaction aborted.' });
      };
    } catch (err) {
      const quotaExceeded = err instanceof DOMException && err.name === 'QuotaExceededError';
      resolve({
        ok: false,
        quotaExceeded,
        error: err instanceof Error ? err.message : 'Storage write failed.',
      });
    }
  });
}

export async function storageSet<T>(key: string, value: T, storeName: StudioStoreName = STORE_NAME): Promise<void> {
  await storageSetChecked(key, value, storeName);
}

export function mediaGet<T>(key: string): Promise<T | null> {
  return storageGet<T>(key, MEDIA_STORE_NAME);
}

export function mediaSetChecked<T>(key: string, value: T): Promise<StorageWriteResult> {
  return storageSetChecked(key, value, MEDIA_STORE_NAME);
}

export async function storageDelete(key: string, storeName: StudioStoreName = STORE_NAME): Promise<void> {
  const db = await openStudioDatabase();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}
