import { IsNotEmpty, IsOptional, IsInt, Min } from 'class-validator';

export class CreateKidDto {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  age?: number;
}
