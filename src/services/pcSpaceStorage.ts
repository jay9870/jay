const DB_NAME = 'ddeal_pc_space_v1';
const DB_VERSION = 2;
const STORE_NAME = 'kv';
const META_STORE_NAME = 'meta';
const FOLDER_HANDLE_KEY = 'pc_workspace_dir_handle';
const WORKSPACE_FILE_NAME = 'ddeal-pc-workspace.json';
const LOCALSTORAGE_MIRROR_LIMIT = 380_000;
const BROADCAST_CHANNEL_NAME = 'ddeal_pc_space_live_v1';

const TAB_SENDER_ID = `tab-${Math.random().toString(36).slice(2, 10)}-${Date.now()}`;

export const PC_DATA_KEYS = [
  'ddeal_registered_users',
  'ddeal_diamonds_v1',
  'ddeal_gemstones_v1',
  'ddeal_jewellery_v1',
  'ddeal_kyc_applicants',
  'ddeal_markup_clients',
  'ddeal_supplier_markups_v1',
  'ddeal_stock_batches_v1',
  'ddeal_supplier_feeds_v1',
  'ddeal_supplier_upload_requests_v1',
  'ddeal_supplier_stock_v1',
  'ddeal_admin_master_stock_v1',
  'ddeal_customer_feed_permissions_v1',
  'ddeal_supplier_upload_permissions_v1',
  'ddeal_jewellery_custom_filters_v1',
  'ddeal_blocked_user_ids_v1',
  'ddeal_removed_user_ids_v1',
  'ddeal_rapaport_round_v1',
  'ddeal_rapaport_pear_v1',
  'ddeal_active_holds_v1',
  'ddeal_memos_v1',
  'ddeal_offers_v1',
  'ddeal_orders_v1',
  'ddeal_chat_messages_v1',
  'ddeal_watchlist_ids_v1',
  'ddeal_bag_ids_v1',
  'ddeal_supplier_transactions_v1',
  'ddeal_supplier_invoices_v1',
  'ddeal_blind_mode_v1',
  'ddeal_admin_mediation_only_v1',
  'ddeal_supplier_upload_access_v1',
  'ddeal_currency_v1',
  'ddeal_kyc_docs_v1',
  'ddeal_supplier_kyc_docs_v1',
  'ddeal_lang',
] as const;

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openPcDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
        if (!db.objectStoreNames.contains(META_STORE_NAME)) {
          db.createObjectStore(META_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function requestPersistentPcStorage(): Promise<boolean> {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      return await navigator.storage.persist();
    }
  } catch {
    // ignore
  }
  return false;
}

export function readSyncFallback<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    if (raw === '__CLEARED__') return null as unknown as T;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

export async function savePcKey(key: string, value: unknown): Promise<void> {
  const isCleared =
    value === null && (key === 'ddeal_rapaport_round_v1' || key === 'ddeal_rapaport_pear_v1');
  const serialized = isCleared ? '__CLEARED__' : JSON.stringify(value);

  try {
    if (serialized.length <= LOCALSTORAGE_MIRROR_LIMIT) {
      localStorage.setItem(key, serialized);
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore localStorage 5MB limit; IndexedDB holds full PC dataset
  }

  const db = await openPcDatabase();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(serialized, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function parseStoredEntry(v: unknown): unknown {
  if (typeof v === 'string') {
    if (v === '__CLEARED__') return null;
    try {
      return JSON.parse(v);
    } catch {
      return v;
    }
  }
  return v;
}

export async function loadAllPcKeys(): Promise<Record<string, unknown>> {
  const result: Record<string, unknown> = {};
  const db = await openPcDatabase();
  if (!db) return result;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) {
          resolve(result);
          return;
        }
        const k = String(cursor.key);
        if (cursor.value !== undefined) {
          result[k] = parseStoredEntry(cursor.value);
        }
        cursor.continue();
      };
      req.onerror = () => resolve(result);
    } catch {
      resolve(result);
    }
  });
}

