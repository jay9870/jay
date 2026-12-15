import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  ActiveHold,
  AdminMasterStockRow,
  ChatMessage,
  ClientMarkupRule,
  CustomerFeedPermission,
  DiamondItem,
  GemstoneItem,
  JewelleryCustomFilterOptions,
  JewelleryItem,
  KycApplicantRecord,
  MemoRecord,
  OfferRecord,
  OrderRecord,
  RapaportSheetMeta,
  RegisteredUser,
  StockBatchRecord,
  SupplierFeedRecord,
  SupplierInvoiceRecord,
  SupplierMarkupRule,
  SupplierStockItem,
  SupplierTransactionRecord,
  SupplierUploadPermission,
  SupplierUploadRequest,
} from '../types';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
} from '../services/firebase';
import {
  appConfigToSyncEntry,
  diamondFromFirestore,
  diamondToSyncEntry,
  gemFromFirestore,
  gemToSyncEntry,
  jewelFromFirestore,
  jewelToSyncEntry,
  tradeRecordFromFirestore,
  tradeRecordToSyncEntry,
  userFromFirestore,
  userToSyncEntry,
} from '../services/ddealCloudMappers';
import {
  buildQueryForCollection,
  canonicalize,
  commitCollectionDiff,
  FirestoreDocMeta,
  saveUserWorkspace,
  subscribeMergedQueries,
  subscribeUserWorkspace,
  SyncDiffEntry,
  toSafeDocId,
} from '../services/firestoreSync';

export interface FirebaseUserSummary {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
}

export interface CloudSyncStateBridge {
  diamonds: DiamondItem[];
  setDiamonds: React.Dispatch<React.SetStateAction<DiamondItem[]>>;
  gemstones: GemstoneItem[];
  setGemstones: React.Dispatch<React.SetStateAction<GemstoneItem[]>>;
  jewellery: JewelleryItem[];
  setJewellery: React.Dispatch<React.SetStateAction<JewelleryItem[]>>;
  registeredUsers: RegisteredUser[];
  setRegisteredUsers: React.Dispatch<React.SetStateAction<RegisteredUser[]>>;
  kycApplicants: KycApplicantRecord[];
  setKycApplicants: React.Dispatch<React.SetStateAction<KycApplicantRecord[]>>;
  activeHolds: ActiveHold[];
  setActiveHolds: React.Dispatch<React.SetStateAction<ActiveHold[]>>;
  memos: MemoRecord[];
  setMemos: React.Dispatch<React.SetStateAction<MemoRecord[]>>;
  offers: OfferRecord[];
  setOffers: React.Dispatch<React.SetStateAction<OfferRecord[]>>;
  orders: OrderRecord[];
  setOrders: React.Dispatch<React.SetStateAction<OrderRecord[]>>;
  chatMessages: ChatMessage[];
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  supplierFeeds: SupplierFeedRecord[];
  setSupplierFeeds: React.Dispatch<React.SetStateAction<SupplierFeedRecord[]>>;
  markupClients: ClientMarkupRule[];
  setMarkupClients: React.Dispatch<React.SetStateAction<ClientMarkupRule[]>>;
  customerFeedPermissions: Record<string, CustomerFeedPermission>;
  setCustomerFeedPermissions: React.Dispatch<React.SetStateAction<Record<string, CustomerFeedPermission>>>;
  supplierUploadPermissions: Record<string, SupplierUploadPermission>;
  setSupplierUploadPermissions: React.Dispatch<React.SetStateAction<Record<string, SupplierUploadPermission>>>;
  supplierUploadRequests: SupplierUploadRequest[];
  setSupplierUploadRequests: React.Dispatch<React.SetStateAction<SupplierUploadRequest[]>>;
  supplierStock: SupplierStockItem[];
  setSupplierStock: React.Dispatch<React.SetStateAction<SupplierStockItem[]>>;
  supplierTransactions: SupplierTransactionRecord[];
  setSupplierTransactions: React.Dispatch<React.SetStateAction<SupplierTransactionRecord[]>>;
  supplierInvoices: SupplierInvoiceRecord[];
  setSupplierInvoices: React.Dispatch<React.SetStateAction<SupplierInvoiceRecord[]>>;
  supplierMarkups: SupplierMarkupRule[];
  setSupplierMarkups: React.Dispatch<React.SetStateAction<SupplierMarkupRule[]>>;
  stockBatches: StockBatchRecord[];
  setStockBatches: React.Dispatch<React.SetStateAction<StockBatchRecord[]>>;
  adminMasterStock: AdminMasterStockRow[];
  setAdminMasterStock: React.Dispatch<React.SetStateAction<AdminMasterStockRow[]>>;
  jewelleryCustomFilters: JewelleryCustomFilterOptions;
  setJewelleryCustomFilters: React.Dispatch<React.SetStateAction<JewelleryCustomFilterOptions>>;
  rapaportRoundSheet: RapaportSheetMeta | null;
  setRapaportRoundSheet: React.Dispatch<React.SetStateAction<RapaportSheetMeta | null>>;
  rapaportPearSheet: RapaportSheetMeta | null;
  setRapaportPearSheet: React.Dispatch<React.SetStateAction<RapaportSheetMeta | null>>;
  blindMode: boolean;
  setBlindMode: React.Dispatch<React.SetStateAction<boolean>>;
  adminMediationOnly: boolean;
  setAdminMediationOnly: React.Dispatch<React.SetStateAction<boolean>>;
  supplierUploadAccess: 'diamonds' | 'all';
  setSupplierUploadAccessState: React.Dispatch<React.SetStateAction<'diamonds' | 'all'>>;
  blockedUserIds: string[];
  setBlockedUserIds: React.Dispatch<React.SetStateAction<string[]>>;
  removedUserIds: string[];
  setRemovedUserIds: React.Dispatch<React.SetStateAction<string[]>>;
  watchlistIds: string[];
  setWatchlistIds: React.Dispatch<React.SetStateAction<string[]>>;
  bagIds: string[];
  setBagIds: React.Dispatch<React.SetStateAction<string[]>>;
}

