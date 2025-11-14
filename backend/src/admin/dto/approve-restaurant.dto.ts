import { IsEnum, IsOptional, IsString } from 'class-validator';
import { RestaurantStatus } from '@prisma/client';

export class ApproveRestaurantDto {
  @IsEnum(RestaurantStatus)
  status: RestaurantStatus;

  @IsString()
  @IsOptional()
  reason?: string;
}

