'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';
import { orderService } from '@/services';
import { Card, CardContent, CardHeader } from '@/components/atoms/Card';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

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
  const { isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
  });

  useEffect(() => {
    // Authentication is handled by layout
    if (items.length === 0) {
      router.push('/cart');
      return;
    }
    if (!restaurantId) {
      router.push('/cart');
      return;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg mb-4">Your cart is empty</p>
          <Button variant="primary" onClick={() => router.push('/cart')}>
            Go to Cart
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <h2 className="text-xl font-bold text-gray-900">Delivery Address</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  label="Full Address"
                  placeholder="Enter your complete delivery address"
                  {...register('deliveryAddress')}
                  error={errors.deliveryAddress?.message}
                  required
                />
                <Input
                  label="Additional Notes (Optional)"
                  placeholder="Any special instructions for delivery"
                  {...register('notes')}
                  error={errors.notes?.message}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-xl font-bold text-gray-900">Payment Method</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="flex items-center gap-3 p-4 border-2 border-gray-300 rounded-lg cursor-pointer hover:border-orange-500 transition-colors">
                    <input
                      type="radio"
                      value="UPI"
                      {...register('paymentMethod')}
                      className="h-4 w-4 text-orange-500"
                    />
                    <div>
                      <span className="font-semibold text-gray-900">UPI</span>
                      <p className="text-sm text-gray-600">
                        Pay using UPI (Google Pay, PhonePe, Paytm, etc.)
                      </p>
                    </div>
                  </label>
                  {errors.paymentMethod && (
                    <p className="mt-1 text-sm text-red-600">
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
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({items.length} items)</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery Fee</span>
                    <span>₹{deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Tax (18%)</span>
                    <span>₹{tax.toFixed(2)}</span>
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between text-lg font-bold text-gray-900">
                      <span>Total</span>
                      <span>₹{total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  isLoading={loading}
                >
                  Place Order
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}

