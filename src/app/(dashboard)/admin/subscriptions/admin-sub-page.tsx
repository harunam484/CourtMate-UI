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
 

export function AdminSubscriptionsPage() {
  const [query, setQuery] = useState<SubscriptionsQuery>({ page: 1, limit: 15 });
  const [search, setSearch] = useState('');
  const { subscriptions, isLoading } = useAdminSubscriptions({ ...query, search: search || undefined });
  const { stats } = useSubscriptionStats();
  const { mutate: cancel } = useCancelSubscription();
 
  const TIER_COLORS: Record<string, string> = {
    FREE:       'text-slate-400 bg-slate-500/10 border-slate-500/20',
    BASIC:      'text-blue-400 bg-blue-500/10 border-blue-500/20',
    PREMIUM:    'text-amber-400 bg-amber-500/10 border-amber-500/20',
    ENTERPRISE: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  };
 
  const STATUS_COLORS: Record<string, string> = {
    ACTIVE:    'text-emerald-400',
    EXPIRED:   'text-red-400',
    CANCELLED: 'text-slate-400',
    TRIAL:     'text-blue-400',
  };
 
  return (
    <div className="min-h-screen bg-[#0f0d0b] text-white">
      <div className="px-8 pt-8 pb-6">
        <h1 className="text-4xl font-bold text-white tracking-tight">Subscriptions</h1>
        <p className="text-[#6b5d4f] mt-1 text-sm">{subscriptions?.total ?? 0} total subscriptions</p>
      </div>
 
      <div className="px-8 pb-8 space-y-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Active', value: stats?.totalActive ?? '—', color: 'text-emerald-400' },
            { label: 'Monthly Revenue', value: stats ? fmt(stats.mrr) : '—', color: 'text-[#c9a84c]' },
            { label: 'Churn Rate', value: stats ? `${stats.churnRate}%` : '—', color: 'text-red-400' },
            { label: 'Total Revenue', value: stats ? fmt(stats.totalRevenue) : '—', color: 'text-purple-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-[#1a1612] border border-[#2e2820] rounded-2xl p-5">
              <p className={`text-3xl font-bold ${color} mb-1`}>{value}</p>
              <p className="text-xs text-[#5a4e42]">{label}</p>
            </div>
          ))}
        </div>
 
        {/* Filters */}
        <div className="flex gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#5a4e42]" />
            <input type="text" placeholder="Search by name or email..." value={search} onChange={e => { setSearch(e.target.value); setQuery(q=>({...q,page:1})); }} className="w-full pl-10 pr-4 py-2.5 bg-[#1a1612] border border-[#2e2820] rounded-xl text-sm text-white placeholder:text-[#4a3e32] focus:outline-none focus:border-[#c9a84c]/40" />
          </div>
          <select onChange={e => setQuery(q=>({...q, tier: e.target.value as any || undefined, page:1}))} className="px-4 py-2.5 bg-[#1a1612] border border-[#2e2820] rounded-xl text-sm text-[#8a7a6a] focus:outline-none">
            <option value="">All Tiers</option>
            {['FREE','BASIC','PREMIUM','ENTERPRISE'].map(t=><option key={t} value={t}>{t}</option>)}
          </select>
          <select onChange={e => setQuery(q=>({...q, status: e.target.value as any || undefined, page:1}))} className="px-4 py-2.5 bg-[#1a1612] border border-[#2e2820] rounded-xl text-sm text-[#8a7a6a] focus:outline-none">
            <option value="">All Status</option>
            {['ACTIVE','EXPIRED','CANCELLED','TRIAL'].map(s=><option key={s} value={s}>{s}</option>)}
          </select>
        </div>
 
        <div className="bg-[#1a1612] border border-[#2e2820] rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#2e2820]">
                {['User','Tier','Status','Amount','Period','Auto-Renew',''].map(h=>(
                  <th key={h} className="px-5 py-4 text-left text-xs font-bold tracking-widest text-[#4a3e32] uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(8)].map((_,i)=>(
                  <tr key={i} className="border-b border-[#1e1b17]">
                    {[...Array(7)].map((_,j)=><td key={j} className="px-5 py-4"><Skeleton className="h-4 w-full" /></td>)}
                  </tr>
                ))
              ) : subscriptions?.data.map(s => (
                <tr key={s.id} className="border-b border-[#1e1b17] hover:bg-[#12100e] transition-colors group">
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-white">{s.userName}</p>
                    <p className="text-xs text-[#4a3e32]">{s.userEmail}</p>
                  </td>
                  <td className="px-5 py-4"><span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${TIER_COLORS[s.tier]??TIER_COLORS.FREE}`}>{s.tier}</span></td>
                  <td className="px-5 py-4"><span className={`text-sm font-semibold ${STATUS_COLORS[s.status]??'text-slate-400'}`}>{s.status}</span></td>
                  <td className="px-5 py-4 text-sm font-semibold text-[#c9a84c]">{fmt(s.amount)}</td>
                  <td className="px-5 py-4 text-xs text-[#5a4e42]">
                    {new Date(s.startDate).toLocaleDateString('en-NG',{month:'short',day:'numeric'})} – {new Date(s.endDate).toLocaleDateString('en-NG',{month:'short',day:'numeric',year:'numeric'})}
                  </td>
                  <td className="px-5 py-4"><span className={`text-xs ${s.autoRenew ? 'text-emerald-400' : 'text-[#4a3e32]'}`}>{s.autoRenew ? 'Yes' : 'No'}</span></td>
                  <td className="px-5 py-4">
                    {s.status === 'ACTIVE' && (
                      <button onClick={() => cancel(s.id)} className="opacity-0 group-hover:opacity-100 text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded-lg hover:bg-red-500/10 transition-all">Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
 
// ═══════════════════════════════════════════════════════════
// ANALYTICS PAGE
// ═══════════════════════════════════════════════════════════
export function AdminAnalyticsPage() {
  const [period, setPeriod] = useState<'7d'|'30d'|'90d'|'1y'>('30d');
  const { analytics, isLoading } = useAdminAnalytics(period);
 
  const PERIOD_OPTS = [
    { key: '7d', label: '7 Days' }, { key: '30d', label: '30 Days' },
    { key: '90d', label: '90 Days' }, { key: '1y', label: '1 Year' },
  ];
 
  return (
    <div className="min-h-screen bg-[#0f0d0b] text-white">
      <div className="px-8 pt-8 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white tracking-tight">Analytics</h1>
            <p className="text-[#6b5d4f] mt-1 text-sm">Platform performance metrics</p>
          </div>
          <div className="flex gap-2 p-1 bg-[#1a1612] border border-[#2e2820] rounded-xl">
            {PERIOD_OPTS.map(({ key, label }) => (
              <button key={key} onClick={() => setPeriod(key as any)} className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${period === key ? 'bg-[#c9a84c]/10 text-[#c9a84c] border border-[#c9a84c]/30' : 'text-[#5a4e42] hover:text-[#8a7a6a]'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
 
      <div className="px-8 pb-8 space-y-6">
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(8)].map((_,i)=><Skeleton key={i} className="h-32" />)}</div>
        ) : analytics && (
          <>
            {/* KPI grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Users',       value: analytics.userStats.total.toLocaleString(),         sub: `+${analytics.userStats.newThisPeriod} new`,               color: 'text-blue-400'    },
                { label: 'Total Revenue',     value: fmt(analytics.revenueStats.total),                  sub: `${analytics.revenueStats.growthRate > 0 ? '+' : ''}${analytics.revenueStats.growthRate}% growth`, color: 'text-[#c9a84c]'   },
                { label: 'Briefs Completed',  value: analytics.briefStats.completed.toLocaleString(),    sub: `${analytics.briefStats.completionRate}% completion`,       color: 'text-emerald-400' },
                { label: 'Template Usage',    value: analytics.templateStats.totalUsage.toLocaleString(),sub: `${analytics.templateStats.total} templates`,               color: 'text-purple-400'  },
              ].map(({ label, value, sub, color }) => (
                <div key={label} className="bg-[#1a1612] border border-[#2e2820] rounded-2xl p-5">
                  <p className={`text-3xl font-bold ${color} mb-1`}>{value}</p>
                  <p className="text-sm text-white mb-0.5">{label}</p>
                  <p className="text-xs text-[#5a4e42]">{sub}</p>
                </div>
              ))}
            </div>
 
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue chart */}
              <div className="bg-[#1a1612] border border-[#2e2820] rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">Revenue Trend</h3>
                <div className="flex items-end gap-2 h-36">
                  {analytics.revenueChart.map((r, i) => {
                    const max = Math.max(...analytics.revenueChart.map(x => x.total), 1);
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full rounded-t-sm bg-[#c9a84c]/60 transition-all" style={{ height: `${(r.total/max)*100}%`, minHeight: 4 }} title={fmt(r.total)} />
                        <span className="text-[10px] text-[#4a3e32]">{r.month}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
 
              {/* Top templates */}
              <div className="bg-[#1a1612] border border-[#2e2820] rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">Top Templates</h3>
                <div className="space-y-3">
                  {analytics.templateStats.topTemplates.slice(0,5).map((t, i) => {
                    const maxUsage = analytics.templateStats.topTemplates[0]?.usage ?? 1;
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <span className="text-xs font-bold text-[#4a3e32] w-4">{i+1}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#d4c4b0] truncate">{t.title}</span>
                            <span className="text-[#5a4e42] ml-2">{t.usage}</span>
                          </div>
                          <div className="h-1.5 bg-[#12100e] rounded-full">
                            <div className="h-full bg-[#c9a84c]/60 rounded-full" style={{ width: `${(t.usage/maxUsage)*100}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
 
              {/* Brief locations */}
              <div className="bg-[#1a1612] border border-[#2e2820] rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">Briefs by Location</h3>
                <div className="space-y-2">
                  {analytics.briefsByLocation.slice(0,6).map((l, i) => {
                    const max = analytics.briefsByLocation[0]?.count ?? 1;
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <span className="text-xs text-[#8a7a6a] w-24 truncate">{l.location}</span>
                        <div className="flex-1 h-2 bg-[#12100e] rounded-full">
                          <div className="h-full bg-emerald-500/50 rounded-full" style={{ width: `${(l.count/max)*100}%` }} />
                        </div>
                        <span className="text-xs text-[#5a4e42] w-8 text-right">{l.count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
 
              {/* Top lawyers */}
              <div className="bg-[#1a1612] border border-[#2e2820] rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">Top Brief Holders</h3>
                <div className="space-y-3">
                  {analytics.topLawyers.slice(0,5).map((l, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-[#12100e] rounded-xl">
                      <span className="text-xs font-bold text-[#c9a84c] w-4">{i+1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{l.name}</p>
                        <p className="text-xs text-[#5a4e42]">{l.briefs} briefs completed</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[#c9a84c]">★</span>
                        <span className="text-sm font-semibold text-white">{l.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}