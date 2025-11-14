'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Restaurant } from '@/types';
import { Card, CardContent, CardFooter } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { Star, MapPin, Clock } from 'lucide-react';
import Image from 'next/image';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onClick?: () => void;
  delay?: number;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({
  restaurant,
  onClick,
  delay = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="h-full"
    >
      <Card
        className="h-full overflow-hidden"
        onClick={onClick}
        withAnimation={false}
      >
        <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-orange-100 to-red-100">
          {restaurant.imageUrl ? (
            <Image
              src={restaurant.imageUrl}
              alt={restaurant.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center">
              <span className="text-4xl">🍽️</span>
            </div>
          )}
          {!restaurant.isOnline && (
            <div className="absolute top-4 right-4">
              <span className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-semibold shadow-lg">
                Closed
              </span>
            </div>
          )}
          {restaurant.isOnline && (
            <div className="absolute top-4 right-4">
              <span className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-semibold shadow-lg">
                Open
              </span>
            </div>
          )}
        </div>
        <CardContent className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            {restaurant.name}
          </h3>
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {restaurant.description}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-sm mb-4">
            <div className="flex items-center gap-1.5">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              <span className="font-semibold text-gray-900">
                {Number(restaurant.rating).toFixed(1)}
              </span>
              <span className="text-gray-500">
                ({restaurant.totalRatings})
              </span>
            </div>
            <span className="text-gray-400">•</span>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-gray-500" />
              <span className="text-gray-600">{restaurant.city}</span>
            </div>
            <span className="text-gray-400">•</span>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="text-gray-600">30-45 min</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-gradient-to-br from-orange-100 to-red-100 text-orange-700 rounded-lg text-xs font-semibold">
              {restaurant.cuisineType}
            </span>
          </div>
        </CardContent>
        <CardFooter className="p-6 pt-0">
          <Button
            variant="primary"
            size="md"
            className="w-full"
            onClick={(e) => {
              e.stopPropagation();
              onClick?.();
            }}
          >
            View Menu
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};
