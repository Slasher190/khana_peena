import React from 'react';
import { Restaurant } from '@/types';
import { Card, CardContent, CardFooter } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { Star, MapPin } from 'lucide-react';
import Image from 'next/image';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onClick?: () => void;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({
  restaurant,
  onClick,
}) => {
  return (
    <Card className="h-full" onClick={onClick}>
      <div className="relative h-48 w-full overflow-hidden">
        {restaurant.imageUrl ? (
          <Image
            src={restaurant.imageUrl}
            alt={restaurant.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="h-full w-full bg-gray-200 flex items-center justify-center">
            <span className="text-gray-400 text-2xl">🍽️</span>
          </div>
        )}
        {!restaurant.isOnline && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold">
            Closed
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          {restaurant.name}
        </h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {restaurant.description}
        </p>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-sm text-gray-500 mb-3">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold text-gray-900">
                  {Number(restaurant.rating).toFixed(1)}
                </span>
                <span className="text-gray-500">
                  ({restaurant.totalRatings})
                </span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span>{restaurant.city}</span>
              </div>
            </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs font-medium">
            {restaurant.cuisineType}
          </span>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button
          variant="primary"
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
  );
};

