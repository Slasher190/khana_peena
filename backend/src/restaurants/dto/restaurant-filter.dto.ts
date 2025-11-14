import { IsOptional, IsEnum, IsString, IsNumber, Min, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';
import { CuisineType, RestaurantStatus, FoodType } from '@prisma/client';

export enum SortBy {
  RATING_HIGH_TO_LOW = 'RATING_HIGH_TO_LOW',
  RATING_LOW_TO_HIGH = 'RATING_LOW_TO_HIGH',
  NAME_A_TO_Z = 'NAME_A_TO_Z',
  NAME_Z_TO_A = 'NAME_Z_TO_A',
}

export class RestaurantFilterDto {
  @IsEnum(CuisineType)
  @IsOptional()
  cuisineType?: CuisineType;

  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const num = Number(value);
    return isNaN(num) ? undefined : num;
  })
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

  @IsEnum(FoodType)
  @IsOptional()
  foodType?: FoodType;

  @IsEnum(SortBy)
  @IsOptional()
  sortBy?: SortBy;

  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (value === 'true' || value === true || value === '1') return true;
    if (value === 'false' || value === false || value === '0') return false;
    return undefined;
  })
  @IsBoolean()
  @IsOptional()
  pureVeg?: boolean;

  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (value === 'true' || value === true || value === '1') return true;
    if (value === 'false' || value === false || value === '0') return false;
    return undefined;
  })
  @IsBoolean()
  @IsOptional()
  pureNonVeg?: boolean;
}

