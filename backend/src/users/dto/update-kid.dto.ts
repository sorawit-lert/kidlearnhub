// src/users/dto/update-kid.dto.ts
import { IsOptional, IsNotEmpty, IsInt, Min } from 'class-validator';

export class UpdateKidDto {
  @IsOptional()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  age?: number;
}
