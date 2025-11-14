/**
 * Customer Service - Uses centralized ApiService
 */
import { ApiService } from './api.service';
import { User } from '@/types';

interface UpdateProfileDto {
  name?: string;
  email?: string;
}

interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

interface CreateComplaintDto {
  orderId?: string;
  restaurantId?: string;
  subject: string;
  description: string;
}

interface RateMenuItemDto {
  rating: number;
  comment?: string;
}

export const customerService = {
  getProfile: async (): Promise<User> => {
    return ApiService.getCustomerProfile<User>();
  },

  updateProfile: async (data: UpdateProfileDto): Promise<User> => {
    return ApiService.updateCustomerProfile<User>(data);
  },

  changePassword: async (data: ChangePasswordDto): Promise<{ message: string }> => {
    return ApiService.changePassword<{ message: string }>(data);
  },

  getComplaints: async () => {
    return ApiService.getCustomerComplaints();
  },

  createComplaint: async (data: CreateComplaintDto) => {
    return ApiService.createComplaint(data);
  },

  rateMenuItem: async (menuItemId: string, data: RateMenuItemDto) => {
    return ApiService.rateMenuItem(menuItemId, data);
  },
};

