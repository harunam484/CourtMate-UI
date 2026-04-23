'use client';
import { UserType } from '@/types/auth';
import Link from 'next/link';
import {
  LayoutDashboard, Users, Scale, BookOpen, FileText,
  Settings, Bot, Briefcase, CreditCard, Star,
  ShieldCheck, BarChart3, FolderOpen, Gavel, MessageSquare, User,
  ScrollText, AlertTriangle,

} from 'lucide-react';

const NAV_ITEMS = {
  ADMIN: [
    { label: 'Overview',         href: '/admin',                  icon: LayoutDashboard },
    { label: 'Users',            href: '/admin/users',            icon: Users },
    { label: 'Pending Lawyers',  href: '/admin/lawyers',          icon: ShieldCheck },
    { label: 'Templates',        href: '/admin/templates',        icon: ScrollText },
    { label: 'Documents',        href: '/admin/documents',         icon: BookOpen },
     { label: 'Matters',        href: '/admin/matters',        icon: ScrollText },
    { label: 'Brief Connect',    href: '/admin/briefs',           icon: Briefcase },
    { label: 'Disputes',         href: '/admin/disputes',         icon: AlertTriangle },
    { label: 'Subscriptions',    href: '/admin/subscriptions',    icon: CreditCard },
    { label: 'Analytics',        href: '/admin/analytics',        icon: BarChart3 },
     { label: 'Profile',        href: '/admin/profile',        icon: User },
    { label: 'Settings',         href: '/admin/settings',         icon: Settings },
  ],

  LAWYER: [
    { label: 'Overview',         href: '/lawyer',                 icon: LayoutDashboard },
    { label: 'Template Library', href: '/lawyer/templates',       icon: ScrollText },
    { label: 'Draft Generator',  href: '/lawyer/drafts',         icon: FileText },
    { label: 'AI Assistant',     href: '/lawyer/ai-assistant',   icon: Bot },
    { label: 'My Matters',       href: '/lawyer/matters',        icon: FolderOpen },
    { label: 'Brief Connect',    href: '/lawyer/briefs',         icon: Briefcase },
    { label: 'Subscription',     href: '/lawyer/subscription',   icon: CreditCard },
    { label: 'Settings',         href: '/lawyer/settings',       icon: Settings },
  ],

  STUDENT: [
    { label: 'Overview',         href: '/student',                icon: LayoutDashboard },
    { label: 'Template Library', href: '/student/templates',     icon: ScrollText },
    { label: 'Draft Generator',  href: '/student/drafts',        icon: FileText },
    { label: 'Subscription',     href: '/student/subscription',  icon: CreditCard },
    { label: 'Settings',         href: '/student/settings',      icon: Settings },
  ],
};
export function Sidebar({ role }: { role?: string }) {
  const items = NAV_ITEMS[role as keyof typeof NAV_ITEMS] ?? [];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
      <div className="p-6 border-b border-slate-200">
        <h1 className="text-xl font-bold text-slate-900">⚖️ CourtMate</h1>
        <p className="text-xs text-slate-500 mt-0.5 capitalize">{role?.toLowerCase()} portal</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}