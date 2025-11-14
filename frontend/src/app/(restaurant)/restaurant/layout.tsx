/**
 * Restaurant Routes Layout
 * Routes in this group require restaurant owner authentication
 * Includes: Dashboard, Menu, Orders, Analytics, Settings
 */
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';

export default function RestaurantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    if (user?.role !== 'RESTAURANT') {
      router.push('/');
      return;
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || user?.role !== 'RESTAURANT') {
    return null;
  }

  return <>{children}</>;
}

