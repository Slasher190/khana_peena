'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { restaurantDashboardService } from '@/services';
import { ApiService } from '@/services';
import { Restaurant, CuisineType } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/atoms/Card';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Power } from 'lucide-react';
import Link from 'next/link';

const settingsSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  address: z.string().min(10, 'Address must be at least 10 characters'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  zipCode: z.string().regex(/^\d{5,6}$/, 'Invalid zip code'),
  contactNumber: z.string().regex(/^[6-9]\d{9}$/, 'Invalid phone number'),
  cuisineType: z.nativeEnum(CuisineType),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

type SettingsFormData = z.infer<typeof settingsSchema>;

export default function RestaurantSettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'RESTAURANT') {
      router.push('/auth/login?redirect=/restaurant/settings');
      return;
    }
    loadRestaurant();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user, router]);

  useEffect(() => {
    if (restaurant) {
      reset({
        name: restaurant.name,
        description: restaurant.description,
        address: restaurant.address,
        city: restaurant.city,
        state: restaurant.state,
        zipCode: restaurant.zipCode,
        contactNumber: restaurant.contactNumber,
        cuisineType: restaurant.cuisineType,
        latitude: restaurant.latitude || undefined,
        longitude: restaurant.longitude || undefined,
      });
    }
  }, [restaurant, reset]);

  const loadRestaurant = async () => {
    try {
      setLoading(true);
      const restaurants = await ApiService.getRestaurants<Restaurant[]>({});
      const myRestaurant = restaurants.find((r) => r.ownerId === user?.id);
      if (myRestaurant) {
        setRestaurant(myRestaurant);
      }
    } catch (error) {
      console.error('Error loading restaurant:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: SettingsFormData) => {
    if (!restaurant) return;

    try {
      const updated = await restaurantDashboardService.updateRestaurant(
        restaurant.id,
        data,
      );
      setRestaurant(updated);
      alert('Restaurant settings updated successfully!');
    } catch (error) {
      console.error('Error updating restaurant:', error);
      alert('Failed to update restaurant settings. Please try again.');
    }
  };

  const handleToggleStatus = async () => {
    if (!restaurant) return;

    try {
      setUpdatingStatus(true);
      const updated = await restaurantDashboardService.updateRestaurantStatus(
        restaurant.id,
        !restaurant.isOnline,
      );
      setRestaurant(updated);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update restaurant status. Please try again.');
    } finally {
      setUpdatingStatus(false);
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

  if (!restaurant) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg mb-4">Restaurant not found</p>
          <Link href="/restaurant/register">
            <Button variant="primary">Register Restaurant</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/restaurant/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Restaurant Settings</h1>

        {/* Online Status Toggle */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Restaurant Status
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {restaurant.isOnline
                    ? 'Your restaurant is currently online and accepting orders'
                    : 'Your restaurant is currently offline and not accepting orders'}
                </p>
              </div>
              <Button
                variant={restaurant.isOnline ? 'danger' : 'primary'}
                onClick={handleToggleStatus}
                isLoading={updatingStatus}
              >
                <Power className="h-4 w-4 mr-2" />
                {restaurant.isOnline ? 'Go Offline' : 'Go Online'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Restaurant Details Form */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold text-gray-900">Restaurant Information</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Restaurant Name"
                placeholder="Enter your restaurant name"
                {...register('name')}
                error={errors.name?.message}
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <textarea
                  {...register('description')}
                  rows={4}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors placeholder:text-gray-400 placeholder:opacity-100 text-gray-900 bg-white"
                  placeholder="Describe your restaurant..."
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <Input
                label="Contact Number"
                placeholder="9876543210"
                {...register('contactNumber')}
                error={errors.contactNumber?.message}
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cuisine Type
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <select
                  {...register('cuisineType')}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors"
                >
                  {Object.values(CuisineType).map((cuisine) => (
                    <option key={cuisine} value={cuisine}>
                      {cuisine.replace('_', ' ')}
                    </option>
                  ))}
                </select>
                {errors.cuisineType && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.cuisineType.message}
                  </p>
                )}
              </div>

              <Input
                label="Address"
                placeholder="Street address, building number"
                {...register('address')}
                error={errors.address?.message}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="City"
                  placeholder="City"
                  {...register('city')}
                  error={errors.city?.message}
                  required
                />
                <Input
                  label="State"
                  placeholder="State"
                  {...register('state')}
                  error={errors.state?.message}
                  required
                />
                <Input
                  label="Zip Code"
                  placeholder="123456"
                  {...register('zipCode')}
                  error={errors.zipCode?.message}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  type="number"
                  step="0.000001"
                  label="Latitude (Optional)"
                  placeholder="28.6139"
                  {...register('latitude', { valueAsNumber: true })}
                  error={errors.latitude?.message}
                />
                <Input
                  type="number"
                  step="0.000001"
                  label="Longitude (Optional)"
                  placeholder="77.2090"
                  {...register('longitude', { valueAsNumber: true })}
                  error={errors.longitude?.message}
                />
              </div>

              <div className="flex gap-3">
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1"
                  isLoading={isSubmitting}
                >
                  Save Changes
                </Button>
                <Link href="/restaurant/dashboard" className="flex-1">
                  <Button type="button" variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

