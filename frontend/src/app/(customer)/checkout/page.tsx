'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cart-store';
import { orderService } from '@/services';
import { Card, CardContent, CardHeader } from '@/components/atoms/Card';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CreditCard, MapPin, ArrowLeft } from 'lucide-react';

const checkoutSchema = z.object({
  deliveryAddress: z.string().min(10, 'Address must be at least 10 characters'),
  notes: z.string().optional(),
  paymentMethod: z.enum(['UPI'], { required_error: 'Please select payment method' }),
  upiId: z.string().min(1, 'UPI ID is required').regex(/^[\w.-]+@[\w]+$/, 'Invalid UPI ID format'),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, restaurantId, getTotal, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
  });

  useEffect(() => {
    if (items.length === 0) {
      router.push('/cart');
      return;
    }
    if (!restaurantId) {
      router.push('/cart');
      return;
    }
  }, [items.length, restaurantId, router]);

  const subtotal = getTotal();
  const deliveryFee = 50;
  const tax = subtotal * 0.18;
  const total = subtotal + deliveryFee + tax;

  const onSubmit = async (data: CheckoutFormData) => {
    if (!restaurantId) return;

    try {
      setLoading(true);
      const order = await orderService.createOrder({
        restaurantId,
        items: items.map((item) => ({
          menuItemId: item.menuItem.id,
          quantity: item.quantity,
        })),
        deliveryAddress: data.deliveryAddress,
        notes: data.notes,
      });

      // Process payment
      await orderService.processPayment(order.id, {
        transactionId: `TXN${Date.now()}`,
        paymentMethod: data.paymentMethod,
      });

      clearCart();
      router.push(`/orders/${order.id}`);
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 || !restaurantId) {
    return (
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="inline-flex items-center justify-center p-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl mb-6">
            <MapPin className="w-16 h-16 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Your cart is empty</h3>
          <p className="text-gray-600 mb-6">Add items to your cart before checkout</p>
          <Button variant="primary" onClick={() => router.push('/cart')}>
            Go to Cart
          </Button>
        </motion.div>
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
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Checkout</h1>
        <p className="text-gray-600">Complete your order details</p>
      </motion.div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg">
                      <MapPin className="w-5 h-5 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Delivery Address</h2>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="Full Address"
                    placeholder="Enter your complete delivery address"
                    {...register('deliveryAddress')}
                    error={errors.deliveryAddress?.message}
                    required
                  />
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Additional Notes (Optional)
                    </label>
                    <textarea
                      placeholder="Any special instructions for delivery"
                      {...register('notes')}
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition-all duration-200 placeholder:text-gray-400 placeholder:opacity-100 text-gray-900 bg-white resize-none"
                      rows={3}
                    />
                    {errors.notes && (
                      <p className="mt-1 text-sm text-red-600 font-medium">
                        {errors.notes.message}
                      </p>
                    )}
                  </div>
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
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg">
                      <CreditCard className="w-5 h-5 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Payment Method</h2>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-orange-500 transition-all duration-200 bg-white">
                      <input
                        type="radio"
                        value="UPI"
                        {...register('paymentMethod')}
                        className="h-5 w-5 text-orange-500 focus:ring-2 focus:ring-orange-100"
                      />
                      <div className="flex-1">
                        <span className="font-semibold text-gray-900 block">UPI</span>
                        <p className="text-sm text-gray-600 mt-1">
                          Pay using UPI (Google Pay, PhonePe, Paytm, etc.)
                        </p>
                      </div>
                    </label>
                    {errors.paymentMethod && (
                      <p className="mt-2 text-sm text-red-600 font-medium">
                        {errors.paymentMethod.message}
                      </p>
                    )}
                  </div>

                  <Input
                    label="UPI ID"
                    placeholder="yourname@paytm"
                    {...register('upiId')}
                    error={errors.upiId?.message}
                    required
                  />
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="sticky top-20"
            >
              <Card className="shadow-xl">
                <CardHeader>
                  <h2 className="text-2xl font-bold text-gray-900">Order Summary</h2>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal ({items.length} items)</span>
                      <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Delivery Fee</span>
                      <span className="font-semibold">₹{deliveryFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Tax (18%)</span>
                      <span className="font-semibold">₹{tax.toFixed(2)}</span>
                    </div>
                    <div className="border-t border-gray-200 pt-3 mt-3">
                      <div className="flex justify-between text-2xl font-bold text-gray-900">
                        <span>Total</span>
                        <span>₹{total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full mt-6"
                    isLoading={loading}
                  >
                    Place Order
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </form>
    </div>
  );
}
