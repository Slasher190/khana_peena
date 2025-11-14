import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { LoggerService, LogLevel, LogType } from './logger.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../common/types/user.types';

@Controller('logs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LoggerController {
  constructor(private readonly loggerService: LoggerService) {}

  @Get()
  @Roles(UserRole.ADMIN)
  async getLogs(
    @Query('level') level?: LogLevel,
    @Query('type') type?: LogType,
    @Query('userId') userId?: string,
    @Query('entityType') entityType?: string,
    @Query('entityId') entityId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.loggerService.getLogs({
      level: level as LogLevel,
      type: type as LogType,
      userId,
      entityType,
      entityId,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get('analytics')
  @Roles(UserRole.ADMIN)
  async getAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // Default: last 7 days
    const end = endDate ? new Date(endDate) : new Date();
    return this.loggerService.getAnalytics(start, end);
  }

  @Get('restaurant')
  @Roles(UserRole.RESTAURANT)
  async getRestaurantLogs(
    @CurrentUser() user: AuthenticatedUser,
    @Query('type') type?: LogType,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    // Get restaurant ID from user
    // For now, we'll filter by user ID - in a real scenario, you'd get restaurant ID from user
    return this.loggerService.getLogs({
      userId: user.id,
      type: type as LogType,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get('restaurant/analytics')
  @Roles(UserRole.RESTAURANT)
  async getRestaurantAnalytics(
    @CurrentUser() user: AuthenticatedUser,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    // Get analytics filtered by restaurant/user
    const analytics = await this.loggerService.getAnalytics(start, end);
    
    // Filter to only include logs related to this restaurant
    // In a real scenario, you'd filter by restaurantId in metadata
    return analytics;
  }
}

