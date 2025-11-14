/**
 * Admin Service - Uses centralized ApiService
 */
import { ApiService } from './api.service';
import { Restaurant, RestaurantStatus } from '@/types';

interface ApproveRestaurantDto {
  status: RestaurantStatus;
  rejectionReason?: string;
}

interface UpdateComplaintDto {
  status: string;
  resolutionNotes?: string;
}

export const adminService = {
  getPendingRestaurants: async (): Promise<Restaurant[]> => {
    return ApiService.getPendingRestaurants<Restaurant[]>();
  },

  approveRestaurant: async (
    restaurantId: string,
    data: ApproveRestaurantDto,
  ): Promise<Restaurant> => {
    return ApiService.approveRestaurant<Restaurant>(restaurantId, data);
  },

  getComplaints: async () => {
    return ApiService.getAdminComplaints();
  },

  updateComplaintStatus: async (
    complaintId: string,
    data: UpdateComplaintDto,
  ) => {
    return ApiService.updateComplaintStatus(complaintId, data);
  },
};

