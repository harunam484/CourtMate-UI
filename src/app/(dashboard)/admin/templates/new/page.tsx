'use client';
import React, { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, ArrowRight, Plus, Trash2, ChevronDown,
  FileText, CheckCircle, Loader2, GripVertical,
  AlertCircle, Eye, EyeOff, X, Layers, Zap, MousePointer2,
} from 'lucide-react';
import { useCreateTemplate } from '@/hooks/mutations/templates/useTemplates';
import {
  DocumentType, PracticeArea, CourtType,
  TemplateStatus, AccessTier, FieldType,
} from '@/types/template.types';
import type { CreateTemplateDto } from '@/types/template.types';

// ─── Label Maps ───────────────────────────────────────────────────────────────

const PRACTICE_AREA_LABELS: Record<PracticeArea, string> = {
  [PracticeArea.CIVIL_LITIGATION]: 'Civil Litigation',
  [PracticeArea.CRIMINAL_LITIGATION]: 'Criminal Litigation',
  [PracticeArea.CORPORATE_COMMERCIAL]: 'Corporate / Commercial',
  [PracticeArea.FAMILY_LAW]: 'Family Law',
  [PracticeArea.PROPERTY_LAW]: 'Property Law',
  [PracticeArea.LABOUR_EMPLOYMENT]: 'Labour & Employment',
  [PracticeArea.INTELLECTUAL_PROPERTY]: 'Intellectual Property',
  [PracticeArea.CONSTITUTIONAL]: 'Constitutional',
  [PracticeArea.TAX]: 'Tax',
  [PracticeArea.GENERAL]: 'General',
};

const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  [DocumentType.MOTION_EX_PARTE]: 'Motion Ex-Parte',
  [DocumentType.MOTION_ON_NOTICE]: 'Motion on Notice',
  [DocumentType.AFFIDAVIT]: 'Affidavit',
  [DocumentType.ORIGINATING_SUMMONS]: 'Originating Summons',
  [DocumentType.WRIT_OF_SUMMONS]: 'Writ of Summons',
  [DocumentType.STATEMENT_OF_CLAIM]: 'Statement of Claim',
  [DocumentType.STATEMENT_OF_DEFENCE]: 'Statement of Defence',
  [DocumentType.REPLY_TO_DEFENCE]: 'Reply to Defence',
  [DocumentType.COUNTER_CLAIM]: 'Counter Claim',
  [DocumentType.BAIL_APPLICATION]: 'Bail Application',
  [DocumentType.NOTICE_OF_APPEAL]: 'Notice of Appeal',
  [DocumentType.WRITTEN_ADDRESS]: 'Written Address',
  [DocumentType.PETITION]: 'Petition',
  [DocumentType.LEGAL_NOTICE]: 'Legal Notice',
  [DocumentType.DEMAND_LETTER]: 'Demand Letter',
  [DocumentType.TENANCY_AGREEMENT]: 'Tenancy Agreement',
  [DocumentType.SALE_AGREEMENT]: 'Sale Agreement',
  [DocumentType.EMPLOYMENT_CONTRACT]: 'Employment Contract',
  [DocumentType.SERVICE_AGREEMENT]: 'Service Agreement',
  [DocumentType.LOAN_AGREEMENT]: 'Loan Agreement',
  [DocumentType.PARTNERSHIP_AGREEMENT]: 'Partnership Agreement',
  [DocumentType.NDA]: 'NDA',
  [DocumentType.MOU]: 'MOU',
  [DocumentType.MEMORANDUM_OF_ASSOCIATION]: 'Memorandum of Association',
  [DocumentType.ARTICLES_OF_ASSOCIATION]: 'Articles of Association',
  [DocumentType.SHAREHOLDERS_AGREEMENT]: 'Shareholders Agreement',
  [DocumentType.POWER_OF_ATTORNEY]: 'Power of Attorney',
  [DocumentType.WILL]: 'Will',
  [DocumentType.DEED_OF_ASSIGNMENT]: 'Deed of Assignment',
};

