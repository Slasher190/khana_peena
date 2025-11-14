import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  UseGuards,
} from '@nestjs/common';
import { CustomersService } from './customers.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UpdateProfileDto, ChangePasswordDto } from './dto/update-profile.dto';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { RateMenuItemDto } from './dto/rate-menu-item.dto';
import type { AuthenticatedUser } from '../common/types/user.types';
import { Param } from '@nestjs/common';

@Controller('customers')
@UseGuards(JwtAuthGuard)
export class CustomersController {
  constructor(private customersService: CustomersService) {}

  @Get('profile')
  async getProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.customersService.getProfile(user.id);
  }

  @Put('profile')
  async updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() updateDto: UpdateProfileDto,
  ) {
    return this.customersService.updateProfile(user.id, updateDto);
  }

  @Put('change-password')
  async changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.customersService.changePassword(user.id, changePasswordDto);
  }

  @Post('complaints')
  async createComplaint(
    @CurrentUser() user: AuthenticatedUser,
    @Body() createDto: CreateComplaintDto,
  ) {
    return this.customersService.createComplaint(user.id, createDto);
  }

  @Get('complaints')
  async getMyComplaints(@CurrentUser() user: AuthenticatedUser) {
    return this.customersService.getMyComplaints(user.id);
  }

  @Post('menu-items/:menuItemId/rate')
  async rateMenuItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('menuItemId') menuItemId: string,
    @Body() rateDto: RateMenuItemDto,
  ) {
    return this.customersService.rateMenuItem(user.id, menuItemId, rateDto);
  }
}

