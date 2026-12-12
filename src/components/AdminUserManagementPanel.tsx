import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RegisteredUser } from '../types';

type UserFilter = 'all' | 'buyers' | 'suppliers' | 'admins' | 'pending' | 'blocked';

interface AdminUserManagementPanelProps {
  compact?: boolean;
}

export const AdminUserManagementPanel: React.FC<AdminUserManagementPanelProps> = ({
  compact = false,
}) => {
  const {
    registeredUsers,
    currentUserId,
    approveRegisteredUser,
    toggleBlockUser,
    removeUserAccount,
    addAdminAccount,
    markupClients,
    setSelectedMarkupClientId,
    setAdminMarkupTab,
    navigateTo,
  } = useApp();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<UserFilter>('all');
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [addAdminError, setAddAdminError] = useState<string | null>(null);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminPwd, setNewAdminPwd] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPhone, setNewAdminPhone] = useState('');
  const [newAdminTitle, setNewAdminTitle] = useState('Trade Desk Admin');
  const [newAdminCountry, setNewAdminCountry] = useState('India · UAE');
  const [newAdminHubs, setNewAdminHubs] = useState('Mumbai · Dubai · Antwerp');
  const [newAdminDeskCode, setNewAdminDeskCode] = useState('');
  const [newAdminLimit, setNewAdminLimit] = useState('$500,000 / Memo');
  const [newAdminAddress, setNewAdminAddress] = useState('Diamond Deal LLC Trade Desk');

  const isPrimaryAdmin = (u: RegisteredUser) => {
    const uid = u.userId.trim().toLowerCase();
    const cur = (currentUserId || '').trim().toLowerCase();
    return uid === 'admin' || (u.role === 'admin' && Boolean(cur) && uid === cur);
  };

  const activeCount = registeredUsers.filter((u) => !u.blocked && u.approved).length;
  const pendingCount = registeredUsers.filter((u) => !u.blocked && !u.approved).length;
  const blockedCount = registeredUsers.filter((u) => Boolean(u.blocked)).length;
  const buyersCount = registeredUsers.filter((u) => u.role === 'buyer').length;
  const suppliersCount = registeredUsers.filter((u) => u.role === 'supplier').length;
  const adminsCount = registeredUsers.filter((u) => u.role === 'admin').length;

  const q = query.trim().toLowerCase();
  const filteredUsers = registeredUsers.filter((u) => {
    if (filter === 'buyers' && u.role !== 'buyer') return false;
    if (filter === 'suppliers' && u.role !== 'supplier') return false;
    if (filter === 'admins' && u.role !== 'admin') return false;
    if (filter === 'pending' && (u.blocked || u.approved)) return false;
    if (filter === 'blocked' && !u.blocked) return false;
    if (!q) return true;
    const typeLabel =
      u.role === 'admin'
        ? `admin ${u.adminTitle || ''}`
        : u.accountType === 'Customer'
          ? 'individual customer'
          : u.accountType.toLowerCase();
    return `${u.userId} ${u.fullName} ${u.companyName || ''} ${u.email} ${u.phone} ${u.country} ${u.deskCode || ''} ${typeLabel}`
      .toLowerCase()
      .includes(q);
  });

  const openMarkupForUser = (u: RegisteredUser) => {
    const matched = markupClients.find(
      (c) =>
        c.userId.trim().toLowerCase() === u.userId.trim().toLowerCase() ||
        c.name.trim().toLowerCase() === (u.companyName || u.fullName).trim().toLowerCase()
    );
    if (matched) {
      setSelectedMarkupClientId(matched.id);
    }
    setAdminMarkupTab('customer');
    navigateTo('admin-markup');
  };

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addAdminAccount({
      userId: newAdminUid,
      password: newAdminPwd,
      fullName: newAdminName,
      email: newAdminEmail,
      phone: newAdminPhone,
      adminTitle: newAdminTitle,
      country: newAdminCountry,
      hubs: newAdminHubs,
      deskCode: newAdminDeskCode,
      approvalLimit: newAdminLimit,
      address: newAdminAddress,
    });
    if (!res.ok) {
      setAddAdminError(res.error || 'Could not add admin');
      return;
    }
    setAddAdminError(null);
    setNewAdminUid('');
    setNewAdminPwd('');
    setNewAdminName('');
    setNewAdminEmail('');
    setNewAdminPhone('');
    setNewAdminDeskCode('');
    setShowAddAdmin(false);
    setFilter('admins');
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Overview Summary */}
      <div className="grid grid-cols-4 gap-1.5 text-center">
        <div className="rounded border border-light-outline-variant bg-light-surface py-2 px-1">
          <div className="font-mono text-mono-md text-light-on-surface tabular-nums">
            {registeredUsers.length}
          </div>
          <div className="font-label text-[11px] text-light-on-surface-variant">Total</div>
        </div>
        <div className="rounded border border-light-outline-variant bg-light-surface py-2 px-1">
          <div className="font-mono text-mono-md text-emerald-700 tabular-nums">
            {activeCount}
          </div>
          <div className="font-label text-[11px] text-light-on-surface-variant">Active</div>
        </div>
        <div className="rounded border border-light-outline-variant bg-light-surface py-2 px-1">
          <div className="font-mono text-mono-md text-amber-700 tabular-nums">
            {pendingCount}
          </div>
          <div className="font-label text-[11px] text-light-on-surface-variant">Pending</div>
        </div>
        <div className="rounded border border-light-outline-variant bg-light-surface py-2 px-1">
          <div className="font-mono text-mono-md text-light-error tabular-nums">
            {blockedCount}
          </div>
          <div className="font-label text-[11px] text-light-on-surface-variant">Blocked</div>
        </div>
      </div>

      {/* Search + Add Admin Action */}
      <div className="flex items-center gap-2">
        <div className="flex-1 flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface px-2.5 py-2 min-w-0">
          <span
            className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search User ID, name, company, or email..."
            aria-label="Search User IDs"
            className="flex-1 min-w-0 bg-transparent border-0 p-0 font-body text-label-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setShowAddAdmin((v) => !v);
            setAddAdminError(null);
          }}
          className="shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
        >
          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
            {showAddAdmin ? 'close' : 'person_add'}
          </span>
          <span>{showAddAdmin ? 'Close' : 'Add Admin'}</span>
        </button>
      </div>

      {/* Add Admin Form */}
      {showAddAdmin && (
        <form
          onSubmit={handleCreateAdmin}
          className="rounded-md border border-light-primary/40 bg-light-surface p-card-padding flex flex-col gap-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-title-md text-light-on-surface">Add New Admin ID</h3>
            <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-[11px]">
              Auto-Approved
            </span>
          </div>

          {addAdminError && (
            <p className="rounded border border-light-error/30 bg-light-error-container/30 px-2.5 py-1.5 font-body text-label-sm text-light-error">
              {addAdminError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Admin User ID *</span>
              <input
                type="text"
                required
                placeholder="e.g. admin2"
                value={newAdminUid}
                onChange={(e) => setNewAdminUid(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-mono-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Password *</span>
              <input
                type="password"
                required
                placeholder="Min 4 chars"
                value={newAdminPwd}
                onChange={(e) => setNewAdminPwd(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-label-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Full Name *</span>
              <input
                type="text"
                required
                placeholder="Priya Mehta"
                value={newAdminName}
                onChange={(e) => setNewAdminName(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-label-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Admin Role / Title</span>
              <input
                type="text"
                value={newAdminTitle}
                onChange={(e) => setNewAdminTitle(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-label-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Email *</span>
              <input
                type="email"
                required
                placeholder="name@ddeal.trade"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-label-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Phone</span>
              <input
                type="text"
                placeholder="+971 50 123 4567"
                value={newAdminPhone}
                onChange={(e) => setNewAdminPhone(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-mono-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Country</span>
              <input
                type="text"
                value={newAdminCountry}
                onChange={(e) => setNewAdminCountry(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-label-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Assigned Hubs</span>
              <input
                type="text"
                value={newAdminHubs}
                onChange={(e) => setNewAdminHubs(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-label-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Desk Code</span>
              <input
                type="text"
                placeholder="DXB-DESK-02"
                value={newAdminDeskCode}
                onChange={(e) => setNewAdminDeskCode(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-mono-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Approval Limit</span>
              <input
                type="text"
                value={newAdminLimit}
                onChange={(e) => setNewAdminLimit(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-mono-sm"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] text-light-on-surface-variant">Desk Address</span>
            <input
              type="text"
              value={newAdminAddress}
              onChange={(e) => setNewAdminAddress(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-label-sm"
            />
          </label>

          <button
            type="submit"
            className="py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
          >
            Create Admin Account
          </button>
        </form>
      )}

      {/* Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {(
          [
            { id: 'all', label: `All (${registeredUsers.length})` },
            { id: 'buyers', label: `Buyers (${buyersCount})` },
            { id: 'suppliers', label: `Suppliers (${suppliersCount})` },
            { id: 'admins', label: `Admins (${adminsCount})` },
            { id: 'pending', label: `Pending (${pendingCount})` },
            { id: 'blocked', label: `Blocked (${blockedCount})` },
          ] as Array<{ id: UserFilter; label: string }>
        ).map((chip) => {
          const active = filter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => {
                setFilter(chip.id);
                setConfirmRemoveId(null);
              }}
              className={`shrink-0 px-2.5 py-1 rounded-full border font-label text-label-sm transition-colors ${
                active
                  ? 'border-light-primary bg-light-primary text-light-on-primary'
                  : 'border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {compact && (
        <div className="flex items-center justify-between gap-2">
          <span className="font-body text-[11px] text-light-on-surface-variant">
            Block, pause, approve, or permanently remove any User ID
          </span>
          <button
            type="button"
            onClick={() => navigateTo('admin-kyc')}
            className="shrink-0 font-label text-label-sm text-light-primary hover:underline"
          >
            Full Screen
          </button>
        </div>
      )}

      {/* User IDs List */}
      {filteredUsers.length === 0 ? (
        <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center">
          <p className="font-body text-label-md text-light-on-surface-variant">
            No matching User IDs found.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filteredUsers.map((u) => {
            const adminProtected = isPrimaryAdmin(u);
            const accountLabel =
              u.role === 'admin'
                ? u.adminTitle || 'Admin'
                : u.accountType === 'Customer'
                  ? 'Individual'
                  : u.accountType;

            const statusBadge = u.blocked
              ? {
                  text: 'Blocked',
                  cls: 'bg-red-50 text-red-700 border border-red-200',
                }
              : u.approved
                ? {
                    text: 'Active',
                    cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
                  }
                : {
                    text: 'Pending',
                    cls: 'bg-amber-50 text-amber-800 border border-amber-200',
                  };

            const primaryTitle =
              u.role === 'admin' || u.accountType === 'Customer'
                ? u.fullName
                : u.companyName || u.fullName;

            return (
              <article
                key={u.id}
                className={`rounded-md border bg-light-surface p-card-padding flex flex-col gap-2.5 ${
                  u.blocked
                    ? 'border-light-error/50 bg-light-error-container/10'
                    : 'border-light-outline-variant'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-title text-title-md text-light-on-surface truncate">
                        {primaryTitle}
                      </h3>
                      <span className="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-[11px]">
                        {accountLabel}
                      </span>
                    </div>
                    <p className="font-mono text-mono-sm text-light-primary font-semibold mt-0.5">
                      User ID: {u.userId}
                    </p>
                    <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                      {u.companyName && u.role !== 'admin' && u.accountType !== 'Customer'
                        ? `${u.fullName} · `
                        : ''}
                      {u.email}
                    </p>
                    <p className="font-body text-[11px] text-light-on-surface-variant">
                      {u.country} · {u.phone}
                      {u.deskCode ? ` · ${u.deskCode}` : ''}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-label-sm ${statusBadge.cls}`}
                  >
                    {statusBadge.text}
                  </span>
                </div>

                {u.blocked && (
                  <div className="rounded border border-light-error/30 bg-light-error-container/30 px-2.5 py-1.5 flex items-center gap-1.5 font-body text-[11px] text-light-error">
                    <span className="material-symbols-outlined text-label-md shrink-0" aria-hidden="true">
                      block
                    </span>
                    <span>
                      Sign-in disabled{u.blockedAt ? ` on ${u.blockedAt}` : ''}. Unblock to restore access.
                    </span>
                  </div>
                )}

                {adminProtected ? (
                  <div className="pt-2 border-t border-light-surface-container flex items-center justify-between gap-2">
                    <span className="font-label text-[11px] text-light-on-surface-variant">
                      {u.userId.trim().toLowerCase() === 'admin'
                        ? 'Primary Trade Desk Administrator'
                        : 'Current Signed-In Admin Session'}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-light-surface-container-low font-label text-[11px] text-light-primary">
                      <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                        verified_user
                      </span>
                      Protected ID
                    </span>
                  </div>
                ) : confirmRemoveId === u.id ? (
                  <div className="pt-2 border-t border-light-surface-container flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-light-error">
                      Remove {u.userId} permanently?
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          removeUserAccount(u.id);
                          setConfirmRemoveId(null);
                        }}
                        className="px-3 py-1.5 rounded bg-light-error text-white font-label text-label-sm"
                      >
                        Confirm Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveId(null)}
                        className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-on-surface"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-light-surface-container flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {!u.blocked && (
                        <button
                          type="button"
                          onClick={() => approveRegisteredUser(u.id, !u.approved)}
                          className={`px-2.5 py-1.5 rounded font-label text-label-sm transition-colors ${
                            u.approved
                              ? 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary'
                              : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                          }`}
                        >
                          {u.approved ? 'Pause' : 'Approve'}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          toggleBlockUser(u.id);
                          setConfirmRemoveId(null);
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded border font-label text-label-sm transition-colors ${
                          u.blocked
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                        }`}
                      >
                        <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                          {u.blocked ? 'check_circle' : 'block'}
                        </span>
                        <span>{u.blocked ? 'Unblock ID' : 'Block ID'}</span>
                      </button>

                      {u.role === 'buyer' && !u.blocked && (
                        <button
                          type="button"
                          onClick={() => openMarkupForUser(u)}
                          className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-primary hover:border-light-primary"
                        >
                          Markup %
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setConfirmRemoveId(u.id)}
                      aria-label={`Remove User ID ${u.userId}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-error/40 bg-light-surface text-light-error font-label text-label-sm hover:bg-light-error-container/20"
                    >
                      <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                        delete_outline
                      </span>
                      <span>Remove</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
