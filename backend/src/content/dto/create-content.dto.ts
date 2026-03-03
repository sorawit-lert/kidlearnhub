import { IsNotEmpty, IsOptional, IsInt, Min } from 'class-validator';

export class CreateContentDto {
  @IsNotEmpty()
  title: string;

  @IsOptional()
  description?: string;

  @IsOptional()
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