const COURT_TYPE_LABELS: Record<CourtType, string> = {
  [CourtType.SUPREME_COURT]: 'Supreme Court',
  [CourtType.COURT_OF_APPEAL]: 'Court of Appeal',
  [CourtType.FEDERAL_HIGH_COURT]: 'Federal High Court',
  [CourtType.HIGH_COURT]: 'High Court',
  [CourtType.MAGISTRATE_COURT]: 'Magistrate Court',
  [CourtType.CUSTOMARY_COURT]: 'Customary Court',
  [CourtType.SHARIA_COURT]: 'Sharia Court',
  [CourtType.INDUSTRIAL_COURT]: 'Industrial Court',
  [CourtType.ELECTION_TRIBUNAL]: 'Election Tribunal',
  [CourtType.TAX_APPEAL_TRIBUNAL]: 'Tax Appeal Tribunal',
  [CourtType.NOT_APPLICABLE]: 'Not Applicable',
};

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  [FieldType.TEXT]: 'Short Text',
  [FieldType.TEXTAREA]: 'Long Text',
  [FieldType.NUMBER]: 'Number',
  [FieldType.DATE]: 'Date',
  [FieldType.SELECT]: 'Dropdown',
  [FieldType.MULTI_SELECT]: 'Multi-Select',
  [FieldType.CHECKBOX]: 'Checkbox',
  [FieldType.RADIO]: 'Radio Buttons',
  [FieldType.EMAIL]: 'Email',
  [FieldType.PHONE]: 'Phone',
  [FieldType.CURRENCY]: 'Currency',
  [FieldType.PARTY]: 'Party Name',
  [FieldType.RELIEF]: 'Relief (List)',
  [FieldType.FACT]: 'Fact (List)',
};

const FIELD_TYPE_COLORS: Partial<Record<FieldType, string>> = {
  [FieldType.TEXT]: 'bg-blue-100 text-blue-700 border-blue-200',
  [FieldType.TEXTAREA]: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  [FieldType.DATE]: 'bg-violet-100 text-violet-700 border-violet-200',
  [FieldType.NUMBER]: 'bg-amber-100 text-amber-700 border-amber-200',
  [FieldType.CURRENCY]: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  [FieldType.SELECT]: 'bg-rose-100 text-rose-700 border-rose-200',
  [FieldType.PARTY]: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  [FieldType.EMAIL]: 'bg-teal-100 text-teal-700 border-teal-200',
  [FieldType.PHONE]: 'bg-orange-100 text-orange-700 border-orange-200',
};

const getFieldColor = (type: FieldType) =>
  FIELD_TYPE_COLORS[type] ?? 'bg-slate-100 text-slate-700 border-slate-200';

// ─── Types ────────────────────────────────────────────────────────────────────

type FieldDraft = {
  id: string;
  fieldKey: string;
  label: string;
  placeholder?: string;
  helpText?: string;
  fieldType: FieldType;
  options?: { label: string; value: string }[];
  required: boolean;
  defaultValue?: string;
  order: number;
  section?: string;
};

type SelectionPopup = {
  x: number; y: number;
  selectedText: string;
  selectionStart: number;
  selectionEnd: number;
} | null;

type Step1Data = {
  title: string; description: string;
  documentType: DocumentType | ''; practiceArea: PracticeArea | '';
  courtType: CourtType | ''; status: TemplateStatus; accessTier: AccessTier;
  isSystemTemplate: boolean; tags: string; previewText: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toFieldKey = (text: string) =>
  text.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '').slice(0, 40);

const inputClass =
  'w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-colors';

// ─── Step Bar ─────────────────────────────────────────────────────────────────

const STEPS = ['Details', 'Build Template', 'Review & Submit'];

