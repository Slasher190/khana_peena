import { apiClient } from '@/lib/api-client';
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
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      '/auth/register',
      data,
    );
    return response.data;
  },

  login: async (data: LoginDto): Promise<AuthResponse> => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      '/auth/login',
      data,
    );
    return response.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },

  getProfile: async (): Promise<User> => {
    const response = await apiClient.get<ApiResponse<{ user: User }>>(
      '/auth/me',
    );
    return response.data.user;
  },
};

