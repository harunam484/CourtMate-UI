'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText, Search, Download, Loader2, AlertCircle,
  Calendar, Hash, Building2, Scale, ChevronRight,
  Inbox, Filter, X, SortDesc, Clock, CheckCircle, Archive,
} from 'lucide-react';
import { useMyDocuments, useDeleteDocument } from '@/hooks/mutations/templates/useTemplates';
import { DocumentStatus, DocumentType, PracticeArea } from '@/types/template.types';
import type { GeneratedDocument } from '@/types/template.types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_CONFIG = {
  [DocumentStatus.DRAFT]: {
    label: 'Draft',
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Clock,
  },
  [DocumentStatus.COMPLETED]: {
    label: 'Completed',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle,
  },
  [DocumentStatus.ARCHIVED]: {
    label: 'Archived',
    classes: 'bg-slate-100 text-slate-500 border-slate-200',
    icon: Archive,
  },
};

const DOCUMENT_TYPE_LABELS: Partial<Record<DocumentType, string>> = {
  [DocumentType.MOTION_EX_PARTE]: 'Motion Ex-Parte',
  [DocumentType.MOTION_ON_NOTICE]: 'Motion on Notice',
  [DocumentType.AFFIDAVIT]: 'Affidavit',
  [DocumentType.ORIGINATING_SUMMONS]: 'Originating Summons',
  [DocumentType.WRIT_OF_SUMMONS]: 'Writ of Summons',
  [DocumentType.STATEMENT_OF_CLAIM]: 'Statement of Claim',
  [DocumentType.STATEMENT_OF_DEFENCE]: 'Statement of Defence',
  [DocumentType.DEMAND_LETTER]: 'Demand Letter',
  [DocumentType.TENANCY_AGREEMENT]: 'Tenancy Agreement',
  [DocumentType.NDA]: 'NDA',
  [DocumentType.MOU]: 'MOU',
  [DocumentType.POWER_OF_ATTORNEY]: 'Power of Attorney',
  [DocumentType.WILL]: 'Will',
};

const PRACTICE_AREA_LABELS: Partial<Record<PracticeArea, string>> = {
  [PracticeArea.CIVIL_LITIGATION]: 'Civil Litigation',
  [PracticeArea.CRIMINAL_LITIGATION]: 'Criminal Litigation',
  [PracticeArea.CORPORATE_COMMERCIAL]: 'Corporate / Commercial',
  [PracticeArea.FAMILY_LAW]: 'Family Law',
  [PracticeArea.PROPERTY_LAW]: 'Property Law',
  [PracticeArea.GENERAL]: 'General',
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

const formatRelative = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
};

// ─── Document Card ────────────────────────────────────────────────────────────

