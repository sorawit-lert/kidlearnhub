// src/admin/dto/update-user-role.dto.ts
import { IsIn, IsOptional } from 'class-validator';

export class UpdateUserRoleDto {
  @IsOptional()
  @IsIn(['parent', 'creator', 'admin', 'kid'])
  role?: string;
}
