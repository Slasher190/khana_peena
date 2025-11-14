/**
 * Restaurant Service - Uses centralized ApiService
 */
import { ApiService } from './api.service';
import { Restaurant, MenuItem, CuisineType } from '@/types';

interface RestaurantFilterDto {
  search?: string;
  cuisine?: CuisineType;
  rating?: number;
  city?: string;
}

export const restaurantService = {
  getRestaurants: async (
    filters?: RestaurantFilterDto,
  ): Promise<Restaurant[]> => {
    const params: Record<string, string> = {};
    if (filters?.search) params.search = filters.search;
    if (filters?.cuisine) params.cuisine = filters.cuisine;
    if (filters?.rating) params.rating = filters.rating.toString();
    if (filters?.city) params.city = filters.city;

    return ApiService.getRestaurants<Restaurant[]>(params);
  },

  getRestaurantById: async (
    id: string,
  ): Promise<Restaurant & { menuItems: MenuItem[] }> => {
    return ApiService.getRestaurantById<Restaurant & { menuItems: MenuItem[] }>(
      id,
    );
  },
};

