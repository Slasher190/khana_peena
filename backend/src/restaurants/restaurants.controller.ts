import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RestaurantsService } from './restaurants.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../common/types/user.types';
import { UserRole } from '../common/decorators/roles.decorator';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { RestaurantFilterDto } from './dto/restaurant-filter.dto';
import { OrderStatus } from '@prisma/client';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private restaurantsService: RestaurantsService) {}

  @Get()
  async getRestaurants(@Query() filterDto: RestaurantFilterDto) {
    return this.restaurantsService.getRestaurants(filterDto);
  }

  @Get(':id')
  async getRestaurantById(@Param('id') id: string) {
    return this.restaurantsService.getRestaurantById(id);
  }

  @Get(':id/menu')
  async getRestaurantMenu(@Param('id') id: string) {
    return this.restaurantsService.getMenuItems(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT)
  async createRestaurant(
    @CurrentUser() user: AuthenticatedUser,
    @Body() createDto: CreateRestaurantDto,
  ) {
    return this.restaurantsService.createRestaurant(user.id, createDto);
  }

  @Get('owner/my-restaurant')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT)
  async getMyRestaurant(@CurrentUser() user: AuthenticatedUser) {
    return this.restaurantsService.getMyRestaurant(user.id);
  }

  @Put('owner/my-restaurant')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT)
  async updateRestaurant(
    @CurrentUser() user: AuthenticatedUser,
    @Body() updateDto: UpdateRestaurantDto,
  ) {
    return this.restaurantsService.updateRestaurant(user.id, updateDto);
  }

  @Patch('owner/my-restaurant/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT)
  async toggleRestaurantStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Body('isOnline') isOnline: boolean,
  ) {
    return this.restaurantsService.toggleRestaurantStatus(user.id, isOnline);
  }

  @Post('owner/menu-items')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT)
  async createMenuItem(
    @CurrentUser() user: AuthenticatedUser,
    @Body() createDto: CreateMenuItemDto,
  ) {
    return this.restaurantsService.createMenuItem(user.id, createDto);
  }

  @Get('owner/menu-items')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT)
  async getMyMenuItems(@CurrentUser() user: AuthenticatedUser) {
    const restaurant = await this.restaurantsService.getMyRestaurant(user.id);
    return this.restaurantsService.getMenuItems(restaurant.id);
  }

  @Get('owner/menu-items/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT)
  async getMenuItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.restaurantsService.getMenuItem(id, user.id);
  }

  @Put('owner/menu-items/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT)
  async updateMenuItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() updateDto: UpdateMenuItemDto,
  ) {
    return this.restaurantsService.updateMenuItem(id, user.id, updateDto);
  }

  @Delete('owner/menu-items/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT)
  async deleteMenuItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.restaurantsService.deleteMenuItem(id, user.id);
  }

  @Get('owner/orders')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT)
  async getRestaurantOrders(
    @CurrentUser() user: AuthenticatedUser,
    @Query('status') status?: OrderStatus,
  ) {
    return this.restaurantsService.getRestaurantOrders(user.id, status);
  }

  @Patch('owner/orders/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT)
  async updateOrderStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body('status') status: OrderStatus,
  ) {
    return this.restaurantsService.updateOrderStatus(id, user.id, status);
  }
}

