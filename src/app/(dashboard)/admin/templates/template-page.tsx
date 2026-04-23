// src/app/(dashboard)/templates/page.tsx
'use client';
import React, { useState } from 'react';
import { Search, Filter, FileText, Star, Download, Eye, ChevronLeft, ChevronRight, X, Loader2, Plus } from 'lucide-react';

import { useTemplates } from '@/hooks/mutations/templates/useTemplates';
import { DocumentType, PracticeArea, CourtType, AccessTier } from '@/types/template.types';
import Link from 'next/link';

const PRACTICE_AREA_LABELS: Record<PracticeArea, string> = {
  [PracticeArea.CIVIL_LITIGATION]: 'Civil Litigation',
  [PracticeArea.CRIMINAL_LITIGATION]: 'Criminal Litigation',
  [PracticeArea.CORPORATE_COMMERCIAL]: 'Corporate/Commercial',
  [PracticeArea.FAMILY_LAW]: 'Family Law',
  [PracticeArea.PROPERTY_LAW]: 'Property Law',
  [PracticeArea.LABOUR_EMPLOYMENT]: 'Labour & Employment',
  [PracticeArea.INTELLECTUAL_PROPERTY]: 'Intellectual Property',
  [PracticeArea.CONSTITUTIONAL]: 'Constitutional',
  [PracticeArea.TAX]: 'Tax',
  [PracticeArea.GENERAL]: 'General',
};

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  MOTION_EX_PARTE: 'Motion Ex-Parte',
  MOTION_ON_NOTICE: 'Motion on Notice',
  AFFIDAVIT: 'Affidavit',
  WRIT_OF_SUMMONS: 'Writ of Summons',
  STATEMENT_OF_CLAIM: 'Statement of Claim',
  BAIL_APPLICATION: 'Bail Application',
  TENANCY_AGREEMENT: 'Tenancy Agreement',
  // Add more as needed
};

function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-slate-100 rounded-2xl ${className}`}>
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
  );
}

function TemplateCard({ template }: { template: any }) {
  return (
    <Link href={`/admin/templates/${template.id}`}>
      <div className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-blue-300 hover:shadow-lg transition-all duration-300 cursor-pointer">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                {template.title}
              </h3>
              <p className="text-xs text-slate-500">
                {PRACTICE_AREA_LABELS[template.practiceArea as PracticeArea]}
              </p>
            </div>
          </div>
          {template.accessTier === AccessTier.PREMIUM && (
            <span className="shrink-0 text-xs font-semibold px-2 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
              Premium
            </span>
          )}
          {template.accessTier === AccessTier.PRO && (
            <span className="shrink-0 text-xs font-semibold px-2 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-700">
              Pro
            </span>
          )}
        </div>

        {/* Description */}
        {template.description && (
          <p className="text-sm text-slate-600 line-clamp-2 mb-4">
            {template.description}
          </p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Download className="w-3 h-3" />
            <span>{template.usageCount} uses</span>
          </div>
          {template.ratingCount > 0 && (
            <div className="flex items-center gap-1 text-xs text-amber-600">
              <Star className="w-3 h-3 fill-amber-500" />
              <span>{template.averageRating.toFixed(1)} ({template.ratingCount})</span>
            </div>
          )}
        </div>

        {/* CTA */}
        <button className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 rounded-xl text-sm font-semibold text-white hover:bg-blue-700 transition-all">
          <Eye className="w-4 h-4" />
          View Template
        </button>
      </div>
    </Link>
  );
}

export default function TemplatesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [practiceArea, setPracticeArea] = useState<PracticeArea | ''>('');
  const [documentType, setDocumentType] = useState<DocumentType | ''>('');
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, isError, refetch } = useTemplates({
    search: search || undefined,
    practiceArea: practiceArea || undefined,
    documentType: documentType || undefined,
    page,
    limit: 12,
  });

  const templates = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  return (
    <>
      <style>{`
        @keyframes shimmer { to { transform: translateX(200%) } }
      `}</style>

      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 md:px-8 pt-8 pb-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-slate-900">
                  Template Library
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Browse and use professional legal templates
                </p>
              </div>
             <div className="flex items-center gap-3">
  <div className="text-sm text-slate-500">
    {total} template{total !== 1 ? 's' : ''}
  </div>
  <Link href="/admin/templates/new">
    <button className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 rounded-xl text-sm font-semibold text-white hover:bg-blue-700 transition-colors">
      <Plus className="w-4 h-4" />
      New Template
    </button>
  </Link>
</div>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search templates..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1); }}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Filter className="w-4 h-4" />
                Filters
                {(practiceArea || documentType) && (
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                )}
              </button>
            </div>

            {/* Filter Panel */}
            {showFilters && (
              <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Practice Area
                  </label>
                  <select
                    value={practiceArea}
                    onChange={e => { setPracticeArea(e.target.value as PracticeArea | ''); setPage(1); }}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">All Areas</option>
                    {Object.entries(PRACTICE_AREA_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Document Type
                  </label>
                  <select
                    value={documentType}
                    onChange={e => { setDocumentType(e.target.value as DocumentType | ''); setPage(1); }}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">All Types</option>
                    {Object.entries(DOCUMENT_TYPE_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>

                {(practiceArea || documentType) && (
                  <div className="md:col-span-2">
                    <button
                      onClick={() => {
                        setPracticeArea('');
                        setDocumentType('');
                        setPage(1);
                      }}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Clear all filters
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-6">
          {isError ? (
            <div className="py-20 text-center">
              <p className="text-sm text-slate-600 mb-4">Failed to load templates</p>
              <button
                onClick={() => refetch()}
                className="text-sm text-blue-600 hover:text-blue-700 underline"
              >
                Try again
              </button>
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-64" />)}
            </div>
          ) : templates.length === 0 ? (
            <div className="py-20 text-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-4">
                <Search className="w-7 h-7 text-slate-400" />
              </div>
              <p className="text-sm font-semibold text-slate-700 mb-1">No templates found</p>
              <p className="text-xs text-slate-500">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map(template => (
                <TemplateCard key={template.id} template={template} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && !isLoading && (
            <div className="flex items-center justify-between mt-8">
              <span className="text-xs text-slate-500">
                Page <span className="font-medium text-slate-700">{page}</span> of {totalPages}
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
    </>
  );
}