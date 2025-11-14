'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cart-store';
import { Card, CardContent, CardHeader } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { Plus, Minus, Trash2, ShoppingCart, ArrowLeft } from 'lucide-react';
import Image from 'next/image';

export default function CartPage() {
  const router = useRouter();
  const { items, updateQuantity, removeItem, getTotal } = useCartStore();

  const total = getTotal();
  const deliveryFee = 50;
  const tax = total * 0.18;
  const grandTotal = total + deliveryFee + tax;

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto text-center py-20"
        >
          <div className="inline-flex items-center justify-center p-6 bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl mb-6">
            <ShoppingCart className="h-16 w-16 text-orange-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            Your cart is empty
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Add some delicious items to your cart to get started!
          </p>
          <Button variant="primary" size="lg" onClick={() => router.push('/restaurants')}>
            Browse Restaurants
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
        <h1 className="text-4xl font-bold text-gray-900">Shopping Cart</h1>
        <p className="text-gray-600 mt-2">{items.length} {items.length === 1 ? 'item' : 'items'} in your cart</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, index) => (
            <motion.div
              key={item.menuItem.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row gap-4">
                    {item.menuItem.imageUrl && (
                      <div className="relative h-32 w-32 sm:h-24 sm:w-24 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-orange-100 to-red-100">
                        <Image
                          src={item.menuItem.imageUrl}
                          alt={item.menuItem.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 text-xl mb-2">
                        {item.menuItem.name}
                      </h3>
                      {item.menuItem.description && (
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                          {item.menuItem.description}
                        </p>
                      )}
                      <p className="text-xl font-bold text-gray-900 mb-4">
                        ₹{Number(item.menuItem.price).toFixed(2)}
                      </p>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-2">
                          <motion.button
                            onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                            className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Minus className="h-4 w-4 text-gray-600" />
                          </motion.button>
                          <span className="font-semibold text-gray-900 w-8 text-center">
                            {item.quantity}
                          </span>
                          <motion.button
                            onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                            className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Plus className="h-4 w-4 text-gray-600" />
                          </motion.button>
                        </div>
                        <motion.button
                          onClick={() => removeItem(item.menuItem.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <Trash2 className="h-5 w-5" />
                        </motion.button>
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-end sm:items-end justify-between sm:justify-end">
                      <p className="text-xl font-bold text-gray-900">
                        ₹{(Number(item.menuItem.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="sticky top-20"
          >
            <Card className="shadow-xl">
              <CardHeader>
                <h2 className="text-2xl font-bold text-gray-900">Order Summary</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-semibold">₹{total.toFixed(2)}</span>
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
                      <span>₹{grandTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full mt-6"
                  onClick={(e) => {
                    e.preventDefault();
                    router.push('/checkout');
                  }}
                >
                  Proceed to Checkout
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => router.push('/restaurants')}
                >
                  Continue Shopping
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
