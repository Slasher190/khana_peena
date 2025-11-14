'use client';

import React from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import { Button } from '@/components/atoms/Button';
import { ShoppingCart, User, LogOut } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import { MobileMenu } from '@/components/molecules/MobileMenu';

export const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { getItemCount } = useCartStore();
  const cartItemCount = getItemCount();

  const handleLogout = async () => {
    try {
      const { authService } = await import('@/services/index');
      await authService.logout();
      logout();
      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
      logout();
      window.location.href = '/';
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">🍽️</span>
              <span className="text-2xl font-bold text-orange-500">
                Khana Peena
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-6">
              <Link
                href="/restaurants"
                className="text-gray-700 hover:text-orange-500 transition-colors"
              >
                Restaurants
              </Link>
              {isAuthenticated && user?.role === 'CUSTOMER' && (
                <>
                  <Link
                    href="/orders"
                    className="text-gray-700 hover:text-orange-500 transition-colors"
                  >
                    My Orders
                  </Link>
                  <Link
                    href="/cart"
                    className="relative text-gray-700 hover:text-orange-500 transition-colors"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    {cartItemCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                        {cartItemCount}
                      </span>
                    )}
                  </Link>
                </>
              )}
              {isAuthenticated && user?.role === 'RESTAURANT' && (
                <Link
                  href="/restaurant/dashboard"
                  className="text-gray-700 hover:text-orange-500 transition-colors"
                >
                  Dashboard
                </Link>
              )}
              {isAuthenticated && user?.role === 'ADMIN' && (
                <Link
                  href="/admin/dashboard"
                  className="text-gray-700 hover:text-orange-500 transition-colors"
                >
                  Admin
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {/* Desktop Auth Section */}
            <div className="hidden lg:flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 text-gray-700 hover:text-orange-500 transition-colors"
                  >
                    <User className="h-5 w-5" />
                    <span>{user?.name}</span>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-1" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/auth/login">
                    <Button variant="ghost" size="sm">
                      Login
                    </Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button variant="primary" size="sm">
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu */}
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
};

