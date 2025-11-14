import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentStatus, OrderStatus } from '@prisma/client';

export interface RevenueStats {
  total: number;
  period: string;
  count: number;
}

export interface DishStats {
  menuItemId: string;
  name: string;
  quantity: number;
  revenue: number;
  orderCount: number;
}

export interface TimeStats {
  hour: number;
  orderCount: number;
  revenue: number;
}

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getRestaurantAnalytics(ownerId: string, period: 'daily' | 'weekly' | 'monthly' = 'weekly') {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { ownerId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    const now = new Date();
    const startDate = this.getStartDate(now, period);

    const [revenueStats, dishStats, timeStats, orderStats] = await Promise.all([
      this.getRevenueStats(restaurant.id, startDate, now, period),
      this.getDishStats(restaurant.id, startDate, now),
      this.getTimeStats(restaurant.id, startDate, now),
      this.getOrderStats(restaurant.id, startDate, now),
    ]);

    return {
      period,
      startDate,
      endDate: now,
      revenue: revenueStats,
      bestSellingDishes: dishStats,
      busiestTimes: timeStats,
      orders: orderStats,
    };
  }

  private getStartDate(now: Date, period: 'daily' | 'weekly' | 'monthly'): Date {
    const start = new Date(now);
    switch (period) {
      case 'daily':
        start.setHours(0, 0, 0, 0);
        break;
      case 'weekly':
        start.setDate(start.getDate() - 7);
        break;
      case 'monthly':
        start.setMonth(start.getMonth() - 1);
        break;
    }
    return start;
  }

  private async getRevenueStats(
    restaurantId: string,
    startDate: Date,
    endDate: Date,
    period: string,
  ): Promise<RevenueStats[]> {
    const orders = await this.prisma.order.findMany({
      where: {
        restaurantId,
        paymentStatus: PaymentStatus.COMPLETED,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
    });

    const statsMap = new Map<string, { total: number; count: number }>();

    orders.forEach((order) => {
      const key = this.getPeriodKey(order.createdAt, period);
      const existing = statsMap.get(key) || { total: 0, count: 0 };
      statsMap.set(key, {
        total: existing.total + Number(order.totalAmount),
        count: existing.count + 1,
      });
    });

    return Array.from(statsMap.entries()).map(([period, data]) => ({
      period,
      total: data.total,
      count: data.count,
    }));
  }

  private getPeriodKey(date: Date, period: string): string {
    if (period === 'daily') {
      return date.toISOString().split('T')[0];
    } else if (period === 'weekly') {
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      return weekStart.toISOString().split('T')[0];
    } else {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }
  }

  private async getDishStats(
    restaurantId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<DishStats[]> {
    const orderItems = await this.prisma.orderItem.findMany({
      where: {
        order: {
          restaurantId,
          paymentStatus: PaymentStatus.COMPLETED,
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      },
      include: {
        menuItem: {
          select: {
            id: true,
            name: true,
          },
        },
        order: {
          select: {
            id: true,
          },
        },
      },
    });

    const dishMap = new Map<string, { name: string; quantity: number; revenue: number; orderIds: Set<string> }>();

    orderItems.forEach((item) => {
      const key = item.menuItemId;
      const existing = dishMap.get(key) || {
        name: item.menuItem.name,
        quantity: 0,
        revenue: 0,
        orderIds: new Set<string>(),
      };

      existing.quantity += item.quantity;
      existing.revenue += Number(item.price) * item.quantity;
      existing.orderIds.add(item.order.id);

      dishMap.set(key, existing);
    });

    return Array.from(dishMap.entries())
      .map(([menuItemId, data]) => ({
        menuItemId,
        name: data.name,
        quantity: data.quantity,
        revenue: data.revenue,
        orderCount: data.orderIds.size,
      }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10); // Top 10
  }

  private async getTimeStats(
    restaurantId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<TimeStats[]> {
    const orders = await this.prisma.order.findMany({
      where: {
        restaurantId,
        paymentStatus: PaymentStatus.COMPLETED,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
    });

    const hourMap = new Map<number, { orderCount: number; revenue: number }>();

    orders.forEach((order) => {
      const hour = order.createdAt.getHours();
      const existing = hourMap.get(hour) || { orderCount: 0, revenue: 0 };
      hourMap.set(hour, {
        orderCount: existing.orderCount + 1,
        revenue: existing.revenue + Number(order.totalAmount),
      });
    });

    return Array.from(hourMap.entries())
      .map(([hour, data]) => ({
        hour,
        orderCount: data.orderCount,
        revenue: data.revenue,
      }))
      .sort((a, b) => a.hour - b.hour);
  }

  private async getOrderStats(
    restaurantId: string,
    startDate: Date,
    endDate: Date,
  ) {
    const [total, completed, cancelled, byStatus] = await Promise.all([
      this.prisma.order.count({
        where: {
          restaurantId,
          createdAt: { gte: startDate, lte: endDate },
        },
      }),
      this.prisma.order.count({
        where: {
          restaurantId,
          status: OrderStatus.COMPLETED,
          createdAt: { gte: startDate, lte: endDate },
        },
      }),
      this.prisma.order.count({
        where: {
          restaurantId,
          status: OrderStatus.CANCELLED,
          createdAt: { gte: startDate, lte: endDate },
        },
      }),
      this.prisma.order.groupBy({
        by: ['status'],
        where: {
          restaurantId,
          createdAt: { gte: startDate, lte: endDate },
        },
        _count: true,
      }),
    ]);

    return {
      total,
      completed,
      cancelled,
      byStatus: byStatus.map((s) => ({
        status: s.status,
        count: s._count,
      })),
    };
  }

  async getSalesHistory(ownerId: string, limit: number = 50) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { ownerId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return this.prisma.order.findMany({
      where: {
        restaurantId: restaurant.id,
        paymentStatus: PaymentStatus.COMPLETED,
      },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });
  }

  async getPaymentSettlement(ownerId: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { ownerId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    const orders = await this.prisma.order.findMany({
      where: {
        restaurantId: restaurant.id,
        paymentStatus: PaymentStatus.COMPLETED,
      },
      select: {
        id: true,
        totalAmount: true,
        paymentTransactionId: true,
        paymentMethod: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const totalEarnings = orders.reduce(
      (sum, order) => sum + Number(order.totalAmount),
      0,
    );

    return {
      restaurantId: restaurant.id,
      totalOrders: orders.length,
      totalEarnings,
      orders: orders.map((order) => ({
        orderId: order.id,
        amount: Number(order.totalAmount),
        transactionId: order.paymentTransactionId,
        paymentMethod: order.paymentMethod,
        date: order.createdAt,
      })),
    };
  }

  async getRestaurantSummary(ownerId: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { ownerId },
      include: {
        _count: {
          select: {
            orders: true,
            menuItems: true,
            ratings: true,
          },
        },
      },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    const totalRevenue = await this.prisma.order.aggregate({
      where: {
        restaurantId: restaurant.id,
        paymentStatus: PaymentStatus.COMPLETED,
      },
      _sum: {
        totalAmount: true,
      },
    });

    return {
      restaurant: {
        id: restaurant.id,
        name: restaurant.name,
        status: restaurant.status,
        isOnline: restaurant.isOnline,
        rating: Number(restaurant.rating),
        totalRatings: restaurant.totalRatings,
      },
      stats: {
        totalOrders: restaurant._count.orders,
        totalMenuItems: restaurant._count.menuItems,
        totalRatings: restaurant._count.ratings,
        totalRevenue: Number(totalRevenue._sum.totalAmount || 0),
      },
    };
  }
}

