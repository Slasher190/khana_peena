import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/decorators/roles.decorator';
import { ApproveRestaurantDto } from './dto/approve-restaurant.dto';
import { UpdateComplaintDto } from './dto/update-complaint.dto';
import { RestaurantStatus, ComplaintStatus } from '@prisma/client';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard/stats')
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('restaurants')
  async getAllRestaurants(@Query('status') status?: RestaurantStatus) {
    return this.adminService.getAllRestaurants(status);
  }

  @Get('restaurants/pending')
  async getPendingRestaurants() {
    return this.adminService.getPendingRestaurants();
  }

  @Get('restaurants/:id')
  async getRestaurantById(@Param('id') id: string) {
    return this.adminService.getRestaurantById(id);
  }

  @Patch('restaurants/:id/approve')
  async approveRestaurant(
    @Param('id') id: string,
    @Body() approveDto: ApproveRestaurantDto,
  ) {
    return this.adminService.approveRestaurant(id, approveDto);
  }

  @Get('complaints')
  async getComplaints(@Query('status') status?: ComplaintStatus) {
    return this.adminService.getComplaints(status);
  }

  @Get('complaints/:id')
  async getComplaintById(@Param('id') id: string) {
    return this.adminService.getComplaintById(id);
  }

  @Patch('complaints/:id')
  async updateComplaint(
    @Param('id') id: string,
    @Body() updateDto: UpdateComplaintDto,
  ) {
    return this.adminService.updateComplaint(id, updateDto);
  }
}

