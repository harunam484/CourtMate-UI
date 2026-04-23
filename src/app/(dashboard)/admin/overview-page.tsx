'use client';
import React, { useState } from 'react';
import {
  Users, Scale, Briefcase, CreditCard, TrendingUp,
  AlertTriangle, FileText, ArrowUpRight, ArrowDownRight,
  Activity, DollarSign, CheckCircle, Clock, Gavel,
} from 'lucide-react';
import { useAdminOverview } from '@/hooks/mutations/admin/useAdminOverview';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n: number) =>
  n >= 1_000_000 ? `₦${(n / 1_000_000).toFixed(1)}M`
  : n >= 1_000 ? `₦${(n / 1_000).toFixed(0)}K`
  : `₦${n}`;

const num = (n: number) =>
  n >= 1_000 ? `${(n / 1_000).toFixed(1)}k` : String(n);

const timeAgo = (iso: string) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-gray-200 rounded-lg ${className}`} />;
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  label, value, sub, icon: Icon, accent, trend, trendVal,
}: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; accent: string; trend?: 'up' | 'down' | 'neutral';
  trendVal?: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-white border border-gray-200 p-6 group hover:border-amber-300 hover:shadow-lg transition-all duration-300">
      {/* subtle glow on hover */}
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-500 ${accent}`} />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${accent.replace('/5', '/10')}`}>
            <Icon className="w-5 h-5" style={{ 
              color: accent.includes('amber') ? '#d97706' : 
                     accent.includes('emerald') ? '#059669' : 
                     accent.includes('blue') ? '#2563eb' : 
                     accent.includes('red') ? '#dc2626' : 
                     accent.includes('purple') ? '#7c3aed' : '#d97706' 
            }} />
          </div>
          {trendVal && (
            <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
              trend === 'up' ? 'bg-emerald-50 text-emerald-700' :
              trend === 'down' ? 'bg-red-50 text-red-700' :
              'bg-gray-100 text-gray-600'
            }`}>
              {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : trend === 'down' ? <ArrowDownRight className="w-3 h-3" /> : null}
              {trendVal}
            </span>
          )}
        </div>
        <p className="text-3xl font-bold text-gray-900 tracking-tight mb-1">{value}</p>
        <p className="text-sm font-medium text-gray-600">{label}</p>
        {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Mini Bar Chart ────────────────────────────────────────────────────────────
function MiniChart({ data, color = '#d97706' }: { data: number[]; color?: string }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-1 h-12">
      {data.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-t transition-all duration-300"
          style={{
            height: `${(v / max) * 100}%`,
            background: i === data.length - 1 ? color : `${color}40`,
            minHeight: 4,
          }}
        />
      ))}
    </div>
  );
}

// ─── Activity Icon ─────────────────────────────────────────────────────────────
const ACTIVITY_ICONS: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  user_registered:  { icon: Users,        color: 'text-blue-600',    bg: 'bg-blue-50'    },
  lawyer_approved:  { icon: CheckCircle,  color: 'text-emerald-600', bg: 'bg-emerald-50' },
  brief_created:    { icon: Briefcase,    color: 'text-amber-600',   bg: 'bg-amber-50'   },
  dispute_opened:   { icon: AlertTriangle,color: 'text-red-600',     bg: 'bg-red-50'     },
  payment_received: { icon: DollarSign,   color: 'text-purple-600',  bg: 'bg-purple-50'  },
};

// ─── Mock fallback data (shown while loading) ──────────────────────────────────
const MOCK_STATS = {
  totalUsers: 1284, totalLawyers: 892, totalStudents: 392,
  pendingLawyerApprovals: 14, activeSubscriptions: 673,
  totalRevenue: 8_420_000, monthlyRevenue: 1_240_000,
  totalBriefs: 3140, activeBriefs: 87, openDisputes: 6,
  totalTemplates: 48,
  revenueChart: [
    { month: 'Aug', subscriptions: 420000, briefFees: 180000, total: 600000 },
    { month: 'Sep', subscriptions: 510000, briefFees: 220000, total: 730000 },
    { month: 'Oct', subscriptions: 580000, briefFees: 260000, total: 840000 },
    { month: 'Nov', subscriptions: 720000, briefFees: 310000, total: 1030000 },
    { month: 'Dec', subscriptions: 890000, briefFees: 350000, total: 1240000 },
  ],
  userGrowthChart: [
    { month: 'Aug', lawyers: 680, students: 290 },
    { month: 'Sep', lawyers: 730, students: 310 },
    { month: 'Oct', lawyers: 780, students: 340 },
    { month: 'Nov', lawyers: 840, students: 370 },
    { month: 'Dec', lawyers: 892, students: 392 },
  ],
  recentActivity: [
    { id: '1', type: 'payment_received', message: 'New Premium subscription — Babatunde Okafor', createdAt: new Date(Date.now() - 120000).toISOString() },
    { id: '2', type: 'lawyer_approved', message: 'Lawyer approved — Amaka Nwosu (Lagos)', createdAt: new Date(Date.now() - 480000).toISOString() },
    { id: '3', type: 'dispute_opened', message: 'Dispute raised on Brief #CM-2841', createdAt: new Date(Date.now() - 900000).toISOString() },
    { id: '4', type: 'brief_created', message: 'Brief request created — High Court Abuja', createdAt: new Date(Date.now() - 1800000).toISOString() },
    { id: '5', type: 'user_registered', message: 'New student registered — Chukwuemeka Eze', createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: '6', type: 'payment_received', message: 'Brief fee received — ₦45,000', createdAt: new Date(Date.now() - 7200000).toISOString() },
  ],
};

