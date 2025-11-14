'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { restaurantDashboardService } from '@/services';
import { Order, OrderStatus } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { ArrowLeft, MapPin, Clock, User } from 'lucide-react';
import Image from 'next/image';

const statusConfig: Record<OrderStatus, { label: string; color: string }> = {
  PLACED: { label: 'Placed', color: 'bg-blue-100 text-blue-700' },
  ACCEPTED: { label: 'Accepted', color: 'bg-yellow-100 text-yellow-700' },
  PREPARING: { label: 'Preparing', color: 'bg-orange-100 text-orange-700' },
  READY: { label: 'Ready', color: 'bg-purple-100 text-purple-700' },
  COMPLETED: { label: 'Completed', color: 'bg-green-100 text-green-700' },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-700' },
};

export default function RestaurantOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  const { isAuthenticated, user } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'RESTAURANT') {
      router.push('/auth/login?redirect=/restaurant/orders');
      return;
    }
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user, orderId, router]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      const orderData = await restaurantDashboardService.getRestaurantOrders(
        '', // We'll get it from the order
      );
      const foundOrder = (orderData as Order[]).find((o) => o.id === orderId);
      if (foundOrder) {
        setOrder(foundOrder);
      }
    } catch (error) {
      console.error('Error loading order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    if (!order) return;

    try {
      await restaurantDashboardService.updateOrderStatus(order.id, newStatus);
      loadOrder();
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

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">Order not found</p>
        </div>
      </div>
    );
  }

  const status = statusConfig[order.status];
  const nextStatus = getNextStatus(order.status);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => router.push('/restaurant/orders')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Orders
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Order Details</h1>
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${status.color}`}
                >
                  {status.label}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Order ID</p>
                <p className="font-semibold text-gray-900">{order.id}</p>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Customer</p>
                  <p className="font-semibold text-gray-900">
                    {order.customer?.name || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {order.customer?.email || ''}
                  </p>
                </div>
              </div>
              {order.deliveryAddress && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-gray-500 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Delivery Address</p>
                    <p className="font-semibold text-gray-900">
                      {order.deliveryAddress}
                    </p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Ordered On</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              {order.notes && (
                <div>
                  <p className="text-sm text-gray-600">Special Notes</p>
                  <p className="text-gray-900">{order.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold text-gray-900">Order Items</h2>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items?.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    {item.menuItem?.imageUrl && (
                      <div className="relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden">
                        <Image
                          src={item.menuItem.imageUrl}
                          alt={item.menuItem.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {item.menuItem?.name || 'Item'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Quantity: {item.quantity} × ₹{Number(item.price).toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        ₹{(Number(item.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{Number(order.totalAmount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span>₹50.00</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax</span>
                  <span>₹{(Number(order.totalAmount) * 0.18).toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between text-lg font-bold text-gray-900">
                    <span>Total</span>
                    <span>
                      ₹{(Number(order.totalAmount) + 50 + Number(order.totalAmount) * 0.18).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600 mb-1">Payment Status</p>
                <p
                  className={`font-semibold ${
                    order.paymentStatus === 'COMPLETED'
                      ? 'text-green-600'
                      : 'text-yellow-600'
                  }`}
                >
                  {order.paymentStatus}
                </p>
              </div>
              {nextStatus && (
                <Button
                  variant="primary"
                  className="w-full mt-4"
                  onClick={() => handleStatusUpdate(nextStatus)}
                >
                  Mark as {statusConfig[nextStatus].label}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

