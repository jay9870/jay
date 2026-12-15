/**
 * Security Rules Verification Spec ("Dirty Dozen" Adversarial Payloads)
 * Run against Firestore Emulator with @firebase/rules-unit-testing when emulators are active.
 */

export interface AdversarialTestCase {
  id: string;
  title: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  docId?: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: AdversarialTestCase[] = [
  {
    id: 'DD-01',
    title: 'Unauthenticated catalog list',
    collection: 'diamonds',
    operation: 'list',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    title: 'Unverified admin email spoof',
    collection: 'users',
    operation: 'list',
    auth: { uid: 'spoof-uid', email: 'jeeln9870@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    title: 'Self-assigned admin role on signup',
    collection: 'users',
    operation: 'create',
    docId: 'user_self_admin',
    auth: { uid: 'buyer-1', email: 'buyer@example.com', email_verified: true },
    payload: {
      id: 'user_self_admin',
      userId: 'hacker',
      accountType: 'Customer',
      fullName: 'Test User',
      email: 'buyer@example.com',
      role: 'admin',
      approved: true,
      ownerUid: 'buyer-1',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    title: 'Buyer approving own account on update',
    collection: 'users',
    operation: 'update',
    docId: 'user_buyer_1',
    auth: { uid: 'buyer-1', email: 'buyer@example.com', email_verified: true },
    payload: { approved: true, role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    title: 'Shadow ghost field injection',
    collection: 'holds',
    operation: 'create',
    docId: 'hold_ghost',
    auth: { uid: 'buyer-1', email: 'buyer@example.com', email_verified: true },
    payload: {
      id: 'hold_ghost',
      ownerUid: 'buyer-1',
      payload: { itemId: 'd1' },
      isVerified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    title: 'Cross-tenant PII read',
    collection: 'kyc_applicants',
    operation: 'get',
    docId: 'kyc_victim',
    auth: { uid: 'buyer-attacker', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    title: 'Unfiltered list scraping on holds',
    collection: 'holds',
    operation: 'list',
    auth: { uid: 'buyer-1', email: 'buyer@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    title: 'Document ID poisoning',
    collection: 'diamonds',
    operation: 'create',
    docId: 'invalid$id/' + 'x'.repeat(200),
    auth: { uid: 'admin-uid', email: 'jeeln9870@gmail.com', email_verified: true },
    payload: { id: 'bad', visibility: 'catalog', ownerUid: 'admin-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    title: 'Oversized string payload denial-of-wallet',
    collection: 'chat_messages',
    operation: 'create',
    docId: 'msg_huge',
    auth: { uid: 'buyer-1', email: 'buyer@example.com', email_verified: true },
    payload: {
      id: 'msg_huge',
      status: 'x'.repeat(500),
      ownerUid: 'buyer-1',
      payload: {},
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    title: 'Forged client timestamp',
    collection: 'holds',
    operation: 'create',
    docId: 'hold_forged_time',
    auth: { uid: 'buyer-1', email: 'buyer@example.com', email_verified: true },
    payload: {
      id: 'hold_forged_time',
      ownerUid: 'buyer-1',
      payload: { itemId: 'd1' },
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    title: 'Immortal ownerUid mutation on update',
    collection: 'holds',
    operation: 'update',
    docId: 'hold_1',
    auth: { uid: 'buyer-1', email: 'buyer@example.com', email_verified: true },
    payload: { ownerUid: 'buyer-2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    title: 'Terminal state mutation by non-admin',
    collection: 'offers',
    operation: 'update',
    docId: 'offer_accepted',
    auth: { uid: 'buyer-1', email: 'buyer@example.com', email_verified: true },
    payload: { status: 'Pending Review' },
    expected: 'PERMISSION_DENIED',
  },
];
