/**
 * Auth Service - Uses centralized ApiService
 */
import { ApiService } from './api.service';
import { ApiResponse, User } from '@/types';

interface RegisterDto {
  email: string;
  password: string;
  name: string;
  role?: 'CUSTOMER' | 'RESTAURANT';
}

interface LoginDto {
  email: string;
  password: string;
}

interface AuthResponse {
  user: User;
}

export const authService = {
  register: async (data: RegisterDto): Promise<AuthResponse> => {
    // ApiService.register already extracts data from ApiResponse
    const response = await ApiService.register<{ user: User }>(data);
    return response as AuthResponse;
  },

  login: async (data: LoginDto): Promise<AuthResponse> => {
    // ApiService.login returns { user: User } directly (data extracted from ApiResponse)
    const response = await ApiService.login<{ user: User }>(data);
    // Response is already { user: User }, so return it directly
    return { user: response.user };
  },

  logout: async (): Promise<void> => {
    await ApiService.logout();
  },

  getProfile: async (): Promise<User> => {
    const response = await ApiService.getProfile<{ user: User }>();
    return (response as ApiResponse<{ user: User }>).data.user;
  },
};

