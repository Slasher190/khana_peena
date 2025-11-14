import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { RestaurantFilterDto, SortBy } from './dto/restaurant-filter.dto';
import { RestaurantStatus, OrderStatus, CuisineType, FoodType, Prisma } from '@prisma/client';
import { AuthenticatedUser } from '../common/types/user.types';
import { UserRole } from '../common/decorators/roles.decorator';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { OrderStatusUpdatedEvent } from '../orders/events/order-status-updated.event';
import { AuditService } from '../common/audit/audit.service';

@Injectable()
export class RestaurantsService {
  private readonly logger = new Logger(RestaurantsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
    private readonly auditService: AuditService,
  ) {}

  async createRestaurant(
    ownerId: string,
    createDto: CreateRestaurantDto,
  ) {
    // Check if user already has a restaurant
    const existingRestaurant = await this.prisma.restaurant.findUnique({
      where: { ownerId },
    });

    if (existingRestaurant) {
      throw new BadRequestException('User already has a restaurant');
    }

    return this.prisma.restaurant.create({
      data: {
        ...createDto,
        ownerId,
        status: RestaurantStatus.PENDING,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async getRestaurants(filterDto: RestaurantFilterDto) {
    const where: {
      status?: RestaurantStatus;
      cuisineType?: CuisineType;
      rating?: { gte?: number };
      city?: string;
      OR?: Array<{ name?: { contains: string; mode?: Prisma.QueryMode }; description?: { contains: string; mode?: Prisma.QueryMode } }>;
      isOnline?: boolean;
      menuItems?: {
        every?: {
          foodType: FoodType;
        };
      };
    } = {
      status: RestaurantStatus.APPROVED,
      isOnline: true,
    };

    if (filterDto.cuisineType) {
      where.cuisineType = filterDto.cuisineType;
    }

    if (filterDto.minRating !== undefined) {
      where.rating = { gte: filterDto.minRating };
    }

    if (filterDto.city) {
      where.city = filterDto.city;
    }

    if (filterDto.search) {
      where.OR = [
        { name: { contains: filterDto.search, mode: Prisma.QueryMode.insensitive } },
        { description: { contains: filterDto.search, mode: Prisma.QueryMode.insensitive } },
      ];
    }

    // Pure Veg filter: all menu items must be VEG
    if (filterDto.pureVeg) {
      where.menuItems = {
        every: {
          foodType: FoodType.VEG,
        },
      };
    }

    // Pure Non-Veg filter: all menu items must be NON_VEG
    if (filterDto.pureNonVeg) {
      where.menuItems = {
        every: {
          foodType: FoodType.NON_VEG,
        },
      };
    }

    // Determine orderBy based on sortBy
    let orderBy: Prisma.RestaurantOrderByWithRelationInput = { rating: 'desc' };
    if (filterDto.sortBy) {
      switch (filterDto.sortBy) {
        case SortBy.RATING_HIGH_TO_LOW:
          orderBy = { rating: 'desc' };
          break;
        case SortBy.RATING_LOW_TO_HIGH:
          orderBy = { rating: 'asc' };
          break;
        case SortBy.NAME_A_TO_Z:
          orderBy = { name: 'asc' };
          break;
        case SortBy.NAME_Z_TO_A:
          orderBy = { name: 'desc' };
          break;
        default:
          orderBy = { rating: 'desc' };
      }
    }

    return this.prisma.restaurant.findMany({
      where,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            menuItems: true,
            orders: true,
          },
        },
      },
      orderBy,
    });
  }

  async getRestaurantById(restaurantId: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        menuItems: {
          where: {
            isAvailable: true,
          },
          orderBy: [
            { category: 'asc' },
            { name: 'asc' },
          ],
        },
      },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return restaurant;
  }

  async getMyRestaurant(ownerId: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { ownerId },
      include: {
        menuItems: {
          orderBy: [
            { category: 'asc' },
            { name: 'asc' },
          ],
        },
        _count: {
          select: {
            orders: true,
            menuItems: true,
          },
        },
      },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return restaurant;
  }

  async updateRestaurant(
    ownerId: string,
    updateDto: UpdateRestaurantDto,
  ) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { ownerId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return this.prisma.restaurant.update({
      where: { ownerId },
      data: updateDto,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async toggleRestaurantStatus(ownerId: string, isOnline: boolean) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { ownerId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    if (restaurant.status !== RestaurantStatus.APPROVED) {
      throw new BadRequestException('Restaurant must be approved to go online');
    }

    return this.prisma.restaurant.update({
      where: { ownerId },
      data: { isOnline },
    });
  }

  async createMenuItem(
    ownerId: string,
    createDto: CreateMenuItemDto,
  ) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { ownerId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return this.prisma.menuItem.create({
      data: {
        ...createDto,
        restaurantId: restaurant.id,
        isAvailable: createDto.isAvailable ?? true,
        foodType: createDto.foodType ?? FoodType.VEG,
      },
    });
  }

  async getMenuItems(restaurantId: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return this.prisma.menuItem.findMany({
      where: { restaurantId },
      orderBy: [
        { category: 'asc' },
        { name: 'asc' },
      ],
    });
  }

  async getMenuItem(menuItemId: string, ownerId: string) {
    const menuItem = await this.prisma.menuItem.findUnique({
      where: { id: menuItemId },
      include: {
        restaurant: true,
      },
    });

    if (!menuItem) {
      throw new NotFoundException('Menu item not found');
    }

    if (menuItem.restaurant.ownerId !== ownerId) {
      throw new ForbiddenException('Not authorized to access this menu item');
    }

    return menuItem;
  }

  async updateMenuItem(
    menuItemId: string,
    ownerId: string,
    updateDto: UpdateMenuItemDto,
  ) {
    const menuItem = await this.getMenuItem(menuItemId, ownerId);

    return this.prisma.menuItem.update({
      where: { id: menuItemId },
      data: updateDto,
    });
  }

  async deleteMenuItem(menuItemId: string, ownerId: string) {
    const menuItem = await this.getMenuItem(menuItemId, ownerId);

    await this.prisma.menuItem.delete({
      where: { id: menuItemId },
    });

    return { message: 'Menu item deleted successfully' };
  }

  async getRestaurantOrders(ownerId: string, status?: OrderStatus) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { ownerId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    const where: { restaurantId: string; status?: OrderStatus } = {
      restaurantId: restaurant.id,
    };

    if (status) {
      where.status = status;
    }

    return this.prisma.order.findMany({
      where,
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
    });
  }

  async updateOrderStatus(
    orderId: string,
    ownerId: string,
    status: OrderStatus,
  ) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { ownerId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.restaurantId !== restaurant.id) {
      throw new ForbiddenException('Not authorized to update this order');
    }

    const previousStatus = order.status;

    const updatedOrder = await this.prisma.order.update({
      where: { id: orderId },
      data: { status },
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
    });

    // Emit domain event
    this.eventEmitter.emit(
      'OrderStatusUpdated',
      new OrderStatusUpdatedEvent(
        orderId,
        status,
        order.restaurantId,
        order.customerId,
        { previousStatus },
      ),
    );

    // Log to audit trail
    await this.auditService.logUpdate(
      'ORDER',
      orderId,
      { status: previousStatus },
      { status },
      ownerId,
      undefined,
      { customerId: order.customerId },
    );

    this.logger.log(
      `Order status updated: ${orderId} from ${previousStatus} to ${status} by restaurant: ${restaurant.id}`,
    );

    return updatedOrder;
  }
}

