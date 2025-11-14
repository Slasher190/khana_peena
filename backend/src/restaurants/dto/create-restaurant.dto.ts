import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsNumber,
  MinLength,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { CuisineType } from '@prisma/client';

export class CreateRestaurantDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(500)
  description: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  state: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(10)
  zipCode: string;

  @IsNumber()
  @IsOptional()
  @ValidateIf((o) => o.longitude !== undefined)
  latitude?: number;

  @IsNumber()
  @IsOptional()
  @ValidateIf((o) => o.latitude !== undefined)
  longitude?: number;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(15)
  contactNumber: string;

  @IsEnum(CuisineType)
  cuisineType: CuisineType;

  @IsString()
  @IsOptional()
  imageUrl?: string;
}

