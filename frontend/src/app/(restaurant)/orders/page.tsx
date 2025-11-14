'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { restaurantDashboardService } from '@/services';
import { ApiService } from '@/services';
import { Restaurant, Order, OrderStatus } from '@/types';
import { useSocket } from '@/hooks/useSocket';
import { Card, CardContent } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import {
  Package,
  CheckCircle,
  Clock,
  XCircle,
  ArrowLeft,
} from 'lucide-react';

const statusOptions: OrderStatus[] = [
  OrderStatus.PLACED,
  OrderStatus.ACCEPTED,
  OrderStatus.PREPARING,
  OrderStatus.READY,
  OrderStatus.COMPLETED,
  OrderStatus.CANCELLED,
];

const statusConfig: Record<OrderStatus, { label: string; color: string; icon: React.ReactNode }> = {
  PLACED: { label: 'Placed', color: 'bg-blue-100 text-blue-700', icon: <Clock className="h-4 w-4" /> },
  ACCEPTED: { label: 'Accepted', color: 'bg-yellow-100 text-yellow-700', icon: <Package className="h-4 w-4" /> },
  PREPARING: { label: 'Preparing', color: 'bg-orange-100 text-orange-700', icon: <Package className="h-4 w-4" /> },
  READY: { label: 'Ready', color: 'bg-purple-100 text-purple-700', icon: <Package className="h-4 w-4" /> },
  COMPLETED: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: <CheckCircle className="h-4 w-4" /> },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: <XCircle className="h-4 w-4" /> },
};

export default function RestaurantOrdersPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');

  // Real-time order updates
  useSocket({
    onOrderCreated: () => {
      loadOrders(); // Reload when new order is created
    },
    onOrderStatusUpdate: () => {
      loadOrders(); // Reload when order status changes
    },
    enabled: isAuthenticated && user?.role === 'RESTAURANT',
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'RESTAURANT') {
      router.push('/auth/login?redirect=/restaurant/orders');
      return;
    }
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user, router]);

  useEffect(() => {
    if (statusFilter === 'ALL') {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(orders.filter((o) => o.status === statusFilter));
    }
  }, [statusFilter, orders]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const restaurants = await ApiService.getRestaurants<Restaurant[]>({});
      const myRestaurant = restaurants.find((r) => r.ownerId === user?.id);

      if (myRestaurant) {
        setRestaurant(myRestaurant);
        const restaurantOrders = await restaurantDashboardService.getRestaurantOrders(
          myRestaurant.id,
        );
        setOrders(restaurantOrders);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await restaurantDashboardService.updateOrderStatus(orderId, newStatus);
      loadOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status. Please try again.');
    }
  };

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    const statusFlow: Record<OrderStatus, OrderStatus | null> = {
      [OrderStatus.PLACED]: OrderStatus.ACCEPTED,
      [OrderStatus.ACCEPTED]: OrderStatus.PREPARING,
      [OrderStatus.PREPARING]: OrderStatus.READY,
      [OrderStatus.READY]: OrderStatus.COMPLETED,
      [OrderStatus.COMPLETED]: null,
      [OrderStatus.CANCELLED]: null,
    };
    return statusFlow[currentStatus] || null;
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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <Button
          variant="ghost"
          onClick={() => router.push('/restaurant/dashboard')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
            <p className="text-gray-600 mt-1">{restaurant.name}</p>
          </div>
        </div>
      </div>

      {/* Status Filter */}
      <div className="mb-6 flex gap-2 flex-wrap overflow-x-auto pb-2">
        <Button
          variant={statusFilter === 'ALL' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setStatusFilter('ALL')}
        >
          All ({orders.length})
        </Button>
        {statusOptions.map((status) => {
          const count = orders.filter((o) => o.status === status).length;
          return (
            <Button
              key={status}
              variant={statusFilter === status ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(status)}
            >
              {statusConfig[status].label} ({count})
            </Button>
          );
        })}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No orders found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const status = statusConfig[order.status];
            const nextStatus = getNextStatus(order.status);

            return (
              <Card key={order.id}>
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          Order #{order.id.slice(0, 8).toUpperCase()}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${status.color}`}
                        >
                          {status.icon}
                          {status.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">
                        Customer: {order.customer?.name || 'N/A'}
                      </p>
                      <p className="text-sm text-gray-600 mb-1">
                        {order.items?.length || 0} items • ₹
                        {Number(order.totalAmount).toFixed(2)}
                      </p>
                      {order.deliveryAddress && (
                        <p className="text-sm text-gray-600 mb-1">
                          📍 {order.deliveryAddress}
                        </p>
                      )}
                      {order.notes && (
                        <p className="text-sm text-gray-500 italic">
                          Note: {order.notes}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      {nextStatus && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleStatusUpdate(order.id, nextStatus)}
                          className="w-full sm:w-auto"
                        >
                          Mark as {statusConfig[nextStatus].label}
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          router.push(`/restaurant/orders/${order.id}`)
                        }
                        className="w-full sm:w-auto"
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

