'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';

/**
 * AuthProvider - Fetches user from backend on app load
 * Uses http-only cookies for authentication
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { fetchUser, isLoading } = useAuthStore();
  const pathname = usePathname();
  const [hasFetched, setHasFetched] = useState(false);

  // Public routes that don't need auth check blocking
  const publicRoutes = ['/auth/login', '/auth/register', '/auth/callback'];
  const isPublicRoute = publicRoutes.some((route) => pathname?.startsWith(route));

  useEffect(() => {
    // On public routes, skip API call to prevent 401 redirects
    if (isPublicRoute) {
      setHasFetched(true);
      // Set loading to false immediately for public routes
      useAuthStore.setState({ isLoading: false, isAuthenticated: false });
      return;
    }

    // Fetch user from backend on mount (only once) for non-public routes
    if (!hasFetched) {
      fetchUser().finally(() => setHasFetched(true));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, isPublicRoute]);

  // Only show loading spinner for non-public routes while fetching
  // Public routes (login/register) should render immediately
  if (isLoading && !isPublicRoute && !hasFetched) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return <>{children}</>;
}
