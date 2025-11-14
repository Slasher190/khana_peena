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
    // ApiService.login extracts data from ApiResponse, so response is { user: User }
    const response = await ApiService.login<{ user: User }>(data);
    console.log('Login response:', response);
    // Ensure we have the user object
    if (response && typeof response === 'object' && 'user' in response) {
      return { user: response.user };
    }
    // If response is the user directly (shouldn't happen but handle it)
    if (response && 'id' in response && 'email' in response) {
      return { user: response as User };
    }
    throw new Error('Invalid response format from login API');
  },

  logout: async (): Promise<void> => {
    await ApiService.logout();
  },

  getProfile: async (): Promise<User> => {
    // ApiService.getProfile already extracts data from ApiResponse
    const response = await ApiService.getProfile<{ user: User }>();
    return response.user;
  },
};

