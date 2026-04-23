'use client';
import React, { useState, useCallback } from 'react';
import {
  Search, MoreVertical, ChevronLeft, ChevronRight,
  CheckCircle, XCircle, Clock, Shield, User, Mail,
  MapPin, Eye, Trash2, ToggleLeft, ToggleRight, UserPlus,
} from 'lucide-react';
import { useAdminUsers, useToggleUserActive, useDeleteUser, useCreateAdminUser } from '@/hooks/mutations/admin/useAdminOverview';
import { AdminUsersQuery, AdminUserListItem } from '@/types/admin.types';
import CreateAdminModal from './Createadminmodal';

// ─── Badge helpers ────────────────────────────────────────────────────────────
const TYPE_BADGE: Record<string, { label: string; classes: string }> = {
  LAWYER:  { label: 'Lawyer',  classes: 'bg-amber-100 text-amber-700 border border-amber-200' },
  STUDENT: { label: 'Student', classes: 'bg-blue-100 text-blue-700 border border-blue-200' },
  ADMIN:   { label: 'Admin',   classes: 'bg-purple-100 text-purple-700 border border-purple-200' },
};

const APPROVAL_BADGE: Record<string, { icon: React.ElementType; classes: string; label: string }> = {
  APPROVED: { icon: CheckCircle, classes: 'text-emerald-600', label: 'Approved' },
  PENDING:  { icon: Clock,       classes: 'text-amber-600',   label: 'Pending'  },
  REJECTED: { icon: XCircle,     classes: 'text-red-500',     label: 'Rejected' },
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-gray-100 rounded-lg ${className}`} />;
}

// ─── Confirm Dialog ───────────────────────────────────────────────────────────
function ConfirmDialog({ message, onConfirm, onCancel }: {
  message: string; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xl p-6 w-full max-w-sm mx-4">
        <h3 className="text-lg font-bold text-gray-900 mb-2">Confirm Action</h3>
        <p className="text-sm text-gray-500 mb-6">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-sm font-semibold text-red-600 hover:bg-red-100 transition-colors"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── User Detail Drawer ───────────────────────────────────────────────────────
function UserDrawer({ user, onClose }: { user: AdminUserListItem; onClose: () => void }) {
  const typeCfg = TYPE_BADGE[user.userType] ?? TYPE_BADGE.STUDENT;
  const approvalCfg = user.approvalStatus ? APPROVAL_BADGE[user.approvalStatus] : null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white border-l border-gray-200 shadow-2xl h-full overflow-y-auto">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center">
                <User className="w-7 h-7 text-amber-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 capitalize">
                  {user.firstName} {user.lastName}
                </h2>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${typeCfg.classes}`}>
                  {typeCfg.label}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-3">
          {[
            { icon: Mail,  label: 'Email',             value: user.email },
            { icon: MapPin, label: 'Practice Location', value: user.practiceLocation ?? '—' },
            { icon: Shield, label: 'NBA Branch',        value: user.nbaBranch ?? '—' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-100 rounded-xl">
              <Icon className="w-4 h-4 text-gray-400 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">{label}</p>
                <p className="text-sm text-gray-800 truncate">{value}</p>
              </div>
            </div>
          ))}

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
              <p className="text-xs text-gray-400 mb-1">Status</p>
              <span className={`text-sm font-semibold ${user.isActive ? 'text-emerald-600' : 'text-red-500'}`}>
                {user.isActive ? 'Active' : 'Deactivated'}
              </span>
            </div>
            <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
              <p className="text-xs text-gray-400 mb-1">Email</p>
              <span className={`text-sm font-semibold ${user.isEmailVerified ? 'text-emerald-600' : 'text-amber-600'}`}>
                {user.isEmailVerified ? 'Verified' : 'Unverified'}
              </span>
            </div>
            {approvalCfg && (
              <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl col-span-2">
                <p className="text-xs text-gray-400 mb-1">Approval</p>
                <span className={`text-sm font-semibold ${approvalCfg.classes}`}>
                  {approvalCfg.label}
                </span>
              </div>
            )}
          </div>

          <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
            <p className="text-xs text-gray-400 mb-1">Registered</p>
            <p className="text-sm text-gray-800">
              {new Date(user.createdAt).toLocaleDateString('en-NG', {
                year: 'numeric', month: 'long', day: 'numeric',
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AdminUsersPage() {
  const [query, setQuery] = useState<AdminUsersQuery>({ page: 1, limit: 15 });
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<AdminUserListItem | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ type: 'delete' | 'toggle'; id: string } | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { users, isLoading, isFetching } = useAdminUsers({ ...query, search: search || undefined });
  const { mutate: toggleActive } = useToggleUserActive();
  const { mutate: deleteUser } = useDeleteUser();
  const { mutate: createAdmin, isPending: isCreatingAdmin } = useCreateAdminUser();

  const handleSearch = useCallback((val: string) => {
    setSearch(val);
    setQuery(q => ({ ...q, page: 1 }));
  }, []);

  const handleCreateAdmin = (data: {
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
  }) => {
    createAdmin(data, {
      onSuccess: () => {
        setShowCreateModal(false);
      },
    });
  };

  const data = users?.data ?? [];
  const total = users?.total ?? 0;
  const totalPages = users?.totalPages ?? 1;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Users</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {total.toLocaleString()} total users on the platform
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 border border-amber-600 text-sm font-semibold text-white hover:bg-amber-600 transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            Add Admin User
          </button>
        </div>
      </div>

      <div className="px-8 py-6 space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={e => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 transition-colors"
            />
          </div>
          {[
            { label: 'All Types',  key: 'userType',       options: ['LAWYER', 'STUDENT', 'ADMIN'] },
            { label: 'All Status', key: 'approvalStatus', options: ['PENDING', 'APPROVED', 'REJECTED'] },
          ].map(({ label, key, options }) => (
            <select
              key={key}
              onChange={e => setQuery(q => ({ ...q, [key]: e.target.value || undefined, page: 1 }))}
              className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 transition-colors"
            >
              <option value="">{label}</option>
              {options.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className={`transition-opacity duration-200 ${isFetching ? 'opacity-60' : 'opacity-100'}`}>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {['User', 'Type', 'Status', 'Email', 'Registered', ''].map(h => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-bold tracking-wider text-gray-500 uppercase">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  [...Array(8)].map((_, i) => (
                    <tr key={i}>
                      {[...Array(6)].map((_, j) => (
                        <td key={j} className="px-5 py-4">
                          <Skeleton className="h-5 w-full" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : data.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center text-gray-400 text-sm">
                      No users found
                    </td>
                  </tr>
                ) : (
                  data.map(user => {
                    const typeCfg = TYPE_BADGE[user.userType] ?? TYPE_BADGE.STUDENT;
                    const approvalCfg = user.approvalStatus ? APPROVAL_BADGE[user.approvalStatus] : null;
                    return (
                      <tr key={user.id} className="hover:bg-gray-50 transition-colors group">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                              <User className="w-4 h-4 text-amber-600" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-900 capitalize">
                                {user.firstName} {user.lastName}
                              </p>
                              <p className="text-xs text-gray-400 truncate max-w-[160px]">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${typeCfg.classes}`}>
                            {typeCfg.label}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${user.isActive ? 'bg-emerald-500' : 'bg-red-400'}`} />
                            <span className={`text-xs font-medium ${user.isActive ? 'text-emerald-600' : 'text-red-500'}`}>
                              {user.isActive ? 'Active' : 'Inactive'}
                            </span>
                            {approvalCfg && (
                              <>
                                <span className="text-gray-300">·</span>
                                <span className={`text-xs ${approvalCfg.classes}`}>{approvalCfg.label}</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            user.isEmailVerified
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                              : 'bg-amber-50 text-amber-600 border border-amber-100'
                          }`}>
                            {user.isEmailVerified ? 'Verified' : 'Unverified'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-gray-400">
                          {new Date(user.createdAt).toLocaleDateString('en-NG', {
                            month: 'short', day: 'numeric', year: 'numeric',
                          })}
                        </td>
                        <td className="px-5 py-4">
                          <div className="relative flex items-center gap-1 justify-end">
                            <button
                              onClick={() => setSelectedUser(user)}
                              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-amber-600 transition-colors opacity-0 group-hover:opacity-100"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setOpenMenu(openMenu === user.id ? null : user.id)}
                              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors opacity-0 group-hover:opacity-100"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {openMenu === user.id && (
                              <div className="absolute right-0 top-8 z-20 w-44 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                                <button
                                  onClick={() => { setConfirmAction({ type: 'toggle', id: user.id }); setOpenMenu(null); }}
                                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                                >
                                  {user.isActive ? <ToggleLeft className="w-4 h-4" /> : <ToggleRight className="w-4 h-4" />}
                                  {user.isActive ? 'Deactivate' : 'Activate'}
                                </button>
                                <button
                                  onClick={() => { setConfirmAction({ type: 'delete', id: user.id }); setOpenMenu(null); }}
                                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete User
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50">
              <span className="text-xs text-gray-500">
                Page {query.page} of {totalPages} · {total} users
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setQuery(q => ({ ...q, page: Math.max(1, (q.page ?? 1) - 1) }))}
                  disabled={(query.page ?? 1) <= 1}
                  className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-gray-500" />
                </button>
                <button
                  onClick={() => setQuery(q => ({ ...q, page: Math.min(totalPages, (q.page ?? 1) + 1) }))}
                  disabled={(query.page ?? 1) >= totalPages}
                  className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Drawers & Dialogs */}
      {selectedUser && <UserDrawer user={selectedUser} onClose={() => setSelectedUser(null)} />}
      {confirmAction && (
        <ConfirmDialog
          message={
            confirmAction.type === 'delete'
              ? 'Are you sure you want to permanently delete this user? This action cannot be undone.'
              : "Are you sure you want to toggle this user's active status?"
          }
          onConfirm={() => {
            if (confirmAction.type === 'delete') deleteUser(confirmAction.id);
            else toggleActive(confirmAction.id);
            setConfirmAction(null);
          }}
          onCancel={() => setConfirmAction(null)}
        />
      )}
      
      {/* Create Admin Modal */}
      <CreateAdminModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateAdmin}
        isLoading={isCreatingAdmin}
      />
    </div>
  );
}