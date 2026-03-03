// src/auth/jwt.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get('JWT_SECRET') || 'secretKey',
    });
  }

  async validate(payload: any) {
    // payload นี้จะถูกส่งมาจาก AuthService (ที่มี role แล้ว)
    return {
      userId: payload.userId,
      email: payload.email,
      role: payload.role, // <-- ‼️ ต้องมีบรรทัดนี้
    };
  }
}