function DocumentCard({ doc, onDelete }: {
  doc: GeneratedDocument;
  onDelete: (id: string) => void;
}) {
  const router = useRouter();
  const status = STATUS_CONFIG[doc.status];
  const StatusIcon = status.icon;
  const template = doc.template;

  return (
    <div
      onClick={() => router.push(`/admin/documents/${doc.id}`)}
      className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors">
          <FileText className="w-5 h-5 text-blue-600" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-slate-900 truncate leading-snug">
                {doc.title}
              </h3>
              {template?.title && (
                <p className="text-xs text-slate-400 mt-0.5 truncate">
                  from <span className="text-slate-500">{template.title}</span>
                </p>
              )}
            </div>

            {/* Status + arrow */}
            <div className="flex items-center gap-2 shrink-0">
              <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${status.classes}`}>
                <StatusIcon className="w-3 h-3" />
                {status.label}
              </span>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>

          {/* Tags */}
          <div className="flex items-center flex-wrap gap-1.5 mt-2.5">
            {template?.documentType && (
              <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md">
                {DOCUMENT_TYPE_LABELS[template.documentType] ?? template.documentType}
              </span>
            )}
            {template?.practiceArea && (
              <span className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md">
                {PRACTICE_AREA_LABELS[template.practiceArea] ?? template.practiceArea}
              </span>
            )}
            {doc.matter && (
              <span className="flex items-center gap-1 text-xs px-2 py-0.5 bg-amber-50 text-amber-600 rounded-md">
                <Hash className="w-2.5 h-2.5" />
                {doc.matter.title}
              </span>
            )}
            {doc.isEdited && (
              <span className="text-xs px-2 py-0.5 bg-violet-50 text-violet-600 rounded-md">
                Edited
              </span>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50">
            <span className="flex items-center gap-1.5 text-xs text-slate-400">
              <Calendar className="w-3 h-3" />
              {formatRelative(doc.createdAt)}
            </span>

            {/* Download quick links */}
            <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
              {doc.pdfUrl && (
                <a
                  href={doc.pdfUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 transition-colors px-2 py-1 rounded-lg hover:bg-red-50"
                >
                  <Download className="w-3 h-3" />
                  PDF
                </a>
              )}
              {doc.docxUrl && (
                <a
                  href={doc.docxUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600 transition-colors px-2 py-1 rounded-lg hover:bg-blue-50"
                >
                  <Download className="w-3 h-3" />
                  DOCX
                </a>
              )}
            </div>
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
          <h3 className="text-base font-bold text-slate-900 mb-1">No results found</h3>
          <p className="text-sm text-slate-500 mb-4">Try adjusting your search or filters</p>
          <button
            onClick={onClear}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium underline"
          >
            Clear all filters
          </button>
        </>
      ) : (
        <>
          <h3 className="text-base font-bold text-slate-900 mb-1">No documents yet</h3>
          <p className="text-sm text-slate-500 mb-4">Generate your first document from a template</p>
          <button
            onClick={() => router.push('/admin/templates')}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 rounded-xl text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <FileText className="w-4 h-4" />
            Browse Templates
          </button>
        </>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 20;

export default function DocumentsListPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | ''>('');

  const { data, isLoading, isError } = useMyDocuments(page, PAGE_SIZE);
  const { mutate: deleteDoc } = useDeleteDocument();

  const allDocuments = data?.data ?? [];

  // Client-side filter (search + status) — swap for server-side if your API supports it
  const filtered = allDocuments.filter(doc => {
    const matchesSearch =
      !search ||
      doc.title.toLowerCase().includes(search.toLowerCase()) ||
      doc.template?.title?.toLowerCase().includes(search.toLowerCase()) ||
      doc.matter?.title?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const hasFilters = !!search || !!statusFilter;
  const totalPages = data?.totalPages ?? 1;

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
  };

  // ── Stats ──
  const stats = {
    total: allDocuments.length,
    completed: allDocuments.filter(d => d.status === DocumentStatus.COMPLETED).length,
    draft: allDocuments.filter(d => d.status === DocumentStatus.DRAFT).length,
    withDownloads: allDocuments.filter(d => d.pdfUrl || d.docxUrl).length,
  };

  return (
    <div className="h-screen bg-slate-50 flex flex-col overflow-hidden">

      {/* ── Header ── */}
      <div className="bg-white border-b border-slate-200 px-6 md:px-8 py-5 shrink-0">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-1">
            <h1 className="text-xl font-bold text-slate-900">My Documents</h1>
            <button
              onClick={() => router.push('/admin/templates')}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-xl text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <FileText className="w-4 h-4" />
              New Document
            </button>
          </div>
          <p className="text-sm text-slate-500">All documents generated from your templates</p>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 md:px-8 py-6 space-y-5">

          {/* Stats row */}
          {!isLoading && allDocuments.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total', value: stats.total, color: 'text-slate-900' },
                { label: 'Completed', value: stats.completed, color: 'text-emerald-600' },
                { label: 'Draft', value: stats.draft, color: 'text-amber-600' },
                { label: 'With files', value: stats.withDownloads, color: 'text-blue-600' },
              ].map(s => (
                <div key={s.label} className="bg-white border border-slate-200 rounded-xl px-4 py-3">
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Search + filter bar */}
          <div className="flex gap-2 flex-wrap">
            {/* Search */}
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search documents..."
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-colors"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" />
                </button>
              )}
            </div>

            {/* Status filter */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={e => { setStatusFilter(e.target.value as DocumentStatus | ''); setPage(1); }}
                className="appearance-none pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-colors"
              >
                <option value="">All statuses</option>
                <option value={DocumentStatus.DRAFT}>Draft</option>
                <option value={DocumentStatus.COMPLETED}>Completed</option>
                <option value={DocumentStatus.ARCHIVED}>Archived</option>
              </select>
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>

            {/* Active filter pill */}
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 px-3 py-2.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-100 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>

          {/* Results count */}
          {!isLoading && hasFilters && (
            <p className="text-xs text-slate-500">
              {filtered.length} result{filtered.length !== 1 ? 's' : ''} for your search
            </p>
          )}

          {/* ── Loading ── */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-3" />
              <p className="text-sm text-slate-500">Loading documents...</p>
            </div>
          )}

          {/* ── Error ── */}
          {isError && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
              <p className="text-sm text-red-700">Failed to load documents. Please try again.</p>
            </div>
          )}

          {/* ── List ── */}
          {!isLoading && !isError && (
            filtered.length === 0
              ? <EmptyState hasFilters={hasFilters} onClear={clearFilters} />
              : (
                <div className="space-y-3">
                  {filtered.map(doc => (
                    <DocumentCard key={doc.id} doc={doc} onDelete={deleteDoc} />
                  ))}
                </div>
              )
          )}

          {/* ── Pagination ── */}
          {!isLoading && !hasFilters && totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500">
                Page {page} of {totalPages} · {data?.total} documents
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >
                Next
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}