'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { orderService } from '@/services';
import { Order, OrderStatus } from '@/types';
import { Card, CardContent } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { Clock, CheckCircle, XCircle, Package, ShoppingBag } from 'lucide-react';

const statusConfig: Record<OrderStatus, { label: string; color: string; icon: React.ReactNode }> = {
  PLACED: { label: 'Placed', color: 'bg-blue-100 text-blue-700', icon: <Clock className="h-4 w-4" /> },
  ACCEPTED: { label: 'Accepted', color: 'bg-yellow-100 text-yellow-700', icon: <Package className="h-4 w-4" /> },
  PREPARING: { label: 'Preparing', color: 'bg-orange-100 text-orange-700', icon: <Package className="h-4 w-4" /> },
  READY: { label: 'Ready', color: 'bg-purple-100 text-purple-700', icon: <Package className="h-4 w-4" /> },
  COMPLETED: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: <CheckCircle className="h-4 w-4" /> },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: <XCircle className="h-4 w-4" /> },
};

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await orderService.getMyOrders();
      setOrders(data);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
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

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold text-gray-900 mb-2">My Orders</h1>
        <p className="text-gray-600">Track and manage your orders</p>
      </motion.div>

      {orders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="inline-flex items-center justify-center p-6 bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl mb-6">
            <ShoppingBag className="h-16 w-16 text-orange-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No orders yet</h2>
          <p className="text-lg text-gray-600 mb-8">
            Start ordering from your favorite restaurants!
          </p>
          <Button variant="primary" size="lg" onClick={() => router.push('/restaurants')}>
            Browse Restaurants
          </Button>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, index) => {
            const status = statusConfig[order.status];
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  onClick={() => router.push(`/orders/${order.id}`)}
                  className="cursor-pointer"
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-xl font-bold text-gray-900">
                            {order.restaurant?.name || 'Restaurant'}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold ${status.color}`}
                          >
                            {status.icon}
                            {status.label}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2 font-medium">
                          Order #{order.id.slice(0, 8).toUpperCase()}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <span>{order.items?.length || 0} items</span>
                          <span>•</span>
                          <span className="font-semibold text-gray-900">
                            ₹{Number(order.totalAmount).toFixed(2)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-3">
                          {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900 mb-1">
                            ₹{Number(order.totalAmount).toFixed(2)}
                          </p>
                          <p
                            className={`text-xs font-semibold px-2 py-1 rounded-lg ${
                              order.paymentStatus === 'COMPLETED'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            {order.paymentStatus}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/orders/${order.id}`);
                          }}
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
