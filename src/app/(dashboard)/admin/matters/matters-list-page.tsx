'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Scale, Search, Plus, Loader2, AlertCircle, Calendar,
  Hash, ChevronRight, Inbox, Filter, X, FileText,
  Clock, CheckCircle, Archive, AlertTriangle,
} from 'lucide-react';
import { useMatters, useMatterStats, useDeleteMatter } from '@/hooks/mutations/matters/useMatters';
import { MatterStatus } from '@/types/template.types';
import type { Matter } from '@/types/template.types';

// ─── Config ───────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<MatterStatus, { label: string; classes: string; dot: string }> = {
  [MatterStatus.ACTIVE]:   { label: 'Active',   classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  [MatterStatus.PENDING]:  { label: 'Pending',  classes: 'bg-amber-50 text-amber-700 border-amber-200',       dot: 'bg-amber-500'   },
  [MatterStatus.CLOSED]:   { label: 'Closed',   classes: 'bg-slate-100 text-slate-600 border-slate-200',      dot: 'bg-slate-400'   },
  [MatterStatus.ARCHIVED]: { label: 'Archived', classes: 'bg-rose-50 text-rose-600 border-rose-200',          dot: 'bg-rose-400'    },
};

const formatDate = (iso?: string) => iso
  ? new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
  : null;

const formatRelative = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days < 1) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return formatDate(iso)!;
};

// ─── Matter Card ──────────────────────────────────────────────────────────────

