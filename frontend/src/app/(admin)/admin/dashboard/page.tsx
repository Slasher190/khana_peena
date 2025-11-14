'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { adminService } from '@/services/admin.service';
import { Restaurant, RestaurantStatus } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import Link from 'next/link';

interface ApprovalFormData {
  status: RestaurantStatus;
  rejectionReason?: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [pendingRestaurants, setPendingRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<ApprovalFormData>({
    defaultValues: {
      status: RestaurantStatus.APPROVED,
    },
  });

  const status = watch('status');

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/auth/login?redirect=/admin/dashboard');
      return;
    }
    loadPendingRestaurants();
  }, [isAuthenticated, user, router]);

  const loadPendingRestaurants = async () => {
    try {
      setLoading(true);
      const restaurants = await adminService.getPendingRestaurants();
      setPendingRestaurants(restaurants);
    } catch (error) {
      console.error('Error loading pending restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    reset({ status: RestaurantStatus.APPROVED, rejectionReason: '' });
    setShowApprovalModal(true);
  };

  const onSubmit = async (data: ApprovalFormData) => {
    if (!selectedRestaurant) return;

    try {
      await adminService.approveRestaurant(selectedRestaurant.id, {
        status: data.status,
        rejectionReason: data.rejectionReason,
      });
      setShowApprovalModal(false);
      setSelectedRestaurant(null);
      loadPendingRestaurants();
      alert(
        `Restaurant ${data.status === RestaurantStatus.APPROVED ? 'approved' : 'rejected'} successfully!`,
      );
    } catch (error) {
      console.error('Error approving restaurant:', error);
      alert('Failed to update restaurant status. Please try again.');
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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <Link href="/admin/logs">
          <Button variant="outline">
            View System Logs
          </Button>
        </Link>
      </div>

      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          Pending Restaurant Approvals
        </h2>
        <p className="text-gray-600">
          {pendingRestaurants.length} restaurant(s) waiting for approval
        </p>
      </div>

      {pendingRestaurants.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No pending restaurant approvals</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {pendingRestaurants.map((restaurant) => (
            <Card key={restaurant.id}>
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-gray-900">
                        {restaurant.name}
                      </h3>
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                        <Clock className="h-4 w-4 inline mr-1" />
                        Pending
                      </span>
                    </div>
                    <p className="text-gray-600 mb-2">{restaurant.description}</p>
                    <div className="flex flex-wrap gap-3 sm:gap-4 text-sm text-gray-600">
                      <span>
                        <strong>Cuisine:</strong> {restaurant.cuisineType}
                      </span>
                      <span>
                        <strong>City:</strong> {restaurant.city}
                      </span>
                      <span>
                        <strong>Contact:</strong> {restaurant.contactNumber}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      <strong>Address:</strong> {restaurant.address}, {restaurant.city},{' '}
                      {restaurant.state} - {restaurant.zipCode}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Owner: {restaurant.ownerId} • Registered:{' '}
                      {new Date(restaurant.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      onClick={() => handleApprove(restaurant)}
                      className="w-full sm:w-auto"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Review
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Approval Modal */}
      {showApprovalModal && selectedRestaurant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full">
            <CardHeader>
              <h2 className="text-xl font-bold text-gray-900">
                Review Restaurant: {selectedRestaurant.name}
              </h2>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Decision
                  </label>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value={RestaurantStatus.APPROVED}
                        {...register('status')}
                        className="h-4 w-4 text-orange-500"
                      />
                      <span className="flex items-center gap-1 text-green-700">
                        <CheckCircle className="h-4 w-4" />
                        Approve
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value={RestaurantStatus.REJECTED}
                        {...register('status')}
                        className="h-4 w-4 text-orange-500"
                      />
                      <span className="flex items-center gap-1 text-red-700">
                        <XCircle className="h-4 w-4" />
                        Reject
                      </span>
                    </label>
                  </div>
                </div>

                {status === RestaurantStatus.REJECTED && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Rejection Reason
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <textarea
                      {...register('rejectionReason', {
                        required:
                          status === RestaurantStatus.REJECTED
                            ? 'Rejection reason is required'
                            : false,
                      })}
                      rows={4}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder:text-gray-400 placeholder:opacity-100 text-gray-900 bg-white"
                      placeholder="Explain why the restaurant is being rejected..."
                    />
                    {errors.rejectionReason && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.rejectionReason.message}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    variant="primary"
                    className="flex-1"
                    isLoading={isSubmitting}
                  >
                    Submit Decision
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setShowApprovalModal(false);
                      setSelectedRestaurant(null);
                      reset();
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

