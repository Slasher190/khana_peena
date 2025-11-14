'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { Restaurant, Order, OrderStatus } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { ApiService } from '@/services';
import { useSocket } from '@/hooks/useSocket';
import {
  Package,
  DollarSign,
  Users,
  TrendingUp,
  Plus,
  Settings,
  Activity,
} from 'lucide-react';
import Link from 'next/link';

export default function RestaurantDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    todayRevenue: 0,
    totalRevenue: 0,
  });

  // Real-time updates for dashboard
  useSocket({
    onOrderCreated: () => {
      loadDashboardData(); // Reload when new order is created
    },
    onOrderStatusUpdate: () => {
      loadDashboardData(); // Reload when order status changes
    },
    enabled: isAuthenticated && user?.role === 'RESTAURANT',
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'RESTAURANT') {
      router.push('/auth/login?redirect=/restaurant/dashboard');
      return;
    }
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user, router]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Get restaurant by owner ID
      const restaurants = await ApiService.getRestaurants<Restaurant[]>({});
      const myRestaurant = restaurants.find((r) => r.ownerId === user?.id);

      if (myRestaurant) {
        setRestaurant(myRestaurant);
        const restaurantOrders = await ApiService.getRestaurantOrders<Order[]>(
          myRestaurant.id,
        );
        setOrders(restaurantOrders);

        // Calculate stats
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayOrders = restaurantOrders.filter(
          (o) => new Date(o.createdAt) >= today,
        );
        const completedOrders = restaurantOrders.filter(
          (o) => o.status === OrderStatus.COMPLETED,
        );

        setStats({
          totalOrders: restaurantOrders.length,
          pendingOrders: restaurantOrders.filter(
            (o) =>
              o.status === OrderStatus.PLACED ||
              o.status === OrderStatus.ACCEPTED ||
              o.status === OrderStatus.PREPARING,
          ).length,
          todayRevenue: todayOrders
            .filter((o) => o.status === OrderStatus.COMPLETED)
            .reduce((sum, o) => sum + Number(o.totalAmount), 0),
          totalRevenue: completedOrders.reduce(
            (sum, o) => sum + Number(o.totalAmount),
            0,
          ),
        });
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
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
        <div className="max-w-2xl mx-auto text-center py-20">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            No Restaurant Found
          </h2>
          <p className="text-gray-600 mb-6">
            You need to create a restaurant first to access the dashboard.
          </p>
          <Link href="/restaurant/register">
            <Button variant="primary">Create Restaurant</Button>
          </Link>
        </div>
      </div>
    );
  }

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {restaurant.name}
            </h1>
            <p className="text-gray-600 mt-1">{restaurant.description}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/restaurant/menu" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Manage Menu
              </Button>
            </Link>
            <Link href="/restaurant/settings" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </Link>
            <Link href="/restaurant/logs" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto">
                <Activity className="h-4 w-4 mr-2" />
                Activity Logs
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalOrders}
                </p>
              </div>
              <Package className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Orders</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.pendingOrders}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Today&apos;s Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹{stats.todayRevenue.toFixed(2)}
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
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹{stats.totalRevenue.toFixed(2)}
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Recent Orders</h2>
            <Link href="/restaurant/orders">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No orders yet</p>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                  onClick={() => router.push(`/restaurant/orders/${order.id}`)}
                >
                  <div>
                    <p className="font-semibold text-gray-900">
                      Order #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-sm text-gray-600">
                      {order.customer?.name || 'Customer'} • ₹
                      {Number(order.totalAmount).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        order.status === OrderStatus.COMPLETED
                          ? 'bg-green-100 text-green-700'
                          : order.status === OrderStatus.CANCELLED
                            ? 'bg-red-100 text-red-700'
                            : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

