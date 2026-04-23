// src/app/(dashboard)/templates/[id]/page.tsx
'use client';
import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  FileText, Star, Download, ArrowLeft, Loader2,
  CheckCircle, AlertCircle, Calendar, Hash, Building2,
} from 'lucide-react';
import { useTemplate, useGenerateDocument, useRateTemplate } from '@/hooks/mutations/templates/useTemplates';
import { useMatters } from '@/hooks/mutations/matters/useMatters';
import { FieldType } from '@/types/template.types';

function DynamicField({ field, value, onChange }: any) {
  const commonProps = {
    id: field.fieldKey,
    value: value || '',
    onChange: (e: any) => onChange(field.fieldKey, e.target.value),
    placeholder: field.placeholder,
    required: field.required,
    className: 'w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100',
  };

  switch (field.fieldType) {
    case FieldType.TEXT:
    case FieldType.EMAIL:
    case FieldType.PHONE:
      return <input type={field.fieldType === FieldType.EMAIL ? 'email' : field.fieldType === FieldType.PHONE ? 'tel' : 'text'} {...commonProps} />;

    case FieldType.TEXTAREA:
      return <textarea {...commonProps} rows={4} />;

    case FieldType.NUMBER:
    case FieldType.CURRENCY:
      return <input type="number" {...commonProps} />;

    case FieldType.DATE:
      return <input type="date" {...commonProps} />;

    case FieldType.SELECT:
      return (
        <select {...commonProps}>
          <option value="">Select...</option>
          {field.options?.map((opt: any) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      );

    case FieldType.CHECKBOX:
      return (
        <input
          type="checkbox"
          id={field.fieldKey}
          checked={value === true || value === 'true'}
          onChange={(e) => onChange(field.fieldKey, e.target.checked)}
          className="w-4 h-4 text-blue-600 bg-white border-slate-300 rounded focus:ring-blue-500"
        />
      );

    case FieldType.RADIO:
      return (
        <div className="space-y-2">
          {field.options?.map((opt: any) => (
            <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name={field.fieldKey}
                value={opt.value}
                checked={value === opt.value}
                onChange={(e) => onChange(field.fieldKey, e.target.value)}
                className="w-4 h-4 text-blue-600 bg-white border-slate-300 focus:ring-blue-500"
              />
              <span className="text-sm text-slate-700">{opt.label}</span>
            </label>
          ))}
        </div>
      );

    case FieldType.FACT:
    case FieldType.RELIEF:
      const items = Array.isArray(value) ? value : [];
      return (
        <div className="space-y-2">
          {items.map((item: string, idx: number) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                value={item}
                onChange={(e) => {
                  const newItems = [...items];
                  newItems[idx] = e.target.value;
                  onChange(field.fieldKey, newItems);
                }}
                placeholder={`${field.label} ${idx + 1}`}
                className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
              <button
                onClick={() => {
                  const newItems = items.filter((_: any, i: number) => i !== idx);
                  onChange(field.fieldKey, newItems);
                }}
                className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            onClick={() => onChange(field.fieldKey, [...items, ''])}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            + Add {field.label}
          </button>
        </div>
      );

    default:
      return <input {...commonProps} />;
  }
}

export default function TemplateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const templateId = params.id as string;

  const { data: template, isLoading, isError } = useTemplate(templateId);
  const { data: mattersData } = useMatters(undefined, 1, 100);
  const { mutate: generateDoc, isPending: isGenerating } = useGenerateDocument();

  const [formData, setFormData] = useState<Record<string, any>>({});
  const [selectedMatter, setSelectedMatter] = useState('');
  const [documentTitle, setDocumentTitle] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const matters = mattersData?.data ?? [];

  const handleFieldChange = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleGenerate = () => {
    if (!template) return;

    generateDoc({
      templateId: template.id,
      formData,
      documentTitle: documentTitle || undefined,
      matterId: selectedMatter || undefined,
    }, {
      onSuccess: () => {
        setShowSuccess(true);
        setTimeout(() => {
          router.push('/documents');
        }, 2000);
      },
    });
  };

  // Group fields by section
  const fieldsBySection: Record<string, any[]> = {};
  template?.fields.forEach(field => {
    const section = field.section || 'General';
    if (!fieldsBySection[section]) {
      fieldsBySection[section] = [];
    }
    fieldsBySection[section].push(field);
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (isError || !template) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-slate-700">Template not found</p>
          <button
            onClick={() => router.push('/templates')}
            className="mt-4 text-sm text-blue-600 hover:text-blue-700 underline"
          >
            Back to templates
          </button>
        </div>
      </div>
    );
  }

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Document Generated!</h2>
          <p className="text-sm text-slate-600">Redirecting to your documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 md:px-8 py-6">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => router.push('/templates')}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to templates
          </button>

          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
              <FileText className="w-7 h-7 text-blue-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-slate-900 mb-1">
                {template.title}
              </h1>
              {template.description && (
                <p className="text-sm text-slate-600">{template.description}</p>
              )}
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Download className="w-3 h-3" />
                  {template.usageCount} uses
                </div>
                {template.ratingCount > 0 && (
                  <div className="flex items-center gap-1 text-xs text-amber-600">
                    <Star className="w-3 h-3 fill-amber-500" />
                    {template.averageRating.toFixed(1)} ({template.ratingCount})
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-4xl mx-auto px-6 md:px-8 py-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Document Details</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Document Title (Optional)
              </label>
              <input
                type="text"
                value={documentTitle}
                onChange={(e) => setDocumentTitle(e.target.value)}
                placeholder="e.g., Motion for Injunction - ABC Ltd vs XYZ Ltd"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Link to Matter (Optional)
              </label>
              <select
                value={selectedMatter}
                onChange={(e) => setSelectedMatter(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">No matter selected</option>
                {matters.map(matter => (
                  <option key={matter.id} value={matter.id}>
                    {matter.title} ({matter.matterNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Dynamic Form Fields */}
        {Object.entries(fieldsBySection).map(([section, fields]) => (
          <div key={section} className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
            <h3 className="text-base font-bold text-slate-900 mb-4">{section}</h3>
            <div className="space-y-4">
              {fields.map(field => (
                <div key={field.id}>
                  <label htmlFor={field.fieldKey} className="block text-sm font-medium text-slate-700 mb-2">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  <DynamicField
                    field={field}
                    value={formData[field.fieldKey]}
                    onChange={handleFieldChange}
                  />
                  {field.helpText && (
                    <p className="mt-1 text-xs text-slate-500">{field.helpText}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            onClick={() => router.push('/templates')}
            disabled={isGenerating}
            className="px-6 py-3 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 rounded-xl text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                Generate Document
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}