'use client';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardHome() {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    const routes = {
      ADMIN: '/admin',
      LAWYER: '/lawyer',
      STUDENT: '/student',
    };
   router.replace(routes[user.userType as keyof typeof routes] ?? '/login');
;
  }, [router, user]);

  return null; // or a spinner
}