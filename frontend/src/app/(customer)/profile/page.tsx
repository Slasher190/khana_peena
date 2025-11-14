'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { customerService } from '@/services';
import { User } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/atoms/Card';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User as UserIcon, Lock, FileText } from 'lucide-react';
import Link from 'next/link';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(6, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, fetchUser } = useAuthStore();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'complaints'>('profile');

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: isProfileSubmitting },
    reset: resetProfile,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors, isSubmitting: isPasswordSubmitting },
    reset: resetPassword,
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login?redirect=/profile');
      return;
    }
    loadProfile();
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (profile) {
      resetProfile({
        name: profile.name,
        email: profile.email,
      });
    }
  }, [profile, resetProfile]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await customerService.getProfile();
      setProfile(data);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const onProfileSubmit = async (data: ProfileFormData) => {
    try {
      const updated = await customerService.updateProfile(data);
      setProfile(updated);
      // Fetch user from backend to sync with cookie
      await fetchUser();
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    }
  };

  const onPasswordSubmit = async (data: PasswordFormData) => {
    try {
      await customerService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      resetPassword();
      alert('Password changed successfully!');
    } catch (error) {
      console.error('Error changing password:', error);
      alert('Failed to change password. Please check your current password.');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">Profile not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 overflow-x-auto">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3 sm:px-4 py-2 font-medium transition-colors whitespace-nowrap ${
              activeTab === 'profile'
                ? 'text-orange-500 border-b-2 border-orange-500'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <UserIcon className="h-4 w-4 inline mr-2" />
            Profile
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`px-3 sm:px-4 py-2 font-medium transition-colors whitespace-nowrap ${
              activeTab === 'password'
                ? 'text-orange-500 border-b-2 border-orange-500'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Lock className="h-4 w-4 inline mr-2" />
            Change Password
          </button>
          <button
            onClick={() => setActiveTab('complaints')}
            className={`px-3 sm:px-4 py-2 font-medium transition-colors whitespace-nowrap ${
              activeTab === 'complaints'
                ? 'text-orange-500 border-b-2 border-orange-500'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileText className="h-4 w-4 inline mr-2" />
            Complaints
          </button>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold text-gray-900">Personal Information</h2>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4">
                <Input
                  label="Full Name"
                  placeholder="Enter your full name"
                  {...registerProfile('name')}
                  error={profileErrors.name?.message}
                  required
                />
                <Input
                  type="email"
                  label="Email"
                  placeholder="Enter your email"
                  {...registerProfile('email')}
                  error={profileErrors.email?.message}
                  required
                />
                <div className="flex gap-3">
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={isProfileSubmitting}
                  >
                    Update Profile
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Password Tab */}
        {activeTab === 'password' && (
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold text-gray-900">Change Password</h2>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
                <Input
                  type="password"
                  label="Current Password"
                  placeholder="Enter your current password"
                  {...registerPassword('currentPassword')}
                  error={passwordErrors.currentPassword?.message}
                  required
                />
                <Input
                  type="password"
                  label="New Password"
                  placeholder="Enter your new password"
                  {...registerPassword('newPassword')}
                  error={passwordErrors.newPassword?.message}
                  required
                />
                <Input
                  type="password"
                  label="Confirm New Password"
                  placeholder="Confirm your new password"
                  {...registerPassword('confirmPassword')}
                  error={passwordErrors.confirmPassword?.message}
                  required
                />
                <div className="flex gap-3">
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={isPasswordSubmitting}
                  >
                    Change Password
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Complaints Tab */}
        {activeTab === 'complaints' && (
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold text-gray-900">My Complaints</h2>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-gray-500">
                  Complaint management feature coming soon. You can contact
                  support directly for any issues.
                </p>
                <Link href="/orders" className="mt-4 inline-block">
                  <Button variant="outline">View My Orders</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

