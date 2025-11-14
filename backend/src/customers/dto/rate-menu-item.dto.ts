import { IsInt, IsNotEmpty, IsOptional, IsString, Min, Max, MaxLength } from 'class-validator';

export class RateMenuItemDto {
  @IsInt()
  @IsNotEmpty()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  comment?: string;
}

