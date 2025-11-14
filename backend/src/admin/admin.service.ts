import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ApproveRestaurantDto } from './dto/approve-restaurant.dto';
import { UpdateComplaintDto } from './dto/update-complaint.dto';
import { RestaurantStatus, ComplaintStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getPendingRestaurants() {
    return this.prisma.restaurant.findMany({
      where: {
        status: RestaurantStatus.PENDING,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            contactNumber: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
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
            createdAt: true,
          },
        },
        menuItems: true,
        _count: {
          select: {
            orders: true,
            ratings: true,
          },
        },
      },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return restaurant;
  }

  async approveRestaurant(
    restaurantId: string,
    approveDto: ApproveRestaurantDto,
  ) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    if (restaurant.status !== RestaurantStatus.PENDING) {
      throw new BadRequestException(
        'Restaurant is not in pending status',
      );
    }

    return this.prisma.restaurant.update({
      where: { id: restaurantId },
      data: {
        status: approveDto.status,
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

  async getAllRestaurants(status?: RestaurantStatus) {
    const where = status ? { status } : {};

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
            orders: true,
            menuItems: true,
            ratings: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getComplaints(status?: ComplaintStatus) {
    const where = status ? { status } : {};

    return this.prisma.complaint.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getComplaintById(complaintId: string) {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id: complaintId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }

    return complaint;
  }

  async updateComplaint(
    complaintId: string,
    updateDto: UpdateComplaintDto,
  ) {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id: complaintId },
    });

    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }

    return this.prisma.complaint.update({
      where: { id: complaintId },
      data: {
        status: updateDto.status,
        adminResponse: updateDto.adminResponse,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async getDashboardStats() {
    const [
      totalRestaurants,
      pendingRestaurants,
      activeRestaurants,
      totalOrders,
      totalComplaints,
      pendingComplaints,
      totalUsers,
      totalRevenue,
    ] = await Promise.all([
      this.prisma.restaurant.count(),
      this.prisma.restaurant.count({
        where: { status: RestaurantStatus.PENDING },
      }),
      this.prisma.restaurant.count({
        where: {
          status: RestaurantStatus.APPROVED,
          isOnline: true,
        },
      }),
      this.prisma.order.count({
        where: {
          paymentStatus: 'COMPLETED',
        },
      }),
      this.prisma.complaint.count(),
      this.prisma.complaint.count({
        where: { status: ComplaintStatus.PENDING },
      }),
      this.prisma.user.count(),
      this.prisma.order.aggregate({
        where: {
          paymentStatus: 'COMPLETED',
        },
        _sum: {
          totalAmount: true,
        },
      }),
    ]);

    return {
      restaurants: {
        total: totalRestaurants,
        pending: pendingRestaurants,
        active: activeRestaurants,
      },
      orders: {
        total: totalOrders,
      },
      complaints: {
        total: totalComplaints,
        pending: pendingComplaints,
      },
      users: {
        total: totalUsers,
      },
      revenue: {
        total: totalRevenue._sum.totalAmount || 0,
      },
    };
  }
}

