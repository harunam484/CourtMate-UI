'use client';
import React, { useState, useEffect, useRef } from 'react';
import {
  Scale, CheckCircle, XCircle, Clock, MapPin,
  Shield, User, ChevronLeft, ChevronRight, Search,
  AlertTriangle, X, Hash, Building2, Gavel, FileText,
  Loader2, RotateCcw,
} from 'lucide-react';
import { usePendingLawyers, useApproveLawyer } from '@/hooks/mutations/admin/useLawyerApproval';
import { AdminUserListItem } from '@/types/admin.types';

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-slate-100 rounded-2xl ${className}`}>
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
  );
}

// ─── Confirm: Approve ─────────────────────────────────────────────────────────

function ApproveConfirmModal({
  lawyer,
  onConfirm,
  onCancel,
  isPending,
}: {
  lawyer: AdminUserListItem;
  onConfirm: () => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div
        className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl animate-modal-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 mb-1">Approve Lawyer</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            You&apos;re about to approve{' '}
            <span className="text-blue-600 font-semibold capitalize">
              {lawyer.firstName} {lawyer.lastName}
            </span>
            . They&apos;ll gain full access to the platform.
          </p>
        </div>

        {/* Info strip */}
        <div className="mx-6 mb-6 p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 capitalize truncate">
              {lawyer.firstName} {lawyer.lastName}
            </p>
            <p className="text-xs text-slate-500 truncate">{lawyer.email}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onCancel}
            disabled={isPending}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isPending ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
            ) : (
              <><CheckCircle className="w-4 h-4" /> Approve</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Confirm: Reject ──────────────────────────────────────────────────────────

function RejectConfirmModal({
  lawyer,
  onConfirm,
  onCancel,
  isPending,
}: {
  lawyer: AdminUserListItem;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const [reason, setReason] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const trimmed = reason.trim();
  const charCount = trimmed.length;
  const MIN_CHARS = 20;

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div
        className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl animate-modal-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-0.5">Reject Application</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Rejecting{' '}
                <span className="text-blue-600 font-semibold capitalize">
                  {lawyer.firstName} {lawyer.lastName}
                </span>
                . Please provide a clear reason.
              </p>
            </div>
          </div>
        </div>

        {/* Rejection note */}
        <div className="px-6 pb-5 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold tracking-widest text-slate-500 uppercase flex items-center gap-1.5">
              <FileText className="w-3 h-3" />
              Rejection Reason
              <span className="text-red-500">*</span>
            </label>
            <span className={`text-xs tabular-nums transition-colors ${charCount >= MIN_CHARS ? 'text-emerald-600' : 'text-slate-400'}`}>
              {charCount}/{MIN_CHARS}
            </span>
          </div>
          <textarea
            ref={textareaRef}
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="e.g. NBA number could not be verified, missing credentials…"
            rows={4}
            maxLength={500}
            className="w-full bg-slate-50 border border-slate-200 focus:border-red-400 focus:ring-2 focus:ring-red-100 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none resize-none transition-colors"
          />
          {charCount > 0 && charCount < MIN_CHARS && (
            <p className="text-xs text-amber-600 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              At least {MIN_CHARS - charCount} more character{MIN_CHARS - charCount !== 1 ? 's' : ''} required
            </p>
          )}
          <p className="text-xs text-slate-500">
            This message will be sent to the lawyer via email.
          </p>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onCancel}
            disabled={isPending}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(trimmed)}
            disabled={charCount < MIN_CHARS || isPending}
            className="flex-1 py-2.5 rounded-xl bg-red-600 text-sm font-bold text-white hover:bg-red-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isPending ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
            ) : (
              <><XCircle className="w-4 h-4" /> Reject</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Review Drawer / Modal ────────────────────────────────────────────────────

function ReviewModal({
  lawyer,
  onClose,
}: {
  lawyer: AdminUserListItem;
  onClose: () => void;
}) {
  const [confirmAction, setConfirmAction] = useState<'APPROVED' | 'REJECTED' | null>(null);
  const { mutate: approve, isPending } = useApproveLawyer();

  const handleApprove = () => {
    approve(
      { userId: lawyer.id, dto: { approvalStatus: 'APPROVED' } },
      { onSuccess: onClose },
    );
  };

  const handleReject = (reason: string) => {
    approve(
      { userId: lawyer.id, dto: { approvalStatus: 'REJECTED', rejectionReason: reason } },
      { onSuccess: onClose },
    );
  };

  const fields = [
    { icon: Hash, label: 'NBA Number', value: lawyer.nbaNumber ?? '—' },
    { icon: Building2, label: 'NBA Branch', value: lawyer.nbaBranch ?? '—' },
    { icon: MapPin, label: 'Practice Location', value: lawyer.practiceLocation ?? '—' },
    { icon: Clock, label: 'Applied', value: new Date(lawyer.createdAt).toLocaleDateString('en-NG', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }) },
  ];

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="fixed inset-y-0 right-0 z-40 w-full max-w-md bg-white border-l border-slate-200 flex flex-col shadow-2xl animate-slide-in">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Gavel className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-bold text-slate-900 tracking-wide uppercase">Review Application</span>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-900">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Lawyer hero */}
        <div className="px-6 py-6 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center">
                <User className="w-8 h-8 text-blue-600" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center">
                <Clock className="w-2.5 h-2.5 text-amber-600" />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 capitalize">
                {lawyer.firstName} {lawyer.lastName}
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">{lawyer.email}</p>
              <span className="inline-flex items-center gap-1 mt-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                <Clock className="w-3 h-3" />
                Pending Review
              </span>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3">
          <p className="text-xs font-bold tracking-widest text-slate-500 uppercase mb-4">Lawyer Details</p>
          {fields.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl group hover:border-slate-300 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-slate-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500 mb-0.5">{label}</p>
                <p className="text-sm text-slate-900 truncate">{value}</p>
              </div>
            </div>
          ))}

          {/* Divider note */}
          <div className="pt-3 pb-1 flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs text-slate-500">Your Decision</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Decision info */}
          <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl">
            <p className="text-xs text-slate-700 leading-relaxed">
              Approving grants the lawyer full platform access. Rejecting will notify them via email with your stated reason.
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="px-6 py-5 border-t border-slate-200 grid grid-cols-2 gap-3">
          <button
            onClick={() => setConfirmAction('REJECTED')}
            disabled={isPending}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-red-50 border border-red-200 text-sm font-semibold text-red-700 hover:bg-red-100 hover:border-red-300 transition-all disabled:opacity-40"
          >
            <XCircle className="w-4 h-4" />
            Reject
          </button>
          <button
            onClick={() => setConfirmAction('APPROVED')}
            disabled={isPending}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 transition-all disabled:opacity-40"
          >
            <CheckCircle className="w-4 h-4" />
            Approve
          </button>
        </div>
      </div>

      {/* Sub-modals */}
      {confirmAction === 'APPROVED' && (
        <ApproveConfirmModal
          lawyer={lawyer}
          isPending={isPending}
          onConfirm={handleApprove}
          onCancel={() => setConfirmAction(null)}
        />
      )}
      {confirmAction === 'REJECTED' && (
        <RejectConfirmModal
          lawyer={lawyer}
          isPending={isPending}
          onConfirm={handleReject}
          onCancel={() => setConfirmAction(null)}
        />
      )}
    </>
  );
}

// ─── Lawyer Card ──────────────────────────────────────────────────────────────

function LawyerCard({
  lawyer,
  onReview,
}: {
  lawyer: AdminUserListItem;
  onReview: () => void;
}) {
  const daysAgo = Math.floor(
    (Date.now() - new Date(lawyer.createdAt).getTime()) / (1000 * 60 * 60 * 24),
  );

  return (
    <div className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-blue-300 hover:shadow-lg transition-all duration-300 flex flex-col">
      {/* Top */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 group-hover:border-blue-300 transition-colors">
            <User className="w-5 h-5 text-blue-600" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 capitalize truncate">
              {lawyer.firstName} {lawyer.lastName}
            </p>
            <p className="text-xs text-slate-500 truncate max-w-[150px]">{lawyer.email}</p>
          </div>
        </div>
        <span className="shrink-0 flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
          <Clock className="w-3 h-3" />
          Pending
        </span>
      </div>

      {/* Meta */}
      <div className="space-y-2 mb-5 flex-1">
        {lawyer.nbaNumber && (
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Hash className="w-3 h-3 shrink-0" />
            <span className="truncate">NBA {lawyer.nbaNumber}</span>
          </div>
        )}
        {lawyer.nbaBranch && (
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Shield className="w-3 h-3 shrink-0" />
            <span className="truncate">{lawyer.nbaBranch} Branch</span>
          </div>
        )}
        {lawyer.practiceLocation && (
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{lawyer.practiceLocation}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Clock className="w-3 h-3 shrink-0" />
          <span>
            {daysAgo === 0 ? 'Applied today' : daysAgo === 1 ? 'Applied yesterday' : `Applied ${daysAgo} days ago`}
          </span>
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={onReview}
        className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 rounded-xl text-sm font-semibold text-white hover:bg-blue-700 transition-all"
      >
        <Scale className="w-4 h-4" />
        Review Application
      </button>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ hasSearch }: { hasSearch: boolean }) {
  return (
    <div className="py-24 flex flex-col items-center gap-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center">
        {hasSearch ? (
          <Search className="w-7 h-7 text-slate-400" />
        ) : (
          <CheckCircle className="w-7 h-7 text-slate-400" />
        )}
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-700 mb-1">
          {hasSearch ? 'No results found' : 'All caught up!'}
        </p>
        <p className="text-xs text-slate-500 max-w-xs">
          {hasSearch
            ? 'Try a different name or email address'
            : 'No pending lawyer applications at this time'}
        </p>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdminLawyersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AdminUserListItem | null>(null);

  const { data, isLoading, isError, refetch, isFetching } = usePendingLawyers(page, 12);

  const lawyers = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const filteredLawyers = lawyers.filter(l =>
    !search ||
    `${l.firstName} ${l.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
    l.email.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      {/* Keyframes injected once */}
      <style>{`
        @keyframes shimmer { to { transform: translateX(200%) } }
        @keyframes slide-in { from { transform: translateX(100%); opacity: 0 } to { transform: translateX(0); opacity: 1 } }
        @keyframes modal-in { from { transform: scale(0.95) translateY(8px); opacity: 0 } to { transform: scale(1) translateY(0); opacity: 1 } }
        .animate-slide-in { animation: slide-in 0.28s cubic-bezier(0.22,1,0.36,1) both }
        .animate-modal-in { animation: modal-in 0.22s cubic-bezier(0.22,1,0.36,1) both }
      `}</style>

      <div className="min-h-screen bg-slate-50">

        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 md:px-8 pt-8 pb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-1.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center">
                  <Scale className="w-4.5 h-4.5 text-blue-600" />
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
                  Lawyer Approvals
                </h1>
              </div>
              <p className="text-sm text-slate-600 ml-12">
                Review and manage pending lawyer verification requests
              </p>
            </div>

            {/* Stats pill */}
            {!isLoading && total > 0 && (
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-full">
                <Clock className="w-4 h-4 text-amber-600" />
                <span className="text-sm font-bold text-amber-700 tabular-nums">{total}</span>
                <span className="text-xs text-amber-600">pending</span>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 md:px-8 py-6 space-y-5">

          {/* Search + Refresh row */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by name or email…"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-colors"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all disabled:opacity-40"
              title="Refresh"
            >
              <RotateCcw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Content */}
          {isError ? (
            <div className="py-20 flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-slate-900 mb-1">Failed to load</p>
                <p className="text-xs text-slate-600 mb-4">Could not fetch pending lawyers</p>
                <button
                  onClick={() => refetch()}
                  className="text-xs text-blue-600 hover:text-blue-700 transition-colors underline underline-offset-2"
                >
                  Try again
                </button>
              </div>
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-52" />)}
            </div>
          ) : filteredLawyers.length === 0 ? (
            <EmptyState hasSearch={!!search} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredLawyers.map(lawyer => (
                <LawyerCard
                  key={lawyer.id}
                  lawyer={lawyer}
                  onReview={() => setSelected(lawyer)}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && !isLoading && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500 tabular-nums">
                Page <span className="text-slate-700 font-medium">{page}</span> of {totalPages}
                {' · '}
                <span className="text-slate-700 font-medium">{total}</span> total
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-30 transition-all"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-30 transition-all"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Review Drawer */}
      {selected && (
        <ReviewModal
          lawyer={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}