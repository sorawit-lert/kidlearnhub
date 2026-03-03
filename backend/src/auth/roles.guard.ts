// src/auth/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // get required roles metadata from controller/handler
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredRoles || requiredRoles.length === 0) {
      // no role required -> allow
      return true;
    }

    const req = context.switchToHttp().getRequest();
    const user = req.user;
    if (!user || !user.role) return false;

    // user.role may be string or array depending on your auth; handle both
    const userRoles = Array.isArray(user.role) ? user.role : [user.role];

    // allow if any of user's roles is in requiredRoles
    return userRoles.some((r) => requiredRoles.includes(r));
  }
}
