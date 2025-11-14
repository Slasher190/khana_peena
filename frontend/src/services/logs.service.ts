/**
 * Logs Service - Uses centralized ApiService
 */
import { ApiService } from './api.service';

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  FATAL = 'FATAL',
}

export enum LogType {
  CRUD = 'CRUD',
  ERROR = 'ERROR',
  ANALYTICS = 'ANALYTICS',
  AUTH = 'AUTH',
  API = 'API',
  WEBSOCKET = 'WEBSOCKET',
  NOTIFICATION = 'NOTIFICATION',
  SYSTEM = 'SYSTEM',
}

export interface LogEntry {
  level: LogLevel;
  type: LogType;
  message: string;
  userId?: string;
  userRole?: string;
  entityType?: string;
  entityId?: string;
  action?: string;
  metadata?: Record<string, unknown>;
  requestId?: string;
  ipAddress?: string;
  userAgent?: string;
  duration?: number;
  statusCode?: number;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
  timestamp: Date;
  createdAt: Date;
}

export interface LogFilters {
  level?: LogLevel;
  type?: LogType;
  userId?: string;
  entityType?: string;
  entityId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface LogsResponse {
  logs: LogEntry[];
  total: number;
  page: number;
  limit: number;
}

export interface LogAnalytics {
  totalLogs: number;
  logsByLevel: Record<string, number>;
  logsByType: Record<string, number>;
  errorsByType: Record<string, number>;
  apiRequests: {
    total: number;
    byStatus: Record<string, number>;
    avgDuration: number;
  };
  crudOperations: {
    total: number;
    byAction: Record<string, number>;
    byEntity: Record<string, number>;
  };
}

export const logsService = {
  getLogs: async (filters?: LogFilters): Promise<LogsResponse> => {
    const params: Record<string, string> = {};
    if (filters?.level) params.level = filters.level;
    if (filters?.type) params.type = filters.type;
    if (filters?.userId) params.userId = filters.userId;
    if (filters?.entityType) params.entityType = filters.entityType;
    if (filters?.entityId) params.entityId = filters.entityId;
    if (filters?.startDate) params.startDate = filters.startDate;
    if (filters?.endDate) params.endDate = filters.endDate;
    if (filters?.page) params.page = filters.page.toString();
    if (filters?.limit) params.limit = filters.limit.toString();

    return ApiService.getLogs<LogsResponse>(params);
  },

  getLogAnalytics: async (
    startDate?: string,
    endDate?: string,
  ): Promise<LogAnalytics> => {
    const params: Record<string, string> = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    return ApiService.getLogAnalytics<LogAnalytics>(params);
  },

  getRestaurantLogs: async (filters?: LogFilters): Promise<LogsResponse> => {
    const params: Record<string, string> = {};
    if (filters?.type) params.type = filters.type;
    if (filters?.startDate) params.startDate = filters.startDate;
    if (filters?.endDate) params.endDate = filters.endDate;
    if (filters?.page) params.page = filters.page.toString();
    if (filters?.limit) params.limit = filters.limit.toString();

    return ApiService.getRestaurantLogs<LogsResponse>(params);
  },

  getRestaurantLogAnalytics: async (
    startDate?: string,
    endDate?: string,
  ): Promise<LogAnalytics> => {
    const params: Record<string, string> = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    return ApiService.getRestaurantLogAnalytics<LogAnalytics>(params);
  },
};

