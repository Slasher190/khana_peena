export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  RESTAURANT = 'RESTAURANT',
  ADMIN = 'ADMIN',
}

export enum CuisineType {
  INDIAN = 'INDIAN',
  SOUTH_INDIAN = 'SOUTH_INDIAN',
  NORTH_INDIAN = 'NORTH_INDIAN',
  CHINESE = 'CHINESE',
  ITALIAN = 'ITALIAN',
  MEXICAN = 'MEXICAN',
  JAPANESE = 'JAPANESE',
  KOREAN = 'KOREAN',
  THAI = 'THAI',
  AMERICAN = 'AMERICAN',
  CONTINENTAL = 'CONTINENTAL',
  FAST_FOOD = 'FAST_FOOD',
  DESSERTS = 'DESSERTS',
  BAKERY = 'BAKERY',
  BEVERAGES = 'BEVERAGES',
}

export enum FoodType {
  VEG = 'VEG',
  NON_VEG = 'NON_VEG',
  EGG = 'EGG',
}

export enum OrderStatus {
  PLACED = 'PLACED',
  ACCEPTED = 'ACCEPTED',
  PREPARING = 'PREPARING',
  READY = 'READY',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum RestaurantStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string | null;
  createdAt?: Date;
}

export interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  latitude?: number | null;
  longitude?: number | null;
  contactNumber: string;
  cuisineType: CuisineType;
  status: RestaurantStatus;
  isOnline: boolean;
  rating: number;
  totalRatings: number;
  imageUrl?: string | null;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  category: string;
  imageUrl?: string | null;
  isAvailable: boolean;
  foodType: FoodType;
  rating: number;
  totalRatings: number;
  restaurantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  price: number;
  menuItem?: MenuItem;
}

export interface Order {
  id: string;
  customerId: string;
  restaurantId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  deliveryAddress?: string | null;
  paymentTransactionId?: string | null;
  paymentMethod?: string | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
  customer?: User;
  restaurant?: Restaurant;
  items?: OrderItem[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