export async function loadPcKeys(keys: string[]): Promise<Record<string, unknown>> {
  const result: Record<string, unknown> = {};
  const db = await openPcDatabase();
  if (!db) {
    keys.forEach((k) => {
      const raw = localStorage.getItem(k);
      if (raw !== null) result[k] = parseStoredEntry(raw);
    });
    return result;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      let pending = keys.length;
      if (pending === 0) {
        resolve(result);
        return;
      }
      keys.forEach((k) => {
        const req = store.get(k);
        req.onsuccess = () => {
          if (req.result !== undefined) {
            result[k] = parseStoredEntry(req.result);
          }
          pending -= 1;
          if (pending === 0) resolve(result);
        };
        req.onerror = () => {
          pending -= 1;
          if (pending === 0) resolve(result);
        };
      });
    } catch {
      resolve(result);
    }
  });
}

// Instant live sync across all browser tabs & installed PC PWA windows on the same origin
export function broadcastPcSpaceUpdate(keys: string[]): void {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      ch.postMessage({ senderId: TAB_SENDER_ID, keys, ts: Date.now() });
      ch.close();
    }
  } catch {
    // ignore
  }
  try {
    localStorage.setItem(
      'ddeal_pc_live_ping_v1',
      JSON.stringify({ senderId: TAB_SENDER_ID, keys, ts: Date.now() })
    );
  } catch {
    // ignore
  }
}

export function subscribePcSpaceUpdates(onRemoteKeys: (keys: string[]) => void): () => void {
  let channel: BroadcastChannel | null = null;

  const handlePayload = (payload: unknown) => {
    if (!payload || typeof payload !== 'object') return;
    const p = payload as { senderId?: string; keys?: string[] };
    if (p.senderId === TAB_SENDER_ID) return;
    if (Array.isArray(p.keys) && p.keys.length > 0) {
      onRemoteKeys(p.keys);
    }
  };

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      channel.onmessage = (e) => handlePayload(e.data);
    }
  } catch {
    channel = null;
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === 'ddeal_pc_live_ping_v1' && e.newValue) {
      try {
        handlePayload(JSON.parse(e.newValue));
      } catch {
        // ignore
      }
    }
  };

  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener('storage', onStorage);
    if (channel) {
      try {
        channel.close();
      } catch {
        // ignore
      }
    }
  };
}

export interface PcStorageStats {
  usedMB: string;
  quotaMB: string;
  persistent: boolean;
}

export async function getPcStorageStats(): Promise<PcStorageStats> {
  let usedBytes = 0;
  let quotaBytes = 0;
  let persistent = false;

  try {
    if (navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      usedBytes = est.usage || 0;
      quotaBytes = est.quota || 0;
    }
    if (navigator.storage?.persisted) {
      persistent = await navigator.storage.persisted();
    }
  } catch {
    // ignore
  }

  const toMB = (b: number) => (b > 0 ? (b / (1024 * 1024)).toFixed(1) : '0.0');
  return {
    usedMB: toMB(usedBytes),
    quotaMB: quotaBytes > 0 ? Math.round(quotaBytes / (1024 * 1024)).toLocaleString() : 'Local PC',
    persistent,
  };
}

// Direct PC Hard-Drive Folder Sync (Chrome / Edge File System Access API)
export interface PcDirectoryHandle {
  name: string;
  queryPermission?: (opts: { mode: 'read' | 'readwrite' }) => Promise<'granted' | 'denied' | 'prompt'>;
  requestPermission?: (opts: { mode: 'read' | 'readwrite' }) => Promise<'granted' | 'denied' | 'prompt'>;
  getFileHandle: (
    name: string,
    opts?: { create?: boolean }
  ) => Promise<{
    getFile: () => Promise<File>;
    createWritable: () => Promise<{
      write: (data: Blob | string) => Promise<void>;
      close: () => Promise<void>;
    }>;
  }>;
}

