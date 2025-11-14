/**
 * Restaurant Service - Uses centralized ApiService
 */
import { ApiService } from './api.service';
import { Restaurant, MenuItem, CuisineType } from '@/types';

export enum SortBy {
  RATING_HIGH_TO_LOW = 'RATING_HIGH_TO_LOW',
  RATING_LOW_TO_HIGH = 'RATING_LOW_TO_HIGH',
  NAME_A_TO_Z = 'NAME_A_TO_Z',
  NAME_Z_TO_A = 'NAME_Z_TO_A',
}

export interface RestaurantFilterDto {
  search?: string;
  cuisineType?: CuisineType;
  minRating?: number;
  city?: string;
  sortBy?: SortBy;
  pureVeg?: boolean;
  pureNonVeg?: boolean;
}

export const restaurantService = {
  getRestaurants: async (
    filters?: RestaurantFilterDto,
  ): Promise<Restaurant[]> => {
    const params: Record<string, string> = {};
    if (filters?.search) params.search = filters.search;
    if (filters?.cuisineType) params.cuisineType = filters.cuisineType;
    if (filters?.minRating !== undefined) params.minRating = filters.minRating.toString();
    if (filters?.city) params.city = filters.city;
    if (filters?.sortBy) params.sortBy = filters.sortBy;
    if (filters?.pureVeg) params.pureVeg = 'true';
    if (filters?.pureNonVeg) params.pureNonVeg = 'true';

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

