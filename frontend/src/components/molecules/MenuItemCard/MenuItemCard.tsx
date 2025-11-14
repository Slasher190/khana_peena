'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MenuItem, FoodType } from '@/types';
import { Card, CardContent } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { Plus, Minus, Star, Leaf } from 'lucide-react';
import Image from 'next/image';
import { useCartStore } from '@/store/cart-store';
import { RateMenuItemModal } from '@/components/molecules/RateMenuItemModal/RateMenuItemModal';
import { useAuthStore } from '@/store/auth-store';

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
  const { isAuthenticated } = useAuthStore();
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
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
              <div className="flex items-start justify-between gap-2 mb-1">
                <h4 className="font-semibold text-gray-900 text-lg flex-1">
                  {menuItem.name}
                </h4>
                {/* Veg/Non-Veg Tag */}
                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold shrink-0 ${
                    menuItem.foodType === FoodType.VEG
                      ? 'bg-green-100 text-green-700 border border-green-300'
                      : menuItem.foodType === FoodType.NON_VEG
                      ? 'bg-red-100 text-red-700 border border-red-300'
                      : 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                  }`}
                >
                  {menuItem.foodType === FoodType.VEG ? (
                    <Leaf className="h-3 w-3" />
                  ) : (
                    <span className="w-3 h-3 rounded-full bg-current"></span>
                  )}
                  <span>
                    {menuItem.foodType === FoodType.VEG
                      ? 'VEG'
                      : menuItem.foodType === FoodType.NON_VEG
                      ? 'NON-VEG'
                      : 'EGG'}
                  </span>
                </div>
              </div>
              {menuItem.description && (
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                  {menuItem.description}
                </p>
              )}
              {/* Rating */}
              <div className="flex items-center gap-2 mt-2">
                {menuItem.totalRatings > 0 ? (
                  <>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-semibold text-gray-900">
                        {Number(menuItem.rating).toFixed(1)}
                      </span>
                      <span className="text-xs text-gray-500">
                        ({menuItem.totalRatings})
                      </span>
                    </div>
                    {isAuthenticated && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsRatingModalOpen(true);
                        }}
                        className="text-xs text-orange-600 hover:text-orange-700 font-medium underline"
                      >
                        Rate
                      </button>
                    )}
                  </>
                ) : (
                  isAuthenticated && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsRatingModalOpen(true);
                      }}
                      className="text-xs text-gray-600 hover:text-orange-600 font-medium flex items-center gap-1"
                    >
                      <Star className="h-3 w-3" />
                      Be the first to rate
                    </button>
                  )
                )}
              </div>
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
      <RateMenuItemModal
        isOpen={isRatingModalOpen}
        onClose={() => setIsRatingModalOpen(false)}
        menuItem={menuItem}
        onRated={() => {
          // Trigger a refresh of the menu item data
          // The parent component should handle this if needed
        }}
      />
    </motion.div>
  );
};
