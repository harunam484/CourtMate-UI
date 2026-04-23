
'use client';
// ═══════════════════════════════════════════════════════════
// TEMPLATES PAGE
// ═══════════════════════════════════════════════════════════
import React, { useState } from 'react';
import {
  FileText, Plus, Search, ToggleLeft, ToggleRight,
  Trash2, Edit, BookOpen, ChevronLeft, ChevronRight,
  X, Save, Briefcase, Scale, Gavel, AlertTriangle,
  CreditCard, TrendingUp, DollarSign, Users, BarChart3,
  CheckCircle, Clock, XCircle, Eye, Settings, Bell,
  Shield, Globe, Key, Percent,
} from 'lucide-react';
import {
  useAdminTemplates, useCreateTemplate, useUpdateTemplate,
  useDeleteTemplate, useToggleTemplateActive,
  useAdminBriefs, useAdminDisputes, useResolveDispute,
  useAdminSubscriptions, useSubscriptionStats, useCancelSubscription,
  useAdminAnalytics, useAdminSettings, useUpdateSettings,
} from '@/hooks/admin/useAdmin';
import {
  Template, CreateTemplateDto, TemplatesQuery,
  BriefsQuery, Brief, Dispute, SubscriptionsQuery,
} from '@/types/admin.types';
 
function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-[#1e1b17] rounded-lg ${className}`} />;
}
 
const fmt = (n: number) =>
  n >= 1_000_000 ? `₦${(n / 1_000_000).toFixed(1)}M`
  : n >= 1_000 ? `₦${(n / 1_000).toFixed(0)}K`
  : `₦${n}`;
 

export function AdminSettingsPage() {
  const { settings: raw, isLoading } = useAdminSettings();
  const { mutate: save, isPending } = useUpdateSettings();
  const [form, setForm] = React.useState<Record<string, any>>({});
  const [activeTab, setActiveTab] = React.useState('general');
 
  React.useEffect(() => {
    if (raw) setForm(raw);
  }, [raw]);
 
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));
 
  const TABS = [
    { key: 'general',  label: 'General',  icon: Settings },
    { key: 'platform', label: 'Platform', icon: Globe    },
    { key: 'fees',     label: 'Fees',     icon: Percent  },
    { key: 'security', label: 'Security', icon: Shield   },
    { key: 'notify',   label: 'Notifications', icon: Bell },
  ];
 
  return (
    <div className="min-h-screen bg-[#0f0d0b] text-white">
      <div className="px-8 pt-8 pb-6">
        <h1 className="text-4xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-[#6b5d4f] mt-1 text-sm">Platform configuration & admin preferences</p>
      </div>
 
      <div className="px-8 pb-8">
        <div className="flex gap-6">
          {/* Sidebar tabs */}
          <div className="w-52 shrink-0 space-y-1">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => setActiveTab(key)} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-left transition-all ${activeTab === key ? 'bg-[#c9a84c]/10 border border-[#c9a84c]/20 text-[#c9a84c]' : 'text-[#5a4e42] hover:bg-[#1a1612] hover:text-[#8a7a6a]'}`}>
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>
 
          {/* Content */}
          <div className="flex-1 bg-[#1a1612] border border-[#2e2820] rounded-2xl p-6">
            {isLoading ? (
              <div className="space-y-4">{[...Array(4)].map((_,i)=><Skeleton key={i} className="h-14" />)}</div>
            ) : (
              <div className="space-y-5">
                {activeTab === 'general' && (
                  <>
                    <h3 className="text-lg font-bold text-white">General Settings</h3>
                    {[
                      { key: 'appName',    label: 'Application Name',  type: 'text',   placeholder: 'CourtMate'      },
                      { key: 'supportEmail', label: 'Support Email',   type: 'email',  placeholder: 'support@...'    },
                      { key: 'appUrl',     label: 'Frontend URL',      type: 'url',    placeholder: 'https://...'    },
                    ].map(({ key, label, type, placeholder }) => (
                      <div key={key}>
                        <label className="text-xs font-bold tracking-widest text-[#4a3e32] uppercase mb-2 block">{label}</label>
                        <input type={type} value={form[key] ?? ''} onChange={e => set(key, e.target.value)} placeholder={placeholder} className="w-full bg-[#12100e] border border-[#2e2820] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#3a2e22] focus:outline-none focus:border-[#c9a84c]/40" />
                      </div>
                    ))}
                  </>
                )}
 
                {activeTab === 'fees' && (
                  <>
                    <h3 className="text-lg font-bold text-white">Fee Configuration</h3>
                    {[
                      { key: 'briefFeePercent', label: 'Brief Connect Fee (%)', placeholder: '10' },
                      { key: 'disputeWindow',   label: 'Dispute Window (hours)', placeholder: '48' },
                    ].map(({ key, label, placeholder }) => (
                      <div key={key}>
                        <label className="text-xs font-bold tracking-widest text-[#4a3e32] uppercase mb-2 block">{label}</label>
                        <input type="number" value={form[key] ?? ''} onChange={e => set(key, e.target.value)} placeholder={placeholder} className="w-full bg-[#12100e] border border-[#2e2820] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#3a2e22] focus:outline-none focus:border-[#c9a84c]/40" />
                      </div>
                    ))}
                  </>
                )}
 
                {activeTab === 'security' && (
                  <>
                    <h3 className="text-lg font-bold text-white">Security</h3>
                    {[
                      { key: 'requireEmailVerification', label: 'Require Email Verification' },
                      { key: 'requireLawyerApproval',    label: 'Require Admin Approval for Lawyers' },
                      { key: 'maintenanceMode',          label: 'Maintenance Mode' },
                    ].map(({ key, label }) => (
                      <div key={key} className="flex items-center justify-between p-4 bg-[#12100e] rounded-xl">
                        <span className="text-sm text-[#d4c4b0]">{label}</span>
                        <button onClick={() => set(key, !form[key])} className={`w-12 h-6 rounded-full border transition-all relative ${form[key] ? 'bg-[#c9a84c]/20 border-[#c9a84c]/40' : 'bg-[#1a1612] border-[#2e2820]'}`}>
                          <div className={`absolute top-0.5 w-5 h-5 rounded-full transition-all ${form[key] ? 'left-6 bg-[#c9a84c]' : 'left-0.5 bg-[#3a2e22]'}`} />
                        </button>
                      </div>
                    ))}
                  </>
                )}
 
                {(activeTab === 'platform' || activeTab === 'notify') && (
                  <div className="py-12 text-center">
                    <Settings className="w-10 h-10 text-[#2e2820] mx-auto mb-3" />
                    <p className="text-sm text-[#4a3e32]">Configuration coming soon</p>
                  </div>
                )}
 
                <div className="pt-4 border-t border-[#2e2820]">
                  <button onClick={() => save(form)} disabled={isPending} className="flex items-center gap-2 px-6 py-2.5 bg-[#c9a84c] hover:bg-[#b8963e] text-[#0f0d0b] rounded-xl text-sm font-bold transition-colors disabled:opacity-50">
                    <Save className="w-4 h-4" />
                    {isPending ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}