'use client';
import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, FileText, Download, ExternalLink, Loader2,
  AlertCircle, CheckCircle, Calendar, Clock, Tag,
  Building2, Scale, Hash, ChevronDown, ChevronUp,
  FileDown, Eye, EyeOff, Printer, Copy, Check,
} from 'lucide-react';
import { useDocument, useDeleteDocument } from '@/hooks/mutations/templates/useTemplates';
import { DocumentStatus, DocumentType, PracticeArea, CourtType } from '@/types/template.types';

// ─── Label Maps ───────────────────────────────────────────────────────────────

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

const COURT_TYPE_LABELS: Partial<Record<CourtType, string>> = {
  [CourtType.SUPREME_COURT]: 'Supreme Court',
  [CourtType.COURT_OF_APPEAL]: 'Court of Appeal',
  [CourtType.FEDERAL_HIGH_COURT]: 'Federal High Court',
  [CourtType.HIGH_COURT]: 'High Court',
  [CourtType.MAGISTRATE_COURT]: 'Magistrate Court',
  [CourtType.NOT_APPLICABLE]: 'Not Applicable',
};

const STATUS_CONFIG = {
  [DocumentStatus.DRAFT]: { label: 'Draft', classes: 'bg-amber-50 text-amber-700 border-amber-200' },
  [DocumentStatus.COMPLETED]: { label: 'Completed', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  [DocumentStatus.ARCHIVED]: { label: 'Archived', classes: 'bg-slate-100 text-slate-600 border-slate-200' },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' });

// ─── Copy Button ──────────────────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Copied!' : 'Copy text'}
    </button>
  );
}

// ─── Download Button ──────────────────────────────────────────────────────────

function DownloadButton({ url, label, icon: Icon, variant }: {
  url: string; label: string;
  icon: React.ElementType;
  variant: 'primary' | 'secondary';
}) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      download
      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
        variant === 'primary'
          ? 'bg-blue-600 text-white hover:bg-blue-700'
          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </a>
  );
}

// ─── Form Data Summary ────────────────────────────────────────────────────────

