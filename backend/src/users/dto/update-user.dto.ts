// src/users/dto/update-user.dto.ts
import { IsOptional, IsEmail, IsString, MinLength } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  // สำหรับเปลี่ยนรหัสผ่าน: ต้องใส่ oldPassword + newPassword
  @IsOptional()
  @IsString()
  oldPassword?: string;

  @IsOptional()
  @MinLength(6)
  newPassword?: string;
}
