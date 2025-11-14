'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { orderService } from '@/services';
import { Order, OrderStatus } from '@/types';
import { useSocket } from '@/hooks/useSocket';
import { Card, CardContent, CardHeader } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { MapPin, Clock, CheckCircle, XCircle, Package, ArrowLeft } from 'lucide-react';
import Image from 'next/image';

const statusConfig: Record<OrderStatus, { label: string; color: string; icon: React.ReactNode }> = {
  PLACED: { label: 'Placed', color: 'bg-blue-100 text-blue-700', icon: <Clock className="h-4 w-4" /> },
  ACCEPTED: { label: 'Accepted', color: 'bg-yellow-100 text-yellow-700', icon: <Package className="h-4 w-4" /> },
  PREPARING: { label: 'Preparing', color: 'bg-orange-100 text-orange-700', icon: <Package className="h-4 w-4" /> },
  READY: { label: 'Ready', color: 'bg-purple-100 text-purple-700', icon: <Package className="h-4 w-4" /> },
  COMPLETED: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: <CheckCircle className="h-4 w-4" /> },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: <XCircle className="h-4 w-4" /> },
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  const { isAuthenticated } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useSocket({
    onOrderStatusUpdate: (data) => {
      if (data.orderId === orderId) {
        loadOrder();
      }
    },
    enabled: isAuthenticated && !!orderId,
  });

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrderById(orderId);
      setOrder(data);
    } catch (error) {
      console.error('Error loading order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!confirm('Are you sure you want to cancel this order?')) return;

    try {
      await orderService.cancelOrder(orderId);
      loadOrder();
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center py-20">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-16 h-16 border-4 border-orange-200 border-t-orange-600 rounded-full"
          />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="inline-flex items-center justify-center p-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl mb-6">
            <Package className="w-16 h-16 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Order not found</h3>
          <p className="text-gray-600 mb-6">The order you&apos;re looking for doesn&apos;t exist.</p>
          <Button variant="primary" onClick={() => router.push('/orders')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Orders
          </Button>
        </motion.div>
      </div>
    );
  }

  const status = statusConfig[order.status];
  const canCancel = order.status === OrderStatus.PLACED;

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Orders
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h1 className="text-3xl font-bold text-gray-900">Order Details</h1>
                  <span
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold ${status.color}`}
                  >
                    {status.icon}
                    {status.label}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">Order ID</p>
                  <p className="font-bold text-gray-900">{order.id}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">Restaurant</p>
                  <p className="font-bold text-gray-900">
                    {order.restaurant?.name || 'N/A'}
                  </p>
                </div>
                {order.deliveryAddress && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600 flex items-center gap-1.5 mb-1">
                      <MapPin className="h-4 w-4" />
                      Delivery Address
                    </p>
                    <p className="font-semibold text-gray-900">{order.deliveryAddress}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">Ordered On</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                {order.notes && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Notes</p>
                    <p className="text-gray-900">{order.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <h2 className="text-2xl font-bold text-gray-900">Order Items</h2>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items?.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                      className="flex gap-4 p-4 bg-gray-50 rounded-xl"
                    >
                      {item.menuItem?.imageUrl && (
                        <div className="relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-orange-100 to-red-100">
                          <Image
                            src={item.menuItem.imageUrl}
                            alt={item.menuItem.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 text-lg">
                          {item.menuItem?.name || 'Item'}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Quantity: {item.quantity} × ₹{Number(item.price).toFixed(2)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900 text-lg">
                          ₹{(Number(item.price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {canCancel && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardContent className="p-6">
                  <Button
                    variant="danger"
                    size="lg"
                    className="w-full"
                    onClick={handleCancelOrder}
                  >
                    Cancel Order
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-1"
        >
          <Card className="sticky top-20 shadow-xl">
            <CardHeader>
              <h2 className="text-2xl font-bold text-gray-900">Order Summary</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold">₹{Number(order.totalAmount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span className="font-semibold">₹50.00</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax (18%)</span>
                  <span className="font-semibold">₹{(Number(order.totalAmount) * 0.18).toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-200 pt-3 mt-3">
                  <div className="flex justify-between text-2xl font-bold text-gray-900">
                    <span>Total</span>
                    <span>
                      ₹{(Number(order.totalAmount) + 50 + Number(order.totalAmount) * 0.18).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t">
                <p className="text-sm font-semibold text-gray-600 mb-2">Payment Status</p>
                <p
                  className={`font-bold text-lg px-3 py-2 rounded-lg ${
                    order.paymentStatus === 'COMPLETED'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {order.paymentStatus}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
