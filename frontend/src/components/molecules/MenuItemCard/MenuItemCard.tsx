'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { MenuItem } from '@/types';
import { Card, CardContent } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { Plus, Minus } from 'lucide-react';
import Image from 'next/image';
import { useCartStore } from '@/store/cart-store';

interface MenuItemCardProps {
  menuItem: MenuItem;
  restaurantId: string;
  delay?: number;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({
  menuItem,
  restaurantId,
  delay = 0,
}) => {
  const { items, addItem, updateQuantity } = useCartStore();
  const cartItem = items.find((item) => item.menuItem.id === menuItem.id);
  const quantity = cartItem?.quantity || 0;

  if (!menuItem.isAvailable) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 0.6, scale: 1 }}
        transition={{ delay, duration: 0.3 }}
      >
        <Card className="opacity-60" withAnimation={false}>
          <CardContent className="p-4">
            <div className="flex gap-4">
              {menuItem.imageUrl && (
                <div className="relative h-24 w-24 flex-shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-orange-100 to-red-100">
                  <Image
                    src={menuItem.imageUrl}
                    alt={menuItem.name}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">{menuItem.name}</h4>
                {menuItem.description && (
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {menuItem.description}
                  </p>
                )}
                <p className="text-lg font-bold text-gray-900 mt-2">
                  ₹{Number(menuItem.price).toFixed(2)}
                </p>
                <span className="inline-block mt-2 px-2 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-medium">
                  Unavailable
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card className="cursor-pointer" withAnimation={false}>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {menuItem.imageUrl && (
              <div className="relative h-32 sm:h-24 w-full sm:w-24 flex-shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-orange-100 to-red-100">
                <Image
                  src={menuItem.imageUrl}
                  alt={menuItem.name}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 text-lg mb-1">
                {menuItem.name}
              </h4>
              {menuItem.description && (
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                  {menuItem.description}
                </p>
              )}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-3 gap-3">
                <p className="text-lg font-bold text-gray-900">
                  ₹{Number(menuItem.price).toFixed(2)}
                </p>
                {quantity > 0 ? (
                  <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-2">
                    <motion.button
                      onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                      className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Minus className="h-4 w-4 text-gray-600" />
                    </motion.button>
                    <span className="font-semibold text-gray-900 w-8 text-center">
                      {quantity}
                    </span>
                    <motion.button
                      onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                      className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Plus className="h-4 w-4 text-gray-600" />
                    </motion.button>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => addItem(menuItem, restaurantId)}
                    className="w-full sm:w-auto"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
