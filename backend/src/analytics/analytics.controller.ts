import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../common/types/user.types';
import { UserRole } from '../common/decorators/roles.decorator';

@Controller('analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.RESTAURANT)
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('dashboard')
  async getAnalytics(
    @CurrentUser() user: AuthenticatedUser,
    @Query('period') period?: 'daily' | 'weekly' | 'monthly',
  ) {
    return this.analyticsService.getRestaurantAnalytics(
      user.id,
      period || 'weekly',
    );
  }

  @Get('sales-history')
  async getSalesHistory(
    @CurrentUser() user: AuthenticatedUser,
    @Query('limit') limit?: string,
  ) {
    return this.analyticsService.getSalesHistory(
      user.id,
      limit ? parseInt(limit, 10) : 50,
    );
  }

  @Get('payment-settlement')
  async getPaymentSettlement(@CurrentUser() user: AuthenticatedUser) {
    return this.analyticsService.getPaymentSettlement(user.id);
  }

  @Get('summary')
  async getRestaurantSummary(@CurrentUser() user: AuthenticatedUser) {
    return this.analyticsService.getRestaurantSummary(user.id);
  }
}

