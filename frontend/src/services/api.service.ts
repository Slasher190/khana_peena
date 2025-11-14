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
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.CUSTOMERS.PROFILE,
    );
    return response.data;
  }

  static async updateCustomerProfile<T>(data: unknown): Promise<T> {
    const response = await apiClient.put<ApiResponse<T>>(
      API_ENDPOINTS.CUSTOMERS.UPDATE_PROFILE,
      data,
    );
    return response.data;
  }

  static async changePassword<T>(data: unknown): Promise<T> {
    const response = await apiClient.put<ApiResponse<T>>(
      API_ENDPOINTS.CUSTOMERS.CHANGE_PASSWORD,
      data,
    );
    return response.data;
  }

  static async getCustomerComplaints<T>(): Promise<T> {
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.CUSTOMERS.COMPLAINTS,
    );
    return response.data;
  }

  static async createComplaint<T>(data: unknown): Promise<T> {
    const response = await apiClient.post<ApiResponse<T>>(
      API_ENDPOINTS.CUSTOMERS.CREATE_COMPLAINT,
      data,
    );
    return response.data;
  }

  static async rateMenuItem<T>(menuItemId: string, data: unknown): Promise<T> {
    const response = await apiClient.post<ApiResponse<T>>(
      API_ENDPOINTS.CUSTOMERS.RATE_MENU_ITEM(menuItemId),
      data,
    );
    return response.data;
  }

  // ==================== Restaurants ====================
  static async getRestaurants<T>(params?: Record<string, string>): Promise<T> {
    const queryString = params
      ? '?' + new URLSearchParams(params).toString()
      : '';
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.RESTAURANTS.LIST + queryString,
    );
    return response.data;
  }

  static async getRestaurantById<T>(id: string): Promise<T> {
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.RESTAURANTS.BY_ID(id),
    );
    return response.data;
  }

  static async createRestaurant<T>(data: unknown): Promise<T> {
    const response = await apiClient.post<ApiResponse<T>>(
      API_ENDPOINTS.RESTAURANTS.CREATE,
      data,
    );
    return response.data;
  }

  static async updateRestaurant<T>(id: string, data: unknown): Promise<T> {
    const response = await apiClient.put<ApiResponse<T>>(
      API_ENDPOINTS.RESTAURANTS.UPDATE(id),
      data,
    );
    return response.data;
  }

  static async updateRestaurantStatus<T>(
    id: string,
    isOnline: boolean,
  ): Promise<T> {
    const response = await apiClient.put<ApiResponse<T>>(
      API_ENDPOINTS.RESTAURANTS.UPDATE_STATUS(id),
      { isOnline },
    );
    return response.data;
  }

  // ==================== Menu Items ====================
  static async createMenuItem<T>(
    restaurantId: string,
    data: unknown,
  ): Promise<T> {
    const response = await apiClient.post<ApiResponse<T>>(
      API_ENDPOINTS.RESTAURANTS.MENU_ITEMS.CREATE(restaurantId),
      data,
    );
    return response.data;
  }

  static async updateMenuItem<T>(
    menuItemId: string,
    data: unknown,
  ): Promise<T> {
    const response = await apiClient.put<ApiResponse<T>>(
      API_ENDPOINTS.RESTAURANTS.MENU_ITEMS.UPDATE(menuItemId),
      data,
    );
    return response.data;
  }

  static async deleteMenuItem<T>(menuItemId: string): Promise<T> {
    const response = await apiClient.delete<ApiResponse<T>>(
      API_ENDPOINTS.RESTAURANTS.MENU_ITEMS.DELETE(menuItemId),
    );
    return response.data;
  }

  // ==================== Restaurant Orders ====================
  static async getRestaurantOrders<T>(
    restaurantId: string,
    status?: string,
  ): Promise<T> {
    const queryString = status ? `?status=${status}` : '';
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.RESTAURANTS.ORDERS.LIST(restaurantId) + queryString,
    );
    return response.data;
  }

  static async updateOrderStatus<T>(
    orderId: string,
    status: string,
  ): Promise<T> {
    const response = await apiClient.put<ApiResponse<T>>(
      API_ENDPOINTS.RESTAURANTS.ORDERS.UPDATE_STATUS(orderId),
      { status },
    );
    return response.data;
  }

  // ==================== Orders ====================
  static async createOrder<T>(data: unknown): Promise<T> {
    const response = await apiClient.post<ApiResponse<T>>(
      API_ENDPOINTS.ORDERS.CREATE,
      data,
    );
    return response.data;
  }

  static async getOrders<T>(): Promise<T> {
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.ORDERS.LIST,
    );
    return response.data;
  }

  static async getOrderById<T>(id: string): Promise<T> {
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.ORDERS.BY_ID(id),
    );
    return response.data;
  }

  static async processPayment<T>(id: string, data: unknown): Promise<T> {
    const response = await apiClient.post<ApiResponse<T>>(
      API_ENDPOINTS.ORDERS.PAYMENT(id),
      data,
    );
    return response.data;
  }

  static async cancelOrder<T>(id: string): Promise<T> {
    const response = await apiClient.delete<ApiResponse<T>>(
      API_ENDPOINTS.ORDERS.CANCEL(id),
    );
    return response.data;
  }

  // ==================== Admin ====================
  static async getPendingRestaurants<T>(): Promise<T> {
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.ADMIN.PENDING_RESTAURANTS,
    );
    return response.data;
  }

  static async approveRestaurant<T>(id: string, data: unknown): Promise<T> {
    const response = await apiClient.put<ApiResponse<T>>(
      API_ENDPOINTS.ADMIN.APPROVE_RESTAURANT(id),
      data,
    );
    return response.data;
  }

  static async getAdminComplaints<T>(): Promise<T> {
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.ADMIN.COMPLAINTS,
    );
    return response.data;
  }

  static async updateComplaintStatus<T>(
    id: string,
    data: unknown,
  ): Promise<T> {
    const response = await apiClient.put<ApiResponse<T>>(
      API_ENDPOINTS.ADMIN.UPDATE_COMPLAINT(id),
      data,
    );
    return response.data;
  }

  // ==================== Analytics ====================
  static async getRevenueAnalytics<T>(
    restaurantId: string,
    period: string,
  ): Promise<T> {
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.ANALYTICS.REVENUE(restaurantId) + `?period=${period}`,
    );
    return response.data;
  }

  static async getBestSellingDishes<T>(
    restaurantId: string,
    limit: number,
  ): Promise<T> {
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.ANALYTICS.BEST_SELLING(restaurantId) +
        `?limit=${limit}`,
    );
    return response.data;
  }

  static async getBusiestTimes<T>(restaurantId: string): Promise<T> {
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.ANALYTICS.BUSIEST_TIMES(restaurantId),
    );
    return response.data;
  }

  // ==================== Logs ====================
  static async getLogs<T>(params?: Record<string, string>): Promise<T> {
    const queryString = params
      ? '?' + new URLSearchParams(params).toString()
      : '';
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.LOGS.LIST + queryString,
    );
    return response.data;
  }

  static async getLogAnalytics<T>(params?: Record<string, string>): Promise<T> {
    const queryString = params
      ? '?' + new URLSearchParams(params).toString()
      : '';
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.LOGS.ANALYTICS + queryString,
    );
    return response.data;
  }

  static async getRestaurantLogs<T>(params?: Record<string, string>): Promise<T> {
    const queryString = params
      ? '?' + new URLSearchParams(params).toString()
      : '';
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.LOGS.RESTAURANT + queryString,
    );
    return response.data;
  }

  static async getRestaurantLogAnalytics<T>(params?: Record<string, string>): Promise<T> {
    const queryString = params
      ? '?' + new URLSearchParams(params).toString()
      : '';
    const response = await apiClient.get<ApiResponse<T>>(
      API_ENDPOINTS.LOGS.RESTAURANT_ANALYTICS + queryString,
    );
    return response.data;
  }
}

