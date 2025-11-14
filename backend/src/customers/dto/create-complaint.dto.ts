import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class CreateComplaintDto {
  @IsUUID()
  @IsOptional()
  orderId?: string;

  @IsUUID()
  @IsOptional()
  restaurantId?: string;

  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  description: string;
}

