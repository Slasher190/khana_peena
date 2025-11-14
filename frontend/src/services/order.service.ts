import { apiClient } from '@/lib/api-client';
import { ApiResponse, Order } from '@/types';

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
    const response = await apiClient.post<Order>('/orders', data);
    return response;
  },

  processPayment: async (
    orderId: string,
    data: ProcessPaymentDto,
  ): Promise<Order> => {
    const response = await apiClient.post<Order>(
      `/orders/${orderId}/pay`,
      data,
    );
    return response;
  },

  getMyOrders: async (): Promise<Order[]> => {
    const response = await apiClient.get<Order[]>('/orders');
    return response;
  },

  getOrderById: async (id: string): Promise<Order> => {
    const response = await apiClient.get<Order>(`/orders/${id}`);
    return response;
  },

  cancelOrder: async (id: string): Promise<Order> => {
    const response = await apiClient.delete<Order>(`/orders/${id}`);
    return response;
  },
};