export function isPcFolderPickerSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker === 'function'
  );
}

export async function getSavedPcFolderHandle(): Promise<PcDirectoryHandle | null> {
  const db = await openPcDatabase();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(META_STORE_NAME, 'readonly');
      const req = tx.objectStore(META_STORE_NAME).get(FOLDER_HANDLE_KEY);
      req.onsuccess = () => resolve((req.result as PcDirectoryHandle) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function savePcFolderHandle(handle: PcDirectoryHandle | null): Promise<void> {
  const db = await openPcDatabase();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(META_STORE_NAME, 'readwrite');
      if (handle) {
        tx.objectStore(META_STORE_NAME).put(handle, FOLDER_HANDLE_KEY);
      } else {
        tx.objectStore(META_STORE_NAME).delete(FOLDER_HANDLE_KEY);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function pickPcFolderHandle(): Promise<{
  ok: boolean;
  handle?: PcDirectoryHandle;
  error?: string;
}> {
  if (!isPcFolderPickerSupported()) {
    return {
      ok: false,
      error: 'Direct PC folder linking requires Chrome or Edge on desktop. Use Save PC Backup instead.',
    };
  }
  try {
    const picker = (
      window as unknown as {
        showDirectoryPicker: (opts?: { mode?: 'read' | 'readwrite'; id?: string }) => Promise<PcDirectoryHandle>;
      }
    ).showDirectoryPicker;
    const handle = await picker({ mode: 'readwrite', id: 'ddeal_pc_space' });
    await savePcFolderHandle(handle);
    return { ok: true, handle };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('abort')) {
      return { ok: false, error: 'Folder selection was cancelled.' };
    }
    if (msg.toLowerCase().includes('frame') || msg.toLowerCase().includes('security')) {
      return {
        ok: false,
        error: 'Open DDEAL in its own browser tab or installed PC app to pick a PC folder.',
      };
    }
    return { ok: false, error: msg };
  }
}

export async function verifyPcFolderPermission(
  handle: PcDirectoryHandle,
  requestIfPrompt = false
): Promise<boolean> {
  try {
    if (handle.queryPermission) {
      const status = await handle.queryPermission({ mode: 'readwrite' });
      if (status === 'granted') return true;
      if (status === 'prompt' && requestIfPrompt && handle.requestPermission) {
        const next = await handle.requestPermission({ mode: 'readwrite' });
        return next === 'granted';
      }
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function writePcFolderSnapshot(
  handle: PcDirectoryHandle,
  snapshot: Record<string, unknown>
): Promise<boolean> {
  try {
    const granted = await verifyPcFolderPermission(handle, false);
    if (!granted) return false;
    const fileHandle = await handle.getFileHandle(WORKSPACE_FILE_NAME, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(buildPcBackupBlob(snapshot));
    await writable.close();
    return true;
  } catch {
    return false;
  }
}

export async function readPcFolderSnapshot(
  handle: PcDirectoryHandle
): Promise<Record<string, unknown> | null> {
  try {
    const granted = await verifyPcFolderPermission(handle, true);
    if (!granted) return null;
    const fileHandle = await handle.getFileHandle(WORKSPACE_FILE_NAME, { create: false });
    const file = await fileHandle.getFile();
    return await parsePcBackupFile(file);
  } catch {
    return null;
  }
}

export function buildPcBackupBlob(snapshot: Record<string, unknown>): Blob {
  const payload = {
    app: 'DDEAL',
    mode: 'pc-local-only',
    exportedAt: new Date().toISOString(),
    data: snapshot,
  };
  return new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
}

export async function parsePcBackupFile(file: File): Promise<Record<string, unknown>> {
  const text = await file.text();
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid backup file format.');
  }
  const data = (parsed as { data?: unknown }).data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Backup file is missing DDEAL data records.');
  }
  return data as Record<string, unknown>;
}
