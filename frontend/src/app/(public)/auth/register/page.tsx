'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authService } from '@/services';
import { useAuthStore } from '@/store/auth-store';
import { Card, CardContent, CardHeader } from '@/components/atoms/Card';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import Link from 'next/link';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
    role: z.enum(['CUSTOMER', 'RESTAURANT']).default('CUSTOMER'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { fetchUser, isAuthenticated, isLoading } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'CUSTOMER',
    },
  });

  useEffect(() => {
    // Only redirect if user is authenticated and not loading
    if (isAuthenticated && !isLoading) {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, router]);

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await authService.register({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
      });
      // User data is now stored in http-only cookie by backend
      // Fetch user from backend to ensure cookie is set
      await fetchUser();
      router.push('/');
    } catch (error) {
      console.error('Registration error:', error);
      alert('Registration failed. Please try again.');
    }
  };

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-md mx-auto">
        <Card>
          <CardHeader>
            <h1 className="text-3xl font-bold text-gray-900 text-center">
              Create Account
            </h1>
            <p className="text-gray-600 text-center mt-2">
              Sign up to start ordering delicious food
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                type="text"
                label="Full Name"
                placeholder="Enter your full name"
                {...register('name')}
                error={errors.name?.message}
                required
              />
              <Input
                type="email"
                label="Email"
                placeholder="Enter your email"
                {...register('email')}
                error={errors.email?.message}
                required
              />
              <Input
                type="password"
                label="Password"
                placeholder="Create a password"
                {...register('password')}
                error={errors.password?.message}
                required
              />
              <Input
                type="password"
                label="Confirm Password"
                placeholder="Confirm your password"
                {...register('confirmPassword')}
                error={errors.confirmPassword?.message}
                required
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Account Type
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="CUSTOMER"
                      {...register('role')}
                      className="h-4 w-4 text-orange-500"
                    />
                    <span>Customer</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="RESTAURANT"
                      {...register('role')}
                      className="h-4 w-4 text-orange-500"
                    />
                    <span>Restaurant Owner</span>
                  </label>
                </div>
              </div>
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                isLoading={isSubmitting}
              >
                Create Account
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-600">
                Already have an account?{' '}
                <Link
                  href="/auth/login"
                  className="text-orange-500 hover:text-orange-600 font-semibold"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

