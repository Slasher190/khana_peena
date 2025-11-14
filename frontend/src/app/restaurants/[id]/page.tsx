'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { restaurantService } from '@/services';
import { Restaurant, MenuItem } from '@/types';
import { MenuItemCard } from '@/components/molecules/MenuItemCard';
import { Button } from '@/components/atoms/Button';
import { Card, CardContent } from '@/components/atoms/Card';
import { Star, MapPin, ShoppingCart } from 'lucide-react';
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
      <div className="container mx-auto px-4 py-8 bg-white min-h-screen">
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="container mx-auto px-4 py-8 bg-white min-h-screen">
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">Restaurant not found</p>
          <Button
            variant="primary"
            className="mt-4"
            onClick={() => router.push('/')}
          >
            Go Back Home
          </Button>
        </div>
      </div>
    );
  }

  const menuByCategory = restaurant.menuItems.reduce(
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
    <div className="container mx-auto px-4 py-8 bg-white min-h-screen">
      <div className="mb-8">
        <div className="relative h-64 w-full rounded-lg overflow-hidden mb-6">
          {restaurant.imageUrl ? (
            <Image
              src={restaurant.imageUrl}
              alt={restaurant.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-400 text-6xl">🍽️</span>
            </div>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {restaurant.name}
            </h1>
            <p className="text-gray-600 mb-4">{restaurant.description}</p>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold text-gray-900">
                  {Number(restaurant.rating).toFixed(1)}
                </span>
                <span className="text-gray-500">
                  ({restaurant.totalRatings} ratings)
                </span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="h-5 w-5" />
                <span>
                  {restaurant.address}, {restaurant.city}
                </span>
              </div>
              <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                {restaurant.cuisineType}
              </span>
            </div>
          </div>
          {!restaurant.isOnline && (
            <div className="px-4 py-2 bg-red-100 text-red-700 rounded-lg font-semibold">
              Currently Closed
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Menu</h2>
          {Object.keys(menuByCategory).length === 0 ? (
            <p className="text-gray-500">No menu items available</p>
          ) : (
            <div className="space-y-8">
              {Object.entries(menuByCategory).map(([category, items]) => (
                <div key={category}>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {category}
                  </h3>
                  <div className="space-y-4">
                    {items.map((item) => (
                      <MenuItemCard
                        key={item.id}
                        menuItem={item}
                        restaurantId={restaurantId}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-20">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Cart</h3>
                  {hasItems && (
                    <span className="text-sm text-gray-500">
                      {cartItemCount} {cartItemCount === 1 ? 'item' : 'items'}
                    </span>
                  )}
                </div>
                {hasItems ? (
                  <>
                    <div className="mb-4">
                      <div className="flex justify-between text-lg font-bold text-gray-900">
                        <span>Total</span>
                        <span>₹{cartTotal.toFixed(2)}</span>
                      </div>
                    </div>
                    <Button
                      variant="primary"
                      className="w-full"
                      onClick={() => router.push('/checkout')}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Proceed to Checkout
                    </Button>
                  </>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    Your cart is empty
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

