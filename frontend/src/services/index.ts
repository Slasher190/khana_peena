/**
 * Centralized Service Exports
 * Import all services from here for consistency
 */

export { ApiService } from './api.service';
export { authService } from './auth.service';
export { restaurantService, SortBy } from './restaurant.service';
export { orderService } from './order.service';
export { customerService } from './customer.service';
export { restaurantDashboardService } from './restaurant-dashboard.service';
export { adminService } from './admin.service';
export { logsService, LogLevel, LogType } from './logs.service';
export type { LogEntry, LogAnalytics, LogFilters, LogsResponse } from './logs.service';

// Re-export API endpoints for direct access if needed
export { API_ENDPOINTS } from '@/lib/api.config';

