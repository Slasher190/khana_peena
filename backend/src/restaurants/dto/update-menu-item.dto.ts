import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
  Min,
  MinLength,
  MaxLength,
} from 'class-validator';
import { FoodType } from '@prisma/client';

export class UpdateMenuItemDto {
  @IsString()
  @IsOptional()
  @MinLength(2)
  @MaxLength(100)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsNumber()
  @IsOptional()
  @Min(0.01)
  price?: number;

  @IsString()
  @IsOptional()
  @MinLength(2)
  @MaxLength(50)
  category?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;

  @IsEnum(FoodType)
  @IsOptional()
  foodType?: FoodType;
}