export default function AdminOverviewPage() {
  const { stats: liveStats, isLoading } = useAdminOverview();
  const stats = liveStats ?? MOCK_STATS;

  const revenueValues = stats.revenueChart?.map(r => r.total) ?? [];
  const lawyerValues = stats.userGrowthChart?.map(u => u.lawyers) ?? [];
  const studentValues = stats.userGrowthChart?.map(u => u.students) ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="px-8 pt-8 pb-6 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Gavel className="w-6 h-6 text-amber-600" />
              <span className="text-xs font-bold tracking-[0.2em] text-amber-600 uppercase">CourtMate Admin</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Platform Overview</h1>
            <p className="text-gray-500 mt-1 text-sm">
              {new Date().toLocaleDateString('en-NG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl">
            <Activity className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span className="text-sm text-emerald-700 font-medium">Live</span>
          </div>
        </div>
      </div>

      <div className="px-8 py-8 space-y-6">
        {/* ── Primary KPI Row ───────────────────────────────────────── */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-36" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Users" value={num(stats.totalUsers)} sub={`${stats.totalLawyers} lawyers · ${stats.totalStudents} students`} icon={Users} accent="bg-blue-500/5" trend="up" trendVal="+12%" />
            <StatCard label="Monthly Revenue" value={fmt(stats.monthlyRevenue)} sub={`Total: ${fmt(stats.totalRevenue)}`} icon={DollarSign} accent="bg-amber-500/5" trend="up" trendVal="+18%" />
            <StatCard label="Active Subscriptions" value={num(stats.activeSubscriptions)} sub="Across all tiers" icon={CreditCard} accent="bg-purple-500/5" trend="up" trendVal="+8%" />
            <StatCard label="Total Briefs" value={num(stats.totalBriefs)} sub={`${stats.activeBriefs} currently active`} icon={Briefcase} accent="bg-emerald-500/5" trend="up" trendVal="+24%" />
            <StatCard label="Pending Approvals" value={stats.pendingLawyerApprovals} sub="Lawyers awaiting review" icon={Clock} accent="bg-amber-500/5" trend="neutral" />
            <StatCard label="Open Disputes" value={stats.openDisputes} sub="Require admin action" icon={AlertTriangle} accent="bg-red-500/5" trend={stats.openDisputes > 10 ? 'down' : 'neutral'} />
            <StatCard label="Templates" value={stats.totalTemplates} sub="Published to platform" icon={FileText} accent="bg-blue-500/5" />
            <StatCard label="Completion Rate" value="94.2%" sub="Brief success rate" icon={Scale} accent="bg-emerald-500/5" trend="up" trendVal="+2.1%" />
          </div>
        )}

        {/* ── Charts + Activity ─────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Revenue Chart */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Revenue Breakdown</h3>
                <p className="text-sm text-gray-500 mt-0.5">Subscriptions vs Brief Fees</p>
              </div>
              <span className="text-xs text-amber-700 font-semibold bg-amber-50 px-3 py-1 rounded-full border border-amber-200">Last 5 months</span>
            </div>
            <div className="flex items-end gap-3 h-40 mb-4">
              {stats.revenueChart?.map((r, i) => {
                const maxVal = Math.max(...stats.revenueChart.map(x => x.total), 1);
                const subH = (r.subscriptions / maxVal) * 100;
                const briefH = (r.briefFees / maxVal) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-0">
                    <div className="w-full flex gap-1 items-end" style={{ height: '140px' }}>
                      <div className="flex-1 rounded-t bg-amber-500 transition-all hover:bg-amber-600" style={{ height: `${subH}%`, minHeight: 4 }} title={`Subscriptions: ${fmt(r.subscriptions)}`} />
                      <div className="flex-1 rounded-t bg-purple-500 transition-all hover:bg-purple-600" style={{ height: `${briefH}%`, minHeight: 4 }} title={`Brief Fees: ${fmt(r.briefFees)}`} />
                    </div>
                    <span className="text-[11px] text-gray-500 mt-2 font-medium">{r.month}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex gap-6 pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-amber-500" />
                <span className="text-xs text-gray-600 font-medium">Subscriptions</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-purple-500" />
                <span className="text-xs text-gray-600 font-medium">Brief Fees</span>
              </div>
            </div>
          </div>

          {/* User Growth */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-1">User Growth</h3>
            <p className="text-sm text-gray-500 mb-4">Lawyers & Students</p>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-gray-600 font-medium">Lawyers</span>
                  <span className="text-amber-700 font-bold">{num(stats.totalLawyers)}</span>
                </div>
                <MiniChart data={lawyerValues} color="#d97706" />
              </div>
              <div className="border-t border-gray-100 pt-4">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-gray-600 font-medium">Students</span>
                  <span className="text-blue-600 font-bold">{num(stats.totalStudents)}</span>
                </div>
                <MiniChart data={studentValues} color="#2563eb" />
              </div>
            </div>

            {/* Quick numbers */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-emerald-700">{Math.round((stats.totalLawyers / (stats.totalUsers || 1)) * 100)}%</p>
                <p className="text-xs text-emerald-600 mt-0.5 font-medium">Lawyers</p>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-blue-700">{Math.round((stats.totalStudents / (stats.totalUsers || 1)) * 100)}%</p>
                <p className="text-xs text-blue-600 mt-0.5 font-medium">Students</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Activity Feed + Action Items ────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Recent Activity */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
              <span className="text-xs text-gray-500 font-medium">{stats.recentActivity?.length ?? 0} events</span>
            </div>
            <div className="space-y-2">
              {(stats.recentActivity ?? []).map((item: any) => {
                const cfg = ACTIVITY_ICONS[item.type] ?? ACTIVITY_ICONS.user_registered;
                const Icon = cfg.icon;
                return (
                  <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${cfg.bg} border border-gray-100`}>
                      <Icon className={`w-4 h-4 ${cfg.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 leading-snug">{item.message}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{timeAgo(item.createdAt)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Items */}
          <div className="space-y-4">
            {/* Pending approvals alert */}
            {stats.pendingLawyerApprovals > 0 && (
              <div className="bg-white border border-amber-200 rounded-xl p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center border border-amber-200">
                    <Clock className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">Pending Approvals</p>
                    <p className="text-xs text-gray-500">Lawyers awaiting review</p>
                  </div>
                </div>
                <p className="text-3xl font-bold text-amber-700 mb-3">{stats.pendingLawyerApprovals}</p>
                <a href="/admin/lawyers" className="flex items-center justify-between w-full px-4 py-2.5 bg-amber-600 hover:bg-amber-700 rounded-lg text-sm font-semibold text-white transition-colors">
                  Review Now <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            )}

            {/* Open disputes alert */}
            {stats.openDisputes > 0 && (
              <div className="bg-white border border-red-200 rounded-xl p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center border border-red-200">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">Open Disputes</p>
                    <p className="text-xs text-gray-500">Require resolution</p>
                  </div>
                </div>
                <p className="text-3xl font-bold text-red-600 mb-3">{stats.openDisputes}</p>
                <a href="/admin/disputes" className="flex items-center justify-between w-full px-4 py-2.5 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-semibold text-white transition-colors">
                  Resolve Now <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            )}

            {/* Quick nav */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <p className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-3">Quick Access</p>
              <div className="space-y-2">
                {[
                  { label: 'Manage Users', href: '/admin/users', icon: Users },
                  { label: 'Templates', href: '/admin/templates', icon: FileText },
                  { label: 'Analytics', href: '/admin/analytics', icon: TrendingUp },
                  { label: 'Subscriptions', href: '/admin/subscriptions', icon: CreditCard },
                ].map(({ label, href, icon: Icon }) => (
                  <a key={href} href={href} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 transition-colors group">
                    <Icon className="w-4 h-4 text-gray-400 group-hover:text-amber-600 transition-colors" />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors font-medium">{label}</span>
                    <ArrowUpRight className="w-3 h-3 text-gray-300 group-hover:text-amber-600 ml-auto transition-colors" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}