function MatterCard({ matter }: { matter: Matter }) {
  const router = useRouter();
  const status = STATUS_CONFIG[matter.status];
  const docCount = matter.documents?.length ?? 0;

  const isOverdue = matter.nextCourtDate && new Date(matter.nextCourtDate) < new Date();
  const daysToCourtDate = matter.nextCourtDate
    ? Math.ceil((new Date(matter.nextCourtDate).getTime() - Date.now()) / 86400000)
    : null;

  return (
    <div
      onClick={() => router.push(`/matters/${matter.id}`)}
      className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
    >
      <div className="flex items-start gap-4">
        {/* Status dot + icon */}
        <div className="relative mt-0.5">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 group-hover:bg-blue-50 group-hover:border-blue-200 transition-colors">
            <Scale className="w-5 h-5 text-slate-500 group-hover:text-blue-600 transition-colors" />
          </div>
          <span className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${status.dot}`} />
        </div>

        <div className="flex-1 min-w-0">
          {/* Title row */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-slate-900 truncate leading-snug">{matter.title}</h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{matter.matterNumber}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${status.classes}`}>
                {status.label}
              </span>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>

          {/* Description */}
          {matter.description && (
            <p className="text-xs text-slate-500 mt-1.5 line-clamp-1">{matter.description}</p>
          )}

          {/* Tags */}
          <div className="flex items-center flex-wrap gap-1.5 mt-2.5">
            {matter.courtName && (
              <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md">
                {matter.courtName}
              </span>
            )}
            {matter.suitNumber && (
              <span className="flex items-center gap-1 text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-mono">
                <Hash className="w-2.5 h-2.5" />{matter.suitNumber}
              </span>
            )}
            {matter.parties?.slice(0, 2).map((p, i) => (
              <span key={i} className="text-xs px-2 py-0.5 bg-violet-50 text-violet-600 rounded-md truncate max-w-[120px]">
                {p}
              </span>
            ))}
            {(matter.parties?.length ?? 0) > 2 && (
              <span className="text-xs text-slate-400">+{matter.parties!.length - 2} more</span>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <Calendar className="w-3 h-3" />
                {formatRelative(matter.createdAt)}
              </span>
              {docCount > 0 && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <FileText className="w-3 h-3" />
                  {docCount} doc{docCount !== 1 ? 's' : ''}
                </span>
              )}
            </div>

            {/* Court date indicator */}
            {matter.nextCourtDate && (
              <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-lg ${
                isOverdue
                  ? 'bg-red-50 text-red-600'
                  : daysToCourtDate! <= 7
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-slate-100 text-slate-500'
              }`}>
                {isOverdue ? <AlertTriangle className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
                {isOverdue ? 'Overdue' : daysToCourtDate === 0 ? 'Today' : `${daysToCourtDate}d`}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ hasFilters, onClear }: { hasFilters: boolean; onClear: () => void }) {
  const router = useRouter();
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
        <Inbox className="w-8 h-8 text-slate-400" />
      </div>
      {hasFilters ? (
        <>
          <h3 className="text-base font-bold text-slate-900 mb-1">No matters found</h3>
          <p className="text-sm text-slate-500 mb-4">Try adjusting your search or status filter</p>
          <button onClick={onClear} className="text-sm text-blue-600 hover:text-blue-700 font-medium underline">
            Clear filters
          </button>
        </>
      ) : (
        <>
          <h3 className="text-base font-bold text-slate-900 mb-1">No matters yet</h3>
          <p className="text-sm text-slate-500 mb-4">Create your first matter to start organising your cases</p>
          <button
            onClick={() => router.push('/matters/new')}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 rounded-xl text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" /> New Matter
          </button>
        </>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 20;

export default function MattersListPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<MatterStatus | undefined>();

  const { data, isLoading, isError } = useMatters(statusFilter, page, PAGE_SIZE);
  const { data: stats } = useMatterStats();

  const allMatters = data?.data ?? [];

  const filtered = allMatters.filter(m =>
    !search ||
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    m.matterNumber.toLowerCase().includes(search.toLowerCase()) ||
    m.suitNumber?.toLowerCase().includes(search.toLowerCase()) ||
    m.parties?.some(p => p.toLowerCase().includes(search.toLowerCase()))
  );

  const hasFilters = !!search || !!statusFilter;
  const totalPages = data?.totalPages ?? 1;

  const clearFilters = () => { setSearch(''); setStatusFilter(undefined); setPage(1); };

  return (
    <div className="h-screen bg-slate-50 flex flex-col overflow-hidden">

      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 md:px-8 py-5 shrink-0">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Matters</h1>
            <p className="text-sm text-slate-500 mt-0.5">Manage your cases and legal matters</p>
          </div>
          <button
            onClick={() => router.push('/matters/new')}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 rounded-xl text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" /> New Matter
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 md:px-8 py-6 space-y-5">

          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {([
                { label: 'Total',    value: stats.total,   color: 'text-slate-900' },
                { label: 'Active',   value: stats.active,  color: 'text-emerald-600' },
                { label: 'Pending',  value: stats.pending, color: 'text-amber-600' },
                { label: 'Closed',   value: stats.closed,  color: 'text-slate-500' },
              ] as const).map(s => (
                <div key={s.label} className="bg-white border border-slate-200 rounded-xl px-4 py-3">
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Search + filter */}
          <div className="flex gap-2 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by title, number, party..."
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-colors"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" />
                </button>
              )}
            </div>
            <div className="relative">
              <select
                value={statusFilter ?? ''}
                onChange={e => { setStatusFilter(e.target.value as MatterStatus || undefined); setPage(1); }}
                className="appearance-none pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-colors"
              >
                <option value="">All statuses</option>
                {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 px-3 py-2.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-100 transition-colors"
              >
                <X className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>

          {hasFilters && !isLoading && (
            <p className="text-xs text-slate-500">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</p>
          )}

          {/* Loading */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-3" />
              <p className="text-sm text-slate-500">Loading matters...</p>
            </div>
          )}

          {/* Error */}
          {isError && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
              <p className="text-sm text-red-700">Failed to load matters. Please try again.</p>
            </div>
          )}

          {/* List */}
          {!isLoading && !isError && (
            filtered.length === 0
              ? <EmptyState hasFilters={hasFilters} onClear={clearFilters} />
              : <div className="space-y-3">{filtered.map(m => <MatterCard key={m.id} matter={m} />)}</div>
          )}

          {/* Pagination */}
          {!isLoading && !search && totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >Previous</button>
              <span className="text-xs text-slate-500">Page {page} of {totalPages} · {data?.total} matters</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >Next</button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}