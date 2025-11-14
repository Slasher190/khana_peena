'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useRouter } from 'next/navigation';
import { restaurantService } from '@/services';
import { Restaurant, MenuItem, FoodType } from '@/types';
import { MenuItemCard } from '@/components/molecules/MenuItemCard';
import { VegNonVegFilter } from '@/components/molecules/VegNonVegFilter/VegNonVegFilter';
import { Button } from '@/components/atoms/Button';
import { Card, CardContent } from '@/components/atoms/Card';
import { Star, MapPin, ShoppingCart, Clock, ArrowLeft, UtensilsCrossed } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import Image from 'next/image';

export default function RestaurantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const restaurantId = params.id as string;
  const [restaurant, setRestaurant] = useState<
    (Restaurant & { menuItems: MenuItem[] }) | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [foodTypeFilter, setFoodTypeFilter] = useState<FoodType | 'ALL'>('ALL');
  const { getTotal, getItemCount, restaurantId: cartRestaurantId } =
    useCartStore();

  useEffect(() => {
    loadRestaurant();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId]);

  const loadRestaurant = async () => {
    try {
      setLoading(true);
      const data = await restaurantService.getRestaurantById(restaurantId);
      setRestaurant(data);
    } catch (error) {
      console.error('Error loading restaurant:', error);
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

  if (!restaurant) {
    return (
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="inline-flex items-center justify-center p-4 bg-linear-to-br from-gray-100 to-gray-200 rounded-2xl mb-4">
            <MapPin className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Restaurant not found
          </h3>
          <p className="text-gray-600 mb-6">The restaurant you&apos;re looking for doesn&apos;t exist.</p>
          <Button variant="primary" onClick={() => router.push('/')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back Home
          </Button>
        </motion.div>
      </div>
    );
  }

  // Filter menu items by foodType
  const filteredMenuItems = restaurant.menuItems.filter((item) => {
    if (foodTypeFilter === 'ALL') return true;
    return item.foodType === foodTypeFilter;
  });

  const menuByCategory = filteredMenuItems.reduce(
    (acc, item) => {
      const category = item.category || 'Other';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(item);
      return acc;
    },
    {} as Record<string, MenuItem[]>,
  );

  const cartItemCount = getItemCount();
  const cartTotal = getTotal();
  const hasItems = cartItemCount > 0 && cartRestaurantId === restaurantId;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="mb-6"
      >
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </motion.div>

      {/* Restaurant Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="relative h-64 w-full rounded-2xl overflow-hidden mb-6 shadow-xl">
          {restaurant.imageUrl ? (
            <Image
              src={restaurant.imageUrl}
              alt={restaurant.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
              <span className="text-6xl">🍽️</span>
            </div>
          )}
          {!restaurant.isOnline && (
            <div className="absolute top-4 right-4">
              <span className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-semibold shadow-lg">
                Closed
              </span>
            </div>
          )}
          {restaurant.isOnline && (
            <div className="absolute top-4 right-4">
              <span className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm font-semibold shadow-lg">
                Open
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-3">
              {restaurant.name}
            </h1>
            <p className="text-lg text-gray-600 mb-4">{restaurant.description}</p>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                <span className="font-semibold text-gray-900">
                  {Number(restaurant.rating).toFixed(1)}
                </span>
                <span className="text-gray-500">
                  ({restaurant.totalRatings} ratings)
                </span>
              </div>
              <span className="text-gray-400">•</span>
              <div className="flex items-center gap-1.5">
                <MapPin className="h-5 w-5 text-gray-500" />
                <span className="text-gray-600">
                  {restaurant.address}, {restaurant.city}
                </span>
              </div>
              <span className="text-gray-400">•</span>
              <div className="flex items-center gap-1.5">
                <Clock className="h-5 w-5 text-gray-500" />
                <span className="text-gray-600">30-45 min</span>
              </div>
            </div>
            <div className="mt-4">
              <span className="px-3 py-1.5 bg-gradient-to-br from-orange-100 to-red-100 text-orange-700 rounded-lg text-sm font-semibold">
                {restaurant.cuisineType}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Menu Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-3xl font-bold text-gray-900">Menu</h2>
            <VegNonVegFilter
              selectedFilter={foodTypeFilter}
              onFilterChange={setFoodTypeFilter}
            />
          </div>
          {Object.keys(menuByCategory).length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-gray-500 text-lg">No menu items available</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              {Object.entries(menuByCategory).map(([category, items], categoryIndex) => (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + categoryIndex * 0.1 }}
                >
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    {category}
                  </h3>
                  <div className="space-y-4">
                    {items.map((item, itemIndex) => (
                      <MenuItemCard
                        key={item.id}
                        menuItem={item}
                        restaurantId={restaurantId}
                        delay={itemIndex * 0.05}
                      />
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Cart Summary */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-1"
        >
          <div className="sticky top-20">
            <Card className="shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Cart</h3>
                  {hasItems && (
                    <span className="px-3 py-1 bg-gradient-to-br from-orange-100 to-red-100 text-orange-700 rounded-lg text-sm font-semibold">
                      {cartItemCount} {cartItemCount === 1 ? 'item' : 'items'}
                    </span>
                  )}
                </div>
                {hasItems ? (
                  <>
                    <div className="mb-6 p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
                      <div className="flex justify-between text-2xl font-bold text-gray-900">
                        <span>Total</span>
                        <span>₹{cartTotal.toFixed(2)}</span>
                      </div>
                    </div>
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full"
                      onClick={() => router.push('/checkout')}
                    >
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      Proceed to Checkout
                    </Button>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">Your cart is empty</p>
                    <p className="text-sm text-gray-400 mt-2">
                      Add items to get started
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