function FormDataSummary({ formData, fields }: {
  formData: Record<string, any>;
  fields: { fieldKey: string; label: string }[];
}) {
  const [expanded, setExpanded] = useState(false);
  const entries = fields
    .filter(f => formData[f.fieldKey] !== undefined && formData[f.fieldKey] !== '')
    .map(f => ({ label: f.label, value: formData[f.fieldKey] }));

  if (entries.length === 0) return null;

  const visible = expanded ? entries : entries.slice(0, 4);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      <h3 className="text-sm font-bold text-slate-900 mb-3">Form Data Used</h3>
      <div className="space-y-2">
        {visible.map(({ label, value }) => (
          <div key={label} className="flex gap-3 py-1.5 border-b border-slate-50 last:border-0">
            <span className="text-xs text-slate-500 w-36 shrink-0 pt-0.5">{label}</span>
            <span className="text-xs text-slate-800 font-medium flex-1">
              {Array.isArray(value)
                ? value.join(', ')
                : typeof value === 'boolean'
                ? value ? 'Yes' : 'No'
                : String(value)}
            </span>
          </div>
        ))}
      </div>
      {entries.length > 4 && (
        <button
          onClick={() => setExpanded(e => !e)}
          className="mt-3 flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
        >
          {expanded
            ? <><ChevronUp className="w-3.5 h-3.5" />Show less</>
            : <><ChevronDown className="w-3.5 h-3.5" />Show {entries.length - 4} more fields</>}
        </button>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DocumentViewPage() {
  const params = useParams();
  const router = useRouter();
  const documentId = params.id as string;

  const { data: document, isLoading, isError } = useDocument(documentId);
  const { mutate: deleteDoc, isPending: isDeleting } = useDeleteDocument();

  const [showContent, setShowContent] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = () => {
    deleteDoc(documentId, {
      onSuccess: () => router.push('/documents'),
    });
  };

  const handlePrint = () => window.print();

  // ── Loading ──
  if (isLoading) {
    return (
      <div className="h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <p className="text-sm text-slate-500">Loading document...</p>
        </div>
      </div>
    );
  }

  // ── Error ──
  if (isError || !document) {
    return (
      <div className="h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-7 h-7 text-red-500" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 mb-1">Document not found</h2>
          <p className="text-sm text-slate-500 mb-4">This document may have been deleted or you don't have access.</p>
          <button
            onClick={() => router.push('/admin/documents')}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium underline"
          >
            Back to documents
          </button>
        </div>
      </div>
    );
  }

  const statusConfig = STATUS_CONFIG[document.status];
  const template = document.template;
  const hasDownloads = document.pdfUrl || document.docxUrl;

  return (
    <div className="h-screen bg-slate-50 flex flex-col overflow-hidden">

      {/* ── Header ── */}
      <div className="bg-white border-b border-slate-200 px-6 md:px-8 py-4 shrink-0">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <button
            onClick={() => router.push('/admin/documents')}
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          {/* Download actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>

            {document.docxUrl && (
              <DownloadButton
                url={document.docxUrl}
                label="Download DOCX"
                icon={FileDown}
                variant="secondary"
              />
            )}
            {document.pdfUrl && (
              <DownloadButton
                url={document.pdfUrl}
                label="Download PDF"
                icon={Download}
                variant="primary"
              />
            )}

            {/* If no download URLs yet, show a disabled state */}
            {!hasDownloads && (
              <span className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-400 border border-slate-200 rounded-xl bg-slate-50 cursor-not-allowed">
                <Clock className="w-3.5 h-3.5" />
                Processing...
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-6 md:px-8 py-6 space-y-4">

          {/* Title + Meta card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h1 className="text-xl font-bold text-slate-900 truncate">{document.title}</h1>
                  <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full border ${statusConfig.classes}`}>
                    {statusConfig.label}
                  </span>
                  {document.isEdited && (
                    <span className="shrink-0 text-xs font-medium px-2 py-0.5 rounded-full bg-violet-50 text-violet-600 border border-violet-200">
                      Edited
                    </span>
                  )}
                </div>

                {/* Meta row */}
                <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-2">
                  <span className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="w-3 h-3" />
                    Generated {formatDate(document.createdAt)} at {formatTime(document.createdAt)}
                  </span>
                  {document.lastEditedAt && (
                    <span className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock className="w-3 h-3" />
                      Edited {formatDate(document.lastEditedAt)}
                    </span>
                  )}
                </div>

                {/* Tags row */}
                <div className="flex items-center flex-wrap gap-2 mt-3">
                  {template?.documentType && (
                    <span className="flex items-center gap-1 text-xs px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg">
                      <FileText className="w-3 h-3" />
                      {DOCUMENT_TYPE_LABELS[template.documentType] ?? template.documentType}
                    </span>
                  )}
                  {template?.practiceArea && (
                    <span className="flex items-center gap-1 text-xs px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg">
                      <Scale className="w-3 h-3" />
                      {PRACTICE_AREA_LABELS[template.practiceArea] ?? template.practiceArea}
                    </span>
                  )}
                  {template?.courtType && template.courtType !== CourtType.NOT_APPLICABLE && (
                    <span className="flex items-center gap-1 text-xs px-2.5 py-1 bg-slate-100 text-slate-600 border border-slate-200 rounded-lg">
                      <Building2 className="w-3 h-3" />
                      {COURT_TYPE_LABELS[template.courtType] ?? template.courtType}
                    </span>
                  )}
                  {document.matter && (
                    <span className="flex items-center gap-1 text-xs px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg">
                      <Hash className="w-3 h-3" />
                      {document.matter.title}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Two-col layout on large screens */}
          <div className="flex flex-col lg:flex-row gap-4 items-start">

            {/* ── Left: Document content ── */}
            <div className="flex-1 min-w-0">
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
                  <span className="text-sm font-bold text-slate-900">Document Content</span>
                  <div className="flex items-center gap-2">
                    <CopyButton text={document.documentContent} />
                    <button
                      onClick={() => setShowContent(s => !s)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      {showContent ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {showContent ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {showContent ? (
                  <div className="p-6 print:p-0">
                    <pre className="font-mono text-sm leading-relaxed text-slate-800 whitespace-pre-wrap break-words">
                      {document.documentContent}
                    </pre>
                  </div>
                ) : (
                  <div className="px-5 py-8 text-center">
                    <EyeOff className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">Content hidden</p>
                  </div>
                )}
              </div>
            </div>

            {/* ── Right: Sidebar ── */}
            <div className="w-full lg:w-72 shrink-0 space-y-4">

              {/* Download card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">Downloads</h3>
                {hasDownloads ? (
                  <div className="space-y-2">
                    {document.pdfUrl && (
                      <a
                        href={document.pdfUrl}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/50 transition-all group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center shrink-0 group-hover:bg-red-100 transition-colors">
                          <Download className="w-4 h-4 text-red-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-800">PDF Document</p>
                          <p className="text-xs text-slate-400">Ready to download</p>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </a>
                    )}
                    {document.docxUrl && (
                      <a
                        href={document.docxUrl}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/50 transition-all group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors">
                          <FileDown className="w-4 h-4 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-800">Word Document</p>
                          <p className="text-xs text-slate-400">Editable .docx file</p>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-2">
                      <Clock className="w-5 h-5 text-slate-400" />
                    </div>
                    <p className="text-xs font-medium text-slate-600 mb-0.5">Files being generated</p>
                    <p className="text-xs text-slate-400">Check back in a moment</p>
                  </div>
                )}
              </div>

              {/* Template info */}
              {template && (
                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                  <h3 className="text-sm font-bold text-slate-900 mb-3">Source Template</h3>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 leading-snug">{template.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">v{template.version}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => router.push(`/templates/${template.id}`)}
                    className="mt-3 w-full py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Use template again
                  </button>
                </div>
              )}

              {/* Matter info */}
              {document.matter && (
                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                  <h3 className="text-sm font-bold text-slate-900 mb-3">Linked Matter</h3>
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-800">{document.matter.title}</p>
                    <p className="text-xs text-slate-500 font-mono">{document.matter.matterNumber}</p>
                    {document.matter.suitNumber && (
                      <p className="text-xs text-slate-500">Suit: {document.matter.suitNumber}</p>
                    )}
                  </div>
                  <button
                    onClick={() => router.push(`/matters/${document.matter!.id}`)}
                    className="mt-3 w-full py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    View matter
                  </button>
                </div>
              )}

              {/* Danger zone */}
              <div className="bg-white border border-red-100 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">Danger Zone</h3>
                {!showDeleteConfirm ? (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="w-full py-2 border border-red-200 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Delete document
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-600">Are you sure? This cannot be undone.</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowDeleteConfirm(false)}
                        className="flex-1 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="flex-1 py-2 bg-red-600 rounded-xl text-xs font-semibold text-white hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
                      >
                        {isDeleting ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Form data used */}
          {template?.fields && (
            <FormDataSummary formData={document.formData} fields={template.fields} />
          )}

        </div>
      </div>
    </div>
  );
}