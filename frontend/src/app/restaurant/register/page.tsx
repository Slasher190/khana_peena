'use client';

import React, { useEffect } from 'react';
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
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const restaurantSchema = z.object({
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

type RestaurantFormData = z.infer<typeof restaurantSchema>;

export default function RestaurantRegisterPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RestaurantFormData>({
    resolver: zodResolver(restaurantSchema),
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'RESTAURANT') {
      router.push('/auth/login?redirect=/restaurant/register');
      return;
    }

    // Check if user already has a restaurant
    const checkExistingRestaurant = async () => {
      try {
        const restaurants = await ApiService.getRestaurants<Restaurant[]>({});
        const existingRestaurant = restaurants.find((r) => r.ownerId === user?.id);
        if (existingRestaurant) {
          router.push('/restaurant/dashboard');
        }
      } catch (error) {
        console.error('Error checking restaurant:', error);
      }
    };
    checkExistingRestaurant();
  }, [isAuthenticated, user, router]);

  const onSubmit = async (data: RestaurantFormData) => {
    try {
      await restaurantDashboardService.createRestaurant(data);
      alert(
        'Restaurant registration submitted successfully! It will be reviewed by admin and you will be notified once approved.',
      );
      router.push('/restaurant/dashboard');
    } catch (error) {
      console.error('Error registering restaurant:', error);
      alert('Failed to register restaurant. Please try again.');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/restaurant/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <h1 className="text-3xl font-bold text-gray-900">
              Register Your Restaurant
            </h1>
            <p className="text-gray-600 mt-2">
              Fill in the details below to register your restaurant. Your
              application will be reviewed by our admin team.
            </p>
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
                  placeholder="Describe your restaurant, cuisine, specialties..."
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
                  <option value="">Select cuisine type</option>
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

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> Your restaurant registration will be
                  reviewed by our admin team. You will be notified via email
                  once your restaurant is approved. This process typically takes
                  24-48 hours.
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1"
                  isLoading={isSubmitting}
                >
                  Submit for Review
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

