// src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) return null;
    const match = await bcrypt.compare(pass, user.password);
    if (match) {
      const { password, ...result } = user;
      return result; // <--- 'result' นี้จะมี id, email, และ role
    }
    return null;
  }

  async login(user: any) {
    // 'user' ที่ส่งเข้ามาคือ 'result' จาก validateUser
    // ซึ่งมีข้อมูล role อยู่แล้ว
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role, // <-- ‼️ เพิ่มบรรทัดนี้
    };

    return {
      access_token: this.jwtService.sign(payload), // ส่ง payload ที่มี role เข้าไป
    };
  }
}
