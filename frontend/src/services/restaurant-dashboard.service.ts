/**
 * Restaurant Dashboard Service - Uses centralized ApiService
 */
import { ApiService } from './api.service';
import { Restaurant, MenuItem, Order, OrderStatus } from '@/types';

interface CreateRestaurantDto {
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  contactNumber: string;
  cuisineType: string;
  latitude?: number;
  longitude?: number;
}

interface UpdateRestaurantDto {
  name?: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  contactNumber?: string;
  cuisineType?: string;
  latitude?: number;
  longitude?: number;
}

interface CreateMenuItemDto {
  name: string;
  description?: string;
  price: number;
  category: string;
  imageUrl?: string;
  isAvailable: boolean;
}

interface UpdateMenuItemDto {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  imageUrl?: string;
  isAvailable?: boolean;
}

export const restaurantDashboardService = {
  createRestaurant: async (data: CreateRestaurantDto): Promise<Restaurant> => {
    return ApiService.createRestaurant<Restaurant>(data);
  },

  updateRestaurant: async (
    id: string,
    data: UpdateRestaurantDto,
  ): Promise<Restaurant> => {
    return ApiService.updateRestaurant<Restaurant>(id, data);
  },

  updateRestaurantStatus: async (
    id: string,
    isOnline: boolean,
  ): Promise<Restaurant> => {
    return ApiService.updateRestaurantStatus<Restaurant>(id, isOnline);
  },

  createMenuItem: async (
    restaurantId: string,
    data: CreateMenuItemDto,
  ): Promise<MenuItem> => {
    return ApiService.createMenuItem<MenuItem>(restaurantId, data);
  },

  updateMenuItem: async (
    menuItemId: string,
    data: UpdateMenuItemDto,
  ): Promise<MenuItem> => {
    return ApiService.updateMenuItem<MenuItem>(menuItemId, data);
  },

  deleteMenuItem: async (menuItemId: string): Promise<{ message: string }> => {
    return ApiService.deleteMenuItem<{ message: string }>(menuItemId);
  },

  getRestaurantOrders: async (
    restaurantId: string,
    status?: OrderStatus,
  ): Promise<Order[]> => {
    return ApiService.getRestaurantOrders<Order[]>(
      restaurantId,
      status || undefined,
    );
  },

  updateOrderStatus: async (
    orderId: string,
    status: OrderStatus,
  ): Promise<Order> => {
    return ApiService.updateOrderStatus<Order>(orderId, status);
  },
};

