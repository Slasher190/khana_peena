'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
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
import { UserPlus, User, Store } from 'lucide-react';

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
  const [hasChecked, setHasChecked] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'CUSTOMER',
    },
  });

  const selectedRole = watch('role');

  useEffect(() => {
    // Only check once after loading is complete
    if (!isLoading && !hasChecked) {
      setHasChecked(true);
      // Only redirect if user is authenticated
      if (isAuthenticated) {
        router.push('/');
      }
    }
  }, [isAuthenticated, isLoading, router, hasChecked]);

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await authService.register({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
      });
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card>
            <CardHeader>
              <div className="text-center">
                <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl mb-4">
                  <UserPlus className="w-8 h-8 text-orange-600" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Create Account
                </h1>
                <p className="text-gray-600">
                  Sign up to start ordering delicious food
                </p>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Account Type
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label
                      className={`flex flex-col items-center gap-2 p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                        selectedRole === 'CUSTOMER'
                          ? 'border-orange-500 bg-gradient-to-br from-orange-50 to-red-50'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        value="CUSTOMER"
                        {...register('role')}
                        className="sr-only"
                      />
                      <User className={`w-6 h-6 ${selectedRole === 'CUSTOMER' ? 'text-orange-600' : 'text-gray-400'}`} />
                      <span className={`font-semibold ${selectedRole === 'CUSTOMER' ? 'text-orange-700' : 'text-gray-600'}`}>
                        Customer
                      </span>
                    </label>
                    <label
                      className={`flex flex-col items-center gap-2 p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                        selectedRole === 'RESTAURANT'
                          ? 'border-orange-500 bg-gradient-to-br from-orange-50 to-red-50'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        value="RESTAURANT"
                        {...register('role')}
                        className="sr-only"
                      />
                      <Store className={`w-6 h-6 ${selectedRole === 'RESTAURANT' ? 'text-orange-600' : 'text-gray-400'}`} />
                      <span className={`font-semibold text-sm ${selectedRole === 'RESTAURANT' ? 'text-orange-700' : 'text-gray-600'}`}>
                        Restaurant
                      </span>
                    </label>
                  </div>
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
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
                    className="text-orange-600 hover:text-orange-700 font-semibold transition-colors"
                  >
                    Sign In
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
