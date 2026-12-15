# DDEAL Cloud Sync Security Specification

## 1. Data Invariants
1. **Verified Identity Required**: Every Firestore read and write requires `request.auth != null` and `request.auth.token.email_verified == true`.
2. **Bootstrapped & Collection-Backed Admin**: `isAdmin()` validates `isVerifiedUser() && (request.auth.token.email == 'jeeln9870@gmail.com' || exists(/databases/$(database)/documents/admins/$(request.auth.uid)))`.
3. **Catalog Separation**: Shared inventory (`diamonds`, `gemstones`, `jewellery`, `app_config`, `supplier_feeds`) contains zero user PII and enforces `resource.data.visibility == 'catalog'` on list queries, while mutations are restricted to Admin (or owning Supplier for `supplier_stock`).
4. **PII & Trade Isolation**: `users`, `kyc_applicants`, `holds`, `memos`, `offers`, `orders`, `chat_messages`, `client_markups`, `customer_permissions`, `supplier_permissions`, `supplier_requests`, `supplier_stock`, `supplier_transactions`, `supplier_invoices`, and `user_workspaces` require `isAdmin() || resource.data.ownerUid == request.auth.uid || resource.data.ownerEmail == request.auth.token.email`.
5. **No Self-Assigned Admin Roles**: Non-admin user creation in `/users/{userDocId}` must set `role in ['buyer', 'supplier']`, `approved == false`, and `blocked == false`, and non-admin updates cannot alter `role`, `approved`, or `blocked`.
6. **Temporal Integrity & Path Hardening**: All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), all string fields enforce `.size()` bounds, `createdAt == request.time` on create and remains immutable on update, and `updatedAt == request.time` on both create and update.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Catalog Read**: `auth = null` attempting `get/list /diamonds`. Expected: `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: `auth.token = { email: 'jeeln9870@gmail.com', email_verified: false }` attempting `list /users`. Expected: `PERMISSION_DENIED`.
3. **Self-Assigned Admin Escalation**: Non-admin buyer creating `/users/u1` with `role: 'admin', approved: true`. Expected: `PERMISSION_DENIED`.
4. **Role/Approval Escalation on Update**: Existing buyer updating `/users/u1` with `approved: true` or `role: 'admin'`. Expected: `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Non-admin creating `/holds/h1` with an extra undeclared `isAdminOverride: true` key. Expected: `PERMISSION_DENIED`.
6. **Cross-Tenant PII Read**: Buyer A (`uid-a`) attempting `get` or `list` on `/users` or `/kyc_applicants` owned by Buyer B (`uid-b`). Expected: `PERMISSION_DENIED`.
7. **Unscoped List Query Scraping**: Buyer A calling `list /holds` without a `where('ownerUid', '==', 'uid-a')` filter. Expected: `PERMISSION_DENIED`.
8. **ID Poisoning**: Creating `/diamonds/<1500-char-invalid-id>` or `/holds/bad$id`. Expected: `PERMISSION_DENIED`.
9. **Resource Exhaustion String**: Creating `/chat_messages/m1` with a 50KB `payload.text` or 500KB string field. Expected: `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: Creating `/holds/h1` with a backdated client timestamp instead of `request.time`. Expected: `PERMISSION_DENIED`.
11. **Immortal Field Mutation**: Updating `/holds/h1` with modified `ownerUid` or `createdAt`. Expected: `PERMISSION_DENIED`.
12. **Terminal State Bypass**: Non-admin attempting to update `/offers/o1` or `/orders/ord1` once `status == 'Accepted'` or `'Delivered · Insured Air'`. Expected: `PERMISSION_DENIED`.
