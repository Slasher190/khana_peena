import { IsOptional, IsEnum, IsString, IsNumber, Min } from 'class-validator';
import { CuisineType, RestaurantStatus } from '@prisma/client';

export class RestaurantFilterDto {
  @IsEnum(CuisineType)
  @IsOptional()
  cuisineType?: CuisineType;

  @IsNumber()
  @IsOptional()
  @Min(0)
  minRating?: number;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  search?: string;
}