function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <React.Fragment key={i}>
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                done ? 'bg-blue-600 border-blue-600 text-white'
                  : active ? 'border-blue-600 text-blue-600 bg-white'
                  : 'border-slate-200 text-slate-400 bg-white'
              }`}>
                {done ? <CheckCircle className="w-3.5 h-3.5" /> : i + 1}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${
                active ? 'text-slate-900' : done ? 'text-slate-500' : 'text-slate-400'
              }`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-px mx-3 min-w-[24px] ${done ? 'bg-blue-600' : 'bg-slate-200'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ─── Step 1: Details ──────────────────────────────────────────────────────────

function Step1({ data, onChange, errors }: {
  data: Step1Data;
  onChange: (d: Partial<Step1Data>) => void;
  errors: Partial<Record<keyof Step1Data, string>>;
}) {
  const S = ({ value, onCh, opts, placeholder }: {
    value: string; onCh: (v: string) => void;
    opts: { value: string; label: string }[]; placeholder?: string;
  }) => (
    <div className="relative">
      <select value={value} onChange={e => onCh(e.target.value)}
        className={`${inputClass} appearance-none pr-8`}>
        {placeholder && <option value="">{placeholder}</option>}
        {opts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
    </div>
  );

  const F = (label: string, req: boolean, children: React.ReactNode, err?: string, hint?: string) => (
    <div>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
        {label}{req && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {hint && !err && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
      {err && <p className="mt-1 text-xs text-red-500">{err}</p>}
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {F('Template Title', true,
        <input type="text" value={data.title} onChange={e => onChange({ title: e.target.value })}
          placeholder="e.g. Motion Ex-Parte for Injunction"
          className={`${inputClass} text-base font-medium ${errors.title ? 'border-red-300' : ''}`} />,
        errors.title
      )}
      {F('Description', false,
        <textarea value={data.description} onChange={e => onChange({ description: e.target.value })}
          placeholder="Briefly explain what this template is used for..." rows={2} className={inputClass} />,
        undefined, 'Optional but helpful for users'
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {F('Document Type', true,
          <S value={data.documentType} onCh={v => onChange({ documentType: v as DocumentType })}
            opts={Object.entries(DOCUMENT_TYPE_LABELS).map(([k, v]) => ({ value: k, label: v }))}
            placeholder="Select type" />, errors.documentType
        )}
        {F('Practice Area', true,
          <S value={data.practiceArea} onCh={v => onChange({ practiceArea: v as PracticeArea })}
            opts={Object.entries(PRACTICE_AREA_LABELS).map(([k, v]) => ({ value: k, label: v }))}
            placeholder="Select area" />, errors.practiceArea
        )}
        {F('Court Type', true,
          <S value={data.courtType} onCh={v => onChange({ courtType: v as CourtType })}
            opts={Object.entries(COURT_TYPE_LABELS).map(([k, v]) => ({ value: k, label: v }))}
            placeholder="Select court" />, errors.courtType
        )}
        {F('Access Tier', false,
          <S value={data.accessTier} onCh={v => onChange({ accessTier: v as AccessTier })} opts={[
            { value: AccessTier.FREE, label: 'Free' },
            { value: AccessTier.PREMIUM, label: 'Premium' },
            { value: AccessTier.PRO, label: 'Pro' },
          ]} />
        )}
        {F('Status', false,
          <S value={data.status} onCh={v => onChange({ status: v as TemplateStatus })} opts={[
            { value: TemplateStatus.DRAFT, label: 'Draft — Hidden from users' },
            { value: TemplateStatus.PUBLISHED, label: 'Published — Visible to users' },
            { value: TemplateStatus.ARCHIVED, label: 'Archived' },
          ]} />
        )}
        {F('Tags', false,
          <input type="text" value={data.tags} onChange={e => onChange({ tags: e.target.value })}
            placeholder="injunction, civil, urgent" className={inputClass} />,
          undefined, 'Comma-separated'
        )}
      </div>
      <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
        <input type="checkbox" id="sys" checked={data.isSystemTemplate}
          onChange={e => onChange({ isSystemTemplate: e.target.checked })}
          className="w-4 h-4 mt-0.5 text-blue-600 border-slate-300 rounded" />
        <div>
          <label htmlFor="sys" className="text-sm font-medium text-slate-700 cursor-pointer">System Template</label>
          <p className="text-xs text-slate-500 mt-0.5">Official system-provided template (not user-created)</p>
        </div>
      </div>
    </div>
  );
}

// ─── Selection Popup ──────────────────────────────────────────────────────────

function SelectionPopup({ popup, fields, onCreateField, onDismiss }: {
  popup: NonNullable<SelectionPopup>;
  fields: FieldDraft[];
onCreateField: (label: string, type: FieldType, required: boolean, defaultValue?: string) => void;
  onDismiss: () => void;
}) {
const [label, setLabel] = useState('');
const [defaultValue, setDefaultValue] = useState(popup.selectedText.trim());
  const [type, setType] = useState<FieldType>(FieldType.TEXT);
  const [required, setRequired] = useState(false);

  const key = toFieldKey(label);
  const isDuplicate = fields.some(f => f.fieldKey === key);

  const QUICK_TYPES: FieldType[] = [
    FieldType.TEXT, FieldType.TEXTAREA, FieldType.DATE, FieldType.NUMBER,
    FieldType.CURRENCY, FieldType.SELECT, FieldType.PARTY, FieldType.EMAIL,
  ];

  return (
   <div
  className="fixed z-50 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 w-72"
  style={(() => {
    const popupHeight = 320; // approximate popup height
    const popupWidth = 288;
    const margin = 10;
    const left = Math.min(popup.x, window.innerWidth - popupWidth - margin);
    const spaceBelow = window.innerHeight - popup.y;
    const top = spaceBelow < popupHeight + margin
      ? popup.y - popupHeight - margin   // flip above
      : popup.y + margin;                // default below
    return { left, top };
  })()}
>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-bold text-slate-900">Create Field</span>
        </div>
        <button onClick={onDismiss} className="p-1 hover:bg-slate-100 rounded-lg transition-colors">
          <X className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Label</label>
          <input type="text" value={label} onChange={e => setLabel(e.target.value)} autoFocus
            className={`${inputClass} text-sm`} />
          {key && (
            <p className={`mt-1 text-xs font-mono ${isDuplicate ? 'text-red-500' : 'text-slate-400'}`}>
              {`{{${key}}}`}{isDuplicate && ' — duplicate key'}
            </p>
          )}
           <p className="mt-1 text-xs text-slate-400">
    Selected text: <span className="font-mono text-slate-500">"{popup.selectedText.trim().slice(0, 30)}"</span>
    {' '}
  </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Type</label>
          <div className="grid grid-cols-2 gap-1.5">
            {QUICK_TYPES.map(t => (
              <button key={t} onClick={() => setType(t)}
                className={`px-2 py-1.5 rounded-lg text-xs font-medium border transition-all text-left ${
                  type === t
                    ? getFieldColor(t) + ' ring-2 ring-offset-1 ring-blue-400'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}>
                {FIELD_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input type="checkbox" id="req-p" checked={required} onChange={e => setRequired(e.target.checked)}
            className="w-3.5 h-3.5 text-blue-600 border-slate-300 rounded" />
          <label htmlFor="req-p" className="text-xs text-slate-600 cursor-pointer">Required field</label>
        </div>
      </div>

      <button
        disabled={!label.trim() || isDuplicate}
        onClick={() => onCreateField(label.trim(), type, required, defaultValue)}
        className="mt-4 w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        <Plus className="w-3.5 h-3.5" />
        Insert Field
      </button>
    </div>
  );
}

// ─── Template Builder (Step 2) ────────────────────────────────────────────────

function TemplateBuilder({ content, fields, onContentChange, onFieldsChange }: {
  content: string;
  fields: FieldDraft[];
  onContentChange: (v: string) => void;
  onFieldsChange: (f: FieldDraft[]) => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [popup, setPopup] = useState<SelectionPopup>(null);
  const [activeField, setActiveField] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const handleMouseUp = useCallback((e: React.MouseEvent<HTMLTextAreaElement>) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = ta.value.slice(start, end).trim();
    if (!selected || selected.length < 2) { setPopup(null); return; }
    setPopup({ x: e.clientX, y: e.clientY, selectedText: selected, selectionStart: start, selectionEnd: end });
  }, []);

  const handleKeyUp = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') { setPopup(null); return; }
    const ta = textareaRef.current;
    if (!ta) return;
    if (ta.selectionEnd - ta.selectionStart < 2) setPopup(null);
  }, []);

const handleCreateField = useCallback((label: string, type: FieldType, required: boolean, defaultValue?: string) => {

    if (!popup) return;
    const key = toFieldKey(label);
    const placeholder = `{{${key}}}`;
    const newContent = content.slice(0, popup.selectionStart) + placeholder + content.slice(popup.selectionEnd);
    onContentChange(newContent);
    onFieldsChange([...fields, {
      id: crypto.randomUUID(), fieldKey: key, label, fieldType: type,
      required, order: fields.length,
      defaultValue,
    }]);
    setPopup(null);
  }, [popup, content, fields, onContentChange, onFieldsChange]);

  const removeField = useCallback((id: string) => {
    const field = fields.find(f => f.id === id);
    if (!field) return;
    const newContent = content.replace(new RegExp(`\\{\\{${field.fieldKey}\\}\\}`, 'g'), field.label);
    onContentChange(newContent);
    onFieldsChange(fields.filter(f => f.id !== id));
  }, [fields, content, onContentChange, onFieldsChange]);

  const updateField = useCallback((id: string, updates: Partial<FieldDraft>) => {
    const old = fields.find(f => f.id === id);
    if (!old) return;
    if (updates.fieldKey && updates.fieldKey !== old.fieldKey) {
      const newContent = content.replace(new RegExp(`\\{\\{${old.fieldKey}\\}\\}`, 'g'), `{{${updates.fieldKey}}}`);
      onContentChange(newContent);
    }
    onFieldsChange(fields.map(f => f.id === id ? { ...f, ...updates } : f));
  }, [fields, content, onContentChange, onFieldsChange]);

  const handleDrop = useCallback((e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!dragging || dragging === targetId) { setDragging(null); setDragOver(null); return; }
    const from = fields.findIndex(f => f.id === dragging);
    const to = fields.findIndex(f => f.id === targetId);
    const next = [...fields];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onFieldsChange(next.map((f, i) => ({ ...f, order: i })));
    setDragging(null); setDragOver(null);
  }, [dragging, fields, onFieldsChange]);

  const renderPreview = () => {
    const parts = content.split(/(\{\{[^}]+\}\})/g);
    return parts.map((part, i) => {
      const match = part.match(/^\{\{([^}]+)\}\}$/);
      if (match) {
        const key = match[1];
        const field = fields.find(f => f.fieldKey === key);
        return (
          <span key={i} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-semibold mx-0.5 ${
            field ? getFieldColor(field.fieldType) : 'bg-red-100 text-red-600 border-red-200'
          }`}>
            {field ? field.label : `?${key}?`}
          </span>
        );
      }
      return <span key={i} className="whitespace-pre-wrap">{part}</span>;
    });
  };

  const placeholders = (content.match(/\{\{[^}]+\}\}/g) || []).map(p => p.slice(2, -2));
  const fieldKeys = fields.map(f => f.fieldKey);
  const unmapped = placeholders.filter(p => !fieldKeys.includes(p));

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Instruction banner */}
      <div className="flex items-start gap-3 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl">
        <MousePointer2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div className="text-xs text-blue-800">
          <strong>How it works:</strong> Write your document in the editor.
          Then <strong>highlight any text</strong> (e.g. "John Doe", "01/01/2024") — a popup will appear to instantly convert it into a fillable field.
          Use the panel on the right to rename, reorder, or remove fields.
        </div>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Left: Editor */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Document Editor</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">{placeholders.length} placeholder{placeholders.length !== 1 ? 's' : ''}</span>
              <button onClick={() => setShowPreview(p => !p)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                {showPreview ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                {showPreview ? 'Edit' : 'Preview'}
              </button>
            </div>
          </div>

          <div className="flex-1 relative">
            {showPreview ? (
              <div className="h-full min-h-[420px] overflow-y-auto p-4 bg-white border border-slate-200 rounded-xl font-mono text-sm leading-relaxed text-slate-800">
                {content ? renderPreview() : <span className="text-slate-300 italic">No content yet...</span>}
              </div>
            ) : (
              <textarea
                  ref={textareaRef}
  value={content}
  onChange={e => onContentChange(e.target.value)}
  onMouseUp={handleMouseUp}
  onKeyUp={handleKeyUp}
  onDragOver={e => e.preventDefault()}
  onDrop={e => {
    const fieldKey = e.dataTransfer.getData('reuse-field');
    if (!fieldKey) return;
    e.preventDefault();
    const ta = textareaRef.current;
    if (!ta) return;
    // Insert at cursor/drop position
    const pos = ta.selectionStart ?? content.length;
    const insertion = `{{${fieldKey}}}`;
    onContentChange(content.slice(0, pos) + insertion + content.slice(pos));
  }}
                placeholder={`Type your document here, then highlight text to create fields...\n\nExample:\n\nIN THE HIGH COURT OF JUSTICE\n[STATE] JUDICIAL DIVISION\n\nSUIT NO: [SUIT NUMBER]\n\nBETWEEN:\n[PLAINTIFF NAME]  .....  APPLICANT\nAND\n[DEFENDANT NAME]  .....  RESPONDENT`}
                className="w-full h-full min-h-105 p-4 bg-white border border-slate-200 rounded-xl font-mono text-sm leading-relaxed text-slate-800 resize-none focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-colors placeholder:text-slate-300"
              />
            )}
          </div>

          {unmapped.length > 0 && (
            <div className="mt-2 flex items-start gap-2 p-2.5 bg-amber-50 border border-amber-200 rounded-lg">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
              <p className="text-xs text-amber-700">
                Placeholders without a field: <strong>{unmapped.map(p => `{{${p}}}`).join(', ')}</strong>
              </p>
            </div>
          )}
        </div>

        {/* Right: Fields panel */}
        <div className="w-72 shrink-0 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Fields ({fields.length})
              </span>
            </div>
          </div>

          {fields.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
              <MousePointer2 className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-xs font-medium text-slate-500">No fields yet</p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">Select text in the editor to create your first field</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-2 pr-0.5">
              {fields.map(field => (
                <div
                  key={field.id}
                  draggable
                  onDragStart={(e) => {
                    setDragging(field.id);
                    e.dataTransfer.setData('reuse-field', field.fieldKey); // ← add this line
                    }}
                 onDragOver={e => { e.preventDefault(); setDragOver(field.id); }}
                  onDrop={e => handleDrop(e, field.id)}
                  onDragEnd={() => { setDragging(null); setDragOver(null); }}
                  className={`group border rounded-xl bg-white transition-all cursor-grab active:cursor-grabbing ${
                    dragOver === field.id ? 'border-blue-400 shadow-md scale-[1.01]'
                    : dragging === field.id ? 'opacity-40 scale-95'
                    : activeField === field.id ? 'border-blue-300 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  <div
                    className="flex items-center gap-2 px-3 py-2.5 cursor-pointer"
                    onClick={() => setActiveField(activeField === field.id ? null : field.id)}
                  >
                    <GripVertical className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">{field.label}</p>
                      <p className="text-xs text-slate-400 font-mono truncate">{`{{${field.fieldKey}}}`}</p>
                    </div>
                    <span className={`shrink-0 text-xs px-1.5 py-0.5 rounded-md border font-medium ${getFieldColor(field.fieldType)}`}>
                      {FIELD_TYPE_LABELS[field.fieldType].split(' ')[0]}
                    </span>
                    <button
                      onClick={e => { e.stopPropagation(); removeField(field.id); }}
                      className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>

                  {activeField === field.id && (
                    <div className="px-3 pb-3 pt-1 border-t border-slate-100 space-y-2">
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">Label</label>
                        <input type="text" value={field.label}
                          onChange={e => updateField(field.id, { label: e.target.value })}
                          className={`${inputClass} text-xs py-1.5`} />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">Field Type</label>
                        <div className="relative">
                          <select value={field.fieldType}
                            onChange={e => updateField(field.id, { fieldType: e.target.value as FieldType })}
                            className={`${inputClass} text-xs py-1.5 appearance-none pr-7`}>
                            {Object.entries(FIELD_TYPE_LABELS).map(([k, v]) => (
                              <option key={k} value={k}>{v}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">Section (optional)</label>
                        <input type="text" value={field.section ?? ''}
                          onChange={e => updateField(field.id, { section: e.target.value })}
                          placeholder="e.g. Parties, Court Details"
                          className={`${inputClass} text-xs py-1.5`} />
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="checkbox" id={`req-${field.id}`} checked={field.required}
                          onChange={e => updateField(field.id, { required: e.target.checked })}
                          className="w-3.5 h-3.5 text-blue-600 border-slate-300 rounded" />
                        <label htmlFor={`req-${field.id}`} className="text-xs text-slate-600 cursor-pointer">Required</label>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Manual add */}
         
<div className="mt-2 space-y-1.5">
  {fields.length > 0 && (
    <p className="text-xs text-slate-400 text-center flex items-center justify-center gap-1">
      <GripVertical className="w-3 h-3" />
      Drag a field into the editor to reuse it
    </p>
  )}
  <button
    onClick={() => {
      const n = fields.length + 1;
      onFieldsChange([...fields, {
        id: crypto.randomUUID(), fieldKey: `field_${n}`,
        label: `Field ${n}`, fieldType: FieldType.TEXT, required: false, order: fields.length,
      }]);
    }}
    className="w-full flex items-center justify-center gap-1.5 py-2 border border-dashed border-slate-300 rounded-xl text-xs font-medium text-slate-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50/50 transition-all"
  >
    <Plus className="w-3.5 h-3.5" />
    Add field manually
  </button>
</div>
        </div>
      </div>

      {/* Selection popup */}
      {popup && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setPopup(null)} />
          <SelectionPopup popup={popup} fields={fields} onCreateField={handleCreateField} onDismiss={() => setPopup(null)} />
        </>
      )}
    </div>
  );
}

// ─── Step 3: Review ────────────────────────────────────────────────────────────

function ReviewStep({ step1, content, fields }: {
  step1: Step1Data; content: string; fields: FieldDraft[];
}) {
  const [showContent, setShowContent] = useState(false);
  const placeholders = (content.match(/\{\{[^}]+\}\}/g) || []).map(p => p.slice(2, -2));
  const fieldKeys = fields.map(f => f.fieldKey);
  const unmapped = placeholders.filter(p => !fieldKeys.includes(p));
  const unused = fieldKeys.filter(k => !placeholders.includes(k));

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {(unmapped.length > 0 || unused.length > 0) && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <div className="flex items-center gap-2 font-semibold text-sm text-amber-800 mb-2">
            <AlertCircle className="w-4 h-4" />Warnings
          </div>
          {unmapped.length > 0 && (
            <p className="text-xs text-amber-700 mb-1">Placeholders without a field: <strong>{unmapped.map(p => `{{${p}}}`).join(', ')}</strong></p>
          )}
          {unused.length > 0 && (
            <p className="text-xs text-amber-700">Fields not in content: <strong>{unused.join(', ')}</strong></p>
          )}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {([
          ['Title', step1.title],
          ['Document Type', DOCUMENT_TYPE_LABELS[step1.documentType as DocumentType]],
          ['Practice Area', PRACTICE_AREA_LABELS[step1.practiceArea as PracticeArea]],
          ['Court Type', COURT_TYPE_LABELS[step1.courtType as CourtType]],
          ['Access Tier', step1.accessTier],
          ['Status', step1.status],
          ['System Template', step1.isSystemTemplate ? 'Yes' : 'No'],
          ...(step1.tags ? [['Tags', step1.tags]] : []),
          ...(step1.description ? [['Description', step1.description]] : []),
        ] as [string, string][]).map(([label, value]) => (
          <div key={label} className="flex gap-4 px-4 py-3">
            <span className="text-xs text-slate-500 w-32 shrink-0 pt-0.5">{label}</span>
            <span className="text-sm text-slate-800 font-medium">{value || '—'}</span>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Fields ({fields.length})</p>
        {fields.length === 0 ? (
          <p className="text-xs text-slate-400">No fields defined</p>
        ) : (
          <div className="space-y-1.5">
            {fields.map((f, i) => (
              <div key={f.id} className="flex items-center gap-3 text-xs py-1">
                <span className="text-slate-400 w-4 shrink-0">{i + 1}.</span>
                <code className={`px-2 py-0.5 rounded-md border font-mono ${getFieldColor(f.fieldType)}`}>{`{{${f.fieldKey}}}`}</code>
                <span className="text-slate-700 font-medium flex-1 truncate">{f.label}</span>
                <span className="text-slate-400 shrink-0">{FIELD_TYPE_LABELS[f.fieldType]}</span>
                {f.required && <span className="text-red-500 font-bold shrink-0">*</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Content</p>
          <button onClick={() => setShowContent(s => !s)}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700">
            {showContent ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showContent ? 'Hide' : 'Show'}
          </button>
        </div>
        {showContent ? (
          <pre className="text-xs font-mono whitespace-pre-wrap bg-slate-50 rounded-lg p-3 max-h-64 overflow-y-auto text-slate-700">{content}</pre>
        ) : (
          <p className="text-xs text-slate-500">{content.length} characters · {placeholders.length} placeholders</p>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CreateTemplatePage() {
  const router = useRouter();
  const { mutate: createTemplate, isPending } = useCreateTemplate();
  const [step, setStep] = useState(0);

  const [step1, setStep1] = useState<Step1Data>({
    title: '', description: '', documentType: '', practiceArea: '',
    courtType: '', status: TemplateStatus.DRAFT, accessTier: AccessTier.FREE,
    isSystemTemplate: true, tags: '', previewText: '',
  });
  const [content, setContent] = useState('');
  const [fields, setFields] = useState<FieldDraft[]>([]);
  const [errors1, setErrors1] = useState<Partial<Record<keyof Step1Data, string>>>({});

  const validateStep1 = () => {
    const e: typeof errors1 = {};
    if (!step1.title.trim()) e.title = 'Title is required';
    if (!step1.documentType) e.documentType = 'Document type is required';
    if (!step1.practiceArea) e.practiceArea = 'Practice area is required';
    if (!step1.courtType) e.courtType = 'Court type is required';
    setErrors1(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (step === 0 && !validateStep1()) return;
    if (step === 1 && !content.trim()) {
      alert('Please add some template content before continuing.');
      return;
    }
    setStep(s => s + 1);
  };

  const handleSubmit = () => {
    const dto: CreateTemplateDto = {
      title: step1.title.trim(),
      description: step1.description.trim() || undefined,
      documentType: step1.documentType as DocumentType,
      practiceArea: step1.practiceArea as PracticeArea,
      courtType: step1.courtType as CourtType,
      status: step1.status,
      accessTier: step1.accessTier,
      templateContent: content,
      tags: step1.tags ? step1.tags.split(',').map(t => t.trim()).filter(Boolean) : undefined,
      previewText: step1.previewText.trim() || undefined,
      isSystemTemplate: step1.isSystemTemplate,
      fields: fields.map(({ id, ...rest }, i) => ({ ...rest, order: i })),
    };
    createTemplate(dto, { onSuccess: () => router.push('/templates') });
  };

  return (
    <div className="h-screen bg-slate-50 flex flex-col overflow-hidden">

      {/* Sticky Header */}
      <div className="bg-white border-b border-slate-200 px-6 md:px-8 py-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <button onClick={() => router.push('/templates')}
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors shrink-0">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="flex-1 max-w-lg">
            <StepBar current={step} />
          </div>
          <span className="text-xs font-medium px-2.5 py-1 bg-amber-50 border border-amber-200 text-amber-700 rounded-full shrink-0">
            Admin only
          </span>
        </div>
      </div>

      {/* Body */}
      <div className={`flex-1 overflow-y-auto pb-20 ${step === 1 ? 'flex flex-col' : ''}`}>

        <div className={`max-w-6xl mx-auto w-full px-6 md:px-8 py-6 ${step === 1 ? 'flex-1 flex flex-col' : ''}`}>
          {step === 0 && <Step1 data={step1} onChange={d => setStep1(s => ({ ...s, ...d }))} errors={errors1} />}
          {step === 1 && (
            <div className="flex-1 flex flex-col min-h-0">
              <TemplateBuilder content={content} fields={fields} onContentChange={setContent} onFieldsChange={setFields} />
            </div>
          )}
          {step === 2 && <ReviewStep step1={step1} content={content} fields={fields} />}
        </div>
      </div>

      {/* Sticky Footer */}
      <div className="sticky bottom-0 bg-white border-t border-slate-200 px-6 md:px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
            className="flex items-center gap-2 px-5 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-30 disabled:pointer-events-none">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          {/* Middle status */}
          <div>
            {step === 1 && fields.length > 0 && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg text-xs font-medium">
                <CheckCircle className="w-3.5 h-3.5" />
                {fields.length} field{fields.length !== 1 ? 's' : ''} created
              </span>
            )}
          </div>

          {step < 2 ? (
            <button onClick={next}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 rounded-xl text-sm font-semibold text-white hover:bg-blue-700 transition-colors">
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={isPending}
              className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 rounded-xl text-sm font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-50">
              {isPending
                ? <><Loader2 className="w-4 h-4 animate-spin" />Creating...</>
                : <><CheckCircle className="w-4 h-4" />Create Template</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}