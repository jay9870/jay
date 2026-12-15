import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  Query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
  DocumentData,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface FirestoreDocMeta {
  createdAt?: Timestamp | unknown;
  ownerUid: string;
  ownerEmail?: string;
}

export function toSafeDocId(raw: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return 'doc_empty';
  if (/^[a-zA-Z0-9_-]{1,128}$/.test(trimmed)) return trimmed;
  let hash = 0;
  for (let i = 0; i < trimmed.length; i += 1) {
    hash = (hash * 31 + trimmed.charCodeAt(i)) >>> 0;
  }
  const base = trimmed
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 96);
  const suffix = hash.toString(36);
  return `${base || 'doc'}_${suffix}`.slice(0, 128);
}

export function stripUndefined<T>(value: T): T {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    return value;
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (v !== undefined) {
      out[k] = stripUndefined(v);
    }
  }
  return out as T;
}

export function canonicalize(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalize(v)).join(',')}]`;
  }
  const keys = Object.keys(value as Record<string, unknown>)
    .filter((k) => (value as Record<string, unknown>)[k] !== undefined)
    .sort();
  return `{${keys
    .map((k) => `${JSON.stringify(k)}:${canonicalize((value as Record<string, unknown>)[k])}`)
    .join(',')}}`;
}

export function clampStr(val: unknown, maxLen: number): string {
  const s = typeof val === 'string' ? val : String(val ?? '');
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

export function buildQueryForCollection(
  colName: string,
  opts: { isAdmin: boolean; uid: string; email?: string | null }
): Query<DocumentData>[] {
  const colRef = collection(db, colName);
  if (opts.isAdmin) {
    return [query(colRef, limit(500))];
  }
  if (
    colName === 'diamonds' ||
    colName === 'gemstones' ||
    colName === 'jewellery' ||
    colName === 'app_config' ||
    colName === 'supplier_feeds'
  ) {
    return [query(colRef, where('visibility', '==', 'catalog'), limit(500))];
  }
  if (
    colName === 'users' ||
    colName === 'client_markups' ||
    colName === 'customer_permissions' ||
    colName === 'supplier_permissions'
  ) {
    const queries: Query<DocumentData>[] = [query(colRef, where('ownerUid', '==', opts.uid), limit(100))];
    const cleanEmail = (opts.email || '').trim().toLowerCase();
    if (cleanEmail) {
      queries.push(query(colRef, where('ownerEmail', '==', cleanEmail), limit(100)));
    }
    return queries;
  }
  return [query(colRef, where('ownerUid', '==', opts.uid), limit(200))];
}

export function subscribeMergedQueries(
  colName: string,
  queries: Query<DocumentData>[],
  onData: (docs: Array<{ docId: string; data: DocumentData }>, isFirstEmit: boolean) => void,
  onError: (err: Error) => void
): () => void {
  const queryMaps = queries.map(() => new Map<string, DocumentData>());
  const loadedFlags = queries.map(() => false);
  let emittedOnce = false;

  const emitMerged = () => {
    if (!loadedFlags.every(Boolean)) return;
    const merged = new Map<string, DocumentData>();
    for (const m of queryMaps) {
      for (const [id, data] of m.entries()) {
        merged.set(id, data);
      }
    }
    const list = Array.from(merged.entries()).map(([docId, data]) => ({ docId, data }));
    const first = !emittedOnce;
    emittedOnce = true;
    onData(list, first);
  };

  const unsubs = queries.map((q, idx) =>
    onSnapshot(
      q,
      (snap) => {
        const nextMap = new Map<string, DocumentData>();
        snap.docs.forEach((d) => {
          nextMap.set(d.id, d.data());
        });
        queryMaps[idx] = nextMap;
        loadedFlags[idx] = true;
        emitMerged();
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, colName);
        } catch (wrapped) {
          onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    )
  );

  return () => {
    unsubs.forEach((u) => u());
  };
}

export interface SyncDiffEntry {
  docId: string;
  docData: Record<string, unknown>;
  canonical: string;
  ownerEmail?: string;
}

export async function commitCollectionDiff(params: {
  colName: string;
  desired: SyncDiffEntry[];
  lastSynced: Map<string, string>;
  docMeta: Map<string, FirestoreDocMeta>;
  currentUid: string;
  allowDeletes: boolean;
}): Promise<void> {
  const { colName, desired, lastSynced, docMeta, currentUid, allowDeletes } = params;
  const desiredMap = new Map<string, SyncDiffEntry>();
  for (const item of desired) {
    desiredMap.set(item.docId, item);
  }

  const ops: Array<
    | { type: 'create'; docId: string; data: Record<string, unknown> }
    | { type: 'update'; docId: string; data: Record<string, unknown> }
    | { type: 'delete'; docId: string }
  > = [];

  for (const [docId, entry] of desiredMap.entries()) {
    const prevCanonical = lastSynced.get(docId);
    if (prevCanonical === entry.canonical) continue;
    let meta = docMeta.get(docId);
    if ((meta && !meta.createdAt) || (!meta && colName === 'app_config')) {
      try {
        const existingSnap = await getDoc(doc(db, colName, docId));
        if (existingSnap.exists()) {
          const d = existingSnap.data();
          meta = {
            createdAt: d.createdAt,
            ownerUid: String(d.ownerUid || meta?.ownerUid || currentUid),
            ownerEmail: typeof d.ownerEmail === 'string' ? d.ownerEmail : meta?.ownerEmail,
          };
          docMeta.set(docId, meta);
        }
      } catch {
        // ignore if doc doesn't exist yet
      }
    }
    if (meta && meta.createdAt) {
      ops.push({
        type: 'update',
        docId,
        data: stripUndefined({
          ...entry.docData,
          ownerUid: meta.ownerUid || currentUid,
          ...(meta.ownerEmail || entry.ownerEmail
            ? { ownerEmail: meta.ownerEmail || entry.ownerEmail }
            : {}),
          createdAt: meta.createdAt,
          updatedAt: serverTimestamp(),
        }),
      });
    } else {
      ops.push({
        type: 'create',
        docId,
        data: stripUndefined({
          ...entry.docData,
          ownerUid: meta?.ownerUid || currentUid,
          ...(entry.ownerEmail ? { ownerEmail: entry.ownerEmail } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }),
      });
    }
  }

  if (allowDeletes) {
    for (const prevId of lastSynced.keys()) {
      if (!desiredMap.has(prevId)) {
        ops.push({ type: 'delete', docId: prevId });
      }
    }
  }

  if (ops.length === 0) return;

  // Optimistically record canonical state to avoid duplicate scheduled writes
  const nextSynced = new Map<string, string>();
  for (const [docId, entry] of desiredMap.entries()) {
    nextSynced.set(docId, entry.canonical);
  }
  if (!allowDeletes) {
    for (const [prevId, prevVal] of lastSynced.entries()) {
      if (!nextSynced.has(prevId)) nextSynced.set(prevId, prevVal);
    }
  }
  lastSynced.clear();
  for (const [k, v] of nextSynced.entries()) {
    lastSynced.set(k, v);
  }

  const CHUNK_SIZE = 350;
  for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
    const chunk = ops.slice(i, i + CHUNK_SIZE);
    if (chunk.length === 1) {
      const op = chunk[0];
      const ref = doc(db, colName, op.docId);
      try {
        if (op.type === 'delete') {
          await deleteDoc(ref);
          docMeta.delete(op.docId);
        } else {
          await setDoc(ref, op.data);
          if (op.type === 'create') {
            docMeta.set(op.docId, {
              ownerUid: String(op.data.ownerUid || currentUid),
              ownerEmail: typeof op.data.ownerEmail === 'string' ? op.data.ownerEmail : undefined,
            });
          }
        }
      } catch (err) {
        handleFirestoreError(
          err,
          op.type === 'delete'
            ? OperationType.DELETE
            : op.type === 'update'
              ? OperationType.UPDATE
              : OperationType.CREATE,
          `${colName}/${op.docId}`
        );
      }
      continue;
    }

    const batch = writeBatch(db);
    for (const op of chunk) {
      const ref = doc(db, colName, op.docId);
      if (op.type === 'delete') {
        batch.delete(ref);
      } else {
        batch.set(ref, op.data);
      }
    }
    try {
      await batch.commit();
      for (const op of chunk) {
        if (op.type === 'delete') docMeta.delete(op.docId);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, colName);
    }
  }
}

export function subscribeUserWorkspace(
  uid: string,
  onData: (
    data: { watchlistIds: string[]; bagIds: string[] } | null,
    meta: FirestoreDocMeta | null,
    isFirstEmit: boolean
  ) => void,
  onError: (err: Error) => void
): () => void {
  let first = true;
  return onSnapshot(
    doc(db, 'user_workspaces', uid),
    (snap) => {
      const isFirst = first;
      first = false;
      if (!snap.exists()) {
        onData(null, null, isFirst);
        return;
      }
      const d = snap.data();
      onData(
        {
          watchlistIds: Array.isArray(d.watchlistIds) ? d.watchlistIds.map(String) : [],
          bagIds: Array.isArray(d.bagIds) ? d.bagIds.map(String) : [],
        },
        {
          ownerUid: String(d.ownerUid || uid),
          createdAt: d.createdAt,
        },
        isFirst
      );
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.GET, `user_workspaces/${uid}`);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveUserWorkspace(
  uid: string,
  watchlistIds: string[],
  bagIds: string[],
  meta: FirestoreDocMeta | null
): Promise<void> {
  const ref = doc(db, 'user_workspaces', uid);
  const cleanWatch = watchlistIds.slice(0, 500).map((x) => clampStr(x, 128));
  const cleanBag = bagIds.slice(0, 200).map((x) => clampStr(x, 128));
  try {
    if (meta && meta.createdAt) {
      await setDoc(ref, {
        ownerUid: meta.ownerUid || uid,
        watchlistIds: cleanWatch,
        bagIds: cleanBag,
        createdAt: meta.createdAt,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerUid: uid,
        watchlistIds: cleanWatch,
        bagIds: cleanBag,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `user_workspaces/${uid}`);
  }
}
