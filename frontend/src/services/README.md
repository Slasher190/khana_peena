# API Services Documentation

## Overview

All API endpoints are centralized in a modular structure for easy maintenance and consistency.

## Structure

```
src/
├── lib/
│   └── api.config.ts          # All API endpoints defined here
├── services/
│   ├── api.service.ts         # Centralized ApiService class
│   ├── auth.service.ts        # Auth-specific service
│   ├── restaurant.service.ts  # Restaurant-specific service
│   ├── order.service.ts       # Order-specific service
│   ├── customer.service.ts    # Customer-specific service
│   └── index.ts               # Centralized exports
```

## Usage

### Import Services

```typescript
// Import from centralized index
import { authService, restaurantService, orderService } from '@/services';

// Or import specific service
import { ApiService } from '@/services/api.service';
```

### Using Domain Services (Recommended)

```typescript
// Auth
import { authService } from '@/services';
const user = await authService.login({ email, password });

// Restaurants
import { restaurantService } from '@/services';
const restaurants = await restaurantService.getRestaurants({ search: 'pizza' });

// Orders
import { orderService } from '@/services';
const orders = await orderService.getMyOrders();

// Customers
import { customerService } from '@/services';
const profile = await customerService.getProfile();
```

### Using ApiService Directly

```typescript
import { ApiService } from '@/services';

// Generic API calls
const data = await ApiService.getRestaurants<Restaurant[]>();
const order = await ApiService.createOrder<Order>(orderData);
```

### Accessing API Endpoints

```typescript
import { API_ENDPOINTS } from '@/services';

// Use endpoints for reference or custom implementations
const endpoint = API_ENDPOINTS.RESTAURANTS.BY_ID('123');
```

## Adding New Endpoints

1. Add endpoint to `src/lib/api.config.ts`:
```typescript
export const API_ENDPOINTS = {
  NEW_FEATURE: {
    LIST: '/new-feature',
    BY_ID: (id: string) => `/new-feature/${id}`,
  },
};
```

2. Add method to `src/services/api.service.ts`:
```typescript
static async getNewFeature<T>(id: string): Promise<T> {
  return apiClient.get<T>(API_ENDPOINTS.NEW_FEATURE.BY_ID(id));
}
```

3. Create domain service if needed in `src/services/new-feature.service.ts`

4. Export from `src/services/index.ts`

## Benefits

- ✅ Single source of truth for all endpoints
- ✅ Type-safe API calls
- ✅ Easy to maintain and update
- ✅ Consistent error handling
- ✅ Centralized authentication logic
- ✅ Easy to mock for testing

