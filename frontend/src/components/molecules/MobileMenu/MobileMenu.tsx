'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import { useCartStore } from '@/store/cart-store';
import { Button } from '@/components/atoms/Button';
import { Menu, X, ShoppingCart, User, LogOut } from 'lucide-react';
import { authService } from '@/services';

export const MobileMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const { getItemCount } = useCartStore();
  const cartItemCount = getItemCount();

  const handleLogout = async () => {
    try {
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
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden p-2 text-gray-700 hover:text-orange-500 transition-colors"
        aria-label="Toggle menu"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed top-16 left-0 right-0 bg-white shadow-lg z-50 lg:hidden border-t">
            <nav className="flex flex-col p-4 space-y-4">
              <Link
                href="/restaurants"
                className="text-gray-700 hover:text-orange-500 transition-colors py-2"
                onClick={() => setIsOpen(false)}
              >
                Restaurants
              </Link>
              {isAuthenticated && user?.role === 'CUSTOMER' && (
                <>
                  <Link
                    href="/orders"
                    className="text-gray-700 hover:text-orange-500 transition-colors py-2"
                    onClick={() => setIsOpen(false)}
                  >
                    My Orders
                  </Link>
                  <Link
                    href="/cart"
                    className="flex items-center justify-between text-gray-700 hover:text-orange-500 transition-colors py-2"
                    onClick={() => setIsOpen(false)}
                  >
                    <span>Cart</span>
                    {cartItemCount > 0 && (
                      <span className="bg-orange-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                        {cartItemCount}
                      </span>
                    )}
                  </Link>
                </>
              )}
              {isAuthenticated && user?.role === 'RESTAURANT' && (
                <Link
                  href="/restaurant/dashboard"
                  className="text-gray-700 hover:text-orange-500 transition-colors py-2"
                  onClick={() => setIsOpen(false)}
                >
                  Dashboard
                </Link>
              )}
              {isAuthenticated && user?.role === 'ADMIN' && (
                <Link
                  href="/admin/dashboard"
                  className="text-gray-700 hover:text-orange-500 transition-colors py-2"
                  onClick={() => setIsOpen(false)}
                >
                  Admin
                </Link>
              )}
              <div className="border-t pt-4 mt-4">
                {isAuthenticated ? (
                  <>
                    <Link
                      href="/profile"
                      className="flex items-center gap-2 text-gray-700 hover:text-orange-500 transition-colors py-2"
                      onClick={() => setIsOpen(false)}
                    >
                      <User className="h-5 w-5" />
                      <span>{user?.name}</span>
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsOpen(false);
                      }}
                      className="flex items-center gap-2 text-gray-700 hover:text-orange-500 transition-colors py-2 w-full text-left"
                    >
                      <LogOut className="h-5 w-5" />
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link href="/auth/login" onClick={() => setIsOpen(false)}>
                      <Button variant="ghost" className="w-full">
                        Login
                      </Button>
                    </Link>
                    <Link href="/auth/register" onClick={() => setIsOpen(false)}>
                      <Button variant="primary" className="w-full">
                        Sign Up
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </div>
        </>
      )}
    </>
  );
};

