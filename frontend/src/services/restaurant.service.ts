import { apiClient } from '@/lib/api-client';
import { ApiResponse, Restaurant, MenuItem, CuisineType } from '@/types';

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
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.cuisine) params.append('cuisine', filters.cuisine);
    if (filters?.rating) params.append('rating', filters.rating.toString());
    if (filters?.city) params.append('city', filters.city);

    const response = await apiClient.get<Restaurant[]>(
      `/restaurants?${params.toString()}`,
    );
    return response;
  },

  getRestaurantById: async (id: string): Promise<Restaurant & { menuItems: MenuItem[] }> => {
    const response = await apiClient.get<Restaurant & { menuItems: MenuItem[] }>(
      `/restaurants/${id}`,
    );
    return response;
  },
};

