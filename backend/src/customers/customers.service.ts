import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto, ChangePasswordDto } from './dto/update-profile.dto';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { RateMenuItemDto } from './dto/rate-menu-item.dto';
import { Complaint, Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  // Complaint management methods

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateProfile(userId: string, updateDto: UpdateProfileDto) {
    const updateData: { name?: string; email?: string } = {};

    if (updateDto.name) {
      updateData.name = updateDto.name;
    }

    if (updateDto.email) {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: updateDto.email },
      });

      if (existingUser && existingUser.id !== userId) {
        throw new BadRequestException('Email already in use');
      }

      updateData.email = updateDto.email;
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        role: true,
      },
    });
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.password) {
      throw new NotFoundException('User not found');
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      changePasswordDto.currentPassword,
      user.password,
    );

    if (!isCurrentPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedNewPassword = await bcrypt.hash(
      changePasswordDto.newPassword,
      10,
    );

    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    });

    return { message: 'Password changed successfully' };
  }

  async createComplaint(
    userId: string,
    createDto: CreateComplaintDto,
  ): Promise<
    Complaint & {
      user: {
        id: string;
        name: string;
        email: string;
      };
    }
  > {
    // Validate order if provided
    if (createDto.orderId) {
      const order = await this.prisma.order.findUnique({
        where: { id: createDto.orderId },
      });

      if (!order) {
        throw new NotFoundException('Order not found');
      }

      if (order.customerId !== userId) {
        throw new BadRequestException('Not authorized to file complaint for this order');
      }
    }

    // Validate restaurant if provided
    if (createDto.restaurantId) {
      const restaurant = await this.prisma.restaurant.findUnique({
        where: { id: createDto.restaurantId },
      });

      if (!restaurant) {
        throw new NotFoundException('Restaurant not found');
      }
    }

    return this.prisma.complaint.create({
      data: {
        userId,
        orderId: createDto.orderId,
        restaurantId: createDto.restaurantId,
        subject: createDto.subject,
        description: createDto.description,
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

  async rateMenuItem(
    userId: string,
    menuItemId: string,
    rateDto: RateMenuItemDto,
  ) {
    // Check if menu item exists
    const menuItem = await this.prisma.menuItem.findUnique({
      where: { id: menuItemId },
    });

    if (!menuItem) {
      throw new NotFoundException('Menu item not found');
    }

    // Check if user has already rated this item
    const existingRating = await this.prisma.menuItemRating.findUnique({
      where: {
        userId_menuItemId: {
          userId,
          menuItemId,
        },
      },
    });

    let rating;
    if (existingRating) {
      // Update existing rating
      rating = await this.prisma.menuItemRating.update({
        where: { id: existingRating.id },
        data: {
          rating: rateDto.rating,
          comment: rateDto.comment,
        },
      });
    } else {
      // Create new rating
      rating = await this.prisma.menuItemRating.create({
        data: {
          userId,
          menuItemId,
          rating: rateDto.rating,
          comment: rateDto.comment,
        },
      });
    }

    // Recalculate menu item average rating
    const allRatings = await this.prisma.menuItemRating.findMany({
      where: { menuItemId },
      select: { rating: true },
    });

    const totalRatings = allRatings.length;
    const averageRating =
      allRatings.reduce((sum, r) => sum + r.rating, 0) / totalRatings;

    await this.prisma.menuItem.update({
      where: { id: menuItemId },
      data: {
        rating: averageRating,
        totalRatings: totalRatings,
      },
    });

    return rating;
  }

  async getMyComplaints(userId: string): Promise<Complaint[]> {
    return this.prisma.complaint.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}