function toUserSummary(user: User | null): FirebaseUserSummary | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: (user.email || '').trim().toLowerCase(),
    displayName: user.displayName || user.email || 'Member',
    emailVerified: Boolean(user.emailVerified),
  };
}

export function useFirestoreCloudSync(bridge: CloudSyncStateBridge, enabled = false) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUserSummary | null>(() =>
    toUserSummary(auth.currentUser)
  );
  const [authReady, setAuthReady] = useState(false);
  const [isAdminsDoc, setIsAdminsDoc] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [cloudSyncError, setCloudSyncError] = useState<Error | null>(null);
  const [hydratedTick, setHydratedTick] = useState(0);

  const hydratedRef = useRef<Set<string>>(new Set());
  const lastSyncedRef = useRef<Map<string, Map<string, string>>>(new Map());
  const docMetaRef = useRef<Map<string, Map<string, FirestoreDocMeta>>>(new Map());
  const workspaceMetaRef = useRef<FirestoreDocMeta | null>(null);
  const workspaceCanonicalRef = useRef<string>('');
  const latestBridgeRef = useRef(bridge);
  latestBridgeRef.current = bridge;

  const getColLastSynced = (col: string) => {
    let m = lastSyncedRef.current.get(col);
    if (!m) {
      m = new Map<string, string>();
      lastSyncedRef.current.set(col, m);
    }
    return m;
  };

  const getColMeta = (col: string) => {
    let m = docMetaRef.current.get(col);
    if (!m) {
      m = new Map<string, FirestoreDocMeta>();
      docMetaRef.current.set(col, m);
    }
    return m;
  };

  useEffect(() => {
    if (!enabled) {
      setFirebaseUser(null);
      setIsAdminsDoc(false);
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (u) => {
      const summary = toUserSummary(u);
      setFirebaseUser(summary);
      if (summary && summary.emailVerified && summary.email !== BOOTSTRAPPED_ADMIN_EMAIL) {
        try {
          const snap = await getDoc(doc(db, 'admins', summary.uid));
          setIsAdminsDoc(snap.exists());
        } catch {
          setIsAdminsDoc(false);
        }
      } else {
        setIsAdminsDoc(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [enabled]);

  const cloudSyncActive = Boolean(enabled && firebaseUser && firebaseUser.emailVerified);
  const isFirebaseAdmin = Boolean(
    cloudSyncActive &&
      firebaseUser &&
      (firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL || isAdminsDoc)
  );

  // Lookup email for userId/supplierCode so Admin-created records link to buyer/supplier's Google email
  const emailByKey = (rawKey?: string): string | undefined => {
    if (!rawKey) return undefined;
    const clean = rawKey.trim().toLowerCase();
    const found = latestBridgeRef.current.registeredUsers.find(
      (u) =>
        u.userId.trim().toLowerCase() === clean ||
        u.email.trim().toLowerCase() === clean ||
        u.id.trim().toLowerCase() === clean
    );
    const email = found?.email?.trim().toLowerCase();
    return email || undefined;
  };

  const nonAdminOwnerEmail =
    !isFirebaseAdmin && firebaseUser?.email ? firebaseUser.email.toLowerCase() : undefined;

  // Build desired entries per collection
  const buildDesiredFor = (col: string): SyncDiffEntry[] => {
    const b = latestBridgeRef.current;
    switch (col) {
      case 'diamonds':
        return b.diamonds.map(diamondToSyncEntry);
      case 'gemstones':
        return b.gemstones.map(gemToSyncEntry);
      case 'jewellery':
        return b.jewellery.map(jewelToSyncEntry);
      case 'users':
        return b.registeredUsers
          .filter((u) => {
            if (isFirebaseAdmin) return true;
            if (u.role === 'admin') return false;
            const uEmail = (u.email || '').trim().toLowerCase();
            return !u.approved || (Boolean(nonAdminOwnerEmail) && uEmail === nonAdminOwnerEmail);
          })
          .map((u) => {
            const entry = userToSyncEntry(u);
            if (nonAdminOwnerEmail && entry.ownerEmail !== nonAdminOwnerEmail) {
              return {
                ...entry,
                ownerEmail: nonAdminOwnerEmail,
                canonical: canonicalize({ ...entry.docData, ownerEmail: nonAdminOwnerEmail }),
              };
            }
            return entry;
          });
      case 'kyc_applicants':
        return b.kycApplicants.map((k) =>
          tradeRecordToSyncEntry(k.id, k, {
            status: k.status,
            ownerEmail: nonAdminOwnerEmail || emailByKey(k.userId),
          })
        );
      case 'holds':
        return b.activeHolds.map((h) =>
          tradeRecordToSyncEntry(h.itemId, h, {
            status: h.status || 'Pending Review',
            ownerEmail: nonAdminOwnerEmail,
          })
        );
      case 'memos':
        return b.memos.map((m) =>
          tradeRecordToSyncEntry(m.id, m, { status: m.status, ownerEmail: nonAdminOwnerEmail })
        );
      case 'offers':
        return b.offers.map((o) =>
          tradeRecordToSyncEntry(o.id, o, { status: o.status, ownerEmail: nonAdminOwnerEmail })
        );
      case 'orders':
        return b.orders.map((o) =>
          tradeRecordToSyncEntry(o.id, o, { status: o.status, ownerEmail: nonAdminOwnerEmail })
        );
      case 'chat_messages':
        return b.chatMessages.map((c) =>
          tradeRecordToSyncEntry(c.id, c, { status: c.sender, ownerEmail: nonAdminOwnerEmail })
        );
      case 'supplier_feeds':
        return b.supplierFeeds.map((f) => appConfigToSyncEntry(f.id, { item: f }));
      case 'client_markups':
        return b.markupClients.map((c) =>
          tradeRecordToSyncEntry(c.id, c, { ownerEmail: emailByKey(c.userId) })
        );
      case 'customer_permissions':
        return Object.values(b.customerFeedPermissions).map((p) =>
          tradeRecordToSyncEntry(p.customerKey, p, { ownerEmail: emailByKey(p.userId) })
        );
      case 'supplier_permissions':
        return Object.values(b.supplierUploadPermissions).map((p) =>
          tradeRecordToSyncEntry(p.supplierKey, p, { ownerEmail: emailByKey(p.supplierCode) })
        );
      case 'supplier_requests':
        return b.supplierUploadRequests.map((r) =>
          tradeRecordToSyncEntry(r.id, r, {
            status: r.status,
            ownerEmail: nonAdminOwnerEmail || emailByKey(r.supplierCode),
          })
        );
      case 'supplier_stock':
        return b.supplierStock.map((s) =>
          tradeRecordToSyncEntry(s.id, s, { status: s.status, ownerEmail: nonAdminOwnerEmail })
        );
      case 'supplier_transactions':
        return b.supplierTransactions.map((t) =>
          tradeRecordToSyncEntry(t.id, t, { status: t.type })
        );
      case 'supplier_invoices':
        return b.supplierInvoices.map((inv) =>
          tradeRecordToSyncEntry(inv.id, inv, { status: inv.status })
        );
      case 'supplier_markups':
        return b.supplierMarkups.map((r) => tradeRecordToSyncEntry(r.id, r));
      case 'stock_batches':
        return b.stockBatches.map((batch) =>
          tradeRecordToSyncEntry(batch.id, batch, { status: batch.status })
        );
      case 'admin_master_stock':
        return b.adminMasterStock.map((row) =>
          tradeRecordToSyncEntry(row.id, row, { status: row.statusBadge })
        );
      case 'app_config': {
        const entries: SyncDiffEntry[] = [
          appConfigToSyncEntry('jewellery_filters', { filters: b.jewelleryCustomFilters }),
          appConfigToSyncEntry('trade_settings', {
            blindMode: b.blindMode,
            adminMediationOnly: b.adminMediationOnly,
            supplierUploadAccess: b.supplierUploadAccess,
            blockedUserIds: b.blockedUserIds,
            removedUserIds: b.removedUserIds,
          }),
        ];
        const cfgMeta = getColMeta('app_config');
        if (
          cfgMeta.has('rapaport_round') ||
          !b.rapaportRoundSheet ||
          b.rapaportRoundSheet.fileName !== 'Rapaport_Round_Dec_04_2026.pdf'
        ) {
          entries.push(
            appConfigToSyncEntry('rapaport_round', {
              cleared: b.rapaportRoundSheet === null,
              sheet: b.rapaportRoundSheet,
            })
          );
        }
        if (
          cfgMeta.has('rapaport_pear') ||
          !b.rapaportPearSheet ||
          b.rapaportPearSheet.fileName !== 'Rapaport_Pear_Fancy_Dec_04_2026.pdf'
        ) {
          entries.push(
            appConfigToSyncEntry('rapaport_pear', {
              cleared: b.rapaportPearSheet === null,
              sheet: b.rapaportPearSheet,
            })
          );
        }
        return entries;
      }
      default:
        return [];
    }
  };

  // Real-time listeners for all collections
  useEffect(() => {
    if (!authReady || !cloudSyncActive || !firebaseUser) {
      hydratedRef.current.clear();
      lastSyncedRef.current.clear();
      docMetaRef.current.clear();
      workspaceMetaRef.current = null;
      workspaceCanonicalRef.current = '';
      return;
    }

    const uid = firebaseUser.uid;
    const email = firebaseUser.email;
    const unsubs: Array<() => void> = [];

    const attachCollection = <T,>(
      colName: string,
      fromDoc: (docId: string, data: Record<string, unknown>) => T | null,
      toEntry: (item: T) => SyncDiffEntry,
      applyItems: (items: T[], docs: Array<{ docId: string; data: Record<string, unknown> }>) => void,
      shouldSeedWhenEmpty: () => boolean
    ) => {
      const queries = buildQueryForCollection(colName, {
        isAdmin: isFirebaseAdmin,
        uid,
        email,
      });
      const unsub = subscribeMergedQueries(
        colName,
        queries,
        (docs, isFirstEmit) => {
          const metaMap = getColMeta(colName);
          metaMap.clear();
          const parsed: T[] = [];
          const syncedMap = getColLastSynced(colName);

          docs.forEach(({ docId, data }) => {
            metaMap.set(docId, {
              createdAt: data.createdAt,
              ownerUid: String(data.ownerUid || uid),
              ownerEmail: typeof data.ownerEmail === 'string' ? data.ownerEmail : undefined,
            });
            const item = fromDoc(docId, data);
            if (item !== null) parsed.push(item);
          });

          if (isFirstEmit && docs.length === 0 && isFirebaseAdmin && shouldSeedWhenEmpty()) {
            syncedMap.clear();
            hydratedRef.current.add(colName);
            setHydratedTick((t) => t + 1);
            return;
          }

          syncedMap.clear();
          parsed.forEach((item) => {
            const entry = toEntry(item);
            syncedMap.set(entry.docId, entry.canonical);
          });

          hydratedRef.current.add(colName);
          applyItems(parsed, docs);
          setHydratedTick((t) => t + 1);
        },
        (err) => {
          setCloudSyncError(err);
        }
      );
      unsubs.push(unsub);
    };

    attachCollection<DiamondItem>(
      'diamonds',
      (id, d) => diamondFromFirestore(id, d),
      diamondToSyncEntry,
      (items) => latestBridgeRef.current.setDiamonds(items),
      () => latestBridgeRef.current.diamonds.length > 0
    );

    attachCollection<GemstoneItem>(
      'gemstones',
      (id, d) => gemFromFirestore(id, d),
      gemToSyncEntry,
      (items) => latestBridgeRef.current.setGemstones(items),
      () => latestBridgeRef.current.gemstones.length > 0
    );

    attachCollection<JewelleryItem>(
      'jewellery',
      (id, d) => jewelFromFirestore(id, d),
      jewelToSyncEntry,
      (items) => latestBridgeRef.current.setJewellery(items),
      () => latestBridgeRef.current.jewellery.length > 0
    );

    attachCollection<RegisteredUser>(
      'users',
      (id, d) => userFromFirestore(id, d),
      userToSyncEntry,
      (items) => {
        latestBridgeRef.current.setRegisteredUsers((prev) => {
          if (isFirebaseAdmin) {
            return items.length > 0 ? items : prev;
          }
          const adminFallback = prev.filter((u) => u.role === 'admin');
          return [...adminFallback, ...items];
        });
      },
      () => latestBridgeRef.current.registeredUsers.length > 0
    );

    attachCollection<KycApplicantRecord>(
      'kyc_applicants',
      (_id, d) => tradeRecordFromFirestore<KycApplicantRecord>(d),
      (k) => tradeRecordToSyncEntry(k.id, k, { status: k.status, ownerEmail: emailByKey(k.userId) }),
      (items) => latestBridgeRef.current.setKycApplicants(items),
      () => latestBridgeRef.current.kycApplicants.length > 0
    );

    attachCollection<ActiveHold>(
      'holds',
      (_id, d) => tradeRecordFromFirestore<ActiveHold>(d),
      (h) => tradeRecordToSyncEntry(h.itemId, h, { status: h.status || 'Pending Review' }),
      (items) => latestBridgeRef.current.setActiveHolds(items),
      () => latestBridgeRef.current.activeHolds.length > 0
    );

    attachCollection<MemoRecord>(
      'memos',
      (_id, d) => tradeRecordFromFirestore<MemoRecord>(d),
      (m) => tradeRecordToSyncEntry(m.id, m, { status: m.status }),
      (items) => latestBridgeRef.current.setMemos(items),
      () => latestBridgeRef.current.memos.length > 0
    );

    attachCollection<OfferRecord>(
      'offers',
      (_id, d) => tradeRecordFromFirestore<OfferRecord>(d),
      (o) => tradeRecordToSyncEntry(o.id, o, { status: o.status }),
      (items) => latestBridgeRef.current.setOffers(items),
      () => latestBridgeRef.current.offers.length > 0
    );

    attachCollection<OrderRecord>(
      'orders',
      (_id, d) => tradeRecordFromFirestore<OrderRecord>(d),
      (o) => tradeRecordToSyncEntry(o.id, o, { status: o.status }),
      (items) => latestBridgeRef.current.setOrders(items),
      () => latestBridgeRef.current.orders.length > 0
    );

    attachCollection<ChatMessage>(
      'chat_messages',
      (_id, d) => tradeRecordFromFirestore<ChatMessage>(d),
      (c) => tradeRecordToSyncEntry(c.id, c, { status: c.sender }),
      (items) => latestBridgeRef.current.setChatMessages(items),
      () => latestBridgeRef.current.chatMessages.length > 0
    );

    attachCollection<SupplierFeedRecord>(
      'supplier_feeds',
      (_id, d) => tradeRecordFromFirestore<SupplierFeedRecord>(d),
      (f) => appConfigToSyncEntry(f.id, { item: f }),
      (items) => latestBridgeRef.current.setSupplierFeeds(items),
      () => latestBridgeRef.current.supplierFeeds.length > 0
    );

    attachCollection<ClientMarkupRule>(
      'client_markups',
      (_id, d) => tradeRecordFromFirestore<ClientMarkupRule>(d),
      (c) => tradeRecordToSyncEntry(c.id, c, { ownerEmail: emailByKey(c.userId) }),
      (items) => latestBridgeRef.current.setMarkupClients(items),
      () => latestBridgeRef.current.markupClients.length > 0
    );

    attachCollection<CustomerFeedPermission>(
      'customer_permissions',
      (_id, d) => tradeRecordFromFirestore<CustomerFeedPermission>(d),
      (p) => tradeRecordToSyncEntry(p.customerKey, p, { ownerEmail: emailByKey(p.userId) }),
      (items) => {
        const rec: Record<string, CustomerFeedPermission> = {};
        items.forEach((p) => {
          rec[p.customerKey] = p;
        });
        latestBridgeRef.current.setCustomerFeedPermissions(rec);
      },
      () => Object.keys(latestBridgeRef.current.customerFeedPermissions).length > 0
    );

    attachCollection<SupplierUploadPermission>(
      'supplier_permissions',
      (_id, d) => tradeRecordFromFirestore<SupplierUploadPermission>(d),
      (p) => tradeRecordToSyncEntry(p.supplierKey, p, { ownerEmail: emailByKey(p.supplierCode) }),
      (items) => {
        const rec: Record<string, SupplierUploadPermission> = {};
        items.forEach((p) => {
          rec[p.supplierKey] = p;
        });
        latestBridgeRef.current.setSupplierUploadPermissions(rec);
      },
      () => Object.keys(latestBridgeRef.current.supplierUploadPermissions).length > 0
    );

    attachCollection<SupplierUploadRequest>(
      'supplier_requests',
      (_id, d) => tradeRecordFromFirestore<SupplierUploadRequest>(d),
      (r) => tradeRecordToSyncEntry(r.id, r, { status: r.status }),
      (items) => latestBridgeRef.current.setSupplierUploadRequests(items),
      () => latestBridgeRef.current.supplierUploadRequests.length > 0
    );

    attachCollection<SupplierStockItem>(
      'supplier_stock',
      (_id, d) => tradeRecordFromFirestore<SupplierStockItem>(d),
      (s) => tradeRecordToSyncEntry(s.id, s, { status: s.status }),
      (items) => latestBridgeRef.current.setSupplierStock(items),
      () => latestBridgeRef.current.supplierStock.length > 0
    );

    attachCollection<SupplierTransactionRecord>(
      'supplier_transactions',
      (_id, d) => tradeRecordFromFirestore<SupplierTransactionRecord>(d),
      (t) => tradeRecordToSyncEntry(t.id, t, { status: t.type }),
      (items) => latestBridgeRef.current.setSupplierTransactions(items),
      () => latestBridgeRef.current.supplierTransactions.length > 0
    );

    attachCollection<SupplierInvoiceRecord>(
      'supplier_invoices',
      (_id, d) => tradeRecordFromFirestore<SupplierInvoiceRecord>(d),
      (inv) => tradeRecordToSyncEntry(inv.id, inv, { status: inv.status }),
      (items) => latestBridgeRef.current.setSupplierInvoices(items),
      () => latestBridgeRef.current.supplierInvoices.length > 0
    );

    if (isFirebaseAdmin) {
      attachCollection<SupplierMarkupRule>(
        'supplier_markups',
        (_id, d) => tradeRecordFromFirestore<SupplierMarkupRule>(d),
        (r) => tradeRecordToSyncEntry(r.id, r),
        (items) => latestBridgeRef.current.setSupplierMarkups(items),
        () => latestBridgeRef.current.supplierMarkups.length > 0
      );

      attachCollection<StockBatchRecord>(
        'stock_batches',
        (_id, d) => tradeRecordFromFirestore<StockBatchRecord>(d),
        (batch) => tradeRecordToSyncEntry(batch.id, batch, { status: batch.status }),
        (items) => latestBridgeRef.current.setStockBatches(items),
        () => latestBridgeRef.current.stockBatches.length > 0
      );

      attachCollection<AdminMasterStockRow>(
        'admin_master_stock',
        (_id, d) => tradeRecordFromFirestore<AdminMasterStockRow>(d),
        (row) => tradeRecordToSyncEntry(row.id, row, { status: row.statusBadge }),
        (items) => latestBridgeRef.current.setAdminMasterStock(items),
        () => latestBridgeRef.current.adminMasterStock.length > 0
      );
    }

    // Shared app_config subscription
    const cfgQueries = buildQueryForCollection('app_config', {
      isAdmin: isFirebaseAdmin,
      uid,
      email,
    });
    unsubs.push(
      subscribeMergedQueries(
        'app_config',
        cfgQueries,
        (docs, isFirstEmit) => {
          const metaMap = getColMeta('app_config');
          metaMap.clear();
          const syncedMap = getColLastSynced('app_config');
          syncedMap.clear();

          docs.forEach(({ docId, data }) => {
            metaMap.set(docId, {
              createdAt: data.createdAt,
              ownerUid: String(data.ownerUid || uid),
            });
            const entry = appConfigToSyncEntry(docId, (data.payload || {}) as Record<string, unknown>);
            syncedMap.set(docId, entry.canonical);
          });

          if (isFirstEmit && docs.length === 0 && isFirebaseAdmin) {
            hydratedRef.current.add('app_config');
            setHydratedTick((t) => t + 1);
            return;
          }

          docs.forEach(({ docId, data }) => {
            const payload = (data.payload || {}) as Record<string, unknown>;
            if (docId === 'jewellery_filters' && payload.filters) {
              const f = payload.filters as Partial<JewelleryCustomFilterOptions>;
              latestBridgeRef.current.setJewelleryCustomFilters({
                categories: Array.isArray(f.categories) ? f.categories : [],
                metals: Array.isArray(f.metals) ? f.metals : [],
                styles: Array.isArray(f.styles) ? f.styles : [],
                labs: Array.isArray(f.labs) ? f.labs : [],
                locations: Array.isArray(f.locations) ? f.locations : [],
              });
            } else if (docId === 'trade_settings') {
              if (typeof payload.blindMode === 'boolean') {
                latestBridgeRef.current.setBlindMode(payload.blindMode);
              }
              if (typeof payload.adminMediationOnly === 'boolean') {
                latestBridgeRef.current.setAdminMediationOnly(payload.adminMediationOnly);
              }
              if (payload.supplierUploadAccess === 'all' || payload.supplierUploadAccess === 'diamonds') {
                latestBridgeRef.current.setSupplierUploadAccessState(payload.supplierUploadAccess);
              }
              if (Array.isArray(payload.blockedUserIds)) {
                latestBridgeRef.current.setBlockedUserIds(payload.blockedUserIds.map(String));
              }
              if (Array.isArray(payload.removedUserIds)) {
                latestBridgeRef.current.setRemovedUserIds(payload.removedUserIds.map(String));
              }
            } else if (docId === 'rapaport_round') {
              if (payload.cleared) {
                latestBridgeRef.current.setRapaportRoundSheet(null);
              } else if (payload.sheet) {
                latestBridgeRef.current.setRapaportRoundSheet(payload.sheet as RapaportSheetMeta);
              }
            } else if (docId === 'rapaport_pear') {
              if (payload.cleared) {
                latestBridgeRef.current.setRapaportPearSheet(null);
              } else if (payload.sheet) {
                latestBridgeRef.current.setRapaportPearSheet(payload.sheet as RapaportSheetMeta);
              }
            }
          });

          hydratedRef.current.add('app_config');
          setHydratedTick((t) => t + 1);
          setLastSyncedAt(
            new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          );
        },
        (err) => setCloudSyncError(err)
      )
    );

    // Per-user workspace (watchlist & bag)
    unsubs.push(
      subscribeUserWorkspace(
        uid,
        (data, meta, isFirstEmit) => {
          workspaceMetaRef.current = meta;
          if (data) {
            workspaceCanonicalRef.current = canonicalize({
              watchlistIds: data.watchlistIds,
              bagIds: data.bagIds,
            });
            latestBridgeRef.current.setWatchlistIds(data.watchlistIds);
            latestBridgeRef.current.setBagIds(data.bagIds);
          } else if (isFirstEmit) {
            workspaceCanonicalRef.current = canonicalize({ watchlistIds: [], bagIds: [] });
          }
          hydratedRef.current.add('user_workspaces');
          setHydratedTick((t) => t + 1);
        },
        (err) => setCloudSyncError(err)
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, cloudSyncActive, firebaseUser?.uid, firebaseUser?.email, isFirebaseAdmin]);

  // Debounced diff sync whenever local state changes after hydration
  const syncTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (!authReady || !cloudSyncActive || !firebaseUser) return;
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }

    syncTimerRef.current = window.setTimeout(async () => {
      const uid = firebaseUser.uid;
      const adminCols = [
        'diamonds',
        'gemstones',
        'jewellery',
        'supplier_feeds',
        'client_markups',
        'customer_permissions',
        'supplier_permissions',
        'supplier_transactions',
        'supplier_markups',
        'stock_batches',
        'admin_master_stock',
        'app_config',
      ];
      const sharedCols = [
        'users',
        'kyc_applicants',
        'holds',
        'memos',
        'offers',
        'orders',
        'chat_messages',
        'supplier_requests',
        'supplier_stock',
        'supplier_invoices',
      ];

      const colsToPush = isFirebaseAdmin ? [...adminCols, ...sharedCols] : sharedCols;
      const pendingCols = colsToPush.filter((c) => hydratedRef.current.has(c));

      let didWork = false;
      try {
        for (const colName of pendingCols) {
          const desired = buildDesiredFor(colName);
          const lastSynced = getColLastSynced(colName);
          const docMeta = getColMeta(colName);
          const allowDeletes = isFirebaseAdmin || colName !== 'users';

          // Quick check if anything differs before flipping syncing spinner
          const desiredIds = new Set(desired.map((d) => d.docId));
          const hasChanges =
            desired.some((d) => lastSynced.get(d.docId) !== d.canonical) ||
            (allowDeletes && Array.from(lastSynced.keys()).some((k) => !desiredIds.has(k)));
          if (!hasChanges) continue;

          if (!didWork) {
            didWork = true;
            setCloudSyncing(true);
          }
          await commitCollectionDiff({
            colName,
            desired,
            lastSynced,
            docMeta,
            currentUid: uid,
            allowDeletes,
          });
        }

        if (hydratedRef.current.has('user_workspaces')) {
          const b = latestBridgeRef.current;
          const nextWsCanonical = canonicalize({
            watchlistIds: b.watchlistIds,
            bagIds: b.bagIds,
          });
          if (nextWsCanonical !== workspaceCanonicalRef.current) {
            if (!didWork) {
              didWork = true;
              setCloudSyncing(true);
            }
            workspaceCanonicalRef.current = nextWsCanonical;
            await saveUserWorkspace(uid, b.watchlistIds, b.bagIds, workspaceMetaRef.current);
          }
        }
        if (didWork) {
          setLastSyncedAt(
            new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          );
        }
      } catch (err) {
        setCloudSyncError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        if (didWork) setCloudSyncing(false);
      }
    }, 350);

    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, [
    authReady,
    cloudSyncActive,
    firebaseUser,
    isFirebaseAdmin,
    hydratedTick,
    bridge.diamonds,
    bridge.gemstones,
    bridge.jewellery,
    bridge.registeredUsers,
    bridge.kycApplicants,
    bridge.activeHolds,
    bridge.memos,
    bridge.offers,
    bridge.orders,
    bridge.chatMessages,
    bridge.supplierFeeds,
    bridge.markupClients,
    bridge.customerFeedPermissions,
    bridge.supplierUploadPermissions,
    bridge.supplierUploadRequests,
    bridge.supplierStock,
    bridge.supplierTransactions,
    bridge.supplierInvoices,
    bridge.supplierMarkups,
    bridge.stockBatches,
    bridge.adminMasterStock,
    bridge.jewelleryCustomFilters,
    bridge.rapaportRoundSheet,
    bridge.rapaportPearSheet,
    bridge.blindMode,
    bridge.adminMediationOnly,
    bridge.supplierUploadAccess,
    bridge.blockedUserIds,
    bridge.removedUserIds,
    bridge.watchlistIds,
    bridge.bagIds,
  ]);

  const connectGoogleAccount = async (): Promise<{
    ok: boolean;
    user?: FirebaseUserSummary;
    error?: string;
  }> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const summary = toUserSummary(cred.user);
      setFirebaseUser(summary);
      return { ok: true, user: summary || undefined };
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message.includes('popup-closed-by-user')
            ? 'Google sign-in popup was closed before completing.'
            : err.message.includes('popup-blocked')
              ? 'Popup was blocked by your browser. Please allow popups and try again.'
              : err.message
          : 'Unable to sign in with Google.';
      return { ok: false, error: msg };
    }
  };

  const forceSyncNow = async (): Promise<boolean> => {
    if (!cloudSyncActive || !firebaseUser) {
      const res = await connectGoogleAccount();
      if (!res.ok) return false;
    }
    setHydratedTick((t) => t + 1);
    setLastSyncedAt(
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );
    return true;
  };

  const clearCloudSyncError = () => setCloudSyncError(null);

  return {
    firebaseUser,
    authReady,
    cloudSyncActive,
    cloudSyncing,
    lastSyncedAt,
    cloudSyncErrorMessage: cloudSyncError ? cloudSyncError.message : null,
    clearCloudSyncError,
    isFirebaseAdmin,
    connectGoogleAccount,
    forceSyncNow,
  };
}
