'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { ApiService } from '@/services';
import { Restaurant } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { ArrowLeft, TrendingUp, DollarSign, Package, Clock } from 'lucide-react';
import Link from 'next/link';

interface RevenueStats {
  total: number;
  period: string;
  count: number;
}

interface DishStats {
  menuItemId: string;
  name: string;
  quantity: number;
  revenue: number;
  orderCount: number;
}

interface TimeStats {
  hour: number;
  orderCount: number;
  revenue: number;
}

export default function RestaurantAnalyticsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('monthly');
  const [revenueStats, setRevenueStats] = useState<RevenueStats[]>([]);
  const [bestSelling, setBestSelling] = useState<DishStats[]>([]);
  const [busiestTimes, setBusiestTimes] = useState<TimeStats[]>([]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'RESTAURANT') {
      router.push('/auth/login?redirect=/restaurant/analytics');
      return;
    }
    loadRestaurant();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user, router]);

  const loadAnalytics = useCallback(async () => {
    if (!restaurant) return;

    try {
      const [revenue, dishes, times] = await Promise.all([
        ApiService.getRevenueAnalytics<RevenueStats[]>(
          restaurant.id,
          period,
        ),
        ApiService.getBestSellingDishes<DishStats[]>(restaurant.id, 5),
        ApiService.getBusiestTimes<TimeStats[]>(restaurant.id),
      ]);

      setRevenueStats(revenue);
      setBestSelling(dishes);
      setBusiestTimes(times);
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  }, [restaurant, period]);

  useEffect(() => {
    if (restaurant) {
      loadAnalytics();
    }
  }, [restaurant, loadAnalytics]);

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
          <p className="text-gray-500 text-lg">Restaurant not found</p>
        </div>
      </div>
    );
  }

  const totalRevenue = revenueStats.reduce((sum, stat) => sum + stat.total, 0);
  const totalOrders = revenueStats.reduce((sum, stat) => sum + stat.count, 0);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/restaurant/dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-1">{restaurant.name}</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button
            variant={period === 'weekly' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setPeriod('weekly')}
            className="flex-1 sm:flex-none"
          >
            Weekly
          </Button>
          <Button
            variant={period === 'monthly' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setPeriod('monthly')}
            className="flex-1 sm:flex-none"
          >
            Monthly
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹{totalRevenue.toFixed(2)}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{totalOrders}</p>
              </div>
              <Package className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Average Order Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹{totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : '0.00'}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Best Selling Items</p>
                <p className="text-2xl font-bold text-gray-900">
                  {bestSelling.length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Best Selling Dishes */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold text-gray-900">Best Selling Dishes</h2>
          </CardHeader>
          <CardContent>
            {bestSelling.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No data available</p>
            ) : (
              <div className="space-y-4">
                {bestSelling.map((dish, index) => (
                  <div
                    key={dish.menuItemId}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{dish.name}</p>
                        <p className="text-sm text-gray-600">
                          {dish.orderCount} orders • {dish.quantity} items sold
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">
                        ₹{dish.revenue.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Busiest Times */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold text-gray-900">Busiest Times</h2>
          </CardHeader>
          <CardContent>
            {busiestTimes.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No data available</p>
            ) : (
              <div className="space-y-3">
                {busiestTimes
                  .sort((a, b) => b.orderCount - a.orderCount)
                  .slice(0, 5)
                  .map((time) => (
                    <div
                      key={time.hour}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <p className="font-semibold text-gray-900">
                          {time.hour}:00 - {time.hour + 1}:00
                        </p>
                        <p className="text-sm text-gray-600">
                          {time.orderCount} orders
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">
                          ₹{time.revenue.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

