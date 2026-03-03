// src/auth/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
/**
 * @example
 * @Roles('admin', 'creator')
 */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
