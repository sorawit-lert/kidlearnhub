// src/content/dto/update-content.dto.ts
import { IsOptional, IsString, IsInt, Min } from 'class-validator';

export class UpdateContentDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  age_from?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  age_to?: number;
}
