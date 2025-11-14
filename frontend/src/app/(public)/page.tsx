'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { restaurantService, SortBy } from '@/services';
import { Restaurant, CuisineType } from '@/types';
import { RestaurantCard } from '@/components/molecules/RestaurantCard';
import { CuisineCard } from '@/components/molecules/CuisineCard/CuisineCard';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { Card, CardContent } from '@/components/atoms/Card';
import { Search, UtensilsCrossed, SlidersHorizontal, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const popularCuisines: CuisineType[] = [
  CuisineType.INDIAN,
  CuisineType.SOUTH_INDIAN,
  CuisineType.NORTH_INDIAN,
  CuisineType.CHINESE,
  CuisineType.ITALIAN,
  CuisineType.MEXICAN,
  CuisineType.JAPANESE,
  CuisineType.KOREAN,
  CuisineType.THAI,
  CuisineType.FAST_FOOD,
  CuisineType.DESSERTS,
  CuisineType.BAKERY,
];

export default function HomePage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<CuisineType | null>(null);
  const [sortBy, setSortBy] = useState<SortBy | ''>('');
  const [minRating, setMinRating] = useState<number | null>(null);
  const [pureVeg, setPureVeg] = useState(false);
  const [pureNonVeg, setPureNonVeg] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const router = useRouter();

  useEffect(() => {
    loadRestaurants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadRestaurants = async () => {
    try {
      setLoading(true);
      const data = await restaurantService.getRestaurants({
        search: searchQuery || undefined,
        cuisineType: selectedCuisine || undefined,
        sortBy: sortBy || undefined,
        minRating: minRating || undefined,
        pureVeg: pureVeg || undefined,
        pureNonVeg: pureNonVeg || undefined,
      });
      setRestaurants(data);
    } catch (error) {
      console.error('Error loading restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCuisine, sortBy, minRating, pureVeg, pureNonVeg]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadRestaurants();
  };

  const clearFilters = () => {
    setSelectedCuisine(null);
    setSortBy('');
    setMinRating(null);
    setPureVeg(false);
    setPureNonVeg(false);
  };

  const hasActiveFilters = selectedCuisine || sortBy || minRating !== null || pureVeg || pureNonVeg;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-12 text-center"
      >
        <div className="inline-flex items-center justify-center p-4 bg-linear-to-br from-orange-100 to-red-100 rounded-2xl mb-6">
          <UtensilsCrossed className="w-12 h-12 text-orange-600" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
          Discover Amazing Food
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Order from your favorite restaurants and get it delivered to your
          door
        </p>
      </motion.div>

      {/* Search Section */}
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        onSubmit={handleSearch}
        className="mb-12"
      >
        <div className="max-w-2xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Search restaurants, cuisines..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
            <Button type="submit" variant="primary" className="w-full sm:w-auto">
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </div>
      </motion.form>

      {/* Filters Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="mb-8"
      >
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Filters</h2>
          <div className="flex gap-2">
            {hasActiveFilters && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="flex items-center gap-2"
              >
                <X className="h-4 w-4" />
                Clear All
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {showFilters ? 'Hide' : 'Show'} Filters
            </Button>
          </div>
        </div>

        {showFilters && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Sort By */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortBy | '')}
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  >
                    <option value="">Default</option>
                    <option value={SortBy.RATING_HIGH_TO_LOW}>Rating: High to Low</option>
                    <option value={SortBy.RATING_LOW_TO_HIGH}>Rating: Low to High</option>
                    <option value={SortBy.NAME_A_TO_Z}>Name: A to Z</option>
                    <option value={SortBy.NAME_Z_TO_A}>Name: Z to A</option>
                  </select>
                </div>

                {/* Rating Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Minimum Rating
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[3.5, 4.0, 4.5].map((rating) => (
                      <Button
                        key={rating}
                        variant={minRating === rating ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setMinRating(minRating === rating ? null : rating)}
                        className="flex items-center gap-1"
                      >
                        ⭐ {rating}+
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Pure Veg/Non-Veg */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Food Type
                  </label>
                  <div className="flex gap-2">
                    <Button
                      variant={pureVeg ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => {
                        setPureVeg(!pureVeg);
                        if (!pureVeg) setPureNonVeg(false);
                      }}
                      className={cn(
                        'flex items-center gap-1',
                        pureVeg && 'bg-green-600 hover:bg-green-700 text-white'
                      )}
                    >
                      🟢 Pure Veg
                    </Button>
                    <Button
                      variant={pureNonVeg ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => {
                        setPureNonVeg(!pureNonVeg);
                        if (!pureNonVeg) setPureVeg(false);
                      }}
                      className={cn(
                        'flex items-center gap-1',
                        pureNonVeg && 'bg-red-600 hover:bg-red-700 text-white'
                      )}
                    >
                      🔴 Pure Non-Veg
                    </Button>
                  </div>
                </div>

                {/* Active Filters Summary */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Active Filters
                  </label>
                  <div className="text-sm text-gray-600">
                    {!hasActiveFilters ? (
                      <span className="text-gray-400">No filters applied</span>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {selectedCuisine && (
                          <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-lg text-xs">
                            {selectedCuisine}
                          </span>
                        )}
                        {sortBy && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs">
                            {sortBy.replace(/_/g, ' ')}
                          </span>
                        )}
                        {minRating !== null && (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-lg text-xs">
                            {minRating}+ ⭐
                          </span>
                        )}
                        {pureVeg && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs">
                            Pure Veg
                          </span>
                        )}
                        {pureNonVeg && (
                          <span className="px-2 py-1 bg-red-100 text-red-700 rounded-lg text-xs">
                            Pure Non-Veg
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Cuisine Cards Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="mb-12"
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Popular Cuisines
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {popularCuisines.map((cuisine, index) => (
            <CuisineCard
              key={cuisine}
              cuisine={cuisine}
              onClick={() => {
                setSelectedCuisine(selectedCuisine === cuisine ? null : cuisine);
              }}
              delay={index * 0.05}
              isActive={selectedCuisine === cuisine}
            />
          ))}
        </div>
      </motion.div>

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-16 h-16 border-4 border-orange-200 border-t-orange-600 rounded-full"
          />
        </div>
      ) : restaurants.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="inline-flex items-center justify-center p-4 bg-linear-to-br from-gray-100 to-gray-200 rounded-2xl mb-4">
            <Search className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            No restaurants found
          </h3>
          <p className="text-gray-600">Try adjusting your search criteria</p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {restaurants.map((restaurant, index) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              onClick={() => router.push(`/restaurants/${restaurant.id}`)}
              delay={index * 0.1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
