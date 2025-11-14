/**
 * Order Service - Uses centralized ApiService
 */
import { ApiService } from './api.service';
import { Order } from '@/types';

interface CreateOrderDto {
  restaurantId: string;
  items: Array<{
    menuItemId: string;
    quantity: number;
  }>;
  deliveryAddress: string;
  notes?: string;
}

interface ProcessPaymentDto {
  transactionId: string;
  paymentMethod: string;
}

export const orderService = {
  createOrder: async (data: CreateOrderDto): Promise<Order> => {
    return ApiService.createOrder<Order>(data);
  },

  processPayment: async (
    orderId: string,
    data: ProcessPaymentDto,
  ): Promise<Order> => {
    return ApiService.processPayment<Order>(orderId, data);
  },

  getMyOrders: async (): Promise<Order[]> => {
    return ApiService.getOrders<Order[]>();
  },

  getOrderById: async (id: string): Promise<Order> => {
    return ApiService.getOrderById<Order>(id);
  },

  cancelOrder: async (id: string): Promise<Order> => {
    return ApiService.cancelOrder<Order>(id);
  },
};

