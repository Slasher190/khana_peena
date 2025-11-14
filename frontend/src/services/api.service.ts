/**
 * Centralized API Service
 * All API calls go through this service using the endpoints from api.config.ts
 */

import { apiClient } from '@/lib/api-client';
import { API_ENDPOINTS } from '@/lib/api.config';
import { ApiResponse } from '@/types';

export class ApiService {
  // ==================== Authentication ====================
  static async register<T>(data: unknown): Promise<T> {
    const response = await apiClient.post<ApiResponse<T>>(
      API_ENDPOINTS.AUTH.REGISTER,
      data,
    );
    return response.data;
  }

  static async login<T>(data: unknown): Promise<T> {
    const response = await apiClient.post<ApiResponse<T>>(
      API_ENDPOINTS.AUTH.LOGIN,
      data,
    );
    return response.data;
  }

  static async logout(): Promise<void> {
    return apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  }

  static async getProfile<T>(): Promise<T> {
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.AUTH.PROFILE,
    );
    return response.data;
  }

  // ==================== Customers ====================
  static async getCustomerProfile<T>(): Promise<T> {
    return apiClient.get<T>(API_ENDPOINTS.CUSTOMERS.PROFILE);
  }

  static async updateCustomerProfile<T>(data: unknown): Promise<T> {
    return apiClient.put<T>(API_ENDPOINTS.CUSTOMERS.UPDATE_PROFILE, data);
  }

  static async changePassword<T>(data: unknown): Promise<T> {
    return apiClient.put<T>(API_ENDPOINTS.CUSTOMERS.CHANGE_PASSWORD, data);
  }

  static async getCustomerComplaints<T>(): Promise<T> {
    return apiClient.get<T>(API_ENDPOINTS.CUSTOMERS.COMPLAINTS);
  }

  static async createComplaint<T>(data: unknown): Promise<T> {
    return apiClient.post<T>(API_ENDPOINTS.CUSTOMERS.CREATE_COMPLAINT, data);
  }

  // ==================== Restaurants ====================
  static async getRestaurants<T>(params?: Record<string, string>): Promise<T> {
    const queryString = params
      ? '?' + new URLSearchParams(params).toString()
      : '';
    return apiClient.get<T>(API_ENDPOINTS.RESTAURANTS.LIST + queryString);
  }

  static async getRestaurantById<T>(id: string): Promise<T> {
    return apiClient.get<T>(API_ENDPOINTS.RESTAURANTS.BY_ID(id));
  }

  static async createRestaurant<T>(data: unknown): Promise<T> {
    return apiClient.post<T>(API_ENDPOINTS.RESTAURANTS.CREATE, data);
  }

  static async updateRestaurant<T>(id: string, data: unknown): Promise<T> {
    return apiClient.put<T>(API_ENDPOINTS.RESTAURANTS.UPDATE(id), data);
  }

  static async updateRestaurantStatus<T>(
    id: string,
    isOnline: boolean,
  ): Promise<T> {
    return apiClient.put<T>(API_ENDPOINTS.RESTAURANTS.UPDATE_STATUS(id), {
      isOnline,
    });
  }

  // ==================== Menu Items ====================
  static async createMenuItem<T>(
    restaurantId: string,
    data: unknown,
  ): Promise<T> {
    return apiClient.post<T>(
      API_ENDPOINTS.RESTAURANTS.MENU_ITEMS.CREATE(restaurantId),
      data,
    );
  }

  static async updateMenuItem<T>(
    menuItemId: string,
    data: unknown,
  ): Promise<T> {
    return apiClient.put<T>(
      API_ENDPOINTS.RESTAURANTS.MENU_ITEMS.UPDATE(menuItemId),
      data,
    );
  }

  static async deleteMenuItem<T>(menuItemId: string): Promise<T> {
    return apiClient.delete<T>(
      API_ENDPOINTS.RESTAURANTS.MENU_ITEMS.DELETE(menuItemId),
    );
  }

  // ==================== Restaurant Orders ====================
  static async getRestaurantOrders<T>(
    restaurantId: string,
    status?: string,
  ): Promise<T> {
    const queryString = status ? `?status=${status}` : '';
    return apiClient.get<T>(
      API_ENDPOINTS.RESTAURANTS.ORDERS.LIST(restaurantId) + queryString,
    );
  }

  static async updateOrderStatus<T>(
    orderId: string,
    status: string,
  ): Promise<T> {
    return apiClient.put<T>(
      API_ENDPOINTS.RESTAURANTS.ORDERS.UPDATE_STATUS(orderId),
      { status },
    );
  }

  // ==================== Orders ====================
  static async createOrder<T>(data: unknown): Promise<T> {
    return apiClient.post<T>(API_ENDPOINTS.ORDERS.CREATE, data);
  }

  static async getOrders<T>(): Promise<T> {
    return apiClient.get<T>(API_ENDPOINTS.ORDERS.LIST);
  }

  static async getOrderById<T>(id: string): Promise<T> {
    return apiClient.get<T>(API_ENDPOINTS.ORDERS.BY_ID(id));
  }

  static async processPayment<T>(id: string, data: unknown): Promise<T> {
    return apiClient.post<T>(API_ENDPOINTS.ORDERS.PAYMENT(id), data);
  }

  static async cancelOrder<T>(id: string): Promise<T> {
    return apiClient.delete<T>(API_ENDPOINTS.ORDERS.CANCEL(id));
  }

  // ==================== Admin ====================
  static async getPendingRestaurants<T>(): Promise<T> {
    return apiClient.get<T>(API_ENDPOINTS.ADMIN.PENDING_RESTAURANTS);
  }

  static async approveRestaurant<T>(id: string, data: unknown): Promise<T> {
    return apiClient.put<T>(
      API_ENDPOINTS.ADMIN.APPROVE_RESTAURANT(id),
      data,
    );
  }

  static async getAdminComplaints<T>(): Promise<T> {
    return apiClient.get<T>(API_ENDPOINTS.ADMIN.COMPLAINTS);
  }

  static async updateComplaintStatus<T>(
    id: string,
    data: unknown,
  ): Promise<T> {
    return apiClient.put<T>(API_ENDPOINTS.ADMIN.UPDATE_COMPLAINT(id), data);
  }

  // ==================== Analytics ====================
  static async getRevenueAnalytics<T>(
    restaurantId: string,
    period: string,
  ): Promise<T> {
    return apiClient.get<T>(
      API_ENDPOINTS.ANALYTICS.REVENUE(restaurantId) + `?period=${period}`,
    );
  }

  static async getBestSellingDishes<T>(
    restaurantId: string,
    limit: number,
  ): Promise<T> {
    return apiClient.get<T>(
      API_ENDPOINTS.ANALYTICS.BEST_SELLING(restaurantId) +
        `?limit=${limit}`,
    );
  }

  static async getBusiestTimes<T>(restaurantId: string): Promise<T> {
    return apiClient.get<T>(API_ENDPOINTS.ANALYTICS.BUSIEST_TIMES(restaurantId));
  }
}

