/**
 * Centralized API Configuration
 * All API endpoints are defined here in a modular way
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

type ApiEndpoints = {
  AUTH: {
    REGISTER: string;
    LOGIN: string;
    LOGOUT: string;
    PROFILE: string;
    GOOGLE: string;
    GOOGLE_CALLBACK: string;
  };
  CUSTOMERS: {
    PROFILE: string;
    UPDATE_PROFILE: string;
    CHANGE_PASSWORD: string;
    COMPLAINTS: string;
    CREATE_COMPLAINT: string;
    RATE_MENU_ITEM: (menuItemId: string) => string;
  };
  RESTAURANTS: {
    LIST: string;
    BY_ID: (id: string) => string;
    CREATE: string;
    UPDATE: (id: string) => string;
    UPDATE_STATUS: (id: string) => string;
    MENU_ITEMS: {
      CREATE: (restaurantId: string) => string;
      UPDATE: (menuItemId: string) => string;
      DELETE: (menuItemId: string) => string;
    };
    ORDERS: {
      LIST: (restaurantId: string) => string;
      UPDATE_STATUS: (orderId: string) => string;
    };
  };
  ORDERS: {
    CREATE: string;
    LIST: string;
    BY_ID: (id: string) => string;
    PAYMENT: (id: string) => string;
    CANCEL: (id: string) => string;
  };
  ADMIN: {
    PENDING_RESTAURANTS: string;
    APPROVE_RESTAURANT: (id: string) => string;
    COMPLAINTS: string;
    UPDATE_COMPLAINT: (id: string) => string;
  };
  ANALYTICS: {
    REVENUE: (restaurantId: string) => string;
    BEST_SELLING: (restaurantId: string) => string;
    BUSIEST_TIMES: (restaurantId: string) => string;
  };
  LOGS: {
    LIST: string;
    ANALYTICS: string;
    RESTAURANT: string;
    RESTAURANT_ANALYTICS: string;
  };
};

export const API_ENDPOINTS: ApiEndpoints = {
  // Authentication endpoints
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/me',
    GOOGLE: '/auth/google',
    GOOGLE_CALLBACK: '/auth/google/callback',
  },

  // Customer endpoints
  CUSTOMERS: {
    PROFILE: '/customers/profile',
    UPDATE_PROFILE: '/customers/profile',
    CHANGE_PASSWORD: '/customers/change-password',
    COMPLAINTS: '/customers/complaints',
    CREATE_COMPLAINT: '/customers/complaints',
    RATE_MENU_ITEM: (menuItemId: string) => `/customers/menu-items/${menuItemId}/rate`,
  },

  // Restaurant endpoints
  RESTAURANTS: {
    LIST: '/restaurants',
    BY_ID: (id: string) => `/restaurants/${id}`,
    CREATE: '/restaurants',
    UPDATE: (id: string) => `/restaurants/${id}`,
    UPDATE_STATUS: (id: string) => `/restaurants/${id}/status`,
    MENU_ITEMS: {
      CREATE: (restaurantId: string) => `/restaurants/${restaurantId}/menu-items`,
      UPDATE: (menuItemId: string) => `/restaurants/menu-items/${menuItemId}`,
      DELETE: (menuItemId: string) => `/restaurants/menu-items/${menuItemId}`,
    },
    ORDERS: {
      LIST: (restaurantId: string) => `/restaurants/${restaurantId}/orders`,
      UPDATE_STATUS: (orderId: string) => `/restaurants/orders/${orderId}/status`,
    },
  },

  // Order endpoints
  ORDERS: {
    CREATE: '/orders',
    LIST: '/orders',
    BY_ID: (id: string) => `/orders/${id}`,
    PAYMENT: (id: string) => `/orders/${id}/pay`,
    CANCEL: (id: string) => `/orders/${id}`,
  },

  // Admin endpoints
  ADMIN: {
    PENDING_RESTAURANTS: '/admin/restaurants/pending',
    APPROVE_RESTAURANT: (id: string) => `/admin/restaurants/${id}/approve`,
    COMPLAINTS: '/admin/complaints',
    UPDATE_COMPLAINT: (id: string) => `/admin/complaints/${id}/status`,
  },

  // Analytics endpoints
  ANALYTICS: {
    REVENUE: (restaurantId: string) => `/analytics/${restaurantId}/revenue`,
    BEST_SELLING: (restaurantId: string) => `/analytics/${restaurantId}/best-selling-dishes`,
    BUSIEST_TIMES: (restaurantId: string) => `/analytics/${restaurantId}/busiest-times`,
  },

  // Logging endpoints
  LOGS: {
    LIST: '/logs',
    ANALYTICS: '/logs/analytics',
    RESTAURANT: '/logs/restaurant',
    RESTAURANT_ANALYTICS: '/logs/restaurant/analytics',
  },
};

export { API_BASE_URL };

