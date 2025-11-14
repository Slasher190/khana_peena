/**
 * Customer Routes Layout
 * Routes in this group require customer authentication
 * Includes: Cart, Checkout, Orders, Profile
 */
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, user, isLoading } = useAuthStore();

  useEffect(() => {
    if (isLoading) return; // Wait for auth check to complete
    
    if (!isAuthenticated) {
      const currentPath = window.location.pathname;
      router.push(`/auth/login?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }
    if (user?.role !== 'CUSTOMER') {
      router.push('/');
      return;
    }
  }, [isAuthenticated, user, isLoading, router]);

  // Show loading state while checking auth
  if (isLoading || !isAuthenticated || user?.role !== 'CUSTOMER') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return <>{children}</>;
